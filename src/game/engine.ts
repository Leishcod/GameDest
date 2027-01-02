import {
  CARD_CATALOG,
  DEFAULT_DECK_LIST,
  DEFAULT_SUPPORT_CARD_ID,
  getCardDefinition,
} from "./cards";
import { GAME_CONSTANTS } from "./constants";
import {
  BoardUnit,
  CardEffect,
  CardInstance,
  ConjurationChoice,
  GameAction,
  GameState,
  LaneIndex,
  LogTone,
  PlayerId,
  PlayTarget,
  TurnPhase,
} from "./types";

export function getOpponent(playerId: PlayerId): PlayerId {
  return playerId === "human" ? "ai" : "human";
}

export function getCardCost(card: CardInstance): number {
  if (typeof card.costOverride === "number") {
    return card.costOverride;
  }
  return getCardDefinition(card.cardId).cost;
}

export function isLaneEnvironment(state: GameState, lane: LaneIndex): boolean {
  return (
    lane === GAME_CONSTANTS.VOLCANO_LANE_INDEX ||
    lane === GAME_CONSTANTS.HEALING_LAKE_LANE_INDEX ||
    state.laneEnvironments[lane] !== null
  );
}

export function getEffectiveAttack(state: GameState, unit: BoardUnit): number {
  const env = state.laneEnvironments[unit.lane];
  if (!env) return unit.attack;

  if (
    env.effect.kind === "PASSIVE_ALLY_BUFF" &&
    env.placedBy === unit.owner
  ) {
    return unit.attack + env.effect.attack;
  }
  if (
    env.effect.kind === "PASSIVE_ENEMY_DEBUFF" &&
    env.placedBy !== unit.owner
  ) {
    return Math.max(0, unit.attack - env.effect.attack);
  }
  return unit.attack;
}

export function getEffectiveHealth(state: GameState, unit: BoardUnit): number {
  const env = state.laneEnvironments[unit.lane];
  if (!env) return unit.health;

  if (
    env.effect.kind === "PASSIVE_ALLY_BUFF" &&
    env.placedBy === unit.owner
  ) {
    return unit.health + env.effect.health;
  }
  if (
    env.effect.kind === "PASSIVE_ENEMY_DEBUFF" &&
    env.placedBy !== unit.owner
  ) {
    return unit.health - env.effect.health;
  }
  return unit.health;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function allocUid(state: GameState, prefix: string): string {
  const id = `${prefix}_${state.nextUid}`;
  state.nextUid += 1;
  return id;
}

function addLog(state: GameState, text: string, tone: LogTone = "info"): void {
  state.logs.unshift({
    id: allocUid(state, "log"),
    turn: state.turn,
    text,
    tone,
  });
  if (state.logs.length > 60) {
    state.logs.length = 60;
  }
}

function cleanupZeroHealthUnits(state: GameState, reason?: string): void {
  for (const pid of ["human", "ai"] as PlayerId[]) {
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      const unit = state.board[pid][i];
      if (!unit) continue;
      if (getEffectiveHealth(state, unit) <= 0) {
        state.board[pid][i] = null;
        addLog(
          state,
          reason
            ? `${reason}: ${unit.name} (Col. ${i + 1}) muere al instante.`
            : `${unit.name} (Col. ${i + 1}) queda en 0 de vida y muere.`,
          "combat"
        );
      }
    }
  }
}

function buildShuffledDeck(
  owner: PlayerId,
  startUid: number,
  customDeck?: string[]
): { deck: CardInstance[]; nextUid: number } {
  let uid = startUid;
  const sourceList =
    customDeck && customDeck.length >= GAME_CONSTANTS.MIN_DECK_SIZE
      ? customDeck
      : DEFAULT_DECK_LIST;
  const list = sourceList.slice(0, GAME_CONSTANTS.MAX_DECK_SIZE);
  const instances: CardInstance[] = list.map((cardId) => {
    const instance: CardInstance = {
      instanceId: `${owner}_c_${uid}`,
      cardId,
    };
    uid += 1;
    return instance;
  });
  return { deck: shuffleArray(instances), nextUid: uid };
}

export interface CreateGameOptions {
  firstPlayer: PlayerId;
  humanUltimateId: string;
  aiUltimateId: string;
  humanDeck?: string[];
  aiDeck?: string[];
  humanName?: string;
  aiName?: string;
}

export function createInitialGameState(options: CreateGameOptions): GameState {
  const {
    firstPlayer,
    humanUltimateId,
    aiUltimateId,
    humanDeck,
    aiDeck,
    humanName = "Comandante",
    aiName = "IA Táctica",
  } = options;

  const secondPlayer = getOpponent(firstPlayer);

  const humanDeckBuild = buildShuffledDeck("human", 1, humanDeck);
  const aiDeckBuild = buildShuffledDeck("ai", humanDeckBuild.nextUid, aiDeck);

  const humanHand = humanDeckBuild.deck.splice(
    0,
    GAME_CONSTANTS.INITIAL_HAND_SIZE
  );
  const aiHand = aiDeckBuild.deck.splice(0, GAME_CONSTANTS.INITIAL_HAND_SIZE);

  const state: GameState = {
    turn: 1,
    phase: "DEPLOY_1",
    firstPlayer,
    secondPlayer,
    activePlayer: firstPlayer,
    players: {
      human: {
        id: "human",
        name: humanName,
        role: firstPlayer === "human" ? "A" : "B",
        hp: GAME_CONSTANTS.INITIAL_HP,
        maxHp: GAME_CONSTANTS.INITIAL_HP,
        thresholdTriggered: false,
        immuneThisTurn: false,
        energy: GAME_CONSTANTS.INITIAL_ENERGY,
        maxEnergy: GAME_CONSTANTS.INITIAL_ENERGY,
        deck: humanDeckBuild.deck,
        hand: humanHand,
        ultimateCardId: humanUltimateId,
        supportCardId: DEFAULT_SUPPORT_CARD_ID,
      },
      ai: {
        id: "ai",
        name: aiName,
        role: firstPlayer === "ai" ? "A" : "B",
        hp: GAME_CONSTANTS.INITIAL_HP,
        maxHp: GAME_CONSTANTS.INITIAL_HP,
        thresholdTriggered: false,
        immuneThisTurn: false,
        energy: GAME_CONSTANTS.INITIAL_ENERGY,
        maxEnergy: GAME_CONSTANTS.INITIAL_ENERGY,
        deck: aiDeckBuild.deck,
        hand: aiHand,
        ultimateCardId: aiUltimateId,
        supportCardId: DEFAULT_SUPPORT_CARD_ID,
      },
    },
    board: {
      human: [null, null, null, null, null],
      ai: [null, null, null, null, null],
    },
    laneEnvironments: [null, null, null, null, null],
    combat: {
      laneEnvApplied: false,
      nextLane: 0,
      activeLane: null,
      laneStep: "FIRST",
      pendingRetaliationDeath: false,
    },
    conjurationPause: null,
    winner: null,
    winReason: null,
    logs: [],
    handLimitNotices: [],
    conjureTriggers: [],
    bastionHealEvents: [],
    nextUid: aiDeckBuild.nextUid + 1,
  };

  addLog(
    state,
    `Partida iniciada. ${state.players[firstPlayer].name} actúa primero en el Turno 1.`,
    "info"
  );

  return state;
}

