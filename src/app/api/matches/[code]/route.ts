import { GameAction, GameState, PlayerId } from "@/game/types";
import { toViewerAction, toViewerState } from "@/lib/matchPerspective";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

/** GET /api/matches/[code]?token=... — Obtiene el estado sanitizado para el jugador */
export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code: rawCode } = await context.params;
    const code = rawCode.trim().toUpperCase();
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token") ?? "";

    const supabase = getSupabaseServerClient();
    const { data: match, error } = await supabase
      .from("matches")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!match) {
      return NextResponse.json({ error: "Sala no encontrada" }, { status: 404 });
    }

    let role: PlayerId | null = null;
    if (token && token === match.p1_token) role = "human";
    else if (token && token === match.p2_token) role = "ai";

    if (!role) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const rawLastEvent = match.last_event as {
      version: number;
      actor: PlayerId;
      action: GameAction;
      cardId?: string;
    } | null;

    const lastEvent = rawLastEvent
      ? {
          ...rawLastEvent,
          actor:
            role === "ai"
              ? rawLastEvent.actor === "human"
                ? "ai"
                : "human"
              : rawLastEvent.actor,
          action: toViewerAction(rawLastEvent.action, role),
        }
      : null;

    return NextResponse.json({
      code: match.code,
      status: match.status,
      p1Name: match.p1_name,
      p2Name: match.p2_name,
      role,
      version: match.version,
      state: match.state ? toViewerState(match.state as GameState, role) : null,
      lastEvent,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error de servidor" },
      { status: 500 }
    );
  }
}
