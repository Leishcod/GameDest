"use client";

import { CardInstance } from "@/game/types";
import { HandCard } from "./CardView";

export interface DrawAnimBatch {
  id: number;
  human: CardInstance[];
  aiCount: number;
}

/** Dorso secreto de carta para los robos de la IA */
function SecretCardBack() {
  return (
    <div className="holo-sticker-border h-[156px] w-[112px] shrink-0">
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

/**
 * Superposición centrada en el tablero para animar el robo de cartas:
 * - Si roban ambos a la vez: arriba dorso secreto IA, abajo carta revelada tuya.
 * - Si solo robas tú: aparece en el centro-abajo, gira 360° creciendo y vuela a tu mano.
 * - Si solo roba la IA: aparece en el centro-arriba (secreta), gira 360° y vuela hacia la IA.
 */
export function DrawOverlay({ batch }: { batch: DrawAnimBatch }) {
  return (
    <div
      key={batch.id}
      className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center gap-4"
      aria-hidden="true"
    >
      {/* Mitad superior: Robo secreto de la IA */}
      <div className="flex min-h-[156px] items-center justify-center gap-3">
        {Array.from({ length: batch.aiCount }).map((_, idx) => (
          <div
            key={`ai_draw_${idx}`}
            style={{ animationDelay: `${idx * 120}ms` }}
            className="animate-card-draw-ai"
          >
            <SecretCardBack />
          </div>
        ))}
      </div>

      {/* Mitad inferior: Robo revelado del jugador */}
      <div className="flex min-h-[156px] items-center justify-center gap-3">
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
      </div>
    </div>
  );
}
