import { DEFAULT_DECK_LIST, ULTIMATE_OPTIONS } from "@/game/cards";
import { createInitialGameState } from "@/game/engine";
import { PlayerId } from "@/game/types";
import { toViewerState } from "@/lib/matchPerspective";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import crypto from "crypto";
import { NextResponse } from "next/server";

/** POST /api/matches/[code]/join — Une al Jugador 2 e inicia la partida */
export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code: rawCode } = await context.params;
    const code = rawCode.trim().toUpperCase();

    const body = (await req.json()) as {
      playerName?: string;
      ultimateId?: string;
      deck?: string[];
    };

    const p2Name =
      (body.playerName ?? "Jugador 2").trim().slice(0, 20) || "Jugador 2";
    const validUlt = ULTIMATE_OPTIONS.some((u) => u.id === body.ultimateId)
      ? body.ultimateId!
      : ULTIMATE_OPTIONS[0].id;
    const p2Deck =
      Array.isArray(body.deck) && body.deck.length >= 10
        ? body.deck
        : [...DEFAULT_DECK_LIST];

    const supabase = getSupabaseServerClient();
    const { data: match, error: fetchErr } = await supabase
      .from("matches")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (fetchErr) {
      return NextResponse.json({ error: fetchErr.message }, { status: 500 });
    }
    if (!match) {
      return NextResponse.json(
        { error: "Sala no encontrada. Revisa el código." },
        { status: 404 }
      );
    }
    if (match.status !== "WAITING" || match.p2_token) {
      return NextResponse.json(
        { error: "Esta sala ya comenzó o está llena." },
        { status: 409 }
      );
    }

    const p2Token = crypto.randomUUID();
    const firstPlayer: PlayerId = crypto.randomInt(0, 2) === 0 ? "human" : "ai";

    const initialState = createInitialGameState({
      firstPlayer,
      humanUltimateId: match.p1_ultimate_id,
      aiUltimateId: validUlt,
      humanDeck: Array.isArray(match.p1_deck)
        ? match.p1_deck
        : [...DEFAULT_DECK_LIST],
      aiDeck: p2Deck,
    });
    initialState.players.human.name = match.p1_name;
    initialState.players.ai.name = p2Name;

    const { error: updateErr } = await supabase
      .from("matches")
      .update({
        status: "PLAYING",
        p2_name: p2Name,
        p2_token: p2Token,
        p2_ultimate_id: validUlt,
        p2_deck: p2Deck,
        state: initialState,
        version: 1,
        updated_at: new Date().toISOString(),
      })
      .eq("code", code)
      .eq("status", "WAITING");

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    return NextResponse.json({
      code,
      playerToken: p2Token,
      role: "ai",
      version: 1,
      state: toViewerState(initialState, "ai"),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error de servidor" },
      { status: 500 }
    );
  }
}
