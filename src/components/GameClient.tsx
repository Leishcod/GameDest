"use client";

import { chooseNextAIAction } from "@/game/ai";
import { getCardDefinition } from "@/game/cards";
import { GAME_CONSTANTS } from "@/game/constants";
import {
  applyGameAction,
  createInitialGameState,
  getEffectiveAttack,
  getOpponent,
  getValidDropTargets,
  hasLanePreCombatEffect,
  isLaneEnvironment,
} from "@/game/engine";
import {
  BoardUnit,
  CardInstance,
  ConjurationChoice,
  GameAction,
  GameState,
  LaneIndex,
  LogTone,
  PlayerId,
  PlayTarget,
  TurnPhase,
} from "@/game/types";
import {
  isSoundMuted,
  playAttack,
  playCardDraw,
  playCombatStart,
  playDeploy,
  playEnergyGain,
  playEnvPlace,
  playHandLimit,
  playHeroHit,
  playHit,
  playPassPhase,
  playThreshold10,
  playTrickPreview,
  playUnitDeath,
  toggleSoundMuted,
} from "@/game/sound";
import {
  ArrowRight,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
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
import { HandCard } from "./CardView";
import { ConjurationModal } from "./ConjurationModal";
import {
  DrawAnimBatch,
  DrawOverlay,
  EnergyGainBatch,
  EnergyGainOverlay,
} from "./DrawOverlay";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Hand } from "./Hand";
import { HealthBar } from "./HealthBar";
import { OnlineMatchSession, StartScreen } from "./StartScreen";
import { ActiveTrickVfx } from "./TrickVfx";

interface MatchConfig {
  firstPlayer: PlayerId;
  humanUltimateId: string;
  aiUltimateId: string;
  humanDeck?: string[];
  aiDeck?: string[];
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
  const [onlineSession, setOnlineSession] = useState<OnlineMatchSession | null>(
    null
  );
  const [state, setState] = useState<GameState | null>(null);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [touchGhost, setTouchGhost] = useState<{
    instance: CardInstance;
    x: number;
    y: number;
  } | null>(null);
  const touchStartRef = useRef<{
    instance: CardInstance;
    x: number;
    y: number;
    dragging: boolean;
  } | null>(null);
  const [showLogsMobile, setShowLogsMobile] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [inspected, setInspected] = useState<InspectedCardTarget | null>(null);
  const [combatAnim, setCombatAnim] = useState<CombatAnimState | null>(null);
  const [pendingMove, setPendingMove] = useState<PendingMoveState | null>(null);
  const [pendingJuicioConjuration, setPendingJuicioConjuration] =
    useState(false);
  const [hitHero, setHitHero] = useState<PlayerId | null>(null);
  const [dyingUnits, setDyingUnits] = useState<Record<string, DyingUnitGhost>>(
    {}
  );
  const [bouncedUnits, setBouncedUnits] = useState<Record<string, BoardUnit>>(
    {}
  );
  const [deployingUnits, setDeployingUnits] = useState<Record<string, boolean>>(
    {}
  );
  const [dashedUnits, setDashedUnits] = useState<Record<string, boolean>>({});
  const [bonusAttackSlots, setBonusAttackSlots] = useState<
    Record<string, "up" | "down">
  >({});
  const [conjuringUnits, setConjuringUnits] = useState<
    Record<string, "returning" | "jumping" | "shouting">
  >({});
  const [bastionPendingOffset, setBastionPendingOffset] = useState<
    Record<string, number>
  >({});
  const [actionLockCount, setActionLockCount] = useState(0);
  const [damagePopups, setDamagePopups] = useState<Record<string, number>>({});
  const [activeVfx, setActiveVfx] = useState<ActiveTrickVfx[]>([]);
  const [drawBatch, setDrawBatch] = useState<DrawAnimBatch | null>(null);
  const [energyBatch, setEnergyBatch] = useState<EnergyGainBatch | null>(null);
  const [hiddenHandIds, setHiddenHandIds] = useState<string[]>([]);
  const [soundMuted, setSoundMutedState] = useState(false);

  const bouncedKeysRef = useRef<Set<string>>(new Set());
  const vfxIdRef = useRef(1);
  const drawBatchIdRef = useRef(1);
  const energyBatchIdRef = useRef(1);
  const prevTurnRef = useRef<number>(1);
  const prevPhaseRef = useRef<TurnPhase | null>(null);
  const prevConjurationRef = useRef<boolean>(false);
  const pendingEnergyGainRef = useRef<{ human?: number; ai?: number } | null>(
    null
  );
  const seenLimitIdsRef = useRef<Set<string>>(new Set());
  const seenConjureTriggerIdsRef = useRef<Set<string>>(new Set());
  const seenBastionEventIdsRef = useRef<Set<string>>(new Set());
  const pendingDrawDelayMsRef = useRef<number>(0);
  const bastionDelayMsRef = useRef<number>(1050);
  const onlineVersionRef = useRef<number>(0);
  const realtimeChannelRef = useRef<RealtimeChannel | null>(null);

