export type PlayerId = "human" | "ai";
export type PlayerRole = "A" | "B";
export type LaneIndex = 0 | 1 | 2 | 3 | 4;
export type LaneEnvironment = "VOLCANO" | "NEUTRAL" | "HEALING_LAKE";

export type CardType = "PERSONAJE" | "TRUCO";
export type CardSubcategory = "ENTORNO";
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
  | "CENTRAL_LANE";

export type LaneEnvironmentEffect =
  | { kind: "COMBAT_START_DAMAGE"; amount: number }
  | { kind: "COMBAT_START_BUFF_ATTACK"; amount: number }
  | { kind: "END_TURN_BUFF"; attack: number; health: number }
  | { kind: "END_TURN_DAMAGE"; amount: number }
  | { kind: "END_TURN_HEAL_HERO"; amount: number }
  | { kind: "PASSIVE_ATTACK_DELTA"; amount: number };

export interface ActiveLaneEnvironment {
  cardId: string;
  name: string;
  shortLabel: string;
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
  | { kind: "SUMMON_TOKENS"; cardId: string; count: number }
  // Nuevos efectos de los 14 personajes
  | { kind: "HEAL_TEAM_IF_IN_ENVIRONMENT"; amount: number }
  | { kind: "BONUS_ATTACK_SELF" }
  | { kind: "GRANT_IMMUNITY_THIS_TURN" }
  | { kind: "FREEZE_OPPOSING_UNIT" };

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
  /** Palabras clave predeterminadas y reutilizables */
  protection?: number; // Protección x
  focus?: number; // Focus x
  onHealGainHealth?: number; // Pasiva estilo Bastión Orbital (+x vida cuando cualquiera se cure)
  onHeroDamageDraw?: number; // Pasiva estilo Taxer (roba x carta al dañar al héroe rival)
  onPlayEffect?: CardEffect;
  trickEffects?: CardEffect[];
  environmentConfig?: {
    shortLabel: string;
    effect: LaneEnvironmentEffect;
  };
}

export interface CardInstance {
  instanceId: string;
  cardId: string;
  /** Sobrescribe el coste (ej. 1 de energía para cartas especiales guardadas en mano). */
  costOverride?: number;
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
  /** Veces que esta unidad ya recibió el beneficio del Lago Curativo (máx. 3) */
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
  | { action: "CAST_ULTIMATE" }
  | { action: "CAST_SUPPORT" }
  | { action: "SAVE_BOTH" };

export interface CombatProgress {
  volcanoApplied: boolean;
  nextLane: number; // 0..4, 5 = terminado
  activeLane: LaneIndex | null;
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
}

export interface GameState {
  turn: number;
  phase: TurnPhase;
  firstPlayer: PlayerId;
  secondPlayer: PlayerId;
  activePlayer: PlayerId | null;
  players: Record<PlayerId, PlayerState>;
  board: Record<PlayerId, (BoardUnit | null)[]>;
  /** Entornos activos colocados en Col. 2, 3 o 4 (índices 1, 2, 3). Nuevo reemplaza al anterior. */
  laneEnvironments: (ActiveLaneEnvironment | null)[];
  combat: CombatProgress;
  conjurationPause: ConjurationPauseState | null;
  winner: PlayerId | null;
  winReason: "HP_ZERO" | "DECK_OUT" | null;
  logs: GameLogEntry[];
  nextUid: number;
}

/** Acciones serializables listas para sincronizarse por Supabase Realtime */
export type GameAction =
  | {
      type: "PLAY_CARD";
      playerId: PlayerId;
      instanceId: string;
      target?: PlayTarget;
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
    };
