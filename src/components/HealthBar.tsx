"use client";

import { GAME_CONSTANTS } from "@/game/constants";
import { PlayerState } from "@/game/types";
import { Hand, Heart, Layers, Lock, Shield } from "lucide-react";
import { EnergyBatteryIcon } from "./StatBadges";

interface HealthBarProps {
  player: PlayerState;
  isFirstThisTurn: boolean;
  isActive: boolean;
  isAI?: boolean;
  isHit?: boolean;
  canDropHeal?: boolean;
  activeCardId?: string | null;
  onDropHeal?: (instanceId: string) => void;
}

export function HealthBar({
  player,
  isActive,
  isAI = false,
  isHit = false,
  canDropHeal = false,
  activeCardId = null,
  onDropHeal,
}: HealthBarProps) {
  const totalScale = GAME_CONSTANTS.INITIAL_HP;
  const hpPercent = Math.max(0, Math.min(100, (player.hp / totalScale) * 100));
  const thresholdPercent = (GAME_CONSTANTS.THRESHOLD_HP / totalScale) * 100;

  const barColor = player.thresholdTriggered
    ? "from-amber-400 via-orange-500 to-rose-500"
    : isAI
      ? "from-rose-600 via-pink-500 to-fuchsia-400"
      : "from-[#6c5ce7] via-[#38bdf8] to-emerald-400";

  return (
    <div
      data-drop-hero={!isAI ? "human" : undefined}
      onDragOver={(e) => {
        if (canDropHeal) {
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
        }
      }}
      onDrop={(e) => {
        if (canDropHeal && onDropHeal) {
          e.preventDefault();
          const id = e.dataTransfer.getData("text/plain") || activeCardId;
          if (id) onDropHeal(id);
        }
      }}
      onClick={() => {
        if (canDropHeal && activeCardId && onDropHeal) {
          onDropHeal(activeCardId);
        }
      }}
      className={`cosmic-panel grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 rounded-xl px-2.5 py-1.5 sm:gap-3 sm:px-4 sm:py-2 transition-[border-color,box-shadow] duration-200 ${
        canDropHeal
          ? "cursor-pointer !border-cyan-400 bg-cyan-500/15 shadow-[0_0_24px_rgba(56,189,248,0.35)]"
          : isHit
            ? "animate-hit-shake !border-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.35)]"
            : isActive
              ? "!border-[#c084fc]/70 shadow-[0_0_20px_rgba(108,92,231,0.22)]"
              : ""
      }`}
    >
      {/* Izquierda: Nombre completo + indicadores */}
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        {isActive && (
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
        )}
        <span className="truncate font-display text-xs font-extrabold text-white sm:text-lg">
          {player.name}
        </span>
        {player.immuneThisTurn && (
          <Shield
            className="h-3.5 w-3.5 shrink-0 fill-amber-400/40 text-amber-300 sm:h-4 sm:w-4"
            aria-label="Inmune este turno"
          />
        )}
        {player.thresholdTriggered && (
          <Lock
            className="h-3.5 w-3.5 shrink-0 text-amber-300"
            aria-label="Tope 10 HP"
          />
        )}
      </div>

      {/* Centro: Corazón grande + Vida X/20 arriba + Barra corta debajo */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
        <Heart
          className={`h-6 w-6 shrink-0 drop-shadow-[0_2px_6px_rgba(244,63,94,0.45)] sm:h-8 sm:w-8 ${
            player.hp <= 10
              ? "fill-amber-400 text-amber-300"
              : "fill-rose-500 text-rose-400"
          }`}
        />
        <div className="flex flex-col items-center gap-0.5 sm:gap-1">
          <div className="font-display text-sm font-black leading-none tracking-tight sm:text-lg">
            <span className="text-white">{player.hp}</span>
            <span className="text-[11px] font-semibold text-slate-400 sm:text-sm">
              /{player.maxHp}
            </span>
          </div>
          <div className="relative h-2 w-16 overflow-hidden rounded-full bg-[#07070e] ring-1 ring-white/20 sm:h-2.5 sm:w-28">
            {player.thresholdTriggered && (
              <div
                className="absolute inset-y-0 right-0 bg-[repeating-linear-gradient(45deg,rgba(7,7,14,0.9),rgba(7,7,14,0.9)_6px,rgba(251,191,36,0.16)_6px,rgba(251,191,36,0.16)_12px)]"
                style={{ width: `${100 - thresholdPercent}%` }}
              />
            )}
            <div
              className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-[width] duration-300 ease-out`}
              style={{ width: `${hpPercent}%` }}
            />
            <div
              className="absolute inset-y-0 w-0.5 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
              style={{ left: `${thresholdPercent}%` }}
              title="Umbral 10 HP"
            />
          </div>
        </div>
      </div>

      {/* Derecha: Batería de energía + Mazo + Mano del contrincante */}
      <div className="flex shrink-0 items-center justify-end gap-1.5 text-xs sm:gap-3.5 sm:text-base">
        <span
          className="inline-flex items-center gap-1 font-display text-xs font-black text-sky-300 sm:text-lg"
          title="Energía"
        >
          <EnergyBatteryIcon className="h-4 w-3.5 sm:h-6 sm:w-5" />
          <span>
            {player.energy}/{player.maxEnergy}
          </span>
        </span>

        <span
          className={`inline-flex items-center gap-0.5 font-display font-bold sm:gap-1 ${
            player.deck.length <= 5 ? "text-rose-300" : "text-slate-200"
          }`}
          title="Cartas en mazo"
        >
          <Layers className="h-3.5 w-3.5 text-[#a29bfe] sm:h-4 sm:w-4" />
          {player.deck.length}
        </span>

        {isAI && (
          <span
            className="inline-flex items-center gap-0.5 font-display font-bold text-slate-300 sm:gap-1"
            title="Cartas en mano del rival"
          >
            <Hand className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" />
            {player.hand.length}
          </span>
        )}
      </div>
    </div>
  );
}
