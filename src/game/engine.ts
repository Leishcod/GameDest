import {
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
  if (env && env.effect.kind === "PASSIVE_ATTACK_DELTA") {
    return Math.max(0, unit.attack + env.effect.amount);
  }
  return unit.attack;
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

function buildShuffledDeck(
  owner: PlayerId,
  startUid: number
): { deck: CardInstance[]; nextUid: number } {
  let uid = startUid;
  const list = DEFAULT_DECK_LIST.slice(0, GAME_CONSTANTS.MAX_DECK_SIZE);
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
  humanName?: string;
  aiName?: string;
}

export function createInitialGameState(options: CreateGameOptions): GameState {
  const {
    firstPlayer,
    humanUltimateId,
    aiUltimateId,
    humanName = "Comandante",
    aiName = "IA Táctica",
  } = options;

  const secondPlayer = getOpponent(firstPlayer);

  const humanDeckBuild = buildShuffledDeck("human", 1);
  const aiDeckBuild = buildShuffledDeck("ai", humanDeckBuild.nextUid);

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
      volcanoApplied: false,
      nextLane: 0,
      activeLane: null,
    },
    conjurationPause: null,
    winner: null,
    winReason: null,
    logs: [],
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
}

export function getValidDropTargets(
  state: GameState,
  playerId: PlayerId,
  instanceId: string
): ValidTargetsInfo {
  const player = state.players[playerId];
  const card = player.hand.find((c) => c.instanceId === instanceId);
  if (!card) {
    return { canPlay: false, anyBoardDrop: false, slots: [], centralLanes: [] };
  }

  const def = getCardDefinition(card.cardId);
  if (!isCardTypeAllowedInPhase(state, playerId, def.type)) {
    return { canPlay: false, anyBoardDrop: false, slots: [], centralLanes: [] };
  }

  const cost = getCardCost(card);
  if (player.energy < cost) {
    return { canPlay: false, anyBoardDrop: false, slots: [], centralLanes: [] };
  }

  if (def.type === "PERSONAJE") {
    const slots: Array<{ owner: PlayerId; lane: LaneIndex }> = [];
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      if (state.board[playerId][i] === null) {
        slots.push({ owner: playerId, lane: i as LaneIndex });
      }
    }
    return {
      canPlay: slots.length > 0,
      anyBoardDrop: false,
      slots,
      centralLanes: [],
    };
  }

  const targetType = def.targetType ?? "NONE";
  if (targetType === "NONE") {
    return { canPlay: true, anyBoardDrop: true, slots: [], centralLanes: [] };
  }

  if (targetType === "CENTRAL_LANE") {
    return {
      canPlay: true,
      anyBoardDrop: false,
      slots: [],
      centralLanes: [...GAME_CONSTANTS.CENTRAL_LANE_INDICES],
    };
  }

  const opponent = getOpponent(playerId);
  const slots: Array<{ owner: PlayerId; lane: LaneIndex }> = [];

  if (targetType === "ALLY_UNIT" || targetType === "ANY_UNIT") {
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      if (state.board[playerId][i] !== null) {
        slots.push({ owner: playerId, lane: i as LaneIndex });
      }
    }
  }
  if (targetType === "ENEMY_UNIT" || targetType === "ANY_UNIT") {
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      if (state.board[opponent][i] !== null) {
        slots.push({ owner: opponent, lane: i as LaneIndex });
      }
    }
  }

  return {
    canPlay: slots.length > 0,
    anyBoardDrop: false,
    slots,
    centralLanes: [],
  };
}

export function canPlayCard(
  state: GameState,
  playerId: PlayerId,
  instanceId: string
): boolean {
  return getValidDropTargets(state, playerId, instanceId).canPlay;
}