export function isCardTypeAllowedInPhase(
  state: GameState,
  playerId: PlayerId,
  cardType: "PERSONAJE" | "TRUCO"
): boolean {
  if (state.phase === "GAME_OVER" || state.conjurationPause !== null) {
    return false;
  }
  if (state.activePlayer !== playerId) {
    return false;
  }

  switch (state.phase) {
    case "DEPLOY_1":
      return playerId === state.firstPlayer && cardType === "PERSONAJE";
    case "RESPONSE":
      return playerId === state.secondPlayer;
    case "TRICK_CLOSE":
      return playerId === state.firstPlayer && cardType === "TRUCO";
    default:
      return false;
  }
}

export interface ValidTargetsInfo {
  canPlay: boolean;
  anyBoardDrop: boolean;
  slots: Array<{ owner: PlayerId; lane: LaneIndex }>;
  centralLanes: LaneIndex[];
  heroTarget: PlayerId | null;
  requiresDestinationLane: boolean;
}

export function getValidDropTargets(
  state: GameState,
  playerId: PlayerId,
  instanceId: string
): ValidTargetsInfo {
  const empty: ValidTargetsInfo = {
    canPlay: false,
    anyBoardDrop: false,
    slots: [],
    centralLanes: [],
    heroTarget: null,
    requiresDestinationLane: false,
  };

  const player = state.players[playerId];
  const card = player.hand.find((c) => c.instanceId === instanceId);
  if (!card) return empty;

  const def = getCardDefinition(card.cardId);
  if (!isCardTypeAllowedInPhase(state, playerId, def.type)) return empty;

  const cost = getCardCost(card);
  if (player.energy < cost) return empty;

  if (def.type === "PERSONAJE") {
    const slots: Array<{ owner: PlayerId; lane: LaneIndex }> = [];
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      if (state.board[playerId][i] === null) {
        slots.push({ owner: playerId, lane: i as LaneIndex });
      }
    }
    return {
      ...empty,
      canPlay: slots.length > 0,
      slots,
    };
  }

  const targetType = def.targetType ?? "NONE";
  const isMoveTrick = Boolean(
    def.trickEffects?.some((e) => e.kind === "MOVE_ALLY_UNIT")
  );

  if (targetType === "NONE") {
    return { ...empty, canPlay: true, anyBoardDrop: true };
  }

  if (targetType === "CENTRAL_LANE") {
    return {
      ...empty,
      canPlay: true,
      centralLanes: [...GAME_CONSTANTS.CENTRAL_LANE_INDICES],
    };
  }

  if (targetType === "ANY_ENEMY_SLOT") {
    const opp = getOpponent(playerId);
    const slots: Array<{ owner: PlayerId; lane: LaneIndex }> = [];
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      slots.push({ owner: opp, lane: i as LaneIndex });
      slots.push({ owner: playerId, lane: i as LaneIndex });
    }
    return {
      ...empty,
      canPlay: true,
      slots,
    };
  }

  if (targetType === "ALLY_UNIT_OR_HERO") {
    const slots: Array<{ owner: PlayerId; lane: LaneIndex }> = [];
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      if (state.board[playerId][i] !== null) {
        slots.push({ owner: playerId, lane: i as LaneIndex });
      }
    }
    return {
      ...empty,
      canPlay: true,
      slots,
      heroTarget: playerId,
    };
  }

  const opponent = getOpponent(playerId);
  const slots: Array<{ owner: PlayerId; lane: LaneIndex }> = [];

  if (targetType === "ALLY_UNIT" || targetType === "ANY_UNIT") {
    // Si es Furtivador, necesita al menos 1 carril libre propio para mover
    if (isMoveTrick) {
      const hasEmpty = state.board[playerId].some((u) => u === null);
      if (!hasEmpty) return empty;
    }
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      if (state.board[playerId][i] !== null) {
        slots.push({ owner: playerId, lane: i as LaneIndex });
      }
    }
  }
  if (targetType === "ENEMY_UNIT" || targetType === "ANY_UNIT") {
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      const enemy = state.board[opponent][i];
      if (enemy !== null) {
        const effAtk = getEffectiveAttack(state, enemy);
        const meetsMax =
          def.targetMaxAttack === undefined || effAtk <= def.targetMaxAttack;
        const meetsMin =
          def.targetMinAttack === undefined || effAtk >= def.targetMinAttack;
        if (meetsMax && meetsMin) {
          slots.push({ owner: opponent, lane: i as LaneIndex });
        }
      }
    }
  }

  return {
    ...empty,
    canPlay: slots.length > 0,
    slots,
    requiresDestinationLane: isMoveTrick,
  };
}

export function canPlayCard(
  state: GameState,
  playerId: PlayerId,
  instanceId: string
): boolean {
  return getValidDropTargets(state, playerId, instanceId).canPlay;
}

function recordHandLimit(state: GameState, playerId: PlayerId): void {
  state.handLimitNotices.push({
    id: allocUid(state, "hlim"),
    playerId,
  });
  if (state.handLimitNotices.length > 10) {
    state.handLimitNotices.shift();
  }
  addLog(
    state,
    `${state.players[playerId].name}: límite de cartas en mano alcanzado (${GAME_CONSTANTS.MAX_HAND_SIZE}/${GAME_CONSTANTS.MAX_HAND_SIZE}).`,
    "info"
  );
}

function conjureCards(
  state: GameState,
  playerId: PlayerId,
  amount: number,
  filter: "ANY" | "PERSONAJE" | "TRUCO" | "ENTORNO" = "ANY",
  bonusAttack = 0,
  bonusHealth = 0
): void {
  const player = state.players[playerId];
  const pool = Object.values(CARD_CATALOG).filter((c) => {
    if (c.tier !== "STANDARD" || c.id === "drone_token" || c.nonDeckable)
      return false;
    if (filter === "PERSONAJE") return c.type === "PERSONAJE";
    if (filter === "TRUCO") return c.type === "TRUCO" && !c.subcategory;
    if (filter === "ENTORNO")
      return c.type === "TRUCO" && c.subcategory === "ENTORNO";
    return true;
  });
  if (pool.length === 0) return;

  let blocked = false;
  let conjuredNames: string[] = [];

  for (let i = 0; i < amount; i++) {
    if (player.hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE) {
      if (!blocked) {
        recordHandLimit(state, playerId);
        blocked = true;
      }
      continue;
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const inst: CardInstance = {
      instanceId: allocUid(state, `${playerId}_conj`),
      cardId: picked.id,
      ...(picked.type === "PERSONAJE" && (bonusAttack || bonusHealth)
        ? { bonusAttack, bonusHealth }
        : {}),
    };
    player.hand.push(inst);
    conjuredNames.push(picked.name);
  }

  if (conjuredNames.length > 0) {
    addLog(
      state,
      `${player.name} conjura ${conjuredNames.length} carta(s) aleatoria(s) sin gastar mazo.`,
      "trick"
    );
  }
}

function drawCards(
  state: GameState,
  playerId: PlayerId,
  count: number
): boolean {
  const player = state.players[playerId];
  let blocked = false;
  for (let i = 0; i < count; i++) {
    if (player.hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE) {
      if (!blocked) {
        recordHandLimit(state, playerId);
        blocked = true;
      }
      continue;
    }
    const drawn = player.deck.shift();
    if (!drawn) {
      const winner = getOpponent(playerId);
      state.winner = winner;
      state.winReason = "DECK_OUT";
      state.phase = "GAME_OVER";
      state.activePlayer = null;
      state.conjurationPause = null;
      addLog(
        state,
        `${player.name} intentó robar sin cartas en su mazo. ¡${state.players[winner].name} gana!`,
        "victory"
      );
      return false;
    }
    player.hand.push(drawn);
  }
  return true;
}

function notifyHealEvent(state: GameState, healedCount: number): void {
  if (healedCount <= 0) return;
  for (const pid of ["human", "ai"] as PlayerId[]) {
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      const u = state.board[pid][i];
      if (!u || u.onHealGainHealth <= 0) continue;
      const bonus = u.onHealGainHealth * healedCount;
      u.health += bonus;
      u.maxHealth = Math.max(u.maxHealth, u.health);
      state.bastionHealEvents.push({
        id: allocUid(state, "bastion_h"),
        owner: pid,
        lane: i as LaneIndex,
        instanceId: u.instanceId,
        count: bonus,
      });
      if (state.bastionHealEvents.length > 10) {
        state.bastionHealEvents.shift();
      }
      addLog(
        state,
        `${u.name} (Col. ${i + 1}) gana +${bonus} Vida por curación → ${getEffectiveAttack(state, u)}/${getEffectiveHealth(state, u)}.`,
        "lake"
      );
    }
  }
}

