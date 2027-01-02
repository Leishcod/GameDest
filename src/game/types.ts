export type PlayerId = "human" | "ai";
export type PlayerRole = "A" | "B";
export type LaneIndex = 0 | 1 | 2 | 3 | 4;
export type LaneEnvironment = "VOLCANO" | "NEUTRAL" | "HEALING_LAKE";

export type CardType = "PERSONAJE" | "TRUCO";
export type CardSubcategory = "ENTORNO" | "ULTIMATE" | "APOYO";
export type EnvironmentScope = "ALLY" | "NEUTRAL"; // (A) Apoyo al dueño | (N) Neutro
export type SpecialCardTier = "STANDARD" | "ULTIMATE_TRUCO" | "APOYO_TRUCO";
export type CardAccent =
  | "amber"
  | "crimson"
  | "cyan"
  | "emerald"
  | "violet"
  | "slate";

export type TrickTargetType =
  | "NONE"
  | "ALLY_UNIT"
  | "ENEMY_UNIT"
  | "ANY_UNIT"
  | "ANY_ENEMY_SLOT"
  | "ALLY_UNIT_OR_HERO"
  | "CENTRAL_LANE";

export type LaneEnvironmentEffect =
  | { kind: "COMBAT_START_DAMAGE_ALL"; amount: number } // Grieta Sísmica (N)
  | { kind: "PASSIVE_ALLY_BUFF"; attack: number; health: number } // Santuario (A)
  | { kind: "PASSIVE_ENEMY_DEBUFF"; attack: number; health: number } // Niebla (A)
  | { kind: "COMBAT_START_ALLY_BUFF_ATTACK"; amount: number } // Núcleo de carga (A)
  | { kind: "COMBAT_START_ENEMY_DAMAGE"; amount: number }; // Espinas (A)

export interface ActiveLaneEnvironment {
  cardId: string;
  name: string;
  shortLabel: string;
  scope: EnvironmentScope;
  accentColor: CardAccent;
  effect: LaneEnvironmentEffect;
  placedBy: PlayerId;
}

export type CardEffect =
  | { kind: "HEAL_HERO"; amount: number }
  | { kind: "DAMAGE_ENEMY_HERO"; amount: number }
  | { kind: "DRAW_CARDS"; amount: number }
  | { kind: "GAIN_ENERGY"; amount: number }
  | { kind: "DAMAGE_UNIT"; amount: number }
  | { kind: "BUFF_UNIT"; attack: number; health: number }
  | { kind: "DAMAGE_ALL_ENEMY_UNITS"; amount: number }
  | { kind: "BUFF_ALL_ALLIES"; attack: number; health: number }
  | { kind: "DAMAGE_OPPOSING_UNIT"; amount: number }
  | { kind: "DESTROY_STRONGEST_ENEMY_UNIT" }
  | { kind: "DESTROY_TARGET_UNIT" }
  | { kind: "SUMMON_TOKENS"; cardId: string; count: number }
  // Efectos de personajes
  | { kind: "HEAL_TEAM_IF_IN_ENVIRONMENT"; amount: number }
  | { kind: "BONUS_ATTACK_SELF" }
  | { kind: "GRANT_IMMUNITY_THIS_TURN" }
  | { kind: "FREEZE_OPPOSING_UNIT" }
  // Nuevos efectos de trucos
  | { kind: "BONUS_ATTACK_TARGET" } // Adrenalina
  | { kind: "DAMAGE_ADJACENT_ENEMIES"; amount: number } // Meteoro (línea + costados)
  | { kind: "BOUNCE_TO_DECK" } // Trampolín (rebota al mazo rival)
  | { kind: "HEAL_ALLY_OR_HERO"; amount: number } // Hierrizar (+3 jugador o aliado)
  | { kind: "MOVE_ALLY_UNIT" } // Furtivador (mueve aliado a otra línea)
  // Nuevos efectos de Ultimates
  | { kind: "DEBUFF_ALL_ENEMY_UNITS"; attack: number; health: number } // Cataclismo (-2/-2)
  | { kind: "FREEZE_ALL_ENEMY_UNITS" } // Invierno
  | { kind: "GRANT_HERO_IMMUNITY_THIS_TURN" } // Infinito
  | { kind: "DRAW_BUFFED_CARD"; attack: number; health: number } // Juicio (+2/+2 a la carta robada)
  /** Conjuración: genera x cartas aleatorias sin disminuir el mazo restante */
  | {
      kind: "CONJURE_CARDS";
      amount: number;
      filter?: "ANY" | "PERSONAJE" | "TRUCO" | "ENTORNO";
      bonusAttack?: number;
      bonusHealth?: number;
    };

export interface CardDefinition {
  id: string;
  name: string;
  type: CardType;
  subcategory?: CardSubcategory;
  tier: SpecialCardTier;
  cost: number;
  attack?: number;
  health?: number;
  description: string;
  accentColor: CardAccent;
  imageUrl?: string;
  targetType?: TrickTargetType;
  /** Límites de daño efectivo del objetivo (ej. Mordida ≤ 4, Cohete Fantástico ≥ 4) */
  targetMaxAttack?: number;
  targetMinAttack?: number;
  /** Cartas solo visuales / entornos fijos del tablero (no seleccionables en mazo ni conjurables) */
  nonDeckable?: boolean;
  protection?: number;
  focus?: number;
  onHealGainHealth?: number;
  onHeroDamageDraw?: number;
  onHeroDamageConjure?: number;
  onPlayEffect?: CardEffect;
  trickEffects?: CardEffect[];
  environmentConfig?: {
    shortLabel: string;
    scope: EnvironmentScope;
    effect: LaneEnvironmentEffect;
  };
}

