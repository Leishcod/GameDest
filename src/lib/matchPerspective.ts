import {
  BoardUnit,
  GameAction,
  GameState,
  PlayerId,
  PlayTarget,
} from "@/game/types";

function flipId(id: PlayerId): PlayerId {
  return id === "human" ? "ai" : "human";
}

function flipTarget(target?: PlayTarget): PlayTarget | undefined {
  if (!target) return undefined;
  return {
    ...target,
    ...(target.owner ? { owner: flipId(target.owner) } : {}),
    ...(target.hero ? { hero: flipId(target.hero) } : {}),
  };
}

function flipAction(action: GameAction): GameAction {
  switch (action.type) {
    case "PLAY_CARD":
      return {
        ...action,
        playerId: flipId(action.playerId),
        target: flipTarget(action.target),
      };
    case "TRIGGER_ON_PLAY":
      return {
        ...action,
        playerId: flipId(action.playerId),
      };
    case "PASS_PHASE":
      return {
        ...action,
        playerId: flipId(action.playerId),
      };
    case "RESOLVE_CONJURATION":
      return {
        ...action,
        playerId: flipId(action.playerId),
      };
    case "FORFEIT":
      return {
        ...action,
        playerId: flipId(action.playerId),
      };
    case "STEP_COMBAT":
      return action;
  }
}

/** Convierte una acción enviada desde la vista del jugador al espacio real del servidor */
export function fromViewerAction(
  action: GameAction,
  viewerId: PlayerId
): GameAction {
  return viewerId === "ai" ? flipAction(action) : action;
}

/** Convierte una acción del servidor al espacio visual del jugador */
export function toViewerAction(
  action: GameAction,
  viewerId: PlayerId
): GameAction {
  return viewerId === "ai" ? flipAction(action) : action;
}

function flipUnit(u: BoardUnit | null): BoardUnit | null {
  if (!u) return null;
  return {
    ...u,
    owner: flipId(u.owner),
  };
}

/**
 * Devuelve una copia sanitizada de GameState desde la perspectiva del jugador `viewerId`:
 * - El jugador local siempre aparece como `"human"` (abajo) y el rival como `"ai"` (arriba).
 * - Las cartas reales de la mano y el mazo del rival se ocultan para que nunca se filtren.
 */
export function toViewerState(
  serverState: GameState,
  viewerId: PlayerId
): GameState {
  const cloned: GameState = structuredClone(serverState);

  const viewState: GameState =
    viewerId === "human"
      ? cloned
      : {
          ...cloned,
          firstPlayer: flipId(cloned.firstPlayer),
          secondPlayer: flipId(cloned.secondPlayer),
          activePlayer: cloned.activePlayer
            ? flipId(cloned.activePlayer)
            : null,
          winner: cloned.winner ? flipId(cloned.winner) : null,
          players: {
            human: { ...cloned.players.ai, id: "human" },
            ai: { ...cloned.players.human, id: "ai" },
          },
          board: {
            human: cloned.board.ai.map(flipUnit),
            ai: cloned.board.human.map(flipUnit),
          },
          laneEnvironments: cloned.laneEnvironments.map((env) =>
            env ? { ...env, placedBy: flipId(env.placedBy) } : null
          ),
          conjurationPause: cloned.conjurationPause
            ? {
                ...cloned.conjurationPause,
                playerId: flipId(cloned.conjurationPause.playerId),
              }
            : null,
          handLimitNotices: cloned.handLimitNotices.map((n) => ({
            ...n,
            playerId: flipId(n.playerId),
          })),
          conjureTriggers: cloned.conjureTriggers.map((t) => ({
            ...t,
            playerId: flipId(t.playerId),
          })),
          bastionHealEvents: cloned.bastionHealEvents.map((ev) => ({
            ...ev,
            owner: flipId(ev.owner),
          })),
        };

  // Ocultar siempre las cartas reales de la mano y el mazo del rival ("ai" en la vista local)
  viewState.players.ai.hand = viewState.players.ai.hand.map((c) => ({
    instanceId: c.instanceId,
    cardId: "pollo",
  }));
  viewState.players.ai.deck = viewState.players.ai.deck.map((c) => ({
    instanceId: c.instanceId,
    cardId: "pollo",
  }));

  return viewState;
}