function healHero(state: GameState, playerId: PlayerId, amount: number): void {
  if (amount <= 0) return;
  const player = state.players[playerId];
  const prev = player.hp;
  player.hp = Math.min(player.maxHp, player.hp + amount);
  const healed = player.hp - prev;
  if (healed > 0) {
    addLog(
      state,
      `${player.name} recupera +${healed} HP (${player.hp}/${player.maxHp}).`,
      "lake"
    );
    notifyHealEvent(state, 1);
  }
}

function healUnit(state: GameState, unit: BoardUnit, amount: number): void {
  if (amount <= 0) return;
  unit.health += amount;
  unit.maxHealth = Math.max(unit.maxHealth, unit.health);
  notifyHealEvent(state, 1);
}

function applyUnitDamage(
  state: GameState,
  owner: PlayerId,
  lane: LaneIndex,
  rawAmount: number,
  sourceText: string,
  tone: LogTone = "combat",
  deferDeath = false
): { dealt: number; died: boolean } {
  const unit = state.board[owner][lane];
  if (!unit || rawAmount <= 0) return { dealt: 0, died: false };

  // La invulnerabilidad solo protege contra ataques de unidades enemigas ("combat"),
  // NO bloquea daño de trucos ("trick") ni de entornos ("volcano").
  if (unit.immuneThisTurn && tone === "combat") {
    addLog(
      state,
      `${sourceText}: ${unit.name} es invulnerable a ataques este turno.`,
      "info"
    );
    return { dealt: 0, died: false };
  }

  const finalDamage = Math.max(0, rawAmount - unit.protection);
  if (finalDamage <= 0) {
    addLog(
      state,
      `${sourceText}: Protección ${unit.protection} de ${unit.name} absorbe el daño.`,
      "info"
    );
    return { dealt: 0, died: false };
  }

  unit.health -= finalDamage;
  if (getEffectiveHealth(state, unit) <= 0) {
    if (deferDeath) {
      addLog(
        state,
        `${sourceText}: ${unit.name} recibe ${finalDamage} daño (0 HP) y responderá antes de caer.`,
        tone
      );
      return { dealt: finalDamage, died: false };
    }
    state.board[owner][lane] = null;
    addLog(
      state,
      `${sourceText}: ${unit.name} recibe ${finalDamage} daño y cae.`,
      tone
    );
    return { dealt: finalDamage, died: true };
  }

  addLog(
    state,
    `${sourceText}: ${unit.name} recibe ${finalDamage} daño (${getEffectiveAttack(state, unit)}/${getEffectiveHealth(state, unit)}).`,
    tone
  );
  return { dealt: finalDamage, died: false };
}

function applyHeroDamage(
  state: GameState,
  targetPlayerId: PlayerId,
  amount: number,
  resumePhase: TurnPhase,
  resumeCombatLane?: number
): boolean {
  if (amount <= 0 || state.phase === "GAME_OVER") return false;
  const target = state.players[targetPlayerId];

  if (target.immuneThisTurn) {
    addLog(
      state,
      `${target.name} es inmune al daño este turno (Titanium).`,
      "info"
    );
    return false;
  }

  if (
    !target.thresholdTriggered &&
    target.hp > GAME_CONSTANTS.THRESHOLD_HP &&
    target.hp - amount <= GAME_CONSTANTS.THRESHOLD_HP
  ) {
    target.hp = GAME_CONSTANTS.THRESHOLD_HP;
    target.maxHp = GAME_CONSTANTS.THRESHOLD_HP;
    target.thresholdTriggered = true;
    state.conjurationPause = {
      playerId: targetPlayerId,
      ultimateCardId: target.ultimateCardId,
      supportCardId: target.supportCardId,
      resumePhase,
      resumeCombatLane,
    };
    addLog(
      state,
      `¡UMBRAL DE 10 HP! ${target.name} detiene su vida en 10 HP y abre Conjuración.`,
      "threshold"
    );
    return true;
  }

  target.hp = Math.max(0, target.hp - amount);
  addLog(
    state,
    `${target.name} recibe ${amount} de daño (${target.hp}/${target.maxHp} HP).`,
    "combat"
  );

  if (target.hp <= 0) {
    const winner = getOpponent(targetPlayerId);
    state.winner = winner;
    state.winReason = "HP_ZERO";
    state.phase = "GAME_OVER";
    state.activePlayer = null;
    state.conjurationPause = null;
    addLog(
      state,
      `¡${state.players[winner].name} reduce a ${target.name} a 0 HP y gana!`,
      "victory"
    );
  }

  return true;
}

function summonUnitInLane(
  state: GameState,
  owner: PlayerId,
  lane: LaneIndex,
  cardId: string,
  instanceId?: string,
  bonusAttack = 0,
  bonusHealth = 0
): BoardUnit {
  const def = getCardDefinition(cardId);
  const baseAtk = (def.attack ?? 1) + bonusAttack;
  const baseHp = (def.health ?? 1) + bonusHealth;
  const unit: BoardUnit = {
    instanceId: instanceId ?? allocUid(state, `${owner}_u`),
    cardId: def.id,
    owner,
    lane,
    name: def.name,
    attack: baseAtk,
    health: baseHp,
    maxHealth: baseHp,
    accentColor: def.accentColor,
    imageUrl: def.imageUrl,
    description: def.description,
    protection: def.protection ?? 0,
    focus: def.focus ?? 0,
    frozen: false,
    immuneThisTurn: false,
    onHealGainHealth: def.onHealGainHealth ?? 0,
    onHeroDamageDraw: def.onHeroDamageDraw ?? 0,
    onHeroDamageConjure: def.onHeroDamageConjure ?? 0,
    lakeHealCount: 0,
  };
  state.board[owner][lane] = unit;
  return unit;
}

