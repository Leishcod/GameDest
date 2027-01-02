"use client";

import { GAME_CONSTANTS } from "@/game/constants";
import { canPlayCard } from "@/game/engine";
import { CardInstance, GameState } from "@/game/types";
import { ArrowRight, Swords } from "lucide-react";
import { HandCard } from "./CardView";

interface HandProps {
  state: GameState;
  isLocked?: boolean;
  selectedCardId?: string | null;
  onSelectCard?: (instance: CardInstance) => void;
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
  selectedCardId = null,
  onSelectCard,
  onDragStart,
  onDragEnd,
  onTouchDragStart,
  onTouchDragMove,
  onTouchDragEnd,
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
    <div className="cosmic-panel min-w-0 shrink-0 rounded-xl px-1.5 py-1.5 sm:rounded-2xl sm:px-3 sm:py-2">
      {/* Cabecera: en móvil integra el botón PASAR estilo PvZ Heroes para que la mano ocupe el 100% del ancho */}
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
        <span className="hidden truncate text-slate-300 sm:inline">
          {selectedCardId ? "Toca una línea o la carta para info" : hint}
        </span>

        {/* Botón PASAR compacto arriba de la mano en móvil (libera 100% del ancho para las cartas) */}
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
              <span>{canHumanPass ? "Pasar" : "Turno IA"}</span>
              {canHumanPass && <ArrowRight className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>

      <div className="flex min-w-0 items-center sm:gap-3">
        {/* Cartas en mano: en celular siempre reserva el alto fijo de 2 filas (4×2) para que el tablero nunca salte */}
        <div className="min-w-0 flex-1">
          {hand.length === 0 ? (
            <div className="flex h-[154px] items-center justify-center text-xs text-slate-500 sm:h-[164px]">
              Sin cartas
            </div>
          ) : (
            <div className="grid h-[154px] grid-cols-4 grid-rows-2 content-start gap-1 pb-0.5 pt-0.5 sm:flex sm:h-auto sm:items-end sm:justify-start sm:gap-2.5 sm:overflow-x-auto sm:pb-1.5 sm:pt-2">
              {hand.map((card) => {
                const playable =
                  !isLocked && canPlayCard(state, "human", card.instanceId);
                const isSelected = selectedCardId === card.instanceId;
                return (
                  <HandCard
                    key={card.instanceId}
                    instance={card}
                    playable={playable}
                    selected={isSelected}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                    onTouchDragStart={onTouchDragStart}
                    onTouchDragMove={onTouchDragMove}
                    onTouchDragEnd={onTouchDragEnd}
                    onInspect={(inst) => {
                      if (playable && onSelectCard && !isSelected) {
                        onSelectCard(inst);
                      } else {
                        onInspectCard(inst);
                      }
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Botón PASAR lateral en desktop (sm+) */}
        <div className="hidden shrink-0 items-center border-l border-white/10 pl-3 sm:flex">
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
