"use client";

import { GAME_CONSTANTS } from "@/game/constants";
import { CardInstance } from "@/game/types";
import { Ban } from "lucide-react";
import { HandCard } from "./CardView";

export interface DrawAnimBatch {
  id: number;
  human: CardInstance[];
  aiCount: number;
  humanHandFull?: boolean;
  aiHandFull?: boolean;
}

/** Dorso secreto de carta para los robos de la IA */
function SecretCardBack() {
  return (
    <div className="holo-sticker-border h-[164px] w-[114px] shrink-0">
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#0e0c1d] p-2">
        <div className="cosmic-grid opacity-70" aria-hidden="true" />
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center rounded-xl border border-[#a29bfe]/35 bg-[#15122b]/80">
          <span className="font-display text-3xl font-black text-[#c4b5fd] drop-shadow-[0_0_12px_rgba(192,132,252,0.7)]">
            ?
          </span>
        </div>
      </div>
    </div>
  );
}

/** Carta de aviso giratoria cuando se alcanza el límite de 8 cartas en mano */
function HandLimitCard() {
  return (
    <div className="flex h-[164px] w-[114px] shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-b from-[#2b131c] via-[#1a0d18] to-[#0d0812] p-2.5 text-center shadow-[0_0_28px_rgba(245,158,11,0.45)]">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/50">
        <Ban className="h-5 w-5" />
      </div>
      <span className="font-display text-[11px] font-extrabold leading-tight text-amber-200">
        Límite de cartas en mano alcanzado
      </span>
      <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-display text-[10px] font-black text-amber-300">
        {GAME_CONSTANTS.MAX_HAND_SIZE}/{GAME_CONSTANTS.MAX_HAND_SIZE}
      </span>
    </div>
  );
}

export function DrawOverlay({ batch }: { batch: DrawAnimBatch }) {
  return (
    <div
      key={batch.id}
      className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center gap-4"
      aria-hidden="true"
    >
      {/* Mitad superior: Robo secreto o límite de la IA */}
      <div className="flex min-h-[164px] items-center justify-center gap-3">
        {Array.from({ length: batch.aiCount }).map((_, idx) => (
          <div
            key={`ai_draw_${idx}`}
            style={{ animationDelay: `${idx * 120}ms` }}
            className="animate-card-draw-ai"
          >
            <SecretCardBack />
          </div>
        ))}
        {batch.aiHandFull && (
          <div className="animate-card-draw-ai">
            <HandLimitCard />
          </div>
        )}
      </div>

      {/* Mitad inferior: Robo revelado o límite del jugador */}
      <div className="flex min-h-[164px] items-center justify-center gap-3">
        {batch.human.map((card, idx) => (
          <div
            key={`human_draw_${card.instanceId}`}
            style={{ animationDelay: `${idx * 120}ms` }}
            className="animate-card-draw-human"
          >
            <HandCard
              instance={card}
              playable
              onDragStart={() => {}}
              onDragEnd={() => {}}
              onInspect={() => {}}
            />
          </div>
        ))}
        {batch.humanHandFull && (
          <div className="animate-card-draw-human">
            <HandLimitCard />
          </div>
        )}
      </div>
    </div>
  );
}