function performDirectHeroAttack(
  state: GameState,
  attacker: BoardUnit,
  defenderId: PlayerId,
  resumePhase: TurnPhase,
  resumeCombatLane?: number
): void {
  const baseAtk = getEffectiveAttack(state, attacker);
  const totalAtk = baseAtk + (attacker.focus > 0 ? attacker.focus : 0);
  if (totalAtk <= 0) return;

  addLog(
    state,
    `Col. ${attacker.lane + 1}: ${attacker.name} ataca directo a ${state.players[defenderId].name} por ${totalAtk} daño${attacker.focus > 0 ? ` (Focus +${attacker.focus})` : ""}.`,
    "combat"
  );

  const dealt = applyHeroDamage(
    state,
    defenderId,
    totalAtk,
    resumePhase,
    resumeCombatLane
  );

  if (dealt && attacker.onHeroDamageDraw > 0 && state.phase !== "GAME_OVER") {
    if (drawCards(state, attacker.owner, attacker.onHeroDamageDraw)) {
      addLog(
        state,
        `${attacker.name} hace daño al rival: ${state.players[attacker.owner].name} roba ${attacker.onHeroDamageDraw} carta.`,
        "trick"
      );
    }
  }

  if (dealt && attacker.onHeroDamageConjure > 0 && state.phase !== "GAME_OVER") {
    conjureCards(state, attacker.owner, attacker.onHeroDamageConjure, "ANY");
    state.conjureTriggers.push({
      id: allocUid(state, "conj_trig"),
      playerId: attacker.owner,
      lane: attacker.lane,
      cardId: attacker.cardId,
    });
    if (state.conjureTriggers.length > 10) {
      state.conjureTriggers.shift();
    }
  }
}

function performBonusAttack(
  state: GameState,
  attacker: BoardUnit,
  resumePhase: TurnPhase
): void {
  // La congelación actúa por ataque: el ataque extra no se ejecuta, pero libera al personaje del hielo
  if (attacker.frozen) {
    attacker.frozen = false;
    addLog(
      state,
      `${attacker.name} consume su congelación con el ataque extra y queda libre.`,
      "lake"
    );
    return;
  }
  const opponentId = getOpponent(attacker.owner);
  const opposing = state.board[opponentId][attacker.lane];
  if (opposing) {
    const atk = getEffectiveAttack(state, attacker);
    applyUnitDamage(
      state,
      opponentId,
      attacker.lane,
      atk,
      `Ataque extra de ${attacker.name}`,
      "combat"
    );
  } else {
    performDirectHeroAttack(state, attacker, opponentId, resumePhase);
  }
}

