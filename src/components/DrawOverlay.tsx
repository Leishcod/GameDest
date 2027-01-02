"use client";

import { GAME_CONSTANTS } from "@/game/constants";
import { CardInstance } from "@/game/types";
import { Ban } from "lucide-react";
import { HandCard } from "./CardView";
import { EnergyBatteryIcon } from "./StatBadges";

export interface DrawAnimBatch {
  id: number;
  human: CardInstance[];
  aiCount: number;
  humanHandFull?: boolean;
  aiHandFull?: boolean;
}

export interface EnergyGainBatch {
  id: number;
  human?: number;
  ai?: number;
}

/** Dorso secreto de carta para los robos de la IA */
function SecretCardBack() {
  return (
    <div className="holo-sticker-border h-[116px] w-[82px] shrink-0 sm:h-[164px] sm:w-[114px]">
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[12px] bg-[#0e0c1d] p-1.5 sm:rounded-[14px] sm:p-2">
        <div className="cosmic-grid opacity-70" aria-hidden="true" />
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center rounded-lg border border-[#a29bfe]/35 bg-[#15122b]/80 sm:rounded-xl">
          <span className="font-display text-2xl font-black text-[#c4b5fd] drop-shadow-[0_0_12px_rgba(192,132,252,0.7)] sm:text-3xl">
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
    <div className="flex h-[116px] w-[82px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-amber-400/80 bg-gradient-to-b from-[#2b131c] via-[#1a0d18] to-[#0d0812] p-2 text-center shadow-[0_0_28px_rgba(245,158,11,0.45)] sm:h-[164px] sm:w-[114px] sm:gap-2 sm:rounded-2xl sm:p-2.5">
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/50 sm:h-10 sm:w-10">
        <Ban className="h-4 w-4 sm:h-5 sm:w-5" />
      </div>
      <span className="font-display text-[9px] font-extrabold leading-tight text-amber-200 sm:text-[11px]">
        Límite de cartas en mano alcanzado
      </span>
      <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 font-display text-[9px] font-black text-amber-300 sm:px-2 sm:text-[10px]">
        {GAME_CONSTANTS.MAX_HAND_SIZE}/{GAME_CONSTANTS.MAX_HAND_SIZE}
      </span>
    </div>
  );
}

export function DrawOverlay({ batch }: { batch: DrawAnimBatch }) {
  return (
    <div
      key={batch.id}
      className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center gap-2 sm:gap-4"
      aria-hidden="true"
    >
      {/* Mitad superior: Robo secreto o límite de la IA */}
      <div className="flex min-h-[116px] items-center justify-center gap-2 sm:min-h-[164px] sm:gap-3">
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
      <div className="flex min-h-[116px] items-center justify-center gap-2 sm:min-h-[164px] sm:gap-3">
        {batch.human.map((card, idx) => (
          <div
            key={`human_draw_${card.instanceId}`}
            style={{ animationDelay: `${idx * 120}ms` }}
            className="animate-card-draw-human w-[82px] sm:w-[114px]"
          >
            <HandCard
              instance={card}
              playable
              forcePortrait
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

/** Batería giratoria sin card + texto "+X ENERGÍA" con expansión y retracción al terminar de girar */
function EnergyGainBurst({ amount }: { amount: number }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 sm:gap-1.5">
      <div className="animate-energy-battery-spin">
        <EnergyBatteryIcon className="h-14 w-14 drop-shadow-[0_0_20px_rgba(56,189,248,0.85)] sm:h-20 sm:w-20" />
      </div>
      <span className="animate-energy-text-expand font-display text-2xl font-black uppercase leading-none text-[#fde047] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] [text-shadow:0_0_16px_rgba(250,204,21,0.7),0_2px_4px_#05050b] sm:text-3xl">
        +{amount} ENERGÍA
      </span>
    </div>
  );
}

export function EnergyGainOverlay({ batch }: { batch: EnergyGainBatch }) {
  return (
    <div
      key={batch.id}
      className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 sm:gap-8"
      aria-hidden="true"
    >
      {/* Mitad superior: +X Energía del rival */}
      <div className="flex min-h-[104px] items-center justify-center sm:min-h-[136px]">
        {batch.ai !== undefined && batch.ai > 0 && (
          <EnergyGainBurst amount={batch.ai} />
        )}
      </div>

      {/* Mitad inferior: +X Energía del jugador */}
      <div className="flex min-h-[104px] items-center justify-center sm:min-h-[136px]">
        {batch.human !== undefined && batch.human > 0 && (
          <EnergyGainBurst amount={batch.human} />
        )}
      </div>
    </div>
  );
}
