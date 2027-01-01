import { getCardDefinition } from "./cards";
import { GAME_CONSTANTS } from "./constants";
import {
  getCardCost,
  getValidDropTargets,
  isLaneEnvironment,
} from "./engine";
import {
  ConjurationChoice,
  GameAction,
  GameState,
  LaneIndex,
  PlayTarget,
} from "./types";

export function chooseNextAIAction(state: GameState): GameAction | null {
  if (state.phase === "GAME_OVER") return null;

  if (state.conjurationPause?.playerId === "ai") {
    return {
      type: "RESOLVE_CONJURATION",
      playerId: "ai",
      choice: chooseAIConjuration(state),
    };
  }

  if (state.conjurationPause !== null) return null;
  if (state.activePlayer !== "ai") return null;

  const ai = state.players.ai;

  let bestScore = 0;
  let bestMove: { instanceId: string; target?: PlayTarget } | null = null;

  for (const card of ai.hand) {
    const valid = getValidDropTargets(state, "ai", card.instanceId);
    if (!valid.canPlay) continue;

    const def = getCardDefinition(card.cardId);
    const cost = getCardCost(card);

    if (def.type === "PERSONAJE") {
      const atk = def.attack ?? 1;
      const hp = def.health ?? 1;
      const protection = def.protection ?? 0;
      const focus = def.focus ?? 0;

      for (const slot of valid.slots) {
        let score = 10 + atk * 2 + hp * 1.5 + cost + protection * 3;
        const lane = slot.lane;
        const enemyUnit = state.board.human[lane];

        // Volcán (Col. 1): Protección 1 brilla aquí (+1 daño sin perder vida)
        if (lane === GAME_CONSTANTS.VOLCANO_LANE_INDEX) {
          if (protection >= GAME_CONSTANTS.VOLCANO_HEALTH_PENALTY) {
            score += 9;
          } else if (hp <= GAME_CONSTANTS.VOLCANO_HEALTH_PENALTY) {
            score -= 25;
          } else {
            score += 4;
          }
        }

        // Lago Curativo (Col. 5)
        if (lane === GAME_CONSTANTS.HEALING_LAKE_LANE_INDEX) {
          score += hp >= 3 ? 6 : 3;
        }

        // Médico Calmante busca entrar en un Entorno (Col. 1, Col. 5 o Col. 2–4 con entorno)
        if (def.onPlayEffect?.kind === "HEAL_TEAM_IF_IN_ENVIRONMENT") {
          if (isLaneEnvironment(state, lane)) {
            score += 14;
          } else {
            score -= 5;
          }
        }

        // Yeti busca congelar al enemigo con más ataque enfrente
        if (def.onPlayEffect?.kind === "FREEZE_OPPOSING_UNIT") {
          if (enemyUnit) {
            score += 8 + enemyUnit.attack * 3;
          } else {
            score -= 4;
          }
        }

        // Asesin busca matar con su ataque extra o pegar directo
        if (def.onPlayEffect?.kind === "BONUS_ATTACK_SELF") {
          if (enemyUnit && atk >= enemyUnit.health) {
            score += 12;
          } else if (!enemyUnit) {
            score += 8;
          }
        }

        // Focus y Taxer prefieren carriles abiertos para golpear al jugador
        if (!enemyUnit) {
          score += atk * 1.8 + focus * 3.5 + (def.onHeroDamageDraw ?? 0) * 7;
        } else {
          score += enemyUnit.attack * 2.5;
          if (atk >= enemyUnit.health) score += 4;
        }

        if (score > bestScore) {
          bestScore = score;
          bestMove = {
            instanceId: card.instanceId,
            target: { owner: "ai", lane },
          };
        }
      }
    } else {
      // TRUCO — ENTORNO (Col. 2, 3 o 4)
      if (valid.centralLanes.length > 0 && def.environmentConfig) {
        const eff = def.environmentConfig.effect;
        for (const lane of valid.centralLanes) {
          const ally = state.board.ai[lane];
          const enemy = state.board.human[lane];
          const existingEnv = state.laneEnvironments[lane];

          if (existingEnv && existingEnv.cardId === def.id) continue;

          let score = 4;
          if (existingEnv && existingEnv.placedBy === "human") {
            score += 4;
          }

          if (
            eff.kind === "COMBAT_START_DAMAGE" ||
            eff.kind === "END_TURN_DAMAGE"
          ) {
            if (enemy) score += 10 + (enemy.health <= eff.amount ? 6 : 0);
            if (ally) score -= 7;
          } else if (eff.kind === "PASSIVE_ATTACK_DELTA") {
            if (enemy && !ally) score += 10 + enemy.attack * 2;
            else if (enemy && ally && enemy.attack > ally.attack) score += 6;
            else score -= 4;
          } else {
            if (ally) score += 11;
            if (enemy) score -= 6;
          }

          if (score > bestScore) {
            bestScore = score;
            bestMove = {
              instanceId: card.instanceId,
              target: { lane },
            };
          }
        }
      } else if (valid.anyBoardDrop) {
        let score = 8 + cost * 2;
        const hasHeal = def.trickEffects?.some((e) => e.kind === "HEAL_HERO");
        if (hasHeal) {
          if (ai.hp >= ai.maxHp - 1) {
            score = -5;
          } else {
            score += (ai.maxHp - ai.hp) * 2.2;
          }
        }

        const hasBuffAll = def.trickEffects?.some(
          (e) => e.kind === "BUFF_ALL_ALLIES"
        );
        if (hasBuffAll) {
          const allyCount = state.board.ai.filter(Boolean).length;
          score = allyCount >= 2 ? 12 + allyCount * 4 : -2;
        }

        const hasAoe = def.trickEffects?.some(
          (e) => e.kind === "DAMAGE_ALL_ENEMY_UNITS"
        );
        if (hasAoe) {
          const enemyCount = state.board.human.filter(Boolean).length;
          score = 10 + enemyCount * 5;
        }

        if (score > bestScore) {
          bestScore = score;
          bestMove = { instanceId: card.instanceId };
        }
      } else {
        for (const slot of valid.slots) {
          const unit = state.board[slot.owner][slot.lane];
          if (!unit) continue;

          let score = 6;
          if (slot.owner === "human") {
            const dmg =
              def.trickEffects?.find((e) => e.kind === "DAMAGE_UNIT")?.amount ??
              0;
            score += unit.attack * 2.5;
            if (dmg - unit.protection >= unit.health) score += 10;
          } else {
            score += unit.attack * 2 + 4;
            if (slot.lane === GAME_CONSTANTS.HEALING_LAKE_LANE_INDEX) {
              score += 3;
            }
          }

          if (score > bestScore) {
            bestScore = score;
            bestMove = {
              instanceId: card.instanceId,
              target: { owner: slot.owner, lane: slot.lane as LaneIndex },
            };
          }
        }
      }
    }
  }

  if (bestMove) {
    return {
      type: "PLAY_CARD",
      playerId: "ai",
      instanceId: bestMove.instanceId,
      target: bestMove.target,
    };
  }

  return {
    type: "PASS_PHASE",
    playerId: "ai",
  };
}

export function chooseAIConjuration(state: GameState): ConjurationChoice {
  const enemyUnits = state.board.human.filter(Boolean).length;
  const allyUnits = state.board.ai.filter(Boolean).length;

  if (enemyUnits >= 1 || state.players.human.hp <= 13) {
    return { action: "CAST_ULTIMATE" };
  }
  if (allyUnits >= 2) {
    return { action: "CAST_SUPPORT" };
  }
  return { action: "SAVE_BOTH" };
}
