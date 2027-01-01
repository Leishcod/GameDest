"use client";

import { GAME_CONSTANTS } from "@/game/constants";
import { PlayerState } from "@/game/types";
import { Heart, Layers, Lock, Shield, Zap } from "lucide-react";

interface HealthBarProps {
  player: PlayerState;
  isFirstThisTurn: boolean;
  isActive: boolean;
  isAI?: boolean;
  isHit?: boolean;
  canDropHeal?: boolean;
  onDropHeal?: (instanceId: string) => void;
}

export function HealthBar({
  player,
  isActive,
  isAI = false,
  isHit = false,
  canDropHeal = false,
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
      onDragOver={(e) => {
        if (canDropHeal) {
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
        }
      }}
      onDrop={(e) => {
        if (canDropHeal && onDropHeal) {
          e.preventDefault();
          const id = e.dataTransfer.getData("text/plain");
          if (id) onDropHeal(id);
        }
      }}
      className={`cosmic-panel flex items-center gap-3 rounded-xl px-3.5 py-2 transition-[border-color,box-shadow] duration-200 ${
        canDropHeal
          ? "!border-cyan-400 bg-cyan-500/15 shadow-[0_0_24px_rgba(56,189,248,0.35)]"
          : isHit
            ? "animate-hit-shake !border-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.35)]"
            : isActive
              ? "!border-[#c084fc]/70 shadow-[0_0_20px_rgba(108,92,231,0.22)]"
              : ""
      }`}
    >
      {/* Nombre + HP */}
      <div className="flex shrink-0 items-center gap-2.5">
        {isActive && (
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
        )}
        <span className="font-display text-sm font-bold text-white">
          {player.name}
        </span>
        <span className="inline-flex items-center gap-1 font-display text-sm font-extrabold">
          <Heart
            className={`h-3.5 w-3.5 ${
              player.hp <= 10
                ? "fill-amber-400 text-amber-400"
                : "fill-rose-500 text-rose-400"
            }`}
          />
          <span className="text-white">{player.hp}</span>
          <span className="text-xs font-normal text-slate-400">
            /{player.maxHp}
          </span>
        </span>
        {player.immuneThisTurn && (
          <Shield
            className="h-3.5 w-3.5 fill-amber-400/40 text-amber-300"
            aria-label="Inmune este turno"
          />
        )}
        {player.thresholdTriggered && (
          <Lock
            className="h-3 w-3 text-amber-300"
            aria-label="Tope 10 HP"
          />
        )}
      </div>

      {/* Barra de vida inline con marca en 10 HP */}
      <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-[#07070e] ring-1 ring-white/10">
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

      {/* Recursos compactos */}
      <div className="flex shrink-0 items-center gap-3 text-xs">
        <span
          className="inline-flex items-center gap-1 font-display font-extrabold text-amber-300"
          title="Energía"
        >
          <Zap className="h-3.5 w-3.5 fill-amber-400/40" />
          {player.energy}/{player.maxEnergy}
        </span>

        <span
          className={`inline-flex items-center gap-1 font-display font-semibold ${
            player.deck.length <= 5 ? "text-rose-300" : "text-slate-300"
          }`}
          title="Cartas en mazo"
        >
          <Layers className="h-3.5 w-3.5 text-[#a29bfe]" />
          {player.deck.length}
        </span>

        {isAI && (
          <span className="hidden text-slate-400 sm:inline">
            Mano {player.hand.length}
          </span>
        )}
      </div>
    </div>
  );
}
