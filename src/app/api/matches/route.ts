import { DEFAULT_DECK_LIST, ULTIMATE_OPTIONS } from "@/game/cards";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import crypto from "crypto";
import { NextResponse } from "next/server";

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  return code;
}

/** GET /api/matches — Lista salas públicas en espera */
export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("matches")
      .select("code, p1_name, created_at")
      .eq("status", "WAITING")
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ rooms: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error de servidor" },
      { status: 500 }
    );
  }
}

/** POST /api/matches — Crea una nueva sala 1v1 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      playerName?: string;
      ultimateId?: string;
      deck?: string[];
      isPublic?: boolean;
    };

    const p1Name = (body.playerName ?? "Jugador 1").trim().slice(0, 20) || "Jugador 1";
    const validUlt = ULTIMATE_OPTIONS.some((u) => u.id === body.ultimateId)
      ? body.ultimateId!
      : ULTIMATE_OPTIONS[0].id;
    const p1Deck =
      Array.isArray(body.deck) && body.deck.length >= 10
        ? body.deck
        : [...DEFAULT_DECK_LIST];
    const isPublic = Boolean(body.isPublic);

    const supabase = getSupabaseServerClient();
    const p1Token = crypto.randomUUID();

    // Reintentar si hubiera colisión de código
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateRoomCode();
      const { error } = await supabase.from("matches").insert({
        code,
        status: "WAITING",
        is_public: isPublic,
        p1_name: p1Name,
        p1_token: p1Token,
        p1_ultimate_id: validUlt,
        p1_deck: p1Deck,
        version: 0,
      });

      if (!error) {
        return NextResponse.json({
          code,
          playerToken: p1Token,
          role: "human",
          isPublic,
        });
      }
      if (!error.message.includes("duplicate")) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    return NextResponse.json(
      { error: "No se pudo generar un código único" },
      { status: 500 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error de servidor" },
      { status: 500 }
    );
  }
}
