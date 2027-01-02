import { applyGameAction } from "@/game/engine";
import { GameAction, GameState, PlayerId } from "@/game/types";
import {
  fromViewerAction,
  toViewerAction,
  toViewerState,
} from "@/lib/matchPerspective";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

/** POST /api/matches/[code]/action — Aplica una GameAction validada en servidor */
export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code: rawCode } = await context.params;
    const code = rawCode.trim().toUpperCase();

    const body = (await req.json()) as {
      token?: string;
      action?: GameAction;
      expectedVersion?: number;
    };

    if (!body.token || !body.action) {
      return NextResponse.json(
        { error: "Faltan token o action" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data: match, error } = await supabase
      .from("matches")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!match || !match.state) {
      return NextResponse.json({ error: "Partida no encontrada" }, { status: 404 });
    }

    let role: PlayerId | null = null;
    if (body.token === match.p1_token) role = "human";
    else if (body.token === match.p2_token) role = "ai";

    if (!role) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const currentState = match.state as GameState;
    const serverAction = fromViewerAction(body.action, role);

    // Validar que el jugador solo actúe por sí mismo
    if (
      serverAction.type !== "STEP_COMBAT" &&
      serverAction.playerId !== role
    ) {
      return NextResponse.json(
        { error: "Acción no permitida para este jugador" },
        { status: 403 }
      );
    }

    // Guardar cardId jugado antes de mutar para que el rival pueda animar su vista previa 0.75s y VFX
    let playedCardId: string | undefined;
    if (serverAction.type === "PLAY_CARD") {
      const card = currentState.players[serverAction.playerId].hand.find(
        (c) => c.instanceId === serverAction.instanceId
      );
      playedCardId = card?.cardId;
    } else if (
      serverAction.type === "RESOLVE_CONJURATION" &&
      currentState.conjurationPause
    ) {
      if (serverAction.choice.action === "CAST_ULTIMATE") {
        playedCardId = currentState.conjurationPause.ultimateCardId;
      } else if (serverAction.choice.action === "CAST_SUPPORT") {
        playedCardId = currentState.conjurationPause.supportCardId;
      }
    }

    // En STEP_COMBAT, verificar versión esperada para evitar doble paso simultáneo
    if (
      serverAction.type === "STEP_COMBAT" &&
      body.expectedVersion !== undefined &&
      body.expectedVersion !== match.version
    ) {
      return NextResponse.json({
        version: match.version,
        state: toViewerState(currentState, role),
        skipped: true,
      });
    }

    const nextState = applyGameAction(currentState, serverAction);
    const nextVersion = (match.version ?? 0) + 1;
    const nextStatus =
      nextState.phase === "GAME_OVER" ? "FINISHED" : match.status;

    const lastEvent = {
      version: nextVersion,
      actor: role,
      action: serverAction,
      cardId: playedCardId,
    };

    const { error: updateErr } = await supabase
      .from("matches")
      .update({
        state: nextState,
        status: nextStatus,
        version: nextVersion,
        last_event: lastEvent,
        updated_at: new Date().toISOString(),
      })
      .eq("code", code)
      .eq("version", match.version);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    const opponentRole: PlayerId = role === "human" ? "ai" : "human";

    return NextResponse.json({
      version: nextVersion,
      status: nextStatus,
      state: toViewerState(nextState, role),
      lastEvent: {
        ...lastEvent,
        actor: "human",
        action: toViewerAction(serverAction, role),
      },
      // Payload ya sanitizado para el rival (sin cartas secretas del emisor) para entrega instantánea por WebSocket
      opponentSync: {
        version: nextVersion,
        state: toViewerState(nextState, opponentRole),
        lastEvent: {
          ...lastEvent,
          actor: "ai",
          action: toViewerAction(serverAction, opponentRole),
        },
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error de servidor" },
      { status: 500 }
    );
  }
}
