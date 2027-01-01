"use client";

import { chooseNextAIAction } from "@/game/ai";
import { GAME_CONSTANTS } from "@/game/constants";
import {
  applyGameAction,
  createInitialGameState,
  getValidDropTargets,
} from "@/game/engine";
import {
  BoardUnit,
  ConjurationChoice,
  GameState,
  LaneIndex,
  LogTone,
  PlayerId,
  PlayTarget,
  TurnPhase,
} from "@/game/types";
import { RotateCcw, ScrollText, ShieldAlert, Trophy } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Board,
  CombatAnimState,
  DyingUnitGhost,
  PendingMoveState,
} from "./Board";
import {
  CardInspectorModal,
  InspectedCardTarget,
} from "./CardInspectorModal";
import { ConjurationModal } from "./ConjurationModal";
import { Hand } from "./Hand";
import { HealthBar } from "./HealthBar";
import { StartScreen } from "./StartScreen";

interface MatchConfig {
  firstPlayer: PlayerId;
  humanUltimateId: string;
  aiUltimateId: string;
}

const PHASE_STEPS: Array<{ id: TurnPhase; label: string }> = [
  { id: "DEPLOY_1", label: "Despliegue" },
  { id: "RESPONSE", label: "Respuesta" },
  { id: "TRICK_CLOSE", label: "Trucos" },
  { id: "COMBAT", label: "Combate" },
];

const LOG_TONE_CLASS: Record<LogTone, string> = {
  info: "text-slate-300 border-[#a29bfe]/35",
  volcano: "text-orange-200 border-orange-400/70 bg-orange-500/10",
  lake: "text-cyan-200 border-cyan-400/70 bg-cyan-500/10",
  combat: "text-rose-200 border-rose-400/50",
  threshold: "text-amber-200 border-amber-400 bg-amber-500/12 font-semibold",
  trick: "text-[#e9d5ff] border-[#c084fc]/60",
  victory: "text-emerald-200 border-emerald-400 bg-emerald-500/15 font-bold",
};