function executeCardEffect(
  state: GameState,
  casterId: PlayerId,
  effect: CardEffect,
  target: PlayTarget | undefined,
  resumePhase: TurnPhase,
  resumeCombatLane?: number
): void {
  if (state.phase === "GAME_OVER") return;
  const opponentId = getOpponent(casterId);

  switch (effect.kind) {
    case "HEAL_HERO":
      healHero(state, casterId, effect.amount);
      break;

    case "DAMAGE_ENEMY_HERO":
      applyHeroDamage(
        state,
        opponentId,
        effect.amount,
        resumePhase,
        resumeCombatLane
      );
      break;

    case "DRAW_CARDS":
      if (drawCards(state, casterId, effect.amount)) {
        addLog(
          state,
          `${state.players[casterId].name} roba ${effect.amount} carta(s).`,
          "trick"
        );
      }
      break;

    case "GAIN_ENERGY":
      state.players[casterId].energy += effect.amount;
      addLog(
        state,
        `${state.players[casterId].name} gana +${effect.amount} de energía temporal.`,
        "trick"
      );
      break;

    case "DAMAGE_UNIT": {
      if (target?.owner === undefined || target.lane === undefined) break;
      applyUnitDamage(
        state,
        target.owner,
        target.lane,
        effect.amount,
        `Truco (Col. ${target.lane + 1})`,
        "trick"
      );
      break;
    }

    case "BUFF_UNIT": {
      if (target?.owner === undefined || target.lane === undefined) break;
      const unit = state.board[target.owner][target.lane];
      if (!unit) break;
      unit.attack += effect.attack;
      unit.health += effect.health;
      unit.maxHealth = Math.max(unit.maxHealth, unit.health);
      addLog(
        state,
        `${unit.name} (Col. ${target.lane + 1}) obtiene +${effect.attack}/+${effect.health} (${getEffectiveAttack(state, unit)}/${getEffectiveHealth(state, unit)}).`,
        "trick"
      );
      if (effect.health > 0) {
        notifyHealEvent(state, 1);
      }
      break;
    }

    case "DAMAGE_ALL_ENEMY_UNITS": {
      for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
        if (state.board[opponentId][i]) {
          applyUnitDamage(
            state,
            opponentId,
            i as LaneIndex,
            effect.amount,
            `Daño en área (Col. ${i + 1})`,
            "trick"
          );
        }
      }
      break;
    }

    case "BUFF_ALL_ALLIES": {
      let buffed = 0;
      for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
        const ally = state.board[casterId][i];
        if (!ally) continue;
        buffed++;
        ally.attack += effect.attack;
        ally.health += effect.health;
        ally.maxHealth = Math.max(ally.maxHealth, ally.health);
      }
      if (buffed > 0) {
        addLog(
          state,
          `${buffed} unidad(es) de ${state.players[casterId].name} ganan +${effect.attack}/+${effect.health}.`,
          "trick"
        );
      }
      break;
    }

    case "DAMAGE_OPPOSING_UNIT": {
      if (target?.lane === undefined) break;
      applyUnitDamage(
        state,
        opponentId,
        target.lane,
        effect.amount,
        `Despliegue (Col. ${target.lane + 1})`,
        "combat"
      );
      break;
    }

    case "DESTROY_TARGET_UNIT": {
      if (target?.owner === undefined || target.lane === undefined) break;
      const victim = state.board[target.owner][target.lane];
      if (!victim) break;
      // Destrucción directa: ignora Protección e Inmunidad (invulnerabilidad)
      state.board[target.owner][target.lane] = null;
      addLog(
        state,
        `Destrucción: ${victim.name} (Col. ${target.lane + 1}) es destruido.`,
        "trick"
      );
      break;
    }

    case "DESTROY_STRONGEST_ENEMY_UNIT": {
      // Si el jugador eligió una unidad enemiga específica (Juicio), destruye esa; si no, la más fuerte
      if (
        target?.lane !== undefined &&
        state.board[opponentId][target.lane] !== null
      ) {
        const chosen = state.board[opponentId][target.lane]!;
        state.board[opponentId][target.lane] = null;
        addLog(
          state,
          `Juicio destruye a ${chosen.name} (Col. ${target.lane + 1}).`,
          "trick"
        );
        break;
      }

      let bestLane = -1;
      let bestAttack = -1;
      let bestHealth = -1;
      for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
        const enemy = state.board[opponentId][i];
        if (!enemy) continue;
        const atk = getEffectiveAttack(state, enemy);
        const hp = getEffectiveHealth(state, enemy);
        if (atk > bestAttack || (atk === bestAttack && hp > bestHealth)) {
          bestAttack = atk;
          bestHealth = hp;
          bestLane = i;
        }
      }
      if (bestLane >= 0) {
        const doomed = state.board[opponentId][bestLane]!;
        state.board[opponentId][bestLane] = null;
        addLog(
          state,
          `Juicio destruye a ${doomed.name} (Col. ${bestLane + 1}).`,
          "trick"
        );
      }
      break;
    }

    case "SUMMON_TOKENS": {
      let summoned = 0;
      for (
        let i = 0;
        i < GAME_CONSTANTS.BOARD_COLUMNS && summoned < effect.count;
        i++
      ) {
        if (state.board[casterId][i] === null) {
          summonUnitInLane(state, casterId, i as LaneIndex, effect.cardId);
          summoned++;
        }
      }
      if (summoned > 0) {
        addLog(
          state,
          `${state.players[casterId].name} invoca ${summoned} Dron(es) Táctico(s).`,
          "trick"
        );
        cleanupZeroHealthUnits(state, "Entorno pasivo");
      }
      break;
    }

    case "HEAL_TEAM_IF_IN_ENVIRONMENT": {
      if (target?.lane === undefined) break;
      if (!isLaneEnvironment(state, target.lane)) break;

      addLog(
        state,
        `Médico Calmante entra en un Entorno (Col. ${target.lane + 1}): cura +${effect.amount} HP a tus aliados y jugador.`,
        "lake"
      );

      for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
        const ally = state.board[casterId][i];
        if (!ally) continue;
        healUnit(state, ally, effect.amount);
      }
      healHero(state, casterId, effect.amount);
      break;
    }

    case "BONUS_ATTACK_SELF": {
      if (target?.lane === undefined) break;
      const selfUnit = state.board[casterId][target.lane];
      if (!selfUnit) break;
      performBonusAttack(state, selfUnit, resumePhase);
      break;
    }

    case "GRANT_IMMUNITY_THIS_TURN": {
      if (target?.lane === undefined) break;
      const selfUnit = state.board[casterId][target.lane];
      if (selfUnit) {
        selfUnit.immuneThisTurn = true;
        addLog(
          state,
          `${selfUnit.name} no podrá sufrir daños este turno.`,
          "trick"
        );
      }
      break;
    }

    case "FREEZE_OPPOSING_UNIT": {
      if (target?.lane === undefined) break;
      const opposing = state.board[opponentId][target.lane];
      if (!opposing) break;
      opposing.frozen = true;
      addLog(
        state,
        `Yeti congela a ${opposing.name} (Col. ${target.lane + 1}): no atacará en la pelea.`,
        "lake"
      );
      break;
    }

    // === NUEVOS EFECTOS DE TRUCOS ===
    case "BONUS_ATTACK_TARGET": {
      if (target?.owner === undefined || target.lane === undefined) break;
      const unit = state.board[target.owner][target.lane];
      if (!unit) break;
      performBonusAttack(state, unit, resumePhase);
      break;
    }

    case "DAMAGE_ADJACENT_ENEMIES": {
      if (target?.lane === undefined) break;
      const lanesToHit = [target.lane - 1, target.lane, target.lane + 1].filter(
        (l): l is LaneIndex => l >= 0 && l < GAME_CONSTANTS.BOARD_COLUMNS
      );
      for (const l of lanesToHit) {
        if (state.board[opponentId][l]) {
          applyUnitDamage(
            state,
            opponentId,
            l,
            effect.amount,
            `Meteoro (Col. ${l + 1})`,
            "trick"
          );
        }
      }
      break;
    }

    case "BOUNCE_TO_DECK": {
      if (target?.owner === undefined || target.lane === undefined) break;
      const bounced = state.board[target.owner][target.lane];
      if (!bounced) break;
      state.board[target.owner][target.lane] = null;
      const targetPlayer = state.players[target.owner];
      if (targetPlayer.hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE) {
        recordHandLimit(state, target.owner);
        addLog(
          state,
          `Trampolín rebota a ${bounced.name} (Col. ${target.lane + 1}), pero ${targetPlayer.name} tiene la mano llena (${GAME_CONSTANTS.MAX_HAND_SIZE}/${GAME_CONSTANTS.MAX_HAND_SIZE}).`,
          "trick"
        );
      } else {
        targetPlayer.hand.push({
          instanceId: allocUid(state, `${target.owner}_b`),
          cardId: bounced.cardId,
        });
        addLog(
          state,
          `Trampolín rebota a ${bounced.name} (Col. ${target.lane + 1}) de vuelta a la mano de ${targetPlayer.name}.`,
          "trick"
        );
      }
      break;
    }

    case "HEAL_ALLY_OR_HERO": {
      if (target?.hero === casterId || target?.lane === undefined) {
        healHero(state, casterId, effect.amount);
        break;
      }
      const ally = state.board[casterId][target.lane];
      if (ally) {
        addLog(
          state,
          `Hierrizar cura +${effect.amount} Vida a ${ally.name} (Col. ${target.lane + 1}).`,
          "lake"
        );
        healUnit(state, ally, effect.amount);
      } else {
        healHero(state, casterId, effect.amount);
      }
      break;
    }

    case "MOVE_ALLY_UNIT": {
      if (target?.lane === undefined) break;
      const unit = state.board[casterId][target.lane];
      if (!unit) break;

      let dest = target.destinationLane;
      if (dest === undefined || state.board[casterId][dest] !== null) {
        // Fallback: primer carril libre
        const fallback = state.board[casterId].findIndex((u) => u === null);
        if (fallback === -1) break;
        dest = fallback as LaneIndex;
      }

      state.board[casterId][target.lane] = null;
      unit.lane = dest;
      state.board[casterId][dest] = unit;
      addLog(
        state,
        `Furtivador mueve a ${unit.name} de Col. ${target.lane + 1} → Col. ${dest + 1}.`,
        "trick"
      );
      cleanupZeroHealthUnits(state, "Entorno pasivo");
      break;
    }

    // === NUEVOS EFECTOS DE ULTIMATES ===
    case "DEBUFF_ALL_ENEMY_UNITS": {
      for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
        const enemy = state.board[opponentId][i];
        if (!enemy) continue;
        enemy.attack = Math.max(0, enemy.attack - effect.attack);
        enemy.health -= effect.health;
      }
      addLog(
        state,
        `Cataclismo aplica -${effect.attack}/-${effect.health} a todos los enemigos.`,
        "trick"
      );
      cleanupZeroHealthUnits(state, "Cataclismo");
      break;
    }

    case "FREEZE_ALL_ENEMY_UNITS": {
      let frozenCount = 0;
      for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
        const enemy = state.board[opponentId][i];
        if (!enemy) continue;
        enemy.frozen = true;
        frozenCount++;
      }
      addLog(
        state,
        `Invierno congela a ${frozenCount} unidad(es) enemiga(s).`,
        "lake"
      );
      break;
    }

    case "GRANT_HERO_IMMUNITY_THIS_TURN": {
      state.players[casterId].immuneThisTurn = true;
      addLog(
        state,
        `Infinito: ${state.players[casterId].name} no podrá sufrir daños este turno.`,
        "trick"
      );
      break;
    }

    case "DRAW_BUFFED_CARD": {
      const player = state.players[casterId];
      if (player.hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE) {
        recordHandLimit(state, casterId);
        break;
      }
      const drawn = player.deck.shift();
      if (!drawn) {
        const winner = getOpponent(casterId);
        state.winner = winner;
        state.winReason = "DECK_OUT";
        state.phase = "GAME_OVER";
        state.activePlayer = null;
        state.conjurationPause = null;
        addLog(
          state,
          `${player.name} intentó robar sin cartas en su mazo. ¡${state.players[winner].name} gana!`,
          "victory"
        );
        break;
      }
      const drawnDef = getCardDefinition(drawn.cardId);
      if (drawnDef.type === "PERSONAJE") {
        drawn.bonusAttack = (drawn.bonusAttack ?? 0) + effect.attack;
        drawn.bonusHealth = (drawn.bonusHealth ?? 0) + effect.health;
      }
      player.hand.push(drawn);
      addLog(
        state,
        `Juicio roba ${drawnDef.name}${drawnDef.type === "PERSONAJE" ? ` con +${effect.attack}/+${effect.health}` : ""}.`,
        "trick"
      );
      break;
    }

    case "CONJURE_CARDS": {
      conjureCards(
        state,
        casterId,
        effect.amount,
        effect.filter ?? "ANY",
        effect.bonusAttack ?? 0,
        effect.bonusHealth ?? 0
      );
      break;
    }
  }
}

