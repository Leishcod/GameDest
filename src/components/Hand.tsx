"use client";

import { GAME_CONSTANTS } from "@/game/constants";
import { canPlayCard } from "@/game/engine";
import { CardInstance, GameState } from "@/game/types";
import { ArrowRight, Swords } from "lucide-react";
import { HandCard } from "./CardView";

interface HandProps {
  state: GameState;
  isLocked?: boolean;
  isOnline?: boolean;
  hiddenCardIds?: string[];
  onDragStart: (instanceId: string) => void;
  onDragEnd: () => void;
  onTouchDragStart?: (instance: CardInstance, x: number, y: number) => void;
  onTouchDragMove?: (x: number, y: number) => void;
  onTouchDragEnd?: (x: number, y: number) => void;
  onInspectCard: (instance: CardInstance) => void;
  onPass: () => void;
}

export function Hand({
  state,
  isLocked = false,
  isOnline = false,
  hiddenCardIds = [],
  onDragStart,
  onDragEnd,
  onTouchDragStart,
  onTouchDragMove,
  onTouchDragEnd,
  onInspectCard,
  onPass,
}: HandProps) {
  const hand =
    hiddenCardIds.length > 0
      ? state.players.human.hand.filter(
          (c) => !hiddenCardIds.includes(c.instanceId)
        )
      : state.players.human.hand;
  const isHumanTurn =
    state.activePlayer === "human" &&
    state.conjurationPause === null &&
    !isLocked;

  const canHumanPass =
    isHumanTurn && state.phase !== "COMBAT" && state.phase !== "GAME_OVER";

  return (
    <div className="cosmic-panel min-w-0 shrink-0 rounded-xl px-1.5 py-1.5 sm:rounded-2xl sm:px-2.5 sm:py-2">
      {/* Cabecera: en móvil integra el botón PASAR; en PC queda limpia solo con el contador de mano */}
      <div className="mb-1 flex items-center justify-between gap-2 px-1 text-[11px] sm:text-xs">
        <span
          className={`font-display font-bold ${
            hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE
              ? "text-amber-300"
              : "text-slate-200"
          }`}
        >
          Mano ({hand.length}/{GAME_CONSTANTS.MAX_HAND_SIZE})
        </span>

        {/* Botón PASAR compacto arriba de la mano en móvil */}
        <div className="sm:hidden">
          {state.phase === "COMBAT" ? (
            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-display text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              <Swords className="h-3 w-3 animate-pulse" />
              Combate
            </span>
          ) : (
            <button
              type="button"
              disabled={!canHumanPass}
              onClick={onPass}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider ${
                canHumanPass
                  ? "btn-cosmic cursor-pointer"
                  : "cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500"
              }`}
            >
              <span>
                {canHumanPass
                  ? "Pasar"
                  : isOnline
                    ? "Turno Rival"
                    : "Turno IA"}
              </span>
              {canHumanPass && <ArrowRight className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>

      {/* Cartas en mano: en móvil 5×2 fijo; en PC 10 cartas compactas en una sola fila sin barra lateral */}
      <div className="min-w-0">
        {hand.length === 0 ? (
          <div className="flex h-[154px] items-center justify-center text-xs text-slate-500 sm:h-[138px]">
            Sin cartas
          </div>
        ) : (
          <div className="grid h-[154px] grid-cols-5 grid-rows-2 content-start gap-1 pb-0.5 pt-0.5 sm:flex sm:h-auto sm:items-end sm:justify-start sm:gap-1.5 sm:overflow-x-auto sm:pb-1 sm:pt-1.5">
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
                  onTouchDragStart={onTouchDragStart}
                  onTouchDragMove={onTouchDragMove}
                  onTouchDragEnd={onTouchDragEnd}
                  onInspect={onInspectCard}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
