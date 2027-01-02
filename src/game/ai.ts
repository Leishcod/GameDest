import { getCardDefinition } from "./cards";
import { GAME_CONSTANTS } from "./constants";
import {
  getCardCost,
  getEffectiveAttack,
  getEffectiveHealth,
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
        const env = state.laneEnvironments[lane];

        // Evita suicidar unidad de 1 HP en Niebla rival
        if (
          env &&
          env.effect.kind === "PASSIVE_ENEMY_DEBUFF" &&
          env.placedBy === "human" &&
          hp <= env.effect.health
        ) {
          score -= 40;
        }

        // Volcán (Col. 1)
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

        // Médico Calmante busca Entorno
        if (def.onPlayEffect?.kind === "HEAL_TEAM_IF_IN_ENVIRONMENT") {
          score += isLaneEnvironment(state, lane) ? 14 : -5;
        }

        // Yeti congela enemigo fuerte
        if (def.onPlayEffect?.kind === "FREEZE_OPPOSING_UNIT") {
          score += enemyUnit ? 8 + getEffectiveAttack(state, enemyUnit) * 3 : -4;
        }

        // Asesin busca matar o golpear directo
        if (def.onPlayEffect?.kind === "BONUS_ATTACK_SELF") {
          if (enemyUnit && atk >= getEffectiveHealth(state, enemyUnit)) {
            score += 12;
          } else if (!enemyUnit) {
            score += 8;
          }
        }

        if (!enemyUnit) {
          score += atk * 1.8 + focus * 3.5 + (def.onHeroDamageDraw ?? 0) * 7;
        } else {
          score += getEffectiveAttack(state, enemyUnit) * 2.5;
          if (atk >= getEffectiveHealth(state, enemyUnit)) score += 4;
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

          if (
            existingEnv &&
            existingEnv.cardId === def.id &&
            existingEnv.placedBy === "ai"
          ) {
            continue;
          }

          let score = 4;
          if (existingEnv && existingEnv.placedBy === "human") {
            score += 5;
          }

          if (eff.kind === "COMBAT_START_DAMAGE_ALL") {
            if (enemy) score += 9 + (getEffectiveHealth(state, enemy) <= 1 ? 6 : 0);
            if (ally) score -= 7;
          } else if (
            eff.kind === "PASSIVE_ENEMY_DEBUFF" ||
            eff.kind === "COMBAT_START_ENEMY_DAMAGE"
          ) {
            if (enemy) score += 13;
            else score -= 2;
          } else {
            // Santuario (A) o Núcleo de carga (A): solo benefician a aliados
            if (ally) score += 13;
            else score -= 3;
          }

          if (score > bestScore) {
            bestScore = score;
            bestMove = { instanceId: card.instanceId, target: { lane } };
          }
        }
      } else if (valid.heroTarget) {
        // Hierrizar: cura héroe o aliado
        if (ai.hp <= ai.maxHp - 3) {
          const score = 10 + (ai.maxHp - ai.hp) * 2;
          if (score > bestScore) {
            bestScore = score;
            bestMove = { instanceId: card.instanceId, target: { hero: "ai" } };
          }
        }
        for (const slot of valid.slots) {
          const ally = state.board.ai[slot.lane];
          if (!ally) continue;
          const score = 9 + (ally.health < ally.maxHealth ? 6 : 0);
          if (score > bestScore) {
            bestScore = score;
            bestMove = {
              instanceId: card.instanceId,
              target: { owner: "ai", lane: slot.lane },
            };
          }
        }
      } else if (valid.anyBoardDrop) {
        let score = 8 + cost * 2;
        const hasBuffAll = def.trickEffects?.some(
          (e) => e.kind === "BUFF_ALL_ALLIES"
        );
        if (hasBuffAll) {
          const allyCount = state.board.ai.filter(Boolean).length;
          score = allyCount >= 2 ? 12 + allyCount * 4 : -2;
        }
        if (score > bestScore) {
          bestScore = score;
          bestMove = { instanceId: card.instanceId };
        }
      } else {
        for (const slot of valid.slots) {
          const hasSplash = def.trickEffects?.some(
            (e) => e.kind === "DAMAGE_ADJACENT_ENEMIES"
          );
          if (hasSplash) {
            if (slot.owner !== "human") continue;
            let hits = 0;
            for (const l of [slot.lane - 1, slot.lane, slot.lane + 1]) {
              if (l >= 0 && l < 5 && state.board.human[l]) hits++;
            }
            const score = hits >= 2 ? 12 + hits * 6 : hits === 1 ? 5 : -10;
            if (score > bestScore) {
              bestScore = score;
              bestMove = {
                instanceId: card.instanceId,
                target: { owner: "human", lane: slot.lane as LaneIndex },
              };
            }
            continue;
          }

          const unit = state.board[slot.owner][slot.lane];
          if (!unit) continue;

          if (valid.requiresDestinationLane) {
            // Furtivador: mover aliado bloqueado a un carril libre sin enemigo
            const emptyLanes = state.board.ai
              .map((u, idx) => (u === null ? (idx as LaneIndex) : null))
              .filter((x): x is LaneIndex => x !== null);
            const openLane = emptyLanes.find((l) => !state.board.human[l]);
            const dest = openLane ?? emptyLanes[0];
            if (dest === undefined) continue;
            const score =
              (state.board.human[slot.lane] && !state.board.human[dest]
                ? 14
                : 7) + getEffectiveAttack(state, unit);
            if (score > bestScore) {
              bestScore = score;
              bestMove = {
                instanceId: card.instanceId,
                target: {
                  owner: "ai",
                  lane: slot.lane,
                  destinationLane: dest,
                },
              };
            }
            continue;
          }

          let score = 6;
          if (slot.owner === "human") {
            const unitAtk = getEffectiveAttack(state, unit);
            const unitHp = getEffectiveHealth(state, unit);
            const hasSplash = def.trickEffects?.some(
              (e) => e.kind === "DAMAGE_ADJACENT_ENEMIES"
            );
            const hasBounce = def.trickEffects?.some(
              (e) => e.kind === "BOUNCE_TO_DECK"
            );
            if (hasSplash) {
              let hits = 0;
              for (const l of [slot.lane - 1, slot.lane, slot.lane + 1]) {
                if (l >= 0 && l < 5 && state.board.human[l]) hits++;
              }
              score = hits >= 2 ? 12 + hits * 6 : 5;
            } else if (hasBounce) {
              score = 8 + unitAtk * 2 + unitHp;
            } else {
              const dmg =
                def.trickEffects?.find((e) => e.kind === "DAMAGE_UNIT")
                  ?.amount ?? 0;
              score += unitAtk * 2.5;
              if (dmg - unit.protection >= unitHp) score += 10;
            }
          } else {
            // Buff o Adrenalina a aliado
            const hasBonusAtk = def.trickEffects?.some(
              (e) => e.kind === "BONUS_ATTACK_TARGET"
            );
            const effAtk = getEffectiveAttack(state, unit);
            if (hasBonusAtk) {
              if (unit.frozen) {
                // Solo vale la pena descongelar con Adrenalina si el aliado es fuerte
                score = effAtk >= 3 ? 9 + effAtk * 2 : -4;
              } else if (effAtk <= 0) {
                score = 2;
              } else {
                score += effAtk * 2.5 + 9;
              }
            } else {
              score += effAtk * 2.5 + 4;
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
  const ultId = state.conjurationPause?.ultimateCardId;
  const enemyUnits = state.board.human.filter(Boolean).length;
  const allyUnits = state.board.ai.filter(Boolean).length;

  // Si la Ultimate es Juicio y el rival no tiene unidades, NO se puede lanzar (solo Apoyo o guardar)
  if (ultId === "ult_juicio") {
    if (enemyUnits >= 1) {
      let bestLane: LaneIndex = 0;
      let bestAtk = -1;
      let bestHp = -1;
      for (let i = 0; i < GAME_CONSTANTS.BOARD_COLUMNS; i++) {
        const u = state.board.human[i];
        if (!u) continue;
        const atk = getEffectiveAttack(state, u);
        const hp = getEffectiveHealth(state, u);
        if (atk > bestAtk || (atk === bestAtk && hp > bestHp)) {
          bestAtk = atk;
          bestHp = hp;
          bestLane = i as LaneIndex;
        }
      }
      return { action: "CAST_ULTIMATE", targetLane: bestLane };
    }
    if (allyUnits >= 1 || state.players.ai.hand.length <= GAME_CONSTANTS.MAX_HAND_SIZE - 2) {
      return { action: "CAST_SUPPORT" };
    }
    return { action: "SAVE_BOTH" };
  }

  if (enemyUnits >= 1 || state.players.human.hp <= 13) {
    return { action: "CAST_ULTIMATE" };
  }
  if (allyUnits >= 2) {
    return { action: "CAST_SUPPORT" };
  }
  return { action: "SAVE_BOTH" };
}
