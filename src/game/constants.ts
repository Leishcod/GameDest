export const GAME_CONSTANTS = {
  BOARD_COLUMNS: 5,
  INITIAL_HP: 20,
  THRESHOLD_HP: 10,
  INITIAL_ENERGY: 1,
  ENERGY_PER_TURN: 1, // Sin tope
  MAX_DECK_SIZE: 40,
  MIN_DECK_SIZE: 4,
  MAX_COPIES_PER_CARD: 4,
  INITIAL_HAND_SIZE: 4,
  MAX_HAND_SIZE: 10,
  DRAW_PER_TURN: 1,
  SAVED_SPECIAL_COST: 1,

  // Columna 1 (índice 0): Volcán
  VOLCANO_LANE_INDEX: 0,
  VOLCANO_ATTACK_BONUS: 1,
  VOLCANO_HEALTH_PENALTY: 1,

  // Columna 5 (índice 4): Lago Curativo
  HEALING_LAKE_LANE_INDEX: 4,
  HEALING_LAKE_HEALTH_BONUS: 2,
  HEALING_LAKE_MAX_TRIGGERS: 3,

  // Columnas centrales (Col. 2, 3, 4) donde se pueden colocar Trucos de subcategoría ENTORNO
  CENTRAL_LANE_INDICES: [1, 2, 3] as const,
} as const;

export const LANE_CONFIGS = [
  {
    index: 0 as const,
    label: "Col. 1",
    name: "Volcán",
    environment: "VOLCANO" as const,
    shortEffect: "+1 Daño / -1 Vida al inicio del combate",
  },
  {
    index: 1 as const,
    label: "Col. 2",
    name: "Sector Norte",
    environment: "NEUTRAL" as const,
    shortEffect: "Terreno neutro",
  },
  {
    index: 2 as const,
    label: "Col. 3",
    name: "Sector Central",
    environment: "NEUTRAL" as const,
    shortEffect: "Terreno neutro",
  },
  {
    index: 3 as const,
    label: "Col. 4",
    name: "Sector Sur",
    environment: "NEUTRAL" as const,
    shortEffect: "Terreno neutro",
  },
  {
    index: 4 as const,
    label: "Col. 5",
    name: "Lago Curativo",
    environment: "HEALING_LAKE" as const,
    shortEffect: "+2 Vida al final del turno",
  },
] as const;