export function playCard(
  state: GameState,
  playerId: PlayerId,
  instanceId: string,
  target?: PlayTarget,
  deferOnPlay = false
): GameState {
  const valid = getValidDropTargets(state, playerId, instanceId);
  if (!valid.canPlay) return state;

  const next: GameState = structuredClone(state);
  const player = next.players[playerId];
  const cardIndex = player.hand.findIndex((c) => c.instanceId === instanceId);
  if (cardIndex === -1) return state;

  const cardInstance = player.hand[cardIndex];
  const def = getCardDefinition(cardInstance.cardId);
  const cost = getCardCost(cardInstance);

  if (def.type === "PERSONAJE") {
    if (
      target?.lane === undefined ||
      next.board[playerId][target.lane] !== null
    ) {
      return state;
    }

    player.energy -= cost;
    player.hand.splice(cardIndex, 1);

    const unit = summonUnitInLane(
      next,
      playerId,
      target.lane,
      def.id,
      cardInstance.instanceId,
      cardInstance.bonusAttack ?? 0,
      cardInstance.bonusHealth ?? 0
    );

    addLog(
      next,
      `${player.name} despliega ${unit.name} (${getEffectiveAttack(next, unit)}/${Math.max(0, getEffectiveHealth(next, unit))}) en Col. ${target.lane + 1}.`,
      "info"
    );

    // Verificar muerte instantánea por entorno pasivo (ej. Niebla -1/-1 sobre unidad de 1 HP)
    if (getEffectiveHealth(next, unit) <= 0) {
      const envName =
        next.laneEnvironments[target.lane]?.name ?? "Entorno pasivo";
      cleanupZeroHealthUnits(next, envName);
      return next;
    }

    if (def.onPlayEffect && !deferOnPlay) {
      executeCardEffect(
        next,
        playerId,
        def.onPlayEffect,
        { lane: target.lane, owner: playerId },
        next.phase
      );
    }

    return next;
  }

  // TRUCO — Subcategoría ENTORNO (Col. 2, 3 o 4; reemplaza al entorno previo)
  const targetType = def.targetType ?? "NONE";
  if (targetType === "CENTRAL_LANE" && def.environmentConfig) {
    if (
      target?.lane === undefined ||
      !valid.centralLanes.includes(target.lane)
    ) {
      return state;
    }

    player.energy -= cost;
    player.hand.splice(cardIndex, 1);

    const previousEnv = next.laneEnvironments[target.lane];
    next.laneEnvironments[target.lane] = {
      cardId: def.id,
      name: def.name,
      shortLabel: def.environmentConfig.shortLabel,
      scope: def.environmentConfig.scope,
      accentColor: def.accentColor,
      effect: def.environmentConfig.effect,
      placedBy: playerId,
    };

    if (previousEnv) {
      addLog(
        next,
        `${player.name} coloca ${def.name} en Col. ${target.lane + 1}, reemplazando a ${previousEnv.name}.`,
        "trick"
      );
    } else {
      addLog(
        next,
        `${player.name} coloca ${def.name} en Col. ${target.lane + 1}.`,
        "trick"
      );
    }

    // Si Niebla deja a una unidad enemiga en 0 HP (o si se reemplaza Santuario), muere al instante
    cleanupZeroHealthUnits(next, def.name);
    return next;
  }

  // TRUCO — Hierrizar (jugador o aliado)
  if (targetType === "ALLY_UNIT_OR_HERO") {
    player.energy -= cost;
    player.hand.splice(cardIndex, 1);
    addLog(next, `${player.name} juega ${def.name}.`, "trick");
    for (const eff of def.trickEffects ?? []) {
      if (next.phase === "GAME_OVER" || next.conjurationPause !== null) break;
      executeCardEffect(next, playerId, eff, target, next.phase);
    }
    return next;
  }

  // TRUCO estándar
  if (targetType !== "NONE") {
    const isValidSlot = valid.slots.some(
      (s) => s.owner === target?.owner && s.lane === target?.lane
    );
    if (!isValidSlot) return state;
  }

  player.energy -= cost;
  player.hand.splice(cardIndex, 1);

  addLog(next, `${player.name} juega ${def.name}.`, "trick");

  for (const eff of def.trickEffects ?? []) {
    if (next.phase === "GAME_OVER" || next.conjurationPause !== null) break;
    executeCardEffect(next, playerId, eff, target, next.phase);
  }

  return next;
}

export function passPhase(state: GameState, playerId: PlayerId): GameState {
  if (
    state.phase === "GAME_OVER" ||
    state.conjurationPause !== null ||
    state.activePlayer !== playerId
  ) {
    return state;
  }

  const next: GameState = structuredClone(state);

  if (next.phase === "DEPLOY_1") {
    next.phase = "RESPONSE";
    next.activePlayer = next.secondPlayer;
  } else if (next.phase === "RESPONSE") {
    next.phase = "TRICK_CLOSE";
    next.activePlayer = next.firstPlayer;
  } else if (next.phase === "TRICK_CLOSE") {
    next.phase = "COMBAT";
    next.activePlayer = null;
    next.combat = {
      laneEnvApplied: false,
      nextLane: 0,
      activeLane: null,
      laneStep: "FIRST",
      pendingRetaliationDeath: false,
    };
    addLog(next, "Inicia Combate (Col. 1 → Col. 5).", "combat");
  }

  return next;
}

/** Indica si la línea tiene un entorno de inicio de combate con al menos una unidad afectada */
export function hasLanePreCombatEffect(
  state: GameState,
  lane: LaneIndex
): boolean {
  if (lane === GAME_CONSTANTS.VOLCANO_LANE_INDEX) {
    return state.board.human[lane] !== null || state.board.ai[lane] !== null;
  }
  const env = state.laneEnvironments[lane];
  if (!env) return false;
  if (env.effect.kind === "COMBAT_START_DAMAGE_ALL") {
    return state.board.human[lane] !== null || state.board.ai[lane] !== null;
  }
  if (env.effect.kind === "COMBAT_START_ALLY_BUFF_ATTACK") {
    return state.board[env.placedBy][lane] !== null;
  }
  if (env.effect.kind === "COMBAT_START_ENEMY_DAMAGE") {
    return state.board[getOpponent(env.placedBy)][lane] !== null;
  }
  return false;
}

