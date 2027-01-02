"use client";

import { GAME_CONSTANTS, LANE_CONFIGS } from "@/game/constants";
import {
  getEffectiveAttack,
  getEffectiveHealth,
  ValidTargetsInfo,
} from "@/game/engine";
import {
  BoardUnit,
  CardAccent,
  GameState,
  LaneIndex,
  PlayerId,
  PlayTarget,
} from "@/game/types";
import {
  ArrowRightLeft,
  Droplets,
  Flame,
  Layers,
  Plus,
  Sparkles,
} from "lucide-react";
import { BoardUnitCard } from "./CardView";
import { DrawAnimBatch, DrawOverlay } from "./DrawOverlay";
import { EnvironmentBackdrop } from "./EnvironmentBackdrop";
import {
  ActiveTrickVfx,
  CenterBoardTrickVfx,
  LaneFrostBeamVfx,
  SlotTrickVfx,
} from "./TrickVfx";

export interface CombatAnimState {
  lane: LaneIndex;
  humanAttacking: boolean;
  aiAttacking: boolean;
}

export interface PendingMoveState {
  instanceId: string;
  fromLane: LaneIndex;
}

export interface DyingUnitGhost {
  unit: BoardUnit;
  damageTaken: number;
}

interface BoardProps {
  state: GameState;
  activeCardId: string | null;
  validTargets: ValidTargetsInfo | null;
  combatAnim: CombatAnimState | null;
  pendingMove: PendingMoveState | null;
  pendingJuicioTarget?: boolean;
  dyingUnits: Record<string, DyingUnitGhost>;
  bouncedUnits: Record<string, BoardUnit>;
  deployingUnits: Record<string, boolean>;
  dashedUnits: Record<string, boolean>;
  bonusAttackSlots: Record<string, "up" | "down">;
  conjuringUnits: Record<string, "returning" | "jumping" | "shouting">;
  bastionPendingOffset?: Record<string, number>;
  damagePopups: Record<string, number>;
  activeVfx: ActiveTrickVfx[];
  drawBatch: DrawAnimBatch | null;
  onDropPlay: (instanceId: string, target?: PlayTarget) => void;
  onSelectMoveDestination: (destLane: LaneIndex) => void;
  onSelectJuicioTarget?: (lane: LaneIndex) => void;
  onInspectUnit: (
    unit: BoardUnit,
    effectiveAttack: number,
    effectiveHealth: number
  ) => void;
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
      className={`pointer-events-none absolute left-0.5 top-0.5 z-20 inline-flex items-center gap-0.5 rounded border px-1 py-0 font-display text-[9px] font-extrabold backdrop-blur-sm sm:left-1.5 sm:top-1.5 sm:rounded-lg sm:px-1.5 sm:py-0.5 sm:text-[11px] ${
        maxed
          ? "border-white/10 bg-[#07070e]/75 text-slate-500"
          : "border-cyan-400/45 bg-cyan-950/80 text-cyan-200"
      }`}
    >
      <Droplets
        className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${maxed ? "text-slate-500" : "text-cyan-300"}`}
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
  pendingMove,
  pendingJuicioTarget = false,
  dyingUnits,
  bouncedUnits,
  deployingUnits,
  dashedUnits,
  bonusAttackSlots,
  conjuringUnits,
  bastionPendingOffset = {},
  damagePopups,
  activeVfx,
  drawBatch,
  onDropPlay,
  onSelectMoveDestination,
  onSelectJuicioTarget,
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
    if (validTargets.heroTarget === owner && state.board[owner][lane] === null) {
      return true;
    }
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
    } else if (
      validTargets?.heroTarget === owner &&
      state.board[owner][lane] === null
    ) {
      onDropPlay(droppedId, { hero: owner });
    } else if (isSlotValid(owner, lane)) {
      onDropPlay(droppedId, { owner, lane });
    }
  };

  return (
    <div
      data-drop-board="global"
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
      onClick={() => {
        if (isGlobalTrickActive && activeCardId) {
          onDropPlay(activeCardId);
        }
      }}
      className={`cosmic-card relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg p-1 transition-[border-color,box-shadow] duration-200 ease-out sm:rounded-2xl sm:p-3 ${
        isGlobalTrickActive
          ? "cursor-pointer !border-[#c084fc] shadow-[0_0_36px_rgba(192,132,252,0.32)]"
          : ""
      }`}
    >
      <div className="cosmic-grid opacity-45" aria-hidden="true" />

      {/* VFX globales centrados en medio del mapa (ej. Sobrecarga 🔄 y Ultimates) */}
      {activeVfx
        .filter((v) => v.lane === undefined)
        .map((v) => (
          <CenterBoardTrickVfx key={v.id} cardId={v.cardId} />
        ))}

      {/* Animación de robo de cartas (giro 360° + desplazamiento a mano) */}
      {drawBatch && <DrawOverlay batch={drawBatch} />}

      {isGlobalTrickActive && (
        <div className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center">
          <span className="rounded-full bg-gradient-to-r from-[#6c5ce7] via-[#c084fc] to-[#38bdf8] px-3 py-0.5 font-display text-[11px] font-bold text-white shadow-lg sm:px-3.5 sm:py-1 sm:text-xs">
            Toca o suelta aquí para lanzar
          </span>
        </div>
      )}

      {/* Grid 5 columnas estrictamente simétricas (estilo PvZ Heroes: borde a borde en móvil) */}
      <div className="relative z-10 grid min-h-0 min-w-0 flex-1 grid-cols-5 gap-0.5 sm:gap-2.5">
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
          const isMoveDest = Boolean(pendingMove && !humanUnit);

          return (
            <div
              key={lane}
              data-drop-env={envDropTarget ? String(lane) : undefined}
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
              onClick={(e) => {
                if (envDropTarget && activeCardId) {
                  e.stopPropagation();
                  onDropPlay(activeCardId, { lane });
                }
              }}
              className={`relative flex min-h-0 min-w-0 flex-col rounded-lg border p-1 backdrop-blur-md transition-[box-shadow,border-color] duration-200 sm:rounded-xl sm:p-2 ${laneBg} ${
                isCombatLane
                  ? "ring-2 ring-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.38)]"
                  : ""
              } ${
                envDropTarget
                  ? "cursor-pointer ring-2 ring-[#c084fc] shadow-[0_0_26px_rgba(192,132,252,0.35)]"
                  : ""
              }`}
            >
              {/* Escenario visual del Entorno colocado en Col. 2, 3 o 4 (con animación 1.5s al colocarse) */}
              {activeEnv && (
                <EnvironmentBackdrop
                  key={`${lane}_${activeEnv.cardId}_${activeEnv.placedBy}`}
                  cardId={activeEnv.cardId}
                />
              )}

              {/* Ráfaga vertical celeste con copos al desplegar a Yeti */}
              {activeVfx
                .filter(
                  (v) => v.cardId === "yeti_frost_beam" && v.lane === lane
                )
                .map((v) => (
                  <LaneFrostBeamVfx
                    key={v.id}
                    direction={v.owner === "human" ? "up" : "down"}
                  />
                ))}

              {/* Encabezado limpio con dueño del entorno */}
              <div className="relative z-10 mb-1 flex items-center justify-between gap-0.5 px-0.5 text-[9px] sm:mb-2 sm:gap-1 sm:text-xs">
                {isVolcano ? (
                  <>
                    <span className="inline-flex items-center gap-0.5 font-display font-extrabold text-orange-200 sm:gap-1">
                      <Flame className="h-3 w-3 text-orange-400 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Volcán</span>
                    </span>
                    <span className="font-bold text-orange-300/95 sm:text-[11px]">
                      +1/-1
                    </span>
                  </>
                ) : isLake ? (
                  <>
                    <span className="inline-flex items-center gap-0.5 font-display font-extrabold text-cyan-200 sm:gap-1">
                      <Droplets className="h-3 w-3 text-cyan-400 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Lago</span>
                    </span>
                    <span className="font-bold text-cyan-300/95 sm:text-[11px]">
                      +2
                    </span>
                  </>
                ) : activeEnv ? (
                  <>
                    <span
                      className={`inline-flex items-center gap-0.5 truncate font-display font-extrabold sm:gap-1 ${ENV_LANE_STYLE[activeEnv.accentColor].title}`}
                      title={`${activeEnv.name} (${activeEnv.scope === "NEUTRAL" ? "Neutro" : activeEnv.placedBy === "human" ? "Tuyo" : "IA"})`}
                    >
                      <Layers className="hidden h-3.5 w-3.5 shrink-0 sm:inline" />
                      <span className="truncate">{activeEnv.shortLabel}</span>
                    </span>
                    {activeEnv.scope === "ALLY" && (
                      <span
                        className={`shrink-0 rounded px-1 py-0.5 text-[8px] font-bold sm:px-1.5 sm:text-[11px] ${
                          activeEnv.placedBy === "human"
                            ? "bg-cyan-500/20 text-cyan-200"
                            : "bg-rose-500/20 text-rose-200"
                        }`}
                      >
                        {activeEnv.placedBy === "human" ? "Tú" : "IA"}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="mx-auto font-display text-[10px] font-bold text-slate-400 sm:text-xs">
                    {envDropTarget ? "Entorno" : lane + 1}
                  </span>
                )}
              </div>

              {/* Fila superior: IA (personaje libre sobre el carril) */}
              <div
                data-drop-slot={`ai_${lane}`}
                onDragOver={(e) => handleDragOver(e, "ai", lane)}
                onDrop={(e) => handleDrop(e, "ai", lane)}
                onClick={(e) => {
                  if (pendingJuicioTarget && aiUnit && onSelectJuicioTarget) {
                    e.stopPropagation();
                    onSelectJuicioTarget(lane);
                  } else if (aiSlotValid && !isGlobalTrickActive && activeCardId) {
                    e.stopPropagation();
                    onDropPlay(activeCardId, { owner: "ai", lane });
                  }
                }}
                className={`relative z-10 flex min-h-[82px] min-w-0 flex-1 items-center justify-center rounded-lg p-0.5 transition-[border-color,background-color] duration-150 sm:min-h-[142px] sm:rounded-xl sm:p-1 ${
                  pendingJuicioTarget && aiUnit
                    ? "cursor-pointer border-2 border-dashed border-[#c084fc] bg-[#6c5ce7]/25 shadow-[inset_0_0_24px_rgba(192,132,252,0.35)]"
                    : aiSlotValid && !isGlobalTrickActive
                      ? "cursor-pointer border border-dashed border-rose-400 bg-rose-500/20"
                      : "bg-[#07070e]/20"
                }`}
              >
                {activeVfx
                  .filter((v) => v.owner === "ai" && v.lane === lane)
                  .map((v) => (
                    <SlotTrickVfx key={v.id} cardId={v.cardId} />
                  ))}

                {aiUnit ? (
                  <>
                    <BoardUnitCard
                      key={aiUnit.instanceId}
                      unit={aiUnit}
                      effectiveAttack={getEffectiveAttack(state, aiUnit)}
                      effectiveHealth={Math.max(
                        0,
                        getEffectiveHealth(state, aiUnit) -
                          (bastionPendingOffset[aiUnit.instanceId] ?? 0)
                      )}
                      isTargeted={
                        (aiSlotValid && !isGlobalTrickActive) ||
                        pendingJuicioTarget
                      }
                      isCombatActive={isCombatLane}
                      isDeploying={Boolean(deployingUnits[aiUnit.instanceId])}
                      isDashIn={Boolean(dashedUnits[aiUnit.instanceId])}
                      conjureStage={conjuringUnits[`ai_${lane}`] ?? null}
                      attackDirection={
                        bonusAttackSlots[`ai_${lane}`] ??
                        (isAnimLane && combatAnim?.aiAttacking ? "down" : null)
                      }
                      damagePopup={damagePopups[`ai_${lane}`] ?? null}
                      onInspect={() => {
                        if (pendingJuicioTarget && onSelectJuicioTarget) {
                          onSelectJuicioTarget(lane);
                        } else {
                          onInspectUnit(
                            aiUnit,
                            getEffectiveAttack(state, aiUnit),
                            getEffectiveHealth(state, aiUnit)
                          );
                        }
                      }}
                    />
                    {isLake && <LakeCounter count={aiUnit.lakeHealCount} />}
                  </>
                ) : bouncedUnits[`ai_${lane}`] ? (
                  <BoardUnitCard
                    key={`bounce_${bouncedUnits[`ai_${lane}`].instanceId}`}
                    unit={bouncedUnits[`ai_${lane}`]}
                    isBouncing
                  />
                ) : dyingUnits[`ai_${lane}`] ? (
                  <BoardUnitCard
                    key={`dead_${dyingUnits[`ai_${lane}`].unit.instanceId}`}
                    unit={dyingUnits[`ai_${lane}`].unit}
                    damagePopup={dyingUnits[`ai_${lane}`].damageTaken}
                    isDying
                  />
                ) : null}
              </div>

              {/* Separador central con destello de impacto en combate */}
              <div className="relative z-10 my-1 flex items-center justify-center sm:my-1.5">
                <div
                  className={`h-px w-full ${
                    isCombatLane ? "bg-amber-400/80" : "bg-white/10"
                  }`}
                />
                {isAnimLane &&
                  (combatAnim?.aiAttacking || combatAnim?.humanAttacking) && (
                    <Sparkles className="animate-strike-flash pointer-events-none absolute h-5 w-5 text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)] sm:h-6 sm:w-6" />
                  )}
              </div>

              {/* Fila inferior: Jugador humano (personaje libre sobre el carril) */}
              <div
                data-drop-slot={`human_${lane}`}
                onDragOver={(e) => handleDragOver(e, "human", lane)}
                onDrop={(e) => handleDrop(e, "human", lane)}
                onClick={(e) => {
                  if (isMoveDest) {
                    e.stopPropagation();
                    onSelectMoveDestination(lane);
                  } else if (
                    humanSlotValid &&
                    !isGlobalTrickActive &&
                    activeCardId
                  ) {
                    e.stopPropagation();
                    onDropPlay(activeCardId, { owner: "human", lane });
                  }
                }}
                className={`relative z-10 flex min-h-[82px] min-w-0 flex-1 items-center justify-center rounded-lg p-0.5 transition-[border-color,background-color,box-shadow] duration-150 sm:min-h-[142px] sm:rounded-xl sm:p-1 ${
                  isMoveDest
                    ? "cursor-pointer border border-dashed border-[#c084fc] bg-[#6c5ce7]/20 shadow-[inset_0_0_20px_rgba(192,132,252,0.28)]"
                    : humanSlotValid && !isGlobalTrickActive
                      ? "cursor-pointer border border-dashed border-[#38bdf8] bg-[#38bdf8]/15 shadow-[inset_0_0_18px_rgba(56,189,248,0.2)]"
                      : "bg-[#07070e]/20"
                }`}
              >
                {activeVfx
                  .filter((v) => v.owner === "human" && v.lane === lane)
                  .map((v) => (
                    <SlotTrickVfx key={v.id} cardId={v.cardId} />
                  ))}

                {humanUnit ? (
                  <>
                    <BoardUnitCard
                      key={humanUnit.instanceId}
                      unit={humanUnit}
                      effectiveAttack={getEffectiveAttack(state, humanUnit)}
                      effectiveHealth={Math.max(
                        0,
                        getEffectiveHealth(state, humanUnit) -
                          (bastionPendingOffset[humanUnit.instanceId] ?? 0)
                      )}
                      isTargeted={
                        (humanSlotValid && !isGlobalTrickActive) ||
                        pendingMove?.fromLane === lane
                      }
                      isCombatActive={isCombatLane}
                      isDeploying={Boolean(deployingUnits[humanUnit.instanceId])}
                      isDashIn={Boolean(dashedUnits[humanUnit.instanceId])}
                      conjureStage={conjuringUnits[`human_${lane}`] ?? null}
                      attackDirection={
                        bonusAttackSlots[`human_${lane}`] ??
                        (isAnimLane && combatAnim?.humanAttacking ? "up" : null)
                      }
                      damagePopup={damagePopups[`human_${lane}`] ?? null}
                      onInspect={() =>
                        onInspectUnit(
                          humanUnit,
                          getEffectiveAttack(state, humanUnit),
                          getEffectiveHealth(state, humanUnit)
                        )
                      }
                    />
                    {isLake && <LakeCounter count={humanUnit.lakeHealCount} />}
                  </>
                ) : bouncedUnits[`human_${lane}`] ? (
                  <BoardUnitCard
                    key={`bounce_${bouncedUnits[`human_${lane}`].instanceId}`}
                    unit={bouncedUnits[`human_${lane}`]}
                    isBouncing
                  />
                ) : dyingUnits[`human_${lane}`] ? (
                  <BoardUnitCard
                    key={`dead_${dyingUnits[`human_${lane}`].unit.instanceId}`}
                    unit={dyingUnits[`human_${lane}`].unit}
                    damagePopup={dyingUnits[`human_${lane}`].damageTaken}
                    isDying
                  />
                ) : isMoveDest ? (
                  <div className="flex flex-col items-center gap-1 text-[#e9d5ff]">
                    <ArrowRightLeft className="h-5 w-5" />
                    <span className="font-display text-[10px] font-bold uppercase">
                      Mover aquí
                    </span>
                  </div>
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