function drawCards(
  state: GameState,
  playerId: PlayerId,
  count: number
): boolean {
  const player = state.players[playerId];
  for (let i = 0; i < count; i++) {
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

/**
 * Pasiva de Bastión Orbital: cuando cualquier personaje o jugador se cura,
 * cada Bastión Orbital en el tablero obtiene +1 de vida extra por cada entidad curada.
 */
function notifyHealEvent(state: GameState, healedCount: number): void {
  if (healedCount <= 0) return;
  for (const pid of ["human", "ai"] as PlayerId[]) {
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      const u = state.board[pid][i];
      if (!u || u.onHealGainHealth <= 0) continue;
      const bonus = u.onHealGainHealth * healedCount;
      u.health += bonus;
      u.maxHealth = Math.max(u.maxHealth, u.health);
      addLog(
        state,
        `${u.name} (Col. ${i + 1}) gana +${bonus} Vida por curación → ${u.attack}/${u.health}.`,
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

/**
 * Aplica daño a una unidad respetando Inmunidad de turno (Titanium) y Protección x.
 */
function applyUnitDamage(
  state: GameState,
  owner: PlayerId,
  lane: LaneIndex,
  rawAmount: number,
  sourceText: string,
  tone: LogTone = "combat"
): { dealt: number; died: boolean } {
  const unit = state.board[owner][lane];
  if (!unit || rawAmount <= 0) return { dealt: 0, died: false };

  if (unit.immuneThisTurn) {
    addLog(
      state,
      `${sourceText}: ${unit.name} es inmune al daño este turno.`,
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
  if (unit.health <= 0) {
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
    `${sourceText}: ${unit.name} recibe ${finalDamage} daño (${unit.attack}/${unit.health}).`,
    tone
  );
  return { dealt: finalDamage, died: false };
}

/**
 * Aplica daño directo al jugador respetando Inmunidad de turno y Umbral de 10 HP.
 * Devuelve true si se infligió daño (> 0).
 */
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
  instanceId?: string
): BoardUnit {
  const def = getCardDefinition(cardId);
  const unit: BoardUnit = {
    instanceId: instanceId ?? allocUid(state, `${owner}_u`),
    cardId: def.id,
    owner,
    lane,
    name: def.name,
    attack: def.attack ?? 1,
    health: def.health ?? 1,
    maxHealth: def.health ?? 1,
    accentColor: def.accentColor,
    imageUrl: def.imageUrl,
    description: def.description,
    protection: def.protection ?? 0,
    focus: def.focus ?? 0,
    frozen: false,
    immuneThisTurn: false,
    onHealGainHealth: def.onHealGainHealth ?? 0,
    onHeroDamageDraw: def.onHeroDamageDraw ?? 0,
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

  // Pasiva de Taxer: al hacer daño directo al jugador rival, roba carta
  if (dealt && attacker.onHeroDamageDraw > 0 && state.phase !== "GAME_OVER") {
    if (drawCards(state, attacker.owner, attacker.onHeroDamageDraw)) {
      addLog(
        state,
        `${attacker.name} hace daño al rival: ${state.players[attacker.owner].name} roba ${attacker.onHeroDamageDraw} carta.`,
        "trick"
      );
    }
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
        `${unit.name} (Col. ${target.lane + 1}) obtiene +${effect.attack}/+${effect.health} (${unit.attack}/${unit.health}).`,
        "trick"
      );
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

    case "DESTROY_STRONGEST_ENEMY_UNIT": {
      let bestLane = -1;
      let bestAttack = -1;
      let bestHealth = -1;
      for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
        const enemy = state.board[opponentId][i];
        if (!enemy) continue;
        const atk = getEffectiveAttack(state, enemy);
        if (
          atk > bestAttack ||
          (atk === bestAttack && enemy.health > bestHealth)
        ) {
          bestAttack = atk;
          bestHealth = enemy.health;
          bestLane = i;
        }
      }
      if (bestLane >= 0) {
        const doomed = state.board[opponentId][bestLane]!;
        state.board[opponentId][bestLane] = null;
        addLog(
          state,
          `Juicio del Vacío destruye a ${doomed.name} (Col. ${bestLane + 1}).`,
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
      }
      break;
    }

    // === NUEVOS EFECTOS DE PERSONAJES ===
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

      const opposing = state.board[opponentId][target.lane];
      if (opposing) {
        const atk = getEffectiveAttack(state, selfUnit);
        applyUnitDamage(
          state,
          opponentId,
          target.lane,
          atk,
          `Ataque extra de ${selfUnit.name}`,
          "combat"
        );
      } else {
        performDirectHeroAttack(state, selfUnit, opponentId, resumePhase);
      }
      break;
    }

    case "GRANT_IMMUNITY_THIS_TURN": {
      if (target?.lane === undefined) break;
      const selfUnit = state.board[casterId][target.lane];
      state.players[casterId].immuneThisTurn = true;
      if (selfUnit) {
        selfUnit.immuneThisTurn = true;
      }
      addLog(
        state,
        `Titanium activa inmunidad: ni ${state.players[casterId].name} ni Titanium recibirán daño este turno.`,
        "trick"
      );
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
  }
}

export function playCard(
  state: GameState,
  playerId: PlayerId,
  instanceId: string,
  target?: PlayTarget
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
      cardInstance.instanceId
    );

    addLog(
      next,
      `${player.name} despliega ${unit.name} (${unit.attack}/${unit.health}) en Col. ${target.lane + 1}.`,
      "info"
    );

    if (def.onPlayEffect) {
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
      volcanoApplied: false,
      nextLane: 0,
      activeLane: null,
    };
    addLog(next, "Inicia Combate (Col. 1 → Col. 5).", "combat");
  }

  return next;
}

export function stepCombat(state: GameState): GameState {
  if (state.phase !== "COMBAT" || state.conjurationPause !== null) {
    return state;
  }

  const next: GameState = structuredClone(state);

  // Paso 1: Volcán (Col. 1) y Entornos centrales de inicio de combate
  if (!next.combat.volcanoApplied) {
    next.combat.volcanoApplied = true;
    const lane = GAME_CONSTANTS.VOLCANO_LANE_INDEX;
    next.combat.activeLane = lane;

    let preCombatTriggered = false;
    for (const pid of [next.firstPlayer, next.secondPlayer]) {
      const unit = next.board[pid][lane];
      if (!unit) continue;
      preCombatTriggered = true;
      // Regla confirmada: Protección igual recibe +1 Daño del Volcán aunque absorba el 1 de daño
      unit.attack += GAME_CONSTANTS.VOLCANO_ATTACK_BONUS;
      applyUnitDamage(
        next,
        pid,
        lane,
        GAME_CONSTANTS.VOLCANO_HEALTH_PENALTY,
        `Volcán (+1 Daño → ${unit.attack})`,
        "volcano"
      );
    }

    for (const cLane of GAME_CONSTANTS.CENTRAL_LANE_INDICES) {
      const env = next.laneEnvironments[cLane];
      if (!env) continue;

      if (env.effect.kind === "COMBAT_START_DAMAGE") {
        for (const pid of [next.firstPlayer, next.secondPlayer]) {
          if (!next.board[pid][cLane]) continue;
          preCombatTriggered = true;
          applyUnitDamage(
            next,
            pid,
            cLane,
            env.effect.amount,
            `${env.name} (Col. ${cLane + 1})`,
            "volcano"
          );
        }
      } else if (env.effect.kind === "COMBAT_START_BUFF_ATTACK") {
        for (const pid of [next.firstPlayer, next.secondPlayer]) {
          const unit = next.board[pid][cLane];
          if (!unit) continue;
          preCombatTriggered = true;
          unit.attack += env.effect.amount;
          addLog(
            next,
            `${env.name} (Col. ${cLane + 1}): ${unit.name} gana +${env.effect.amount} Daño (${unit.attack}/${unit.health}).`,
            "trick"
          );
        }
      }
    }

    if (preCombatTriggered) {
      return next;
    }
  }

  // Paso 2: Combate columna por columna (Col. 1 → Col. 5)
  while (next.combat.nextLane < GAME_CONSTANTS.BOARD_COLUMNS) {
    const lane = next.combat.nextLane as LaneIndex;
    next.combat.nextLane = lane + 1;
    next.combat.activeLane = lane;

    const unitFirst = next.board[next.firstPlayer][lane];
    const unitSecond = next.board[next.secondPlayer][lane];

    if (!unitFirst && !unitSecond) {
      continue;
    }

    if (unitFirst && unitSecond) {
      const atkFirst = unitFirst.frozen
        ? 0
        : getEffectiveAttack(next, unitFirst);
      const atkSecond = unitSecond.frozen
        ? 0
        : getEffectiveAttack(next, unitSecond);

      if (unitFirst.frozen) {
        addLog(
          next,
          `Col. ${lane + 1}: ${unitFirst.name} está congelado y no ataca.`,
          "lake"
        );
      }
      if (unitSecond.frozen) {
        addLog(
          next,
          `Col. ${lane + 1}: ${unitSecond.name} está congelado y no ataca.`,
          "lake"
        );
      }

      if (atkSecond > 0) {
        applyUnitDamage(
          next,
          next.firstPlayer,
          lane,
          atkSecond,
          `Col. ${lane + 1} (${unitSecond.name})`,
          "combat"
        );
      }
      if (atkFirst > 0) {
        applyUnitDamage(
          next,
          next.secondPlayer,
          lane,
          atkFirst,
          `Col. ${lane + 1} (${unitFirst.name})`,
          "combat"
        );
      }
      return next;
    }

    if (unitFirst && !unitSecond) {
      if (unitFirst.frozen) {
        addLog(
          next,
          `Col. ${lane + 1}: ${unitFirst.name} está congelado y no ataca.`,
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

    if (!unitFirst && unitSecond) {
      if (unitSecond.frozen) {
        addLog(
          next,
          `Col. ${lane + 1}: ${unitSecond.name} está congelado y no ataca.`,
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

  // Paso 3: Fin de turno — Entornos centrales, Lago Curativo (Col. 5) y limpieza de estados de turno
  for (const cLane of GAME_CONSTANTS.CENTRAL_LANE_INDICES) {
    const env = next.laneEnvironments[cLane];
    if (!env) continue;

    if (env.effect.kind === "END_TURN_BUFF") {
      for (const pid of [next.firstPlayer, next.secondPlayer]) {
        const unit = next.board[pid][cLane];
        if (!unit) continue;
        unit.attack += env.effect.attack;
        unit.health += env.effect.health;
        unit.maxHealth = Math.max(unit.maxHealth, unit.health);
        addLog(
          next,
          `${env.name} (Col. ${cLane + 1}): ${unit.name} gana +${env.effect.attack}/+${env.effect.health} → ${unit.attack}/${unit.health}.`,
          "lake"
        );
      }
    } else if (env.effect.kind === "END_TURN_DAMAGE") {
      for (const pid of [next.firstPlayer, next.secondPlayer]) {
        if (!next.board[pid][cLane]) continue;
        applyUnitDamage(
          next,
          pid,
          cLane,
          env.effect.amount,
          `${env.name} (Col. ${cLane + 1})`,
          "volcano"
        );
      }
    } else if (env.effect.kind === "END_TURN_HEAL_HERO") {
      for (const pid of [next.firstPlayer, next.secondPlayer]) {
        if (!next.board[pid][cLane]) continue;
        healHero(next, pid, env.effect.amount);
      }
    }
  }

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

  // Limpiar Congelación e Inmunidad al finalizar el turno
  for (const pid of ["human", "ai"] as PlayerId[]) {
    next.players[pid].immuneThisTurn = false;
    for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
      const unit = next.board[pid][i];
      if (!unit) continue;
      unit.frozen = false;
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
    volcanoApplied: false,
    nextLane: 0,
    activeLane: null,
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

  const next: GameState = structuredClone(state);
  const pause = next.conjurationPause!;
  next.conjurationPause = null;

  const player = next.players[playerId];

  const pushSavedSpecial = (cardId: string) => {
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

    for (const eff of castDef.trickEffects ?? []) {
      if (next.phase === "GAME_OVER" || next.conjurationPause !== null) break;
      executeCardEffect(
        next,
        playerId,
        eff,
        undefined,
        pause.resumePhase,
        pause.resumeCombatLane
      );
    }
  }

  if (next.phase !== "GAME_OVER" && next.conjurationPause === null) {
    next.phase = pause.resumePhase;
    if (pause.resumePhase === "COMBAT" && pause.resumeCombatLane !== undefined) {
      next.combat.nextLane = pause.resumeCombatLane;
    }
  }

  return next;
}

export function applyGameAction(
  state: GameState,
  action: GameAction
): GameState {
  switch (action.type) {
    case "PLAY_CARD":
      return playCard(state, action.playerId, action.instanceId, action.target);
    case "PASS_PHASE":
      return passPhase(state, action.playerId);
    case "STEP_COMBAT":
      return stepCombat(state);
    case "RESOLVE_CONJURATION":
      return resolveConjuration(state, action.playerId, action.choice);
    default:
      return state;
  }
}