export function stepCombat(state: GameState): GameState {
  if (state.phase !== "COMBAT" || state.conjurationPause !== null) {
    return state;
  }

  const next: GameState = structuredClone(state);

  // Combate columna por columna (Col. 1 → Col. 5):
  // Cada entorno de inicio de combate (Volcán, Grieta, Espinas) se activa
  // justo cuando el combate llega a SU línea, no todos a la vez.
  while (next.combat.nextLane < GAME_CONSTANTS.BOARD_COLUMNS) {
    const lane = next.combat.nextLane as LaneIndex;
    next.combat.activeLane = lane;

    const unitFirst = next.board[next.firstPlayer][lane];
    const unitSecond = next.board[next.secondPlayer][lane];

    if (!unitFirst && !unitSecond) {
      next.combat.nextLane = lane + 1;
      next.combat.laneStep = "FIRST";
      next.combat.laneEnvApplied = false;
      next.combat.pendingRetaliationDeath = false;
      continue;
    }

    // Paso previo de la línea: activar el entorno de ESTA columna si aplica
    if (!next.combat.laneEnvApplied) {
      next.combat.laneEnvApplied = true;
      if (hasLanePreCombatEffect(next, lane)) {
        if (lane === GAME_CONSTANTS.VOLCANO_LANE_INDEX) {
          for (const pid of [next.firstPlayer, next.secondPlayer]) {
            const unit = next.board[pid][lane];
            if (!unit) continue;
            unit.attack += GAME_CONSTANTS.VOLCANO_ATTACK_BONUS;
            applyUnitDamage(
              next,
              pid,
              lane,
              GAME_CONSTANTS.VOLCANO_HEALTH_PENALTY,
              `Volcán (+1 Daño → ${getEffectiveAttack(next, unit)})`,
              "volcano"
            );
          }
        } else {
          const env = next.laneEnvironments[lane];
          if (env) {
            if (env.effect.kind === "COMBAT_START_DAMAGE_ALL") {
              for (const pid of [next.firstPlayer, next.secondPlayer]) {
                if (!next.board[pid][lane]) continue;
                applyUnitDamage(
                  next,
                  pid,
                  lane,
                  env.effect.amount,
                  `${env.name} (Col. ${lane + 1})`,
                  "volcano"
                );
              }
            } else if (env.effect.kind === "COMBAT_START_ALLY_BUFF_ATTACK") {
              const ally = next.board[env.placedBy][lane];
              if (ally) {
                ally.attack += env.effect.amount;
                addLog(
                  next,
                  `${env.name} (Col. ${lane + 1}): ${ally.name} gana +${env.effect.amount} Daño (${getEffectiveAttack(next, ally)}/${getEffectiveHealth(next, ally)}).`,
                  "trick"
                );
              }
            } else if (env.effect.kind === "COMBAT_START_ENEMY_DAMAGE") {
              const enemyOwner = getOpponent(env.placedBy);
              if (next.board[enemyOwner][lane]) {
                applyUnitDamage(
                  next,
                  enemyOwner,
                  lane,
                  env.effect.amount,
                  `${env.name} (Col. ${lane + 1})`,
                  "volcano"
                );
              }
            }
          }
        }

        // Si el entorno eliminó a todas las unidades de esta línea, pasar a la siguiente
        if (!next.board[next.firstPlayer][lane] && !next.board[next.secondPlayer][lane]) {
          next.combat.nextLane = lane + 1;
          next.combat.laneStep = "FIRST";
          next.combat.laneEnvApplied = false;
          next.combat.pendingRetaliationDeath = false;
        }
        return next;
      }
    }

    if (unitFirst && unitSecond) {
      // Subpaso 1: Ataca el aliado de firstPlayer (quien tuvo 2 fases)
      if (next.combat.laneStep === "FIRST") {
        if (unitFirst.frozen) {
          unitFirst.frozen = false;
          addLog(
            next,
            `Col. ${lane + 1}: ${unitFirst.name} consume su congelación y no ataca.`,
            "lake"
          );
        } else {
          const atkFirst = getEffectiveAttack(next, unitFirst);
          if (atkFirst > 0) {
            applyUnitDamage(
              next,
              next.secondPlayer,
              lane,
              atkFirst,
              `Col. ${lane + 1} (${unitFirst.name})`,
              "combat",
              !unitSecond.frozen
            );
          }
        }

        const survivingSecond = next.board[next.secondPlayer][lane];
        const secondCanRespond =
          Boolean(survivingSecond) &&
          !survivingSecond!.frozen &&
          getEffectiveAttack(next, survivingSecond!) > 0;

        if (!survivingSecond || !secondCanRespond) {
          if (survivingSecond?.frozen) {
            survivingSecond.frozen = false;
            addLog(
              next,
              `Col. ${lane + 1}: ${survivingSecond.name} consume su congelación y no responde.`,
              "lake"
            );
          }
          if (survivingSecond && getEffectiveHealth(next, survivingSecond) <= 0) {
            next.board[next.secondPlayer][lane] = null;
          }
          next.combat.nextLane = lane + 1;
          next.combat.laneStep = "FIRST";
          next.combat.laneEnvApplied = false;
          next.combat.pendingRetaliationDeath = false;
        } else {
          // Permanece en la misma línea para que secondPlayer responda (aunque esté en 0 HP)
          next.combat.laneStep = "SECOND";
          next.combat.pendingRetaliationDeath =
            getEffectiveHealth(next, survivingSecond) <= 0;
        }
        return next;
      }

      // Subpaso 2: Responde el aliado de secondPlayer
      if (unitSecond.frozen) {
        unitSecond.frozen = false;
        addLog(
          next,
          `Col. ${lane + 1}: ${unitSecond.name} consume su congelación y no responde.`,
          "lake"
        );
      } else {
        const atkSecond = getEffectiveAttack(next, unitSecond);
        if (atkSecond > 0) {
          applyUnitDamage(
            next,
            next.firstPlayer,
            lane,
            atkSecond,
            `Col. ${lane + 1} (Respuesta de ${unitSecond.name})`,
            "combat"
          );
        }
      }

      if (
        next.combat.pendingRetaliationDeath ||
        getEffectiveHealth(next, unitSecond) <= 0
      ) {
        next.board[next.secondPlayer][lane] = null;
        addLog(
          next,
          `Col. ${lane + 1}: ${unitSecond.name} cae K.O. tras responder.`,
          "combat"
        );
      }

      next.combat.nextLane = lane + 1;
      next.combat.laneStep = "FIRST";
      next.combat.laneEnvApplied = false;
      next.combat.pendingRetaliationDeath = false;
      return next;
    }

    // Solo hay unidad de firstPlayer: ataque directo al héroe rival
    if (unitFirst && !unitSecond) {
      next.combat.nextLane = lane + 1;
      next.combat.laneStep = "FIRST";
      next.combat.laneEnvApplied = false;
      next.combat.pendingRetaliationDeath = false;
      if (unitFirst.frozen) {
        unitFirst.frozen = false;
        addLog(
          next,
          `Col. ${lane + 1}: ${unitFirst.name} consume su congelación y no ataca.`,
          "lake"
        );
      } else {
        performDirectHeroAttack(
          next,
          unitFirst,
          next.secondPlayer,
          "COMBAT",
          next.combat.nextLane
        );
      }
      return next;
    }

    // Solo hay unidad de secondPlayer: ataque directo al héroe de firstPlayer
    if (!unitFirst && unitSecond) {
      next.combat.nextLane = lane + 1;
      next.combat.laneStep = "FIRST";
      next.combat.laneEnvApplied = false;
      next.combat.pendingRetaliationDeath = false;
      if (unitSecond.frozen) {
        unitSecond.frozen = false;
        addLog(
          next,
          `Col. ${lane + 1}: ${unitSecond.name} consume su congelación y no ataca.`,
          "lake"
        );
      } else {
        performDirectHeroAttack(
          next,
          unitSecond,
          next.firstPlayer,
          "COMBAT",
          next.combat.nextLane
        );
      }
      return next;
    }
  }

  // Paso 3: Fin de turno — Lago Curativo (Col. 5, máx. 3 veces) y limpieza de inmunidad
  const lakeLane = GAME_CONSTANTS.HEALING_LAKE_LANE_INDEX;
  for (const pid of [next.firstPlayer, next.secondPlayer]) {
    const unit = next.board[pid][lakeLane];
    if (!unit) continue;
    if (unit.lakeHealCount >= GAME_CONSTANTS.HEALING_LAKE_MAX_TRIGGERS) {
      continue;
    }
    unit.lakeHealCount += 1;
    addLog(
      next,
      `Lago Curativo (Col. 5): ${unit.name} gana +${GAME_CONSTANTS.HEALING_LAKE_HEALTH_BONUS} Vida (${unit.lakeHealCount}/${GAME_CONSTANTS.HEALING_LAKE_MAX_TRIGGERS}).`,
      "lake"
    );
    healUnit(next, unit, GAME_CONSTANTS.HEALING_LAKE_HEALTH_BONUS);
  }

  // Limpiar solo Inmunidad al finalizar el turno (la Congelación persiste hasta consumir un ataque)
  for (const pid of ["human", "ai"] as PlayerId[]) {
    next.players[pid].immuneThisTurn = false;
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      const unit = next.board[pid][i];
      if (!unit) continue;
      unit.immuneThisTurn = false;
    }
  }

  // Nuevo turno: invertir roles Primero/Segundo
  next.turn += 1;
  const prevFirst = next.firstPlayer;
  next.firstPlayer = next.secondPlayer;
  next.secondPlayer = prevFirst;

  for (const pid of ["human", "ai"] as PlayerId[]) {
    next.players[pid].maxEnergy += GAME_CONSTANTS.ENERGY_PER_TURN;
    next.players[pid].energy = next.players[pid].maxEnergy;
  }

  if (!drawCards(next, next.firstPlayer, GAME_CONSTANTS.DRAW_PER_TURN)) {
    return next;
  }
  if (!drawCards(next, next.secondPlayer, GAME_CONSTANTS.DRAW_PER_TURN)) {
    return next;
  }

  next.phase = "DEPLOY_1";
  next.activePlayer = next.firstPlayer;
  next.combat = {
    laneEnvApplied: false,
    nextLane: 0,
    activeLane: null,
    laneStep: "FIRST",
    pendingRetaliationDeath: false,
  };

  addLog(
    next,
    `Turno ${next.turn}: Energía ${next.players[next.firstPlayer].maxEnergy}.`,
    "info"
  );

  return next;
}

