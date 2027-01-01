"use client";

import { canPlayCard } from "@/game/engine";
import { CardInstance, GameState } from "@/game/types";
import { HandCard } from "./CardView";

interface HandProps {
  state: GameState;
  onDragStart: (instanceId: string) => void;
  onDragEnd: () => void;
  onInspectCard: (instance: CardInstance) => void;
}

export function Hand({
  state,
  onDragStart,
  onDragEnd,
  onInspectCard,
}: HandProps) {
  const hand = state.players.human.hand;
  const isHumanTurn =
    state.activePlayer === "human" && state.conjurationPause === null;

  const hint = (() => {
    if (state.phase === "GAME_OVER") return "Fin";
    if (state.conjurationPause) return "Conjuración";
    if (state.phase === "COMBAT") return "Combate";
    if (!isHumanTurn) return "Turno IA";
    if (state.phase === "DEPLOY_1") return "Arrastra Personajes · Clic para ver info";
    if (state.phase === "RESPONSE") return "Arrastra Personajes/Trucos · Clic para ver info";
    return "Arrastra Trucos · Clic para ver info";
  })();

  return (
    <div className="cosmic-panel rounded-2xl px-3 py-2">
      <div className="mb-1 flex items-center justify-between px-1 text-[11px]">
        <span className="font-display font-bold text-slate-300">
          Mano ({hand.length})
        </span>
        <span className="text-slate-400">{hint}</span>
      </div>

      {hand.length === 0 ? (
        <div className="flex h-[156px] items-center justify-center text-xs text-slate-500">
          Sin cartas
        </div>
      ) : (
        <div className="flex gap-2.5 overflow-x-auto pb-1 pt-2">
          {hand.map((card) => {
            const playable = canPlayCard(state, "human", card.instanceId);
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
  );
}