export interface CardInstance {
  instanceId: string;
  cardId: string;
  costOverride?: number;
  /** Bonos permanentes en mano (ej. carta robada por Juicio: +2/+2) */
  bonusAttack?: number;
  bonusHealth?: number;
}

export interface BoardUnit {
  instanceId: string;
  cardId: string;
  owner: PlayerId;
  lane: LaneIndex;
  name: string;
  attack: number;
  health: number;
  maxHealth: number;
  accentColor: CardAccent;
  imageUrl?: string;
  description: string;
  protection: number;
  focus: number;
  frozen: boolean;
  immuneThisTurn: boolean;
  onHealGainHealth: number;
  onHeroDamageDraw: number;
  onHeroDamageConjure: number;
  lakeHealCount: number;
}

export type TurnPhase =
  | "DEPLOY_1"
  | "RESPONSE"
  | "TRICK_CLOSE"
  | "COMBAT"
  | "GAME_OVER";

export interface ConjurationPauseState {
  playerId: PlayerId;
  ultimateCardId: string;
  supportCardId: string;
  resumePhase: TurnPhase;
  resumeCombatLane?: number;
}

export type ConjurationChoice =
  | { action: "CAST_ULTIMATE"; targetLane?: LaneIndex }
  | { action: "CAST_SUPPORT" }
  | { action: "SAVE_BOTH" };

export interface CombatProgress {
  laneEnvApplied: boolean;
  nextLane: number;
  activeLane: LaneIndex | null;
  /** En choque de 2 unidades: "FIRST" (ataca quien tuvo 2 fases) → "SECOND" (responde el rival) */
  laneStep: "FIRST" | "SECOND";
  /** Si el defensor cayó a ≤0 HP por el golpe inicial, responde igual y muere al terminar su ataque */
  pendingRetaliationDeath?: boolean;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  role: PlayerRole;
  hp: number;
  maxHp: number;
  thresholdTriggered: boolean;
  immuneThisTurn: boolean;
  energy: number;
  maxEnergy: number;
  deck: CardInstance[];
  hand: CardInstance[];
  ultimateCardId: string;
  supportCardId: string;
}

export type LogTone =
  | "info"
  | "volcano"
  | "lake"
  | "combat"
  | "threshold"
  | "trick"
  | "victory";

export interface GameLogEntry {
  id: string;
  turn: number;
  text: string;
  tone: LogTone;
}

export interface PlayTarget {
  lane?: LaneIndex;
  owner?: PlayerId;
  /** Para Hierrizar al jugador */
  hero?: PlayerId;
  /** Para Furtivador (línea de destino) */
  destinationLane?: LaneIndex;
}

export interface GameState {
  turn: number;
  phase: TurnPhase;
  firstPlayer: PlayerId;
  secondPlayer: PlayerId;
  activePlayer: PlayerId | null;
  players: Record<PlayerId, PlayerState>;
  board: Record<PlayerId, (BoardUnit | null)[]>;
  laneEnvironments: (ActiveLaneEnvironment | null)[];
  combat: CombatProgress;
  conjurationPause: ConjurationPauseState | null;
  winner: PlayerId | null;
  winReason: "HP_ZERO" | "DECK_OUT" | "FORFEIT" | null;
  logs: GameLogEntry[];
  /** Avisos recientes cuando un jugador intenta robar/conjurar con 8 cartas en mano */
  handLimitNotices: Array<{ id: string; playerId: PlayerId }>;
  /** Disparadores recientes de conjuración por habilidad de unidad (ej. Taxer) */
  conjureTriggers: Array<{
    id: string;
    playerId: PlayerId;
    lane: LaneIndex;
    cardId: string;
  }>;
  /** Pulsos pendientes de curación de Bastión Orbital (+1 HP por cada entidad curada) */
  bastionHealEvents: Array<{
    id: string;
    owner: PlayerId;
    lane: LaneIndex;
    instanceId: string;
    count: number;
  }>;
  nextUid: number;
}

export type GameAction =
  | {
      type: "PLAY_CARD";
      playerId: PlayerId;
      instanceId: string;
      target?: PlayTarget;
      /** Si true, invoca el personaje y difiere su onPlayEffect hasta TRIGGER_ON_PLAY */
      deferOnPlay?: boolean;
    }
  | {
      type: "TRIGGER_ON_PLAY";
      playerId: PlayerId;
      lane: LaneIndex;
      cardId: string;
    }
  | {
      type: "PASS_PHASE";
      playerId: PlayerId;
    }
  | {
      type: "STEP_COMBAT";
    }
  | {
      type: "RESOLVE_CONJURATION";
      playerId: PlayerId;
      choice: ConjurationChoice;
    }
  | {
      type: "FORFEIT";
      playerId: PlayerId;
    };
