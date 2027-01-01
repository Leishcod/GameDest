"use client";

import { GAME_CONSTANTS, LANE_CONFIGS } from "@/game/constants";
import { getEffectiveAttack, ValidTargetsInfo } from "@/game/engine";
import {
  BoardUnit,
  CardAccent,
  GameState,
  LaneIndex,
  PlayerId,
  PlayTarget,
} from "@/game/types";
import { Droplets, Flame, Layers, Plus } from "lucide-react";
import { BoardUnitCard } from "./CardView";

export interface CombatAnimState {
  lane: LaneIndex;
  humanAttacking: boolean;
  aiAttacking: boolean;
}

interface BoardProps {
  state: GameState;
  activeCardId: string | null;
  validTargets: ValidTargetsInfo | null;
  combatAnim: CombatAnimState | null;
  onDropPlay: (instanceId: string, target?: PlayTarget) => void;
  onInspectUnit: (unit: BoardUnit, effectiveAttack: number) => void;
}

const ENV_LANE_STYLE: Record<
  CardAccent,
  { bg: string; title: string; label: string }
> = {
  amber: {
    bg: "border-amber-400/50 bg-gradient-to-b from-amber-950/45 via-orange-950/25 to-amber-950/45",
    title: "text-amber-200",
    label: "text-amber-300/90",
  },
  crimson: {
    bg: "border-rose-400/50 bg-gradient-to-b from-rose-950/45 via-red-950/25 to-rose-950/45",
    title: "text-rose-200",
    label: "text-rose-300/90",
  },
  cyan: {
    bg: "border-cyan-400/50 bg-gradient-to-b from-cyan-950/45 via-sky-950/25 to-cyan-950/45",
    title: "text-cyan-200",
    label: "text-cyan-300/90",
  },
  emerald: {
    bg: "border-emerald-400/50 bg-gradient-to-b from-emerald-950/45 via-teal-950/25 to-emerald-950/45",
    title: "text-emerald-200",
    label: "text-emerald-300/90",
  },
  violet: {
    bg: "border-[#c084fc]/55 bg-gradient-to-b from-[#3b1f6e]/45 via-[#1e123b]/30 to-[#3b1f6e]/45",
    title: "text-[#e9d5ff]",
    label: "text-[#c4b5fd]",
  },
  slate: {
    bg: "border-slate-400/45 bg-slate-900/60",
    title: "text-slate-200",
    label: "text-slate-400",
  },
};

function LakeCounter({ count }: { count: number }) {
  const max = GAME_CONSTANTS.HEALING_LAKE_MAX_TRIGGERS;
  const maxed = count >= max;
  return (
    <div
      title={`Beneficio del Lago Curativo: ${count} de ${max} veces`}
      className={`flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-1.5 py-2 font-display text-[11px] font-extrabold ${
        maxed
          ? "border-white/10 bg-white/[0.04] text-slate-500"
          : "border-cyan-400/40 bg-cyan-500/15 text-cyan-200"
      }`}
    >
      <Droplets
        className={`h-3.5 w-3.5 ${maxed ? "text-slate-500" : "text-cyan-300"}`}
      />
      <span>
        {count}/{max}
      </span>
    </div>
  );
}