export function resolveConjuration(
  state: GameState,
  playerId: PlayerId,
  choice: ConjurationChoice
): GameState {
  if (!state.conjurationPause || state.conjurationPause.playerId !== playerId) {
    return state;
  }

  // Juicio no se puede lanzar si el rival no tiene unidades en el tablero (solo guardar o usar Apoyo)
  if (
    choice.action === "CAST_ULTIMATE" &&
    state.conjurationPause.ultimateCardId === "ult_juicio"
  ) {
    const opp = getOpponent(playerId);
    if (!state.board[opp].some((u) => u !== null)) {
      return state;
    }
  }

  const next: GameState = structuredClone(state);
  const pause = next.conjurationPause!;
  next.conjurationPause = null;

  const player = next.players[playerId];

  const pushSavedSpecial = (cardId: string) => {
    if (player.hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE) {
      recordHandLimit(next, playerId);
      return;
    }
    player.hand.push({
      instanceId: allocUid(next, `${playerId}_sp`),
      cardId,
      costOverride: GAME_CONSTANTS.SAVED_SPECIAL_COST,
    });
  };

  if (choice.action === "SAVE_BOTH") {
    pushSavedSpecial(pause.ultimateCardId);
    pushSavedSpecial(pause.supportCardId);
    addLog(
      next,
      `${player.name} guarda Ultimate y Apoyo en mano (coste 1).`,
      "threshold"
    );
  } else {
    const castCardId =
      choice.action === "CAST_ULTIMATE"
        ? pause.ultimateCardId
        : pause.supportCardId;
    const savedCardId =
      choice.action === "CAST_ULTIMATE"
        ? pause.supportCardId
        : pause.ultimateCardId;

    pushSavedSpecial(savedCardId);

    const castDef = getCardDefinition(castCardId);
    addLog(
      next,
      `¡Conjuración! ${player.name} lanza ${castDef.name} GRATIS.`,
      "threshold"
    );

    const castTarget: PlayTarget | undefined =
      choice.action === "CAST_ULTIMATE" && choice.targetLane !== undefined
        ? { owner: getOpponent(playerId), lane: choice.targetLane }
        : undefined;

    for (const eff of castDef.trickEffects ?? []) {
      if (next.phase === "GAME_OVER" || next.conjurationPause !== null) break;
      executeCardEffect(
        next,
        playerId,
        eff,
        castTarget,
        pause.resumePhase,
        pause.resumeCombatLane
      );
    }
  }

  if (next.phase !== "GAME_OVER" && next.conjurationPause === null) {
    next.phase = pause.resumePhase;
    if (pause.resumePhase === "COMBAT" && pause.resumeCombatLane !== undefined) {
      next.combat.nextLane = pause.resumeCombatLane;
      next.combat.laneStep = "FIRST";
      next.combat.laneEnvApplied = false;
      next.combat.pendingRetaliationDeath = false;
    }
  }

  return next;
}

export function triggerUnitOnPlay(
  state: GameState,
  playerId: PlayerId,
  lane: LaneIndex,
  cardId: string
): GameState {
  if (state.phase === "GAME_OVER" || state.conjurationPause !== null) {
    return state;
  }
  const unit = state.board[playerId][lane];
  if (!unit || unit.cardId !== cardId) return state;
  const def = getCardDefinition(cardId);
  if (!def.onPlayEffect) return state;

  const next: GameState = structuredClone(state);
  executeCardEffect(
    next,
    playerId,
    def.onPlayEffect,
    { lane, owner: playerId },
    next.phase
  );
  return next;
}

export function forfeitMatch(
  state: GameState,
  playerId: PlayerId
): GameState {
  if (state.phase === "GAME_OVER") return state;
  const next: GameState = structuredClone(state);
  const winner = getOpponent(playerId);
  next.winner = winner;
  next.winReason = "FORFEIT";
  next.phase = "GAME_OVER";
  next.activePlayer = null;
  next.conjurationPause = null;
  addLog(
    next,
    `${next.players[playerId].name} abandonó la partida. ¡${next.players[winner].name} gana!`,
    "victory"
  );
  return next;
}

export function applyGameAction(
  state: GameState,
  action: GameAction
): GameState {
  switch (action.type) {
    case "PLAY_CARD":
      return playCard(
        state,
        action.playerId,
        action.instanceId,
        action.target,
        action.deferOnPlay
      );
    case "TRIGGER_ON_PLAY":
      return triggerUnitOnPlay(
        state,
        action.playerId,
        action.lane,
        action.cardId
      );
    case "PASS_PHASE":
      return passPhase(state, action.playerId);
    case "STEP_COMBAT":
      return stepCombat(state);
    case "RESOLVE_CONJURATION":
      return resolveConjuration(state, action.playerId, action.choice);
    case "FORFEIT":
      return forfeitMatch(state, action.playerId);
    default:
      return state;
  }
}
