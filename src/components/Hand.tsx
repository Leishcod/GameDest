"use client";

import { GAME_CONSTANTS } from "@/game/constants";
import { canPlayCard } from "@/game/engine";
import { CardInstance, GameState } from "@/game/types";
import { ArrowRight, Swords } from "lucide-react";
import { HandCard } from "./CardView";

interface HandProps {
  state: GameState;
  isLocked?: boolean;
  onDragStart: (instanceId: string) => void;
  onDragEnd: () => void;
  onInspectCard: (instance: CardInstance) => void;
  onPass: () => void;
}

export function Hand({
  state,
  isLocked = false,
  onDragStart,
  onDragEnd,
  onInspectCard,
  onPass,
}: HandProps) {
  const hand = state.players.human.hand;
  const isHumanTurn =
    state.activePlayer === "human" &&
    state.conjurationPause === null &&
    !isLocked;

  const canHumanPass =
    isHumanTurn && state.phase !== "COMBAT" && state.phase !== "GAME_OVER";

  const hint = (() => {
    if (state.phase === "GAME_OVER") return "Fin";
    if (state.conjurationPause) return "Conjuración";
    if (isLocked) return "Esperando animación...";
    if (state.phase === "COMBAT") return "Combate";
    if (!isHumanTurn) return "Turno IA";
    if (state.phase === "DEPLOY_1") return "Personajes · Clic para info";
    if (state.phase === "RESPONSE") return "Personajes / Trucos · Clic para info";
    return "Trucos · Clic para info";
  })();

  return (
    <div className="cosmic-panel min-w-0 shrink-0 rounded-2xl px-3 py-2">
      <div className="mb-1 flex items-center justify-between px-1 text-xs">
        <span
          className={`font-display font-bold ${
            hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE
              ? "text-amber-300"
              : "text-slate-200"
          }`}
        >
          Mano ({hand.length}/{GAME_CONSTANTS.MAX_HAND_SIZE})
        </span>
        <span className="text-slate-300">{hint}</span>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        {/* Cartas en mano */}
        <div className="min-w-0 flex-1">
          {hand.length === 0 ? (
            <div className="flex h-[164px] items-center justify-center text-xs text-slate-500">
              Sin cartas
            </div>
          ) : (
            <div className="flex gap-2.5 overflow-x-auto pb-1.5 pt-2">
              {hand.map((card) => {
                const playable =
                  !isLocked && canPlayCard(state, "human", card.instanceId);
                return (
                  <HandCard
                    key={card.instanceId}
                    instance={card}
                    playable={playable}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                    onInspect={onInspectCard}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Botón PASAR en la mesa de la mano */}
        <div className="flex shrink-0 items-center border-l border-white/10 pl-3">
          {state.phase === "COMBAT" ? (
            <div className="flex h-[92px] w-[108px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-amber-400/40 bg-amber-500/12 font-display text-xs font-extrabold uppercase tracking-wider text-amber-300">
              <Swords className="h-5 w-5 animate-pulse" />
              <span>Combate</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={!canHumanPass}
              onClick={onPass}
              className={`flex h-[92px] w-[112px] flex-col items-center justify-center gap-1.5 rounded-2xl font-display text-sm font-extrabold uppercase tracking-wider ${
                canHumanPass
                  ? "btn-cosmic cursor-pointer"
                  : "cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500"
              }`}
            >
              <span>{canHumanPass ? "Pasar" : "Turno IA"}</span>
              {canHumanPass && <ArrowRight className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