export function Board({
  state,
  activeCardId,
  validTargets,
  combatAnim,
  onDropPlay,
  onInspectUnit,
}: BoardProps) {
  const isGlobalTrickActive = Boolean(
    activeCardId && validTargets?.canPlay && validTargets.anyBoardDrop
  );

  const isCentralLaneValid = (lane: LaneIndex) => {
    if (!activeCardId || !validTargets?.canPlay) return false;
    return validTargets.centralLanes.includes(lane);
  };

  const isSlotValid = (owner: PlayerId, lane: LaneIndex) => {
    if (!activeCardId || !validTargets?.canPlay) return false;
    if (validTargets.anyBoardDrop) return true;
    if (validTargets.centralLanes.includes(lane)) return true;
    return validTargets.slots.some(
      (s) => s.owner === owner && s.lane === lane
    );
  };

  const handleDragOver = (
    e: React.DragEvent,
    owner: PlayerId,
    lane: LaneIndex
  ) => {
    if (isSlotValid(owner, lane)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
    }
  };

  const handleDrop = (
    e: React.DragEvent,
    owner: PlayerId,
    lane: LaneIndex
  ) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData("text/plain") || activeCardId;
    if (!droppedId) return;
    if (isGlobalTrickActive) {
      onDropPlay(droppedId);
    } else if (isCentralLaneValid(lane)) {
      onDropPlay(droppedId, { lane });
    } else if (isSlotValid(owner, lane)) {
      onDropPlay(droppedId, { owner, lane });
    }
  };

  return (
    <div
      onDragOver={(e) => {
        if (isGlobalTrickActive) {
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
        }
      }}
      onDrop={(e) => {
        if (isGlobalTrickActive) {
          e.preventDefault();
          const droppedId = e.dataTransfer.getData("text/plain") || activeCardId;
          if (droppedId) onDropPlay(droppedId);
        }
      }}
      className={`cosmic-card relative flex flex-1 flex-col p-3 transition-[border-color,box-shadow] duration-200 ease-out ${
        isGlobalTrickActive
          ? "!border-[#c084fc] shadow-[0_0_36px_rgba(192,132,252,0.32)]"
          : ""
      }`}
    >
      <div className="cosmic-grid opacity-45" aria-hidden="true" />

      {isGlobalTrickActive && (
        <div className="pointer-events-none absolute inset-x-0 top-2.5 z-20 flex justify-center">
          <span className="rounded-full bg-gradient-to-r from-[#6c5ce7] via-[#c084fc] to-[#38bdf8] px-3.5 py-1 font-display text-xs font-bold text-white shadow-lg">
            Suelta aquí para lanzar
          </span>
        </div>
      )}

      {/* Grid 5 columnas amplio */}
      <div className="relative z-10 grid flex-1 grid-cols-5 gap-3">
        {LANE_CONFIGS.map((laneCfg) => {
          const lane = laneCfg.index as LaneIndex;
          const aiUnit = state.board.ai[lane];
          const humanUnit = state.board.human[lane];
          const activeEnv = state.laneEnvironments[lane];

          const isAnimLane = combatAnim?.lane === lane;
          const isCombatLane =
            state.phase === "COMBAT" &&
            (isAnimLane || state.combat.activeLane === lane);

          const isVolcano = laneCfg.environment === "VOLCANO";
          const isLake = laneCfg.environment === "HEALING_LAKE";
          const envDropTarget = isCentralLaneValid(lane);

          const laneBg = isVolcano
            ? "lane-volcano border-orange-400/50 bg-gradient-to-b from-orange-950/55 via-rose-950/30 to-orange-950/55"
            : isLake
              ? "lane-lake border-cyan-400/50 bg-gradient-to-b from-cyan-950/55 via-emerald-950/30 to-cyan-950/55"
              : activeEnv
                ? ENV_LANE_STYLE[activeEnv.accentColor].bg
                : "border-white/10 bg-[#100f1c]/65";

          const aiSlotValid = isSlotValid("ai", lane) && !envDropTarget;
          const humanSlotValid = isSlotValid("human", lane) && !envDropTarget;

          return (
            <div
              key={lane}
              onDragOver={(e) => {
                if (envDropTarget) {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                }
              }}
              onDrop={(e) => {
                if (envDropTarget) {
                  e.preventDefault();
                  const droppedId =
                    e.dataTransfer.getData("text/plain") || activeCardId;
                  if (droppedId) onDropPlay(droppedId, { lane });
                }
              }}
              className={`flex flex-col rounded-xl border p-2.5 backdrop-blur-md transition-[box-shadow,border-color] duration-200 ${laneBg} ${
                isCombatLane
                  ? "ring-2 ring-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.38)]"
                  : ""
              } ${
                envDropTarget
                  ? "ring-2 ring-[#c084fc] shadow-[0_0_26px_rgba(192,132,252,0.35)]"
                  : ""
              }`}
            >
              {/* Encabezado limpio */}
              <div className="mb-2 flex items-center justify-between gap-1 px-0.5 text-[11px]">
                {isVolcano ? (
                  <>
                    <span className="inline-flex items-center gap-1 font-display font-extrabold text-orange-200">
                      <Flame className="h-3.5 w-3.5 text-orange-400" />
                      Volcán
                    </span>
                    <span className="text-[10px] font-semibold text-orange-300/90">
                      +1/-1
                    </span>
                  </>
                ) : isLake ? (
                  <>
                    <span className="inline-flex items-center gap-1 font-display font-extrabold text-cyan-200">
                      <Droplets className="h-3.5 w-3.5 text-cyan-400" />
                      Lago
                    </span>
                    <span className="text-[10px] font-semibold text-cyan-300/90">
                      +2 HP (×3)
                    </span>
                  </>
                ) : activeEnv ? (
                  <>
                    <span
                      className={`inline-flex items-center gap-1 truncate font-display font-extrabold ${ENV_LANE_STYLE[activeEnv.accentColor].title}`}
                      title={activeEnv.name}
                    >
                      <Layers className="h-3 w-3 shrink-0" />
                      <span className="truncate">{activeEnv.name}</span>
                    </span>
                    <span
                      className={`shrink-0 text-[10px] font-semibold ${ENV_LANE_STYLE[activeEnv.accentColor].label}`}
                    >
                      {activeEnv.shortLabel}
                    </span>
                  </>
                ) : (
                  <span className="mx-auto font-display text-[11px] font-semibold text-slate-500">
                    {envDropTarget ? "Colocar entorno" : lane + 1}
                  </span>
                )}
              </div>

              {/* Fila superior: IA */}
              <div
                onDragOver={(e) => handleDragOver(e, "ai", lane)}
                onDrop={(e) => handleDrop(e, "ai", lane)}
                className={`flex min-h-[144px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-dashed p-1.5 transition-[border-color,background-color] duration-150 ${
                  aiSlotValid && !isGlobalTrickActive
                    ? "border-rose-400 bg-rose-500/20"
                    : "border-white/10 bg-[#07070e]/40"
                }`}
              >
                {aiUnit && (
                  <>
                    <BoardUnitCard
                      key={aiUnit.instanceId}
                      unit={aiUnit}
                      effectiveAttack={getEffectiveAttack(state, aiUnit)}
                      isTargeted={aiSlotValid && !isGlobalTrickActive}
                      isCombatActive={isCombatLane}
                      attackDirection={
                        isAnimLane && combatAnim?.aiAttacking ? "down" : null
                      }
                      onInspect={() =>
                        onInspectUnit(aiUnit, getEffectiveAttack(state, aiUnit))
                      }
                    />
                    {isLake && <LakeCounter count={aiUnit.lakeHealCount} />}
                  </>
                )}
              </div>

              {/* Separador sutil */}
              <div
                className={`my-2 h-px w-full ${
                  isCombatLane ? "bg-amber-400/70" : "bg-white/10"
                }`}
              />

              {/* Fila inferior: Jugador humano */}
              <div
                onDragOver={(e) => handleDragOver(e, "human", lane)}
                onDrop={(e) => handleDrop(e, "human", lane)}
                className={`flex min-h-[144px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-dashed p-1.5 transition-[border-color,background-color,box-shadow] duration-150 ${
                  humanSlotValid && !isGlobalTrickActive
                    ? "border-[#38bdf8] bg-[#38bdf8]/15 shadow-[inset_0_0_18px_rgba(56,189,248,0.2)]"
                    : "border-white/10 bg-[#07070e]/40"
                }`}
              >
                {humanUnit ? (
                  <>
                    <BoardUnitCard
                      key={humanUnit.instanceId}
                      unit={humanUnit}
                      effectiveAttack={getEffectiveAttack(state, humanUnit)}
                      isTargeted={humanSlotValid && !isGlobalTrickActive}
                      isCombatActive={isCombatLane}
                      attackDirection={
                        isAnimLane && combatAnim?.humanAttacking ? "up" : null
                      }
                      onInspect={() =>
                        onInspectUnit(
                          humanUnit,
                          getEffectiveAttack(state, humanUnit)
                        )
                      }
                    />
                    {isLake && <LakeCounter count={humanUnit.lakeHealCount} />}
                  </>
                ) : humanSlotValid && !isGlobalTrickActive ? (
                  <Plus className="h-5 w-5 text-[#38bdf8]" />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