  /** Despacha una acción al motor local (VS IA) o optimista + servidor autoritativo (1v1 Online) */
  const dispatchAction = (action: GameAction) => {
    if (!onlineSession) {
      setState((prev) => (prev ? applyGameAction(prev, action) : prev));
      return;
    }

    // Actualización optimista inmediata (0ms de lag percibido al jugar o pasar fase)
    setState((prev) => (prev ? applyGameAction(prev, action) : prev));

    const expectedVersion = onlineVersionRef.current;
    void fetch(`/api/matches/${onlineSession.code}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: onlineSession.playerToken,
        action,
        expectedVersion,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            version?: number;
            state?: GameState;
            skipped?: boolean;
            opponentSync?: {
              version: number;
              state: GameState;
              lastEvent?: {
                version: number;
                actor: PlayerId;
                action: GameAction;
                cardId?: string;
              } | null;
            };
          } | null
        ) => {
          if (!data || !data.state) return;
          if (data.version !== undefined && data.version >= onlineVersionRef.current) {
            onlineVersionRef.current = data.version;
            // Reconciliar solo si cambió la versión para no interrumpir animaciones en curso
            if (data.skipped) {
              setState(data.state);
            } else if (realtimeChannelRef.current) {
              void realtimeChannelRef.current.send({
                type: "broadcast",
                event: "match_sync",
                payload: data.opponentSync ?? { version: data.version },
              });
            }
          }
        }
      )
      .catch(() => {});
  };

  useEffect(() => {
    setSoundMutedState(isSoundMuted());
  }, []);

  const handleToggleSound = () => {
    const next = toggleSoundMuted();
    setSoundMutedState(next);
  };

  const showEnergyGain = (
    payload: { human?: number; ai?: number },
    delayMs = 0
  ) => {
    const fire = () => {
      const id = energyBatchIdRef.current++;
      playEnergyGain();
      setEnergyBatch({ id, human: payload.human, ai: payload.ai });
      setTimeout(() => {
        setEnergyBatch((prev) => (prev?.id === id ? null : prev));
      }, 1250);
    };
    if (delayMs > 0) {
      setTimeout(fire, delayMs);
    } else {
      fire();
    }
  };

  const holdLock = (ms: number) => {
    setActionLockCount((c) => c + 1);
    setTimeout(() => {
      setActionLockCount((c) => Math.max(0, c - 1));
    }, ms);
  };

  // Bloqueo global: todo el tablero se detiene mientras se roban/conjuran cartas,
  // mientras aparece +X Energía, despliegues con pausa (Estratega/Médic), pulsos de Bastión o Conjuración 10 HP.
  const isBoardLocked =
    drawBatch !== null ||
    energyBatch !== null ||
    Object.keys(conjuringUnits).length > 0 ||
    Object.keys(bastionPendingOffset).length > 0 ||
    actionLockCount > 0 ||
    (state?.conjurationPause !== null && state !== null);
  const prevHandIdsRef = useRef<{ human: Set<string>; ai: Set<string> } | null>(
    null
  );

  const prevBoardRef = useRef<Record<PlayerId, (BoardUnit | null)[]>>({
    human: [null, null, null, null, null],
    ai: [null, null, null, null, null],
  });

  const spawnVfx = (
    items: Array<Omit<ActiveTrickVfx, "id">>,
    duration = 780
  ) => {
    const created: ActiveTrickVfx[] = items.map((item) => ({
      ...item,
      id: `vfx_${vfxIdRef.current++}`,
    }));
    setActiveVfx((prev) => [...prev, ...created]);
    const ids = new Set(created.map((c) => c.id));
    setTimeout(() => {
      setActiveVfx((prev) => prev.filter((v) => !ids.has(v.id)));
    }, duration);
  };

  /** Ejecuta una jugada de carta: si es TRUCO, muestra la carta 0.75s sobre el objetivo antes de la animación */
  const executePlayAction = (currentState: GameState, action: GameAction) => {
    if (action.type !== "PLAY_CARD") {
      setState((prev) => (prev ? applyGameAction(prev, action) : prev));
      return;
    }

    const player = currentState.players[action.playerId];
    const cardInst = player.hand.find((c) => c.instanceId === action.instanceId);
    if (!cardInst) {
      setState((prev) => (prev ? applyGameAction(prev, action) : prev));
      return;
    }

    const def = getCardDefinition(cardInst.cardId);

    if (def.type !== "TRUCO") {
      if (def.onPlayEffect && action.target?.lane !== undefined) {
        const lane = action.target.lane;
        const onPlayDelayMs =
          def.id === "asesin"
            ? 1380
            : def.id === "yeti"
              ? 1350
              : def.id === "medico_calmante"
                ? 1350
                : def.id === "titanium"
                  ? 1250
                  : 1000;
        triggerPlayVisuals(currentState, action);
        // 1) Invocar el personaje primero sin aplicar su habilidad todavía
        dispatchAction({ ...action, deferOnPlay: true });
        // 2) Ejecutar la habilidad justo en el impacto/instante de la animación
        setTimeout(() => {
          dispatchAction({
            type: "TRIGGER_ON_PLAY",
            playerId: action.playerId,
            lane,
            cardId: def.id,
          });
        }, onPlayDelayMs);
        return;
      }

      triggerPlayVisuals(currentState, action);
      dispatchAction(action);
      return;
    }

    const t = action.target;
    const opponent = getOpponent(action.playerId);
    let previewVfx: Omit<ActiveTrickVfx, "id"> = { cardId: `preview:${def.id}` };

    if (def.subcategory === "ENTORNO" && t?.lane !== undefined) {
      previewVfx = { cardId: `preview:${def.id}`, lane: t.lane };
    } else if (def.id === "meteoro" && t?.lane !== undefined) {
      previewVfx = {
        cardId: `preview:${def.id}`,
        owner: opponent,
        lane: t.lane,
      };
    } else if (def.id === "hierrizar") {
      previewVfx = {
        cardId: `preview:${def.id}`,
        owner: action.playerId,
        lane: t?.lane ?? 2,
      };
    } else if (t?.owner !== undefined && t.lane !== undefined) {
      previewVfx = {
        cardId: `preview:${def.id}`,
        owner: t.owner,
        lane: t.lane,
      };
    }

    const impactDelay = (() => {
      if (t?.lane === undefined) return 0;
      if (def.id === "ult_juicio") return 550;
      if (def.id === "cohete_fantastico") return 540;
      if (def.id === "mordida") return 480;
      if (def.id === "meteoro") return 460;
      if (def.id === "descarga") return 420;
      if (def.id === "adrenalina") return 420;
      if (def.id === "chispa_precisa") return 360;
      return 0;
    })();

    // 1) Aparece la carta de truco sobre el objetivo durante 0.75s
    holdLock(800 + impactDelay);
    playTrickPreview();
    spawnVfx([previewVfx], 750);

    // 2) 0.75s después actúa la animación del truco y su efecto
    setTimeout(() => {
      triggerPlayVisuals(currentState, action);
      if (impactDelay > 0) {
        setTimeout(() => {
          dispatchAction(action);
        }, impactDelay);
      } else {
        dispatchAction(action);
      }
    }, 750);
  };

  const triggerPlayVisuals = (currentState: GameState, action: GameAction) => {
    if (action.type !== "PLAY_CARD") return;
    const player = currentState.players[action.playerId];
    const cardInst = player.hand.find((c) => c.instanceId === action.instanceId);
    if (!cardInst) return;
    const def = getCardDefinition(cardInst.cardId);

    // Efectos especiales al desplegar un personaje
    if (def.type === "PERSONAJE" && action.target?.lane !== undefined) {
      const lane = action.target.lane;
      const slotKey = `${action.playerId}_${lane}`;
      const dir = action.playerId === "human" ? "up" : "down";

      if (def.id === "asesin") {
        // Asesin: entra y 1 segundo después hace su ataque extra (si entra vivo y con daño > 0)
        const env = currentState.laneEnvironments[lane];
        const envDebuffAtk =
          env &&
          env.effect.kind === "PASSIVE_ENEMY_DEBUFF" &&
          env.placedBy !== action.playerId
            ? env.effect.attack
            : 0;
        const envDebuffHp =
          env &&
          env.effect.kind === "PASSIVE_ENEMY_DEBUFF" &&
          env.placedBy !== action.playerId
            ? env.effect.health
            : 0;
        const entryAtk = Math.max(
          0,
          (def.attack ?? 0) + (cardInst.bonusAttack ?? 0) - envDebuffAtk
        );
        const entryHp =
          (def.health ?? 0) + (cardInst.bonusHealth ?? 0) - envDebuffHp;
        if (entryAtk > 0 && entryHp > 0) {
          holdLock(1700);
          setTimeout(() => {
            playAttack();
            setBonusAttackSlots((prev) => ({ ...prev, [slotKey]: dir }));
          }, 1000);
          setTimeout(() => {
            setBonusAttackSlots((prev) => {
              const c = { ...prev };
              delete c[slotKey];
              return c;
            });
          }, 1680);
        }
      } else if (def.id === "estratega") {
        // Estratega: espera 1 segundo al desplegarse, luego grita al aire agitando su bandera y roba 1 carta
        holdLock(1150);
        setTimeout(() => {
          setConjuringUnits((prev) => ({ ...prev, [slotKey]: "shouting" }));
        }, 1000);
        setTimeout(() => {
          setConjuringUnits((prev) => {
            const copy = { ...prev };
            delete copy[slotKey];
            return copy;
          });
        }, 2320);
      } else if (def.id === "yeti") {
        // Yeti: entra y 1 segundo después hace su grito "> <" y barrido vertical celeste de congelamiento
        holdLock(1850);
        const instId = cardInst.instanceId;
        setTimeout(() => {
          setDeployingUnits((prev) => ({ ...prev, [instId]: true }));
          spawnVfx(
            [{ cardId: "yeti_frost_beam", owner: action.playerId, lane }],
            860
          );
        }, 1000);
        setTimeout(() => {
          setDeployingUnits((prev) => {
            const c = { ...prev };
            delete c[instId];
            return c;
          });
        }, 1820);
      } else if (def.id === "titanium") {
        // Titanium: entra y 1 segundo después golpea su escudo con su espada
        holdLock(1650);
        const instId = cardInst.instanceId;
        setTimeout(() => {
          setDeployingUnits((prev) => ({ ...prev, [instId]: true }));
        }, 1000);
        setTimeout(() => {
          setDeployingUnits((prev) => {
            const c = { ...prev };
            delete c[instId];
            return c;
          });
        }, 1680);
      } else if (def.id === "medico_calmante") {
        // Médic: al desplegarse en un entorno, espera 1 segundo, alza su esfera con pulso verde y cura a todos
        const instId = cardInst.instanceId;
        if (isLaneEnvironment(currentState, lane)) {
          holdLock(1900);
          // Como la curación ocurre en 1350ms, Bastión espera 1 segundo después de eso
          bastionDelayMsRef.current = 1000;
          const heals: Array<Omit<ActiveTrickVfx, "id">> = [
            { cardId: "heal_wave", owner: action.playerId, lane },
          ];
          currentState.board[action.playerId].forEach((u, idx) => {
            if (u) {
              heals.push({
                cardId: "heal_wave",
                owner: action.playerId,
                lane: idx as LaneIndex,
              });
            }
          });
          setTimeout(() => {
            setDeployingUnits((prev) => ({ ...prev, [instId]: true }));
            spawnVfx(
              [{ cardId: "medic_orb_pulse", owner: action.playerId, lane }],
              520
            );
          }, 1000);
          setTimeout(() => {
            spawnVfx(heals, 820);
          }, 1350);
          setTimeout(() => {
            setDeployingUnits((prev) => {
              const c = { ...prev };
              delete c[instId];
              return c;
            });
          }, 1850);
        } else {
          setTimeout(() => {
            setDeployingUnits((prev) => ({ ...prev, [instId]: true }));
            spawnVfx(
              [{ cardId: "medic_orb_pulse", owner: action.playerId, lane }],
              460
            );
          }, 1000);
          setTimeout(() => {
            setDeployingUnits((prev) => {
              const c = { ...prev };
              delete c[instId];
              return c;
            });
          }, 1650);
        }
      }
      return;
    }

    // Colocación de TRUCO-ENTORNO: pausa de 1.5s para ver su animación de entrada completa
    if (def.type === "TRUCO" && def.subcategory === "ENTORNO") {
      playEnvPlace();
      holdLock(1500);
      return;
    }

    // Animaciones de los Trucos (duración ampliada para apreciar cada efecto claramente)
    if (def.type === "TRUCO" && def.subcategory !== "ENTORNO") {
      const t = action.target;
      const opponent = getOpponent(action.playerId);

      if (
        def.id === "sobrecarga" ||
        def.id === "ult_cataclismo" ||
        def.id === "ult_protocolo" ||
        def.id === "ult_invierno" ||
        def.id === "ult_infinito" ||
        def.id === "apoyo_tactical_reserve"
      ) {
        if (def.id === "apoyo_tactical_reserve") {
          holdLock(1050);
          pendingDrawDelayMsRef.current = 1000;
          pendingEnergyGainRef.current =
            action.playerId === "human" ? { human: 2 } : { ai: 2 };
        }
        spawnVfx([{ cardId: def.id }], 1350);
      } else if (def.id === "meteoro" && t?.lane !== undefined) {
        // Solo cae UN meteoro en la línea indicada y su onda expansiva nace y se agranda desde ahí
        spawnVfx(
          [{ cardId: "meteoro", owner: opponent, lane: t.lane }],
          1300
        );
      } else if (
        def.id === "trampolin" &&
        t?.owner !== undefined &&
        t.lane !== undefined
      ) {
        const key = `${t.owner}_${t.lane}`;
        const unit = currentState.board[t.owner][t.lane];
        spawnVfx([{ cardId: "trampolin", owner: t.owner, lane: t.lane }], 1200);
        if (unit) {
          bouncedKeysRef.current.add(key);
          setBouncedUnits((prev) => ({ ...prev, [key]: unit }));
          setTimeout(() => {
            bouncedKeysRef.current.delete(key);
            setBouncedUnits((prev) => {
              const c = { ...prev };
              delete c[key];
              return c;
            });
          }, 820);
        }
      } else if (
        def.id === "adrenalina" &&
        t?.owner !== undefined &&
        t.lane !== undefined
      ) {
        const targetUnit = currentState.board[t.owner][t.lane];
        const slotKey = `${t.owner}_${t.lane}`;
        const dir = t.owner === "human" ? "up" : "down";
        spawnVfx([{ cardId: "adrenalina", owner: t.owner, lane: t.lane }], 1200);
        // Si está congelado, consume la congelación y NO anima el ataque extra
        if (!targetUnit?.frozen) {
          setBonusAttackSlots((prev) => ({ ...prev, [slotKey]: dir }));
          setTimeout(() => {
            setBonusAttackSlots((prev) => {
              const c = { ...prev };
              delete c[slotKey];
              return c;
            });
          }, 720);
        }
      } else if (
        def.id === "furtivador" &&
        t?.owner !== undefined &&
        t.lane !== undefined
      ) {
        const movingUnit = currentState.board[t.owner][t.lane];
        spawnVfx([{ cardId: "furtivador", owner: t.owner, lane: t.lane }], 1200);
        if (movingUnit) {
          setDashedUnits((prev) => ({ ...prev, [movingUnit.instanceId]: true }));
          setTimeout(() => {
            setDashedUnits((prev) => {
              const c = { ...prev };
              delete c[movingUnit.instanceId];
              return c;
            });
          }, 520);
        }
      } else if (def.id === "hierrizar") {
        const targetLane = t?.lane ?? 2;
        spawnVfx(
          [{ cardId: "hierrizar", owner: action.playerId, lane: targetLane }],
          1200
        );
      } else if (t?.owner !== undefined && t.lane !== undefined) {
        spawnVfx([{ cardId: def.id, owner: t.owner, lane: t.lane }], 1200);
      }
    }
  };

  const prevHpRef = useRef<{ human: number; ai: number }>({
    human: GAME_CONSTANTS.INITIAL_HP,
    ai: GAME_CONSTANTS.INITIAL_HP,
  });

  const activeCardId = draggedCardId ?? selectedCardId;

  const validTargets = useMemo(() => {
    if (!state || !activeCardId) return null;
    return getValidDropTargets(state, "human", activeCardId);
  }, [state, activeCardId]);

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
      playHeroHit();
      setHitHero(damaged);
      const t = setTimeout(() => setHitHero(null), 400);
      return () => clearTimeout(t);
    }
  }, [state]);

  // Sonido al iniciar Combate y al abrir Umbral de 10 HP
  useEffect(() => {
    if (!state) {
      prevPhaseRef.current = null;
      prevConjurationRef.current = false;
      return;
    }
    if (state.phase === "COMBAT" && prevPhaseRef.current !== "COMBAT") {
      playCombatStart();
    }
    prevPhaseRef.current = state.phase;

    const hasConj = state.conjurationPause !== null;
    if (hasConj && !prevConjurationRef.current) {
      playThreshold10();
    }
    prevConjurationRef.current = hasConj;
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
    const newDeploys: Record<string, boolean> = {};
    let anyNewUnitEntered = false;

    for (const pid of ["human", "ai"] as PlayerId[]) {
      for (let lane = 0; lane < GAME_CONSTANTS.BOARD_COLUMNS; lane++) {
        const prevUnit = prevBoard[pid][lane];
        const currUnit = state.board[pid][lane];
        const key = `${pid}_${lane}`;

        if (!prevUnit && currUnit) {
          // Nueva unidad desplegada (no movida desde otro carril)
          const existedBefore = prevBoard[pid].some(
            (u) => u && u.instanceId === currUnit.instanceId
          );
          if (!existedBefore) {
            anyNewUnitEntered = true;
            // Yeti, Titanium y Médico tienen su animación especial 1 segundo DESPUÉS de entrar
            const delayedDeployAbility =
              currUnit.cardId === "yeti" ||
              currUnit.cardId === "titanium" ||
              currUnit.cardId === "medico_calmante";
            if (!delayedDeployAbility) {
              newDeploys[currUnit.instanceId] = true;
            }
          }
        }

        if (prevUnit && !currUnit) {
          const movedElsewhere = state.board[pid].some(
            (u) => u && u.instanceId === prevUnit.instanceId
          );
          const wasBounced = bouncedKeysRef.current.has(key);
          if (!movedElsewhere && !wasBounced) {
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

    const deployIds = Object.keys(newDeploys);
    const deathKeys = Object.keys(newDeaths);
    const hitKeys = Object.keys(newHits);

    if (anyNewUnitEntered) {
      playDeploy();
    }

    if (deployIds.length > 0) {
      setDeployingUnits((prev) => ({ ...prev, ...newDeploys }));
      setTimeout(() => {
        setDeployingUnits((prev) => {
          const copy = { ...prev };
          for (const id of deployIds) delete copy[id];
          return copy;
        });
      }, 650);
    }

    if (deathKeys.length > 0) {
      playUnitDeath();
      setDyingUnits((prev) => ({ ...prev, ...newDeaths }));
      setTimeout(() => {
        setDyingUnits((prev) => {
          const copy = { ...prev };
          for (const k of deathKeys) delete copy[k];
          return copy;
        });
      }, 1150);
    }

    if (hitKeys.length > 0) {
      playHit();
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

  // Detectar robo de cartas (inicio de partida, nuevo turno, habilidades o trucos) y +X Energía
  useEffect(() => {
    if (!state) {
      prevHandIdsRef.current = null;
      prevTurnRef.current = 1;
      pendingEnergyGainRef.current = null;
      setDrawBatch(null);
      setEnergyBatch(null);
      return;
    }

    // Detectar cambio de turno (T2, T3, ...) para mostrar +X ENERGÍA a ambos lados tras el robo
    if (state.turn > prevTurnRef.current) {
      prevTurnRef.current = state.turn;
      pendingEnergyGainRef.current = {
        human: state.players.human.maxEnergy,
        ai: state.players.ai.maxEnergy,
      };
    }

    const currHumanIds = new Set(state.players.human.hand.map((c) => c.instanceId));
    const currAiIds = new Set(state.players.ai.hand.map((c) => c.instanceId));

    if (!prevHandIdsRef.current) {
      prevHandIdsRef.current = { human: currHumanIds, ai: currAiIds };
      return;
    }

    const prevHuman = prevHandIdsRef.current.human;
    const prevAi = prevHandIdsRef.current.ai;

    const drawnHuman = state.players.human.hand.filter(
      (c) => !prevHuman.has(c.instanceId)
    );
    const drawnAiCount = state.players.ai.hand.filter(
      (c) => !prevAi.has(c.instanceId)
    ).length;

    prevHandIdsRef.current = { human: currHumanIds, ai: currAiIds };

    // Revisar avisos nuevos de límite de 8 cartas en mano
    let humanHandFull = false;
    let aiHandFull = false;
    for (const notice of state.handLimitNotices) {
      if (!seenLimitIdsRef.current.has(notice.id)) {
        seenLimitIdsRef.current.add(notice.id);
        if (notice.playerId === "human") humanHandFull = true;
        else aiHandFull = true;
      }
    }

    // Revisar disparos de conjuración de Taxer (carta regresa → salta gritando "O" → aparece carta)
    const newTaxerKeys: string[] = [];
    for (const trig of state.conjureTriggers) {
      if (!seenConjureTriggerIdsRef.current.has(trig.id)) {
        seenConjureTriggerIdsRef.current.add(trig.id);
        if (trig.cardId === "taxer") {
          newTaxerKeys.push(`${trig.playerId}_${trig.lane}`);
        }
      }
    }

    const hasDrawOrLimit =
      drawnHuman.length > 0 ||
      drawnAiCount > 0 ||
      humanHandFull ||
      aiHandFull;

    if (newTaxerKeys.length > 0) {
      const count = Math.max(
        drawnHuman.length + (humanHandFull ? 1 : 0),
        drawnAiCount + (aiHandFull ? 1 : 0),
        1
      );
      const drawDuration = 1280 + count * 120;
      const newIds = drawnHuman.map((c) => c.instanceId);
      if (newIds.length > 0) {
        setHiddenHandIds((prev) => [...prev, ...newIds]);
      }

      // Paso 1 (0ms → 320ms): la carta dorada regresa a la mano de Taxer
      setConjuringUnits((prev) => {
        const next = { ...prev };
        for (const k of newTaxerKeys) next[k] = "returning";
        return next;
      });

      // Paso 2 (320ms → 570ms): Taxer da un salto
      setTimeout(() => {
        setConjuringUnits((prev) => {
          const next = { ...prev };
          for (const k of newTaxerKeys) next[k] = "jumping";
          return next;
        });
      }, 320);

      // Paso 3 (570ms): se inclina 30° a la izquierda y emite su grito en "O" amarilla,
      // disparando la animación de conjuración de la carta
      setTimeout(() => {
        setConjuringUnits((prev) => {
          const next = { ...prev };
          for (const k of newTaxerKeys) next[k] = "shouting";
          return next;
        });

        if (hasDrawOrLimit) {
          if (drawnHuman.length > 0 || drawnAiCount > 0) {
            playCardDraw(Math.max(drawnHuman.length, drawnAiCount));
          }
          if (humanHandFull || aiHandFull) {
            playHandLimit();
          }
          const id = drawBatchIdRef.current++;
          setDrawBatch({
            id,
            human: drawnHuman,
            aiCount: drawnAiCount,
            humanHandFull,
            aiHandFull,
          });
          setTimeout(() => {
            setDrawBatch((prev) => (prev?.id === id ? null : prev));
            if (newIds.length > 0) {
              const idSet = new Set(newIds);
              setHiddenHandIds((prev) => prev.filter((x) => !idSet.has(x)));
            }
          }, drawDuration);
        }
      }, 570);

      // Paso 4 (al terminar de conjurarse la carta): cierra la boca y vuelve a posición normal
      // Nota: no se cancela en el cleanup de [state] para que el siguiente paso de combate nunca deje la boca abierta
      setTimeout(() => {
        setConjuringUnits((prev) => {
          const copy = { ...prev };
          for (const k of newTaxerKeys) delete copy[k];
          return copy;
        });
      }, 570 + drawDuration);

      return;
    }

    if (hasDrawOrLimit) {
      const delayMs = pendingDrawDelayMsRef.current;
      pendingDrawDelayMsRef.current = 0;
      const pendingEnergy = pendingEnergyGainRef.current;
      pendingEnergyGainRef.current = null;

      const count = Math.max(
        drawnHuman.length + (humanHandFull ? 1 : 0),
        drawnAiCount + (aiHandFull ? 1 : 0)
      );
      const duration = 1280 + count * 120;
      const newIds = drawnHuman.map((c) => c.instanceId);
      if (newIds.length > 0) {
        setHiddenHandIds((prev) => [...prev, ...newIds]);
      }

      const triggerBatch = () => {
        if (drawnHuman.length > 0 || drawnAiCount > 0) {
          playCardDraw(Math.max(drawnHuman.length, drawnAiCount));
        }
        if (humanHandFull || aiHandFull) {
          playHandLimit();
        }
        const id = drawBatchIdRef.current++;
        setDrawBatch({
          id,
          human: drawnHuman,
          aiCount: drawnAiCount,
          humanHandFull,
          aiHandFull,
        });
        setTimeout(() => {
          setDrawBatch((prev) => (prev?.id === id ? null : prev));
          if (newIds.length > 0) {
            const idSet = new Set(newIds);
            setHiddenHandIds((prev) => prev.filter((x) => !idSet.has(x)));
          }
        }, duration);
      };

      if (delayMs > 0) {
        setTimeout(triggerBatch, delayMs);
      } else {
        triggerBatch();
      }

      if (pendingEnergy) {
        showEnergyGain(pendingEnergy, delayMs + duration - 120);
      }
    } else if (pendingEnergyGainRef.current) {
      const pendingEnergy = pendingEnergyGainRef.current;
      pendingEnergyGainRef.current = null;
      const delayMs = pendingDrawDelayMsRef.current;
      pendingDrawDelayMsRef.current = 0;
      showEnergyGain(pendingEnergy, delayMs);
    }
  }, [state]);

  const handleStartGame = (config: MatchConfig) => {
    setOnlineSession(null);
    setMatchConfig(config);
    // Iniciar con sets vacíos para animar el robo de las 4 cartas iniciales + "+1 ENERGÍA" a ambos lados
    prevHandIdsRef.current = { human: new Set(), ai: new Set() };
    prevTurnRef.current = 1;
    pendingEnergyGainRef.current = {
      human: GAME_CONSTANTS.INITIAL_ENERGY,
      ai: GAME_CONSTANTS.INITIAL_ENERGY,
    };
    seenLimitIdsRef.current.clear();
    seenConjureTriggerIdsRef.current.clear();
    seenBastionEventIdsRef.current.clear();
    pendingDrawDelayMsRef.current = 0;
    setDrawBatch(null);
    setEnergyBatch(null);
    setHiddenHandIds([]);
    setConjuringUnits({});
    setBastionPendingOffset({});
    setState(createInitialGameState(config));
    setDraggedCardId(null);
    setSelectedCardId(null);
    setInspected(null);
    setCombatAnim(null);
    prevHpRef.current = {
      human: GAME_CONSTANTS.INITIAL_HP,
      ai: GAME_CONSTANTS.INITIAL_HP,
    };
  };

  const handleStartOnlineMatch = (session: OnlineMatchSession) => {
    setMatchConfig(null);
    setOnlineSession(session);
    onlineVersionRef.current = session.version;
    prevHandIdsRef.current = { human: new Set(), ai: new Set() };
    prevTurnRef.current = session.initialState.turn;
    pendingEnergyGainRef.current = {
      human: GAME_CONSTANTS.INITIAL_ENERGY,
      ai: GAME_CONSTANTS.INITIAL_ENERGY,
    };
    seenLimitIdsRef.current.clear();
    seenConjureTriggerIdsRef.current.clear();
    seenBastionEventIdsRef.current.clear();
    pendingDrawDelayMsRef.current = 0;
    setDrawBatch(null);
    setEnergyBatch(null);
    setHiddenHandIds([]);
    setConjuringUnits({});
    setBastionPendingOffset({});
    setState(session.initialState);
    setDraggedCardId(null);
    setSelectedCardId(null);
    setInspected(null);
    setCombatAnim(null);
    prevHpRef.current = {
      human: session.initialState.players.human.hp,
      ai: session.initialState.players.ai.hp,
    };
  };

  // Suscripción Supabase Realtime (Broadcast) + sondeo de respaldo para partidas 1v1 Online
  useEffect(() => {
    if (!onlineSession) {
      realtimeChannelRef.current = null;
      return;
    }

    let cancelled = false;

    type SyncPayload = {
      version?: number;
      state?: GameState | null;
      lastEvent?: {
        version: number;
        actor: PlayerId;
        action: GameAction;
        cardId?: string;
      } | null;
    };

    const applyRemoteSync = (data: SyncPayload) => {
      if (
        !cancelled &&
        data.state &&
        data.version !== undefined &&
        data.version > onlineVersionRef.current
      ) {
        onlineVersionRef.current = data.version;
        const nextOnlineState = data.state;

        // Si el rival jugó un truco (desde mano o Conjuración 10 HP), reproducir primero
        // la carta de truco 0.75s encima del objetivo y luego la animación + actualización de estado
        const ev = data.lastEvent;
        if (
          ev &&
          ev.actor === "ai" &&
          ev.cardId &&
          (ev.action.type === "PLAY_CARD" ||
            ev.action.type === "RESOLVE_CONJURATION")
        ) {
          const def = getCardDefinition(ev.cardId);
          if (def.type === "TRUCO") {
            let targetOwner: PlayerId | undefined;
            let targetLane: LaneIndex | undefined;

            if (ev.action.type === "PLAY_CARD") {
              targetOwner = ev.action.target?.owner;
              targetLane = ev.action.target?.lane;
            } else if (
              ev.action.type === "RESOLVE_CONJURATION" &&
              ev.action.choice.action === "CAST_ULTIMATE" &&
              ev.action.choice.targetLane !== undefined
            ) {
              targetOwner = "human";
              targetLane = ev.action.choice.targetLane;
            }

            let previewVfx: Omit<ActiveTrickVfx, "id"> = {
              cardId: `preview:${def.id}`,
            };
            let effectVfx: Omit<ActiveTrickVfx, "id"> | null = {
              cardId: def.id,
            };

            if (def.subcategory === "ENTORNO" && targetLane !== undefined) {
              previewVfx = { cardId: `preview:${def.id}`, lane: targetLane };
              effectVfx = null;
            } else if (def.id === "meteoro" && targetLane !== undefined) {
              previewVfx = {
                cardId: `preview:${def.id}`,
                owner: "human",
                lane: targetLane,
              };
              effectVfx = {
                cardId: "meteoro",
                owner: "human",
                lane: targetLane,
              };
            } else if (def.id === "hierrizar") {
              const l = targetLane ?? 2;
              previewVfx = {
                cardId: `preview:${def.id}`,
                owner: "ai",
                lane: l,
              };
              effectVfx = { cardId: "hierrizar", owner: "ai", lane: l };
            } else if (
              targetOwner !== undefined &&
              targetLane !== undefined
            ) {
              previewVfx = {
                cardId: `preview:${def.id}`,
                owner: targetOwner,
                lane: targetLane,
              };
              effectVfx = {
                cardId: def.id,
                owner: targetOwner,
                lane: targetLane,
              };
            }

            const impactDelay = (() => {
              if (targetLane === undefined) return 0;
              if (def.id === "ult_juicio") return 500;
              if (def.id === "cohete_fantastico") return 520;
              if (def.id === "mordida") return 460;
              if (def.id === "meteoro") return 440;
              if (def.id === "descarga") return 400;
              if (def.id === "adrenalina") return 400;
              if (def.id === "chispa_precisa") return 340;
              return 0;
            })();

            // Paso 1: mostrar la mini carta del truco rival durante 0.75s
            holdLock(820 + impactDelay);
            playTrickPreview();
            spawnVfx([previewVfx], 750);

            // Paso 2: 0.75s después disparar la animación del truco y aplicar el estado
            setTimeout(() => {
              if (def.subcategory === "ENTORNO") {
                playEnvPlace();
                holdLock(1400);
              } else if (effectVfx) {
                if (def.id === "apoyo_tactical_reserve") {
                  holdLock(1050);
                  pendingDrawDelayMsRef.current = 1000;
                  pendingEnergyGainRef.current = { ai: 2 };
                }
                if (
                  def.id === "adrenalina" &&
                  targetOwner !== undefined &&
                  targetLane !== undefined
                ) {
                  const slotKey = `${targetOwner}_${targetLane}`;
                  setBonusAttackSlots((prev) => ({
                    ...prev,
                    [slotKey]: targetOwner === "human" ? "up" : "down",
                  }));
                  setTimeout(() => {
                    setBonusAttackSlots((prev) => {
                      const c = { ...prev };
                      delete c[slotKey];
                      return c;
                    });
                  }, 720);
                }
                spawnVfx([effectVfx], 1200);
              }

              if (impactDelay > 0) {
                setTimeout(() => {
                  if (!cancelled) setState(nextOnlineState);
                }, impactDelay);
              } else if (!cancelled) {
                setState(nextOnlineState);
              }
            }, 750);
            return;
          }
        }

        setState(nextOnlineState);
      }
    };

    const syncFromServer = async () => {
      try {
        const res = await fetch(
          `/api/matches/${onlineSession.code}?token=${encodeURIComponent(
            onlineSession.playerToken
          )}`
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as SyncPayload;
        applyRemoteSync(data);
      } catch {
        // ignorar errores temporales de red
      }
    };

    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      ? supabase
          .channel(`match:${onlineSession.code}`)
          .on("broadcast", { event: "match_sync" }, (msg) => {
            const payload = msg.payload as SyncPayload | undefined;
            if (payload?.state) {
              // Entrega directa por WebSocket (~50ms, sin petición GET extra)
              applyRemoteSync(payload);
            } else {
              void syncFromServer();
            }
          })
          .subscribe()
      : null;
    realtimeChannelRef.current = channel;

    const pollInterval = setInterval(() => {
      void syncFromServer();
    }, 1200);

    return () => {
      cancelled = true;
      clearInterval(pollInterval);
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
      realtimeChannelRef.current = null;
    };
  }, [onlineSession]);

  const handleRematch = () => {
    if (!matchConfig) return;
    prevHandIdsRef.current = { human: new Set(), ai: new Set() };
    prevTurnRef.current = 1;
    pendingEnergyGainRef.current = {
      human: GAME_CONSTANTS.INITIAL_ENERGY,
      ai: GAME_CONSTANTS.INITIAL_ENERGY,
    };
    seenLimitIdsRef.current.clear();
    seenConjureTriggerIdsRef.current.clear();
    seenBastionEventIdsRef.current.clear();
    pendingDrawDelayMsRef.current = 0;
    setDrawBatch(null);
    setEnergyBatch(null);
    setHiddenHandIds([]);
    setConjuringUnits({});
    setBastionPendingOffset({});
    setState(createInitialGameState(matchConfig));
    setDraggedCardId(null);
    setSelectedCardId(null);
    setInspected(null);
    setCombatAnim(null);
    prevHpRef.current = {
      human: GAME_CONSTANTS.INITIAL_HP,
      ai: GAME_CONSTANTS.INITIAL_HP,
    };
  };

  const handleRequestLeave = () => {
    if (state && state.phase !== "GAME_OVER") {
      setShowLeaveConfirm(true);
      return;
    }
    handleConfirmLeave();
  };

  const handleConfirmLeave = () => {
    setShowLeaveConfirm(false);
    if (onlineSession && state && state.phase !== "GAME_OVER") {
      // Marcar la partida como FINISHED en Supabase y dar la victoria al rival
      dispatchAction({ type: "FORFEIT", playerId: "human" });
    }
    setOnlineSession(null);
    setState(null);
    setDraggedCardId(null);
    setInspected(null);
    setCombatAnim(null);
  };

  const handleBackToSetup = () => {
    handleRequestLeave();
  };

  // Detectar eventos de curación de Bastión Orbital: espera 1s DESPUÉS de que se hayan curado
  // y luego frena todo el tablero emitiendo 1 pulso +1 HP estrictamente UNO POR UNO por cada entidad curada
  useEffect(() => {
    if (!state) return;
    const fresh = state.bastionHealEvents.filter(
      (ev) => !seenBastionEventIdsRef.current.has(ev.id)
    );
    if (fresh.length === 0) return;

    const startDelay = bastionDelayMsRef.current;
    bastionDelayMsRef.current = 1000;
    const stepMs = 1000;
    const perUnitStep: Record<string, number> = {};

    for (const ev of fresh) {
      seenBastionEventIdsRef.current.add(ev.id);
      setBastionPendingOffset((prev) => ({
        ...prev,
        [ev.instanceId]: (prev[ev.instanceId] ?? 0) + ev.count,
      }));

      for (let step = 0; step < ev.count; step++) {
        const seqIdx = perUnitStep[ev.instanceId] ?? 0;
        perUnitStep[ev.instanceId] = seqIdx + 1;
        setTimeout(() => {
          spawnVfx(
            [{ cardId: "bastion_pulse", owner: ev.owner, lane: ev.lane }],
            480
          );
          setBastionPendingOffset((prev) => {
            const nextVal = (prev[ev.instanceId] ?? 1) - 1;
            if (nextVal <= 0) {
              const copy = { ...prev };
              delete copy[ev.instanceId];
              return copy;
            }
            return { ...prev, [ev.instanceId]: nextVal };
          });
        }, startDelay + seqIdx * stepMs);
      }
    }
  }, [state]);

  // Turnos de la IA (solo en modo VS IA; en 1v1 Online el rival es un jugador real)
  useEffect(() => {
    if (onlineSession || !state || state.phase === "GAME_OVER") return;

    if (state.conjurationPause?.playerId === "ai") {
      if (
        drawBatch !== null ||
        Object.keys(conjuringUnits).length > 0 ||
        Object.keys(bastionPendingOffset).length > 0 ||
        actionLockCount > 0
      ) {
        return;
      }
      const timer = setTimeout(() => {
        const action = chooseNextAIAction(state);
        if (action && action.type === "RESOLVE_CONJURATION") {
          if (action.choice.action === "CAST_ULTIMATE") {
            const ultId = state.conjurationPause?.ultimateCardId;
            if (ultId === "ult_juicio") {
              const targetLane =
                action.choice.targetLane ??
                (state.board.human.findIndex((u) => u !== null) as LaneIndex);
              if (targetLane >= 0 && state.board.human[targetLane]) {
                holdLock(1180);
                spawnVfx(
                  [
                    {
                      cardId: `preview:${ultId}`,
                      owner: "human",
                      lane: targetLane,
                    },
                  ],
                  750
                );
                setTimeout(() => {
                  spawnVfx(
                    [
                      {
                        cardId: "ult_juicio",
                        owner: "human",
                        lane: targetLane,
                      },
                    ],
                    920
                  );
                  setTimeout(() => {
                    setState((prev) =>
                      prev ? applyGameAction(prev, action) : prev
                    );
                  }, 380);
                }, 750);
                return;
              }
            } else if (ultId) {
              holdLock(800);
              spawnVfx([{ cardId: `preview:${ultId}` }], 750);
              setTimeout(() => {
                spawnVfx([{ cardId: ultId }], 1050);
                setState((prev) => (prev ? applyGameAction(prev, action) : prev));
              }, 750);
              return;
            }
          } else if (action.choice.action === "CAST_SUPPORT") {
            const supId = state.conjurationPause?.supportCardId;
            if (supId === "apoyo_tactical_reserve") {
              holdLock(1800);
              spawnVfx([{ cardId: `preview:${supId}` }], 750);
              setTimeout(() => {
                pendingDrawDelayMsRef.current = 1000;
                pendingEnergyGainRef.current = { ai: 2 };
                spawnVfx([{ cardId: supId }], 1050);
                setState((prev) => (prev ? applyGameAction(prev, action) : prev));
              }, 750);
              return;
            }
          }
          setState((prev) => (prev ? applyGameAction(prev, action) : prev));
        }
      }, 1000);
      return () => clearTimeout(timer);
    }

    if (state.conjurationPause !== null || isBoardLocked) return;

    if (state.activePlayer === "ai") {
      const timer = setTimeout(() => {
        const action = chooseNextAIAction(state);
        if (action) {
          executePlayAction(state, action);
        }
      }, 750);
      return () => clearTimeout(timer);
    }
  }, [state, isBoardLocked, drawBatch, conjuringUnits, bastionPendingOffset, actionLockCount]);

  // Combate lento línea por línea (Col. 1 → Col. 5) con animación de embestida
  // Si se roban o conjuran cartas, o hay pulsos de Bastión/despliegues, el combate se detiene.
  useEffect(() => {
    if (!state) return;
    if (state.phase !== "COMBAT" || isBoardLocked) {
      setCombatAnim(null);
      return;
    }

    // 1) Buscar siguiente carril activo (Col. 1 → Col. 5)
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

      // 2) Si ESTA línea tiene un entorno de inicio de combate (Volcán, Grieta, Espinas),
      // se activa justo ahora al llegar el combate a esta línea con su animación propia
      if (
        !state.combat.laneEnvApplied &&
        hasLanePreCombatEffect(state, lane)
      ) {
        setCombatAnim({
          lane,
          humanAttacking: false,
          aiAttacking: false,
        });

        // Efecto visual del entorno en ESTA línea
        const envVfx: Array<Omit<ActiveTrickVfx, "id">> = [];
        if (lane === GAME_CONSTANTS.VOLCANO_LANE_INDEX) {
          if (state.board.human[lane]) {
            envVfx.push({ cardId: "env_volcan_hit", owner: "human", lane });
          }
          if (state.board.ai[lane]) {
            envVfx.push({ cardId: "env_volcan_hit", owner: "ai", lane });
          }
        } else {
          const env = state.laneEnvironments[lane];
          if (env?.cardId === "env_grieta_sismica") {
            envVfx.push({ cardId: "env_grieta_quake", lane });
          } else if (env?.cardId === "env_espinas") {
            const enemyOwner = getOpponent(env.placedBy);
            if (state.board[enemyOwner][lane]) {
              envVfx.push({
                cardId: "env_espinas_hit",
                owner: enemyOwner,
                lane,
              });
            }
          }
        }
        if (envVfx.length > 0) {
          spawnVfx(envVfx, 680);
        }

        const envTimer = setTimeout(() => {
          if (!onlineSession || onlineSession.role === "human") {
            dispatchAction({ type: "STEP_COMBAT" });
          }
        }, 620);
        return () => clearTimeout(envTimer);
      }

      const humanUnit = state.board.human[lane];
      const aiUnit = state.board.ai[lane];
      const bothPresent = Boolean(humanUnit && aiUnit);

      // En choque de 2 unidades: primero ataca firstPlayer (quien tuvo 2 fases),
      // luego responde secondPlayer (aunque haya quedado en 0 HP).
      // Unidades con 0 de daño efectivo (o congeladas) NO hacen animación de ataque.
      const canUnitAttack = (
        unit: BoardUnit | null,
        vsUnit: boolean
      ): boolean => {
        if (!unit || unit.frozen) return false;
        const effAtk = getEffectiveAttack(state, unit);
        const totalAtk = vsUnit
          ? effAtk
          : effAtk + (unit.focus > 0 ? unit.focus : 0);
        return totalAtk > 0;
      };

      let humanAttacking = false;
      let aiAttacking = false;

      if (bothPresent) {
        const attackerId =
          state.combat.laneStep === "FIRST"
            ? state.firstPlayer
            : state.secondPlayer;
        if (attackerId === "human") {
          humanAttacking = canUnitAttack(humanUnit, true);
        } else {
          aiAttacking = canUnitAttack(aiUnit, true);
        }
      } else {
        humanAttacking = canUnitAttack(humanUnit, false);
        aiAttacking = canUnitAttack(aiUnit, false);
      }

      const hasAnyAttack = humanAttacking || aiAttacking;
      const preDelay = !hasAnyAttack
        ? 240
        : bothPresent && state.combat.laneStep === "SECOND"
          ? 420
          : 620;
      const animDuration = hasAnyAttack ? 640 : 180;

      let resolveTimer: ReturnType<typeof setTimeout> | null = null;
      const lungeTimer = setTimeout(() => {
        if (hasAnyAttack) {
          playAttack();
        }
        setCombatAnim({
          lane,
          humanAttacking,
          aiAttacking,
        });

        resolveTimer = setTimeout(() => {
          setCombatAnim(null);
          if (!onlineSession || onlineSession.role === "human") {
            dispatchAction({ type: "STEP_COMBAT" });
          }
        }, animDuration);
      }, preDelay);

      return () => {
        clearTimeout(lungeTimer);
        if (resolveTimer) clearTimeout(resolveTimer);
      };
    }

    // 3) Fin de combate: Lago Curativo (Col. 5) con destello difuminado en los pies y siguiente turno
    const lakeLane = GAME_CONSTANTS.HEALING_LAKE_LANE_INDEX;
    const lakeVfx: Array<Omit<ActiveTrickVfx, "id">> = [];
    for (const pid of ["human", "ai"] as PlayerId[]) {
      const u = state.board[pid][lakeLane];
      if (u && u.lakeHealCount < GAME_CONSTANTS.HEALING_LAKE_MAX_TRIGGERS) {
        lakeVfx.push({ cardId: "env_lake_heal", owner: pid, lane: lakeLane });
      }
    }
    if (lakeVfx.length > 0) {
      spawnVfx(lakeVfx, 760);
    }

    const endTimer = setTimeout(() => {
      setCombatAnim(null);
      if (!onlineSession || onlineSession.role === "human") {
        dispatchAction({ type: "STEP_COMBAT" });
      }
    }, 850);

    return () => clearTimeout(endTimer);
  }, [state, isBoardLocked, onlineSession]);

  if (!state) {
    return (
      <StartScreen
        onStartGame={handleStartGame}
        onStartOnlineMatch={handleStartOnlineMatch}
      />
    );
  }

  const handlePlayCard = (instanceId: string, target?: PlayTarget) => {
    if (isBoardLocked) return;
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

    const action: GameAction = {
      type: "PLAY_CARD",
      playerId: "human",
      instanceId,
      target,
    };

    setDraggedCardId(null);
    setSelectedCardId(null);
    setPendingMove(null);

    if (state) {
      executePlayAction(state, action);
    }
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
    if (isBoardLocked) return;
    playPassPhase();
    setDraggedCardId(null);
    setSelectedCardId(null);
    setPendingMove(null);
    dispatchAction({ type: "PASS_PHASE", playerId: "human" });
  };

  const handleResolveConjuration = (choice: ConjurationChoice) => {
    if (!state?.conjurationPause) return;
    const ultId = state.conjurationPause.ultimateCardId;

    // Si elige lanzar Juicio gratis y hay unidades enemigas, dejar elegir cuál destruir
    if (
      choice.action === "CAST_ULTIMATE" &&
      ultId === "ult_juicio" &&
      choice.targetLane === undefined
    ) {
      const hasEnemy = state.board.ai.some((u) => u !== null);
      if (hasEnemy) {
        setPendingJuicioConjuration(true);
        return;
      }
    }

    setPendingJuicioConjuration(false);
    const resolveAction: GameAction = {
      type: "RESOLVE_CONJURATION",
      playerId: "human",
      choice,
    };

    if (choice.action === "CAST_ULTIMATE") {
      if (ultId === "ult_juicio" && choice.targetLane !== undefined) {
        const lane = choice.targetLane;
        holdLock(1180);
        spawnVfx([{ cardId: `preview:${ultId}`, owner: "ai", lane }], 750);
        setTimeout(() => {
          spawnVfx([{ cardId: "ult_juicio", owner: "ai", lane }], 920);
          setTimeout(() => {
            dispatchAction(resolveAction);
          }, 380);
        }, 750);
        return;
      } else if (ultId !== "ult_juicio") {
        holdLock(800);
        spawnVfx([{ cardId: `preview:${ultId}` }], 750);
        setTimeout(() => {
          spawnVfx([{ cardId: ultId }], 1050);
          dispatchAction(resolveAction);
        }, 750);
        return;
      }
    } else if (choice.action === "CAST_SUPPORT") {
      const supId = state.conjurationPause.supportCardId;
      if (supId === "apoyo_tactical_reserve") {
        holdLock(1800);
        spawnVfx([{ cardId: `preview:${supId}` }], 750);
        setTimeout(() => {
          pendingDrawDelayMsRef.current = 1000;
          pendingEnergyGainRef.current = { human: 2 };
          spawnVfx([{ cardId: supId }], 1050);
          dispatchAction(resolveAction);
        }, 750);
        return;
      }
    }

    dispatchAction(resolveAction);
  };

  const handleSelectJuicioTarget = (lane: LaneIndex) => {
    handleResolveConjuration({ action: "CAST_ULTIMATE", targetLane: lane });
  };

  // Arrastre táctil (Touch Drag & Drop) para celulares
  const handleTouchDragStart = (
    instance: CardInstance,
    x: number,
    y: number
  ) => {
    if (isBoardLocked) return;
    touchStartRef.current = { instance, x, y, dragging: false };
  };

  const handleTouchDragMove = (x: number, y: number) => {
    const start = touchStartRef.current;
    if (!start || isBoardLocked) return;
    const dist = Math.hypot(x - start.x, y - start.y);
    if (!start.dragging && dist > 10) {
      start.dragging = true;
      setDraggedCardId(start.instance.instanceId);
      setSelectedCardId(null);
      setInspected(null);
    }
    if (start.dragging) {
      setTouchGhost({ instance: start.instance, x, y });
    }
  };

  const handleTouchDragEnd = (x: number, y: number) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    setTouchGhost(null);
    if (!start || !start.dragging || !state) return;

    const instanceId = start.instance.instanceId;
    const vt = getValidDropTargets(state, "human", instanceId);
    const el = document.elementFromPoint(x, y);

    if (vt.canPlay && el) {
      const envEl = el.closest("[data-drop-env]") as HTMLElement | null;
      const slotEl = el.closest("[data-drop-slot]") as HTMLElement | null;
      const heroEl = el.closest("[data-drop-hero]") as HTMLElement | null;
      const boardEl = el.closest("[data-drop-board]") as HTMLElement | null;

      if (envEl?.dataset.dropEnv !== undefined) {
        const lane = Number(envEl.dataset.dropEnv) as LaneIndex;
        if (vt.centralLanes.includes(lane)) {
          handlePlayCard(instanceId, { lane });
          return;
        }
      }

      if (slotEl?.dataset.dropSlot) {
        const [ownerStr, laneStr] = slotEl.dataset.dropSlot.split("_");
        const owner = ownerStr as PlayerId;
        const lane = Number(laneStr) as LaneIndex;
        if (
          vt.slots.some((s) => s.owner === owner && s.lane === lane)
        ) {
          handlePlayCard(instanceId, { owner, lane });
          return;
        }
        if (vt.heroTarget === owner && !state.board[owner][lane]) {
          handlePlayCard(instanceId, { hero: owner });
          return;
        }
      }

      if (heroEl?.dataset.dropHero === "human" && vt.heroTarget === "human") {
        handlePlayCard(instanceId, { hero: "human" });
        return;
      }

      if (boardEl && vt.anyBoardDrop) {
        handlePlayCard(instanceId);
        return;
      }
    }

    setDraggedCardId(null);
  };

  return (
    <div className="mx-auto flex h-[100dvh] max-w-[1440px] flex-col gap-1 overflow-hidden px-1 py-1 sm:gap-2 sm:px-3 sm:py-2.5 lg:px-4">
      {/* Barra superior minimalista + Stepper unificado de Fase del Turno (Celular y PC) */}
      <header className="cosmic-panel shrink-0 overflow-hidden rounded-xl sm:rounded-2xl">
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 sm:px-3.5 sm:py-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="rounded-md bg-white/[0.07] px-2 py-0.5 font-display text-xs font-extrabold text-slate-200 sm:px-2.5 sm:text-sm">
              T{state.turn}
            </span>
            {onlineSession && (
              <span className="hidden rounded-md border border-[#38bdf8]/40 bg-[#38bdf8]/15 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-200 sm:inline">
                Sala {onlineSession.code}
              </span>
            )}
          </div>

          {/* Indicador compacto de turno activo */}
          <span
            className={`rounded-full px-2.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wider sm:px-3 sm:text-xs ${
              state.phase === "COMBAT"
                ? "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/55"
                : state.activePlayer === "human"
                  ? "bg-emerald-500/18 text-emerald-200 ring-1 ring-emerald-400/50"
                  : "bg-rose-500/18 text-rose-200 ring-1 ring-rose-400/50"
            }`}
          >
            {state.phase === "COMBAT"
              ? "Combate"
              : state.activePlayer === "human"
                ? "Tu turno"
                : onlineSession
                  ? "Turno Rival"
                  : "Turno IA"}
          </span>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              title={soundMuted ? "Activar sonidos" : "Silenciar sonidos"}
              aria-label={soundMuted ? "Activar sonidos" : "Silenciar sonidos"}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] p-1.5 text-slate-200 transition-[background-color,transform] duration-150 hover:bg-white/[0.1] active:scale-[0.97] sm:rounded-xl"
            >
              {soundMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-rose-300" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowLogsMobile(true)}
              title="Historial"
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] p-1.5 text-slate-200 transition-[background-color,transform] duration-150 hover:bg-white/[0.1] active:scale-[0.97] xl:hidden"
            >
              <ScrollText className="h-3.5 w-3.5 text-[#38bdf8]" />
            </button>
            {!onlineSession && (
              <button
                type="button"
                onClick={handleRematch}
                title="Reiniciar partida"
                className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] p-1.5 text-slate-200 transition-[background-color,transform] duration-150 hover:bg-white/[0.1] active:scale-[0.97] sm:rounded-xl"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#38bdf8]" />
              </button>
            )}
            <button
              type="button"
              onClick={handleBackToSetup}
              className="cursor-pointer rounded-lg px-1.5 py-1 font-display text-[11px] font-bold text-slate-400 transition-colors hover:text-white sm:rounded-xl sm:px-2 sm:text-xs"
            >
              Inicio
            </button>
          </div>
        </div>
        <div className="rainbow-divider" />
      </header>

      {/* Banner cuando el rival / IA activa su Umbral de 10 HP (espera a que termine Taxer/robos) */}
      {state.conjurationPause?.playerId === "ai" &&
        drawBatch === null &&
        Object.keys(conjuringUnits).length === 0 && (
        <div className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-400/60 bg-amber-500/15 px-4 py-1.5 font-display text-xs font-bold text-amber-200">
          <ShieldAlert className="h-4 w-4 animate-pulse text-amber-300" />
          {onlineSession
            ? "Tu rival activa su Conjuración de 10 HP..."
            : "La IA activa su Conjuración de 10 HP..."}
        </div>
      )}

      {/* Banner de selección de enemigo para Juicio */}
      {pendingJuicioConjuration && (
        <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[#c084fc]/70 bg-[#6c5ce7]/25 px-4 py-1.5 font-display text-xs font-bold text-[#e9d5ff]">
          <span>Juicio: haz clic en la unidad enemiga que quieres destruir.</span>
          <button
            type="button"
            onClick={() => setPendingJuicioConjuration(false)}
            className="cursor-pointer rounded-lg bg-white/10 px-2.5 py-0.5 text-[11px] hover:bg-white/20"
          >
            Volver
          </button>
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

      {/* Layout principal: Arena + Historial (secciones bien juntas al tablero sin vacíos) */}
      <div className="grid min-h-0 min-w-0 flex-1 gap-1.5 sm:gap-2 xl:grid-cols-[minmax(0,1fr)_250px]">
        <div className="flex min-h-0 min-w-0 flex-col justify-center gap-1.5 sm:justify-start sm:gap-2">
          <HealthBar
            player={state.players.ai}
            isFirstThisTurn={state.firstPlayer === "ai"}
            isActive={state.activePlayer === "ai"}
            isAI
            isHit={hitHero === "ai"}
          />

          {/* Envoltorio sin overflow-hidden: alinea cada overlay exactamente en tu mitad / mitad del rival del tablero y deja volar las cartas por encima de la cinta y la mano */}
          <div className="relative z-30 flex min-h-0 max-h-[44dvh] min-w-0 flex-1 flex-col sm:max-h-none">
            <Board
              state={state}
              activeCardId={activeCardId}
              validTargets={validTargets}
              combatAnim={combatAnim}
              pendingMove={pendingMove}
              pendingJuicioTarget={pendingJuicioConjuration}
              dyingUnits={dyingUnits}
              bouncedUnits={bouncedUnits}
              deployingUnits={deployingUnits}
              dashedUnits={dashedUnits}
              bonusAttackSlots={bonusAttackSlots}
              conjuringUnits={conjuringUnits}
              bastionPendingOffset={bastionPendingOffset}
              damagePopups={damagePopups}
              activeVfx={activeVfx}
              drawBatch={drawBatch}
              energyBatch={energyBatch}
              onDropPlay={handlePlayCard}
              onSelectMoveDestination={handleSelectMoveDestination}
              onSelectJuicioTarget={handleSelectJuicioTarget}
              onInspectUnit={(unit, effectiveAttack, effectiveHealth) =>
                setInspected({
                  kind: "UNIT",
                  unit,
                  effectiveAttack,
                  effectiveHealth,
                })
              }
              onInspectEnvironment={(cardId, ownerLabel) =>
                setInspected({ kind: "ENVIRONMENT", cardId, ownerLabel })
              }
            />
            {drawBatch && <DrawOverlay batch={drawBatch} />}
            {energyBatch && <EnergyGainOverlay batch={energyBatch} />}
          </div>

          <HealthBar
            player={state.players.human}
            isFirstThisTurn={state.firstPlayer === "human"}
            isActive={state.activePlayer === "human"}
            isHit={hitHero === "human"}
            canDropHeal={validTargets?.heroTarget === "human"}
            activeCardId={activeCardId}
            onDropHeal={(id) => handlePlayCard(id, { hero: "human" })}
          />

          {/* Stepper de las 4 Fases del Turno debajo de la cinta de información (+ botón PASAR en PC) */}
          <div className="cosmic-panel flex shrink-0 items-center justify-center gap-1 rounded-xl px-2 py-1 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-3 sm:py-1.5">
            <div className="hidden sm:block" />
            <div className="flex items-center justify-center gap-1 sm:gap-2">
              {PHASE_STEPS.map((step, idx) => {
                const active = state.phase === step.id;
                const currentIdx = PHASE_STEPS.findIndex(
                  (s) => s.id === state.phase
                );
                const passed = currentIdx > idx;
                return (
                  <div key={step.id} className="flex items-center gap-1 sm:gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-display text-[10px] font-extrabold transition-all duration-150 sm:px-3 sm:py-0.5 sm:text-xs ${
                        active
                          ? step.id === "COMBAT"
                            ? "bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/70 shadow-[0_0_12px_rgba(251,191,36,0.3)]"
                            : "bg-[#6c5ce7]/35 text-white ring-1 ring-[#c084fc]/75 shadow-[0_0_12px_rgba(192,132,252,0.3)]"
                          : passed
                            ? "text-slate-400"
                            : "text-slate-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          active
                            ? step.id === "COMBAT"
                              ? "bg-amber-300"
                              : "bg-[#c084fc]"
                            : passed
                              ? "bg-emerald-400/70"
                              : "bg-slate-600"
                        }`}
                      />
                      {step.label}
                    </span>
                    {idx < PHASE_STEPS.length - 1 && (
                      <span
                        className={`h-px w-2.5 sm:w-6 ${
                          passed ? "bg-emerald-400/50" : "bg-white/12"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Botón PASAR integrado en la barra de fases para PC */}
            <div className="hidden items-center justify-end sm:flex">
              {state.phase === "COMBAT" ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-display text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  <Swords className="h-3.5 w-3.5 animate-pulse" />
                  Combate
                </span>
              ) : (
                <button
                  type="button"
                  disabled={
                    state.activePlayer !== "human" ||
                    state.conjurationPause !== null ||
                    isBoardLocked ||
                    state.phase === "GAME_OVER"
                  }
                  onClick={handlePass}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1 font-display text-xs font-extrabold uppercase tracking-wider ${
                    state.activePlayer === "human" &&
                    state.conjurationPause === null &&
                    !isBoardLocked &&
                    state.phase !== "GAME_OVER"
                      ? "btn-cosmic cursor-pointer"
                      : "cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500"
                  }`}
                >
                  <span>
                    {state.activePlayer === "human" &&
                    state.conjurationPause === null &&
                    !isBoardLocked &&
                    state.phase !== "GAME_OVER"
                      ? "Pasar"
                      : onlineSession
                        ? "Turno Rival"
                        : "Turno IA"}
                  </span>
                  {state.activePlayer === "human" &&
                    state.conjurationPause === null &&
                    !isBoardLocked &&
                    state.phase !== "GAME_OVER" && (
                      <ArrowRight className="h-3.5 w-3.5" />
                    )}
                </button>
              )}
            </div>
          </div>

          <Hand
            state={state}
            isLocked={isBoardLocked}
            isOnline={Boolean(onlineSession)}
            hiddenCardIds={hiddenHandIds}
            onDragStart={(id) => {
              if (isBoardLocked) return;
              setDraggedCardId(id);
              setInspected(null);
            }}
            onDragEnd={() => setDraggedCardId(null)}
            onTouchDragStart={handleTouchDragStart}
            onTouchDragMove={handleTouchDragMove}
            onTouchDragEnd={handleTouchDragEnd}
            onInspectCard={(instance) => {
              setInspected({ kind: "HAND", instance });
            }}
            onPass={handlePass}
          />
        </div>

        {/* Historial lateral (solo desktop xl+) */}
        <aside className="cosmic-panel hidden min-h-0 flex-col rounded-2xl p-3 xl:flex">
          <div className="mb-2 flex shrink-0 items-center gap-1.5 border-b border-white/8 pb-2 font-display text-sm font-bold text-slate-200">
            <ScrollText className="h-4 w-4 text-[#38bdf8]" />
            Historial
          </div>
          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1 text-xs leading-snug">
            {state.logs.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-md border-l-2 px-2 py-1.5 ${LOG_TONE_CLASS[entry.tone]}`}
              >
                <span className="mr-1.5 font-mono text-[11px] text-slate-400">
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

      {/* Carta fantasma siguiendo el dedo al arrastrar en celular */}
      {touchGhost && (
        <div
          style={{ left: touchGhost.x, top: touchGhost.y }}
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 scale-110 opacity-95 drop-shadow-[0_14px_24px_rgba(56,189,248,0.55)]"
        >
          <HandCard
            instance={touchGhost.instance}
            playable
            selected
            forcePortrait
            onDragStart={() => {}}
            onDragEnd={() => {}}
            onInspect={() => {}}
          />
        </div>
      )}

      {/* Drawer móvil de Historial */}
      {showLogsMobile && (
        <div
          onClick={() => setShowLogsMobile(false)}
          className="fixed inset-0 z-50 flex justify-end bg-[#05050b]/75 backdrop-blur-sm xl:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cosmic-panel flex h-full w-72 max-w-[85vw] flex-col p-4"
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
              <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-white">
                <ScrollText className="h-4 w-4 text-[#38bdf8]" />
                Historial
              </span>
              <button
                type="button"
                onClick={() => setShowLogsMobile(false)}
                className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.06] p-1 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto pr-1 text-xs leading-snug">
              {state.logs.map((entry) => (
                <div
                  key={entry.id}
                  className={`rounded-md border-l-2 px-2 py-1.5 ${LOG_TONE_CLASS[entry.tone]}`}
                >
                  <span className="mr-1.5 font-mono text-[11px] text-slate-400">
                    T{entry.turn}
                  </span>
                  {entry.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Conjuración en 10 HP (espera primero a que Taxer/robos terminen de conjurar) */}
      {state.conjurationPause?.playerId === "human" &&
        !pendingJuicioConjuration &&
        drawBatch === null &&
        Object.keys(conjuringUnits).length === 0 &&
        actionLockCount === 0 && (
          <ConjurationModal
            pause={state.conjurationPause}
            canCastUltimate={
              state.conjurationPause.ultimateCardId !== "ult_juicio" ||
              state.board.ai.some((u) => u !== null)
            }
            onResolve={handleResolveConjuration}
          />
        )}

      {/* Modal de confirmación para abandonar partida */}
      {showLeaveConfirm && (
        <div
          onClick={() => setShowLeaveConfirm(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05050b]/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-pop cosmic-card w-full max-w-xs p-5 text-center sm:max-w-sm sm:p-6"
          >
            <h2 className="font-display text-xl font-extrabold text-white">
              ¿Abandonar partida?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {onlineSession
                ? "Si abandonas ahora, la partida terminará y tu rival ganará automáticamente."
                : "Se perderá el progreso de la partida actual."}
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowLeaveConfirm(false)}
                className="flex-1 cursor-pointer rounded-xl border border-white/15 bg-white/[0.07] py-2.5 font-display text-xs font-bold uppercase tracking-wider text-slate-100 transition hover:bg-white/[0.14]"
              >
                Quedarse
              </button>
              <button
                type="button"
                onClick={handleConfirmLeave}
                className="flex-1 cursor-pointer rounded-xl border border-rose-400/50 bg-rose-500/25 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-rose-200 transition hover:bg-rose-500/35"
              >
                Abandonar
              </button>
            </div>
          </div>
        </div>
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
                {state.winReason === "FORFEIT"
                  ? state.winner === "human"
                    ? "Tu rival abandonó la partida."
                    : "Abandonaste la partida."
                  : state.winReason === "DECK_OUT"
                    ? state.winner === "human"
                      ? onlineSession
                        ? "Tu rival se quedó sin cartas en el mazo."
                        : "La IA se quedó sin cartas en el mazo."
                      : "Te quedaste sin cartas en el mazo."
                    : state.winner === "human"
                      ? onlineSession
                        ? "Redujiste a tu rival a 0 HP."
                        : "Redujiste a la IA a 0 HP."
                      : "Tu vida llegó a 0 HP."}
              </p>
              <div className="mt-5 flex gap-2">
                {!onlineSession && (
                  <button
                    type="button"
                    onClick={handleRematch}
                    className="btn-cosmic flex-1 cursor-pointer rounded-xl py-2.5 font-display text-xs font-extrabold uppercase tracking-wider"
                  >
                    Revancha
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleConfirmLeave}
                  className={`flex-1 cursor-pointer rounded-xl py-2.5 font-display text-xs font-bold uppercase tracking-wider transition ${
                    onlineSession
                      ? "btn-cosmic font-extrabold"
                      : "border border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]"
                  }`}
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