export function GameClient() {
  const [matchConfig, setMatchConfig] = useState<MatchConfig | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [inspected, setInspected] = useState<InspectedCardTarget | null>(null);
  const [combatAnim, setCombatAnim] = useState<CombatAnimState | null>(null);
  const [pendingMove, setPendingMove] = useState<PendingMoveState | null>(null);
  const [hitHero, setHitHero] = useState<PlayerId | null>(null);
  const [dyingUnits, setDyingUnits] = useState<Record<string, DyingUnitGhost>>(
    {}
  );
  const [damagePopups, setDamagePopups] = useState<Record<string, number>>({});

  const prevBoardRef = useRef<Record<PlayerId, (BoardUnit | null)[]>>({
    human: [null, null, null, null, null],
    ai: [null, null, null, null, null],
  });

  const prevHpRef = useRef<{ human: number; ai: number }>({
    human: GAME_CONSTANTS.INITIAL_HP,
    ai: GAME_CONSTANTS.INITIAL_HP,
  });

  const validTargets = useMemo(() => {
    if (!state || !draggedCardId) return null;
    return getValidDropTargets(state, "human", draggedCardId);
  }, [state, draggedCardId]);

  // Detectar daño recibido por héroes para animar sacudida en HealthBar
  useEffect(() => {
    if (!state) return;
    const prev = prevHpRef.current;
    let damaged: PlayerId | null = null;
    if (state.players.human.hp < prev.human) damaged = "human";
    else if (state.players.ai.hp < prev.ai) damaged = "ai";

    prevHpRef.current = {
      human: state.players.human.hp,
      ai: state.players.ai.hp,
    };

    if (damaged) {
      setHitHero(damaged);
      const t = setTimeout(() => setHitHero(null), 400);
      return () => clearTimeout(t);
    }
  }, [state]);

  // Detectar daño y muerte de unidades en el tablero para animarlos en tiempo real
  useEffect(() => {
    if (!state) {
      prevBoardRef.current = {
        human: [null, null, null, null, null],
        ai: [null, null, null, null, null],
      };
      return;
    }

    const prevBoard = prevBoardRef.current;
    const newDeaths: Record<string, DyingUnitGhost> = {};
    const newHits: Record<string, number> = {};

    for (const pid of ["human", "ai"] as PlayerId[]) {
      for (let lane = 0; lane < GAME_CONSTANTS.BOARD_COLUMNS; lane++) {
        const prevUnit = prevBoard[pid][lane];
        const currUnit = state.board[pid][lane];
        const key = `${pid}_${lane}`;

        if (prevUnit && !currUnit) {
          // Verificar que no fue movida por Furtivador a otro carril
          const movedElsewhere = state.board[pid].some(
            (u) => u && u.instanceId === prevUnit.instanceId
          );
          if (!movedElsewhere) {
            newDeaths[key] = {
              unit: prevUnit,
              damageTaken: Math.max(1, prevUnit.health),
            };
          }
        } else if (
          prevUnit &&
          currUnit &&
          prevUnit.instanceId === currUnit.instanceId &&
          currUnit.health < prevUnit.health
        ) {
          newHits[key] = prevUnit.health - currUnit.health;
        }
      }
    }

    prevBoardRef.current = {
      human: state.board.human.map((u) => (u ? { ...u } : null)),
      ai: state.board.ai.map((u) => (u ? { ...u } : null)),
    };

    const deathKeys = Object.keys(newDeaths);
    const hitKeys = Object.keys(newHits);

    if (deathKeys.length > 0) {
      setDyingUnits((prev) => ({ ...prev, ...newDeaths }));
      setTimeout(() => {
        setDyingUnits((prev) => {
          const copy = { ...prev };
          for (const k of deathKeys) delete copy[k];
          return copy;
        });
      }, 560);
    }

    if (hitKeys.length > 0) {
      setDamagePopups((prev) => ({ ...prev, ...newHits }));
      setTimeout(() => {
        setDamagePopups((prev) => {
          const copy = { ...prev };
          for (const k of hitKeys) delete copy[k];
          return copy;
        });
      }, 680);
    }
  }, [state]);

  const handleStartGame = (config: MatchConfig) => {
    setMatchConfig(config);
    setState(createInitialGameState(config));
    setDraggedCardId(null);
    setInspected(null);
    setCombatAnim(null);
    prevHpRef.current = {
      human: GAME_CONSTANTS.INITIAL_HP,
      ai: GAME_CONSTANTS.INITIAL_HP,
    };
  };

  const handleRematch = () => {
    if (!matchConfig) return;
    setState(createInitialGameState(matchConfig));
    setDraggedCardId(null);
    setInspected(null);
    setCombatAnim(null);
    prevHpRef.current = {
      human: GAME_CONSTANTS.INITIAL_HP,
      ai: GAME_CONSTANTS.INITIAL_HP,
    };
  };

  const handleBackToSetup = () => {
    setState(null);
    setDraggedCardId(null);
    setInspected(null);
    setCombatAnim(null);
  };

  // Turnos de la IA (con pausa legible entre cartas)
  useEffect(() => {
    if (!state || state.phase === "GAME_OVER") return;

    if (state.conjurationPause?.playerId === "ai") {
      const timer = setTimeout(() => {
        const action = chooseNextAIAction(state);
        if (action) {
          setState((prev) => (prev ? applyGameAction(prev, action) : prev));
        }
      }, 1000);
      return () => clearTimeout(timer);
    }

    if (state.conjurationPause !== null) return;

    if (state.activePlayer === "ai") {
      const timer = setTimeout(() => {
        const action = chooseNextAIAction(state);
        if (action) {
          setState((prev) => (prev ? applyGameAction(prev, action) : prev));
        }
      }, 750);
      return () => clearTimeout(timer);
    }
  }, [state]);

  // Combate lento línea por línea (Col. 1 → Col. 5) con animación de embestida
  useEffect(() => {
    if (!state) return;
    if (state.phase !== "COMBAT" || state.conjurationPause !== null) {
      setCombatAnim(null);
      return;
    }

    // 1) Efecto inicial de Volcán y entornos de inicio de combate
    if (!state.combat.volcanoApplied) {
      const timer = setTimeout(() => {
        setState((prev) =>
          prev ? applyGameAction(prev, { type: "STEP_COMBAT" }) : prev
        );
      }, 650);
      return () => clearTimeout(timer);
    }

    // 2) Buscar siguiente carril activo (Col. 1 → Col. 5)
    let nextActiveLane: LaneIndex | null = null;
    for (
      let i = state.combat.nextLane;
      i < GAME_CONSTANTS.BOARD_COLUMNS;
      i++
    ) {
      if (state.board.human[i] || state.board.ai[i]) {
        nextActiveLane = i as LaneIndex;
        break;
      }
    }

    if (nextActiveLane !== null) {
      const lane = nextActiveLane;
      const humanUnit = state.board.human[lane];
      const aiUnit = state.board.ai[lane];

      // Pausa breve antes de embestir en la línea, luego anima ataque y resuelve daño
      let resolveTimer: ReturnType<typeof setTimeout> | null = null;
      const lungeTimer = setTimeout(() => {
        setCombatAnim({
          lane,
          humanAttacking: Boolean(humanUnit && !humanUnit.frozen),
          aiAttacking: Boolean(aiUnit && !aiUnit.frozen),
        });

        resolveTimer = setTimeout(() => {
          setCombatAnim(null);
          setState((prev) =>
            prev ? applyGameAction(prev, { type: "STEP_COMBAT" }) : prev
          );
        }, 480);
      }, 520);

      return () => {
        clearTimeout(lungeTimer);
        if (resolveTimer) clearTimeout(resolveTimer);
      };
    }

    // 3) Fin de combate: Lago Curativo (Col. 5) y siguiente turno
    const endTimer = setTimeout(() => {
      setCombatAnim(null);
      setState((prev) =>
        prev ? applyGameAction(prev, { type: "STEP_COMBAT" }) : prev
      );
    }, 650);

    return () => clearTimeout(endTimer);
  }, [state]);

  if (!state) {
    return <StartScreen onStartGame={handleStartGame} />;
  }

  const handlePlayCard = (instanceId: string, target?: PlayTarget) => {
    if (state) {
      const vt = getValidDropTargets(state, "human", instanceId);
      if (
        vt.requiresDestinationLane &&
        target?.lane !== undefined &&
        target.destinationLane === undefined
      ) {
        const emptyLanes = state.board.human
          .map((u, idx) => (u === null ? (idx as LaneIndex) : null))
          .filter((x): x is LaneIndex => x !== null);
        if (emptyLanes.length === 1) {
          target = { ...target, destinationLane: emptyLanes[0] };
        } else if (emptyLanes.length > 1) {
          setPendingMove({ instanceId, fromLane: target.lane });
          setDraggedCardId(null);
          return;
        }
      }
    }

    setState((prev) =>
      prev
        ? applyGameAction(prev, {
            type: "PLAY_CARD",
            playerId: "human",
            instanceId,
            target,
          })
        : prev
    );
    setDraggedCardId(null);
    setPendingMove(null);
  };

  const handleSelectMoveDestination = (destLane: LaneIndex) => {
    if (!pendingMove) return;
    handlePlayCard(pendingMove.instanceId, {
      owner: "human",
      lane: pendingMove.fromLane,
      destinationLane: destLane,
    });
  };

  const handlePass = () => {
    setDraggedCardId(null);
    setPendingMove(null);
    setState((prev) =>
      prev
        ? applyGameAction(prev, { type: "PASS_PHASE", playerId: "human" })
        : prev
    );
  };

  const handleResolveConjuration = (choice: ConjurationChoice) => {
    setState((prev) =>
      prev
        ? applyGameAction(prev, {
            type: "RESOLVE_CONJURATION",
            playerId: "human",
            choice,
          })
        : prev
    );
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col gap-2 px-3 py-2.5 lg:h-screen lg:overflow-hidden lg:px-4">
      {/* Barra superior unificada */}
      <header className="cosmic-panel shrink-0 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-lg font-extrabold tracking-tight">
              <span className="text-gradient">DestLanes</span>
            </h1>
            <span className="font-display text-xs font-bold text-slate-400">
              T{state.turn}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {PHASE_STEPS.map((step) => {
              const active = state.phase === step.id;
              return (
                <span
                  key={step.id}
                  className={`rounded-lg px-2.5 py-1 font-display text-xs font-bold transition-colors duration-150 ${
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRematch}
              title="Reiniciar partida"
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] p-1.5 text-slate-200 transition-[background-color,transform] duration-150 hover:bg-white/[0.1] active:scale-[0.97]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#38bdf8]" />
            </button>
            <button
              type="button"
              onClick={handleBackToSetup}
              className="cursor-pointer rounded-xl px-2 py-1 font-display text-xs font-bold text-slate-400 transition-colors hover:text-white"
            >
              Inicio
            </button>
          </div>
        </div>
        <div className="rainbow-divider" />
      </header>

      {/* Banner cuando la IA activa su Umbral de 10 HP */}
      {state.conjurationPause?.playerId === "ai" && (
        <div className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-400/60 bg-amber-500/15 px-4 py-1.5 font-display text-xs font-bold text-amber-200">
          <ShieldAlert className="h-4 w-4 animate-pulse text-amber-300" />
          La IA activa su Conjuración de 10 HP...
        </div>
      )}

      {/* Banner de selección de línea destino para Furtivador */}
      {pendingMove && (
        <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[#c084fc]/60 bg-[#6c5ce7]/20 px-4 py-1.5 font-display text-xs font-bold text-[#e9d5ff]">
          <span>Elige una línea libre de tu tablero para mover la unidad.</span>
          <button
            type="button"
            onClick={() => setPendingMove(null)}
            className="cursor-pointer rounded-lg bg-white/10 px-2.5 py-0.5 text-[11px] hover:bg-white/20"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Layout principal: Arena + Historial */}
      <div className="grid min-h-0 flex-1 gap-2.5 xl:grid-cols-[1fr_250px]">
        <div className="flex min-h-0 flex-col gap-2">
          <HealthBar
            player={state.players.ai}
            isFirstThisTurn={state.firstPlayer === "ai"}
            isActive={state.activePlayer === "ai"}
            isAI
            isHit={hitHero === "ai"}
          />

          <Board
            state={state}
            activeCardId={draggedCardId}
            validTargets={validTargets}
            combatAnim={combatAnim}
            pendingMove={pendingMove}
            dyingUnits={dyingUnits}
            damagePopups={damagePopups}
            onDropPlay={handlePlayCard}
            onSelectMoveDestination={handleSelectMoveDestination}
            onInspectUnit={(unit, effectiveAttack, effectiveHealth) =>
              setInspected({
                kind: "UNIT",
                unit,
                effectiveAttack,
                effectiveHealth,
              })
            }
          />

          <HealthBar
            player={state.players.human}
            isFirstThisTurn={state.firstPlayer === "human"}
            isActive={state.activePlayer === "human"}
            isHit={hitHero === "human"}
            canDropHeal={validTargets?.heroTarget === "human"}
            onDropHeal={(id) => handlePlayCard(id, { hero: "human" })}
          />

          <Hand
            state={state}
            onDragStart={(id) => {
              setDraggedCardId(id);
              setInspected(null);
            }}
            onDragEnd={() => setDraggedCardId(null)}
            onInspectCard={(instance) =>
              setInspected({ kind: "HAND", instance })
            }
            onPass={handlePass}
          />
        </div>

        {/* Historial lateral compacto */}
        <aside className="cosmic-panel flex min-h-0 flex-col rounded-2xl p-3">
          <div className="mb-2 flex shrink-0 items-center gap-1.5 border-b border-white/8 pb-2 font-display text-xs font-bold text-slate-300">
            <ScrollText className="h-3.5 w-3.5 text-[#38bdf8]" />
            Historial
          </div>
          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1 text-[11px] leading-snug">
            {state.logs.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-md border-l-2 px-2 py-1 ${LOG_TONE_CLASS[entry.tone]}`}
              >
                <span className="mr-1.5 font-mono text-[10px] text-slate-500">
                  T{entry.turn}
                </span>
                {entry.text}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Ventana de inspección completa de carta / personaje (estilo PvZ Heroes) */}
      {inspected && (
        <CardInspectorModal
          target={inspected}
          onClose={() => setInspected(null)}
        />
      )}

      {/* Modal de Conjuración en 10 HP */}
      {state.conjurationPause?.playerId === "human" && (
        <ConjurationModal
          pause={state.conjurationPause}
          onResolve={handleResolveConjuration}
        />
      )}

      {/* Modal de Victoria / Derrota */}
      {state.phase === "GAME_OVER" && state.winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05050b]/85 p-4 backdrop-blur-md">
          <div className="holo-sticker-border w-full max-w-sm">
            <div className="rounded-[14px] bg-gradient-to-b from-[#17142b] to-[#0b0a17] p-6 text-center">
              <div
                className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${
                  state.winner === "human"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-rose-500/20 text-rose-300"
                }`}
              >
                <Trophy className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-white">
                {state.winner === "human" ? "¡Victoria!" : "Derrota"}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {state.winReason === "DECK_OUT"
                  ? state.winner === "human"
                    ? "La IA se quedó sin cartas en el mazo."
                    : "Te quedaste sin cartas en el mazo."
                  : state.winner === "human"
                    ? "Redujiste a la IA a 0 HP."
                    : "Tu vida llegó a 0 HP."}
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={handleRematch}
                  className="btn-cosmic flex-1 cursor-pointer rounded-xl py-2.5 font-display text-xs font-extrabold uppercase tracking-wider"
                >
                  Revancha
                </button>
                <button
                  type="button"
                  onClick={handleBackToSetup}
                  className="flex-1 cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] py-2.5 font-display text-xs font-bold uppercase tracking-wider text-slate-200 transition hover:bg-white/[0.12]"
                >
                  Inicio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
