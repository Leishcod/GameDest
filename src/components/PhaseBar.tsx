"use client";

import { GameState, TurnPhase } from "@/game/types";
import { ArrowRight, Swords } from "lucide-react";

interface PhaseBarProps {
  state: GameState;
  onPass: () => void;
}

const PHASE_STEPS: Array<{ id: TurnPhase; label: string }> = [
  { id: "DEPLOY_1", label: "Despliegue" },
  { id: "RESPONSE", label: "Respuesta" },
  { id: "TRICK_CLOSE", label: "Trucos" },
  { id: "COMBAT", label: "Combate" },
];

export function PhaseBar({ state, onPass }: PhaseBarProps) {
  const canHumanPass =
    state.activePlayer === "human" &&
    state.conjurationPause === null &&
    state.phase !== "COMBAT" &&
    state.phase !== "GAME_OVER";

  return (
    <div className="cosmic-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2">
      <span className="font-display text-xs font-extrabold uppercase tracking-wider text-slate-200">
        Turno {state.turn}
      </span>

      {/* Pasos de fase limpios */}
      <div className="flex items-center gap-1.5">
        {PHASE_STEPS.map((step) => {
          const active = state.phase === step.id;
          return (
            <span
              key={step.id}
              className={`rounded-lg px-2.5 py-1 font-display text-xs font-bold transition-colors duration-200 ${
                active
                  ? step.id === "COMBAT"
                    ? "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/60"
                    : "bg-[#6c5ce7]/30 text-white ring-1 ring-[#c084fc]/60"
                  : "text-slate-500"
              }`}
            >
              {step.label}
            </span>
          );
        })}
      </div>

      {/* Acción principal */}
      <div>
        {state.phase === "COMBAT" ? (
          <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-amber-300">
            <Swords className="h-3.5 w-3.5 animate-pulse" />
            Combate
          </span>
        ) : (
          <button
            type="button"
            disabled={!canHumanPass}
            onClick={onPass}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider ${
              canHumanPass
                ? "btn-cosmic cursor-pointer"
                : "cursor-not-allowed bg-white/[0.04] text-slate-500"
            }`}
          >
            {canHumanPass ? "Pasar" : "Turno IA"}
            {canHumanPass && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}
