import { CardDefinition } from "./types";

/**
 * Catálogo oficial de DestLanes:
 * - 14 Personajes definidos por el usuario con palabras clave reutilizables
 *   (Protección x, Focus x, Congelación, Entorno).
 * - Trucos estándar y Trucos de subcategoría ENTORNO (Col. 2, 3 o 4).
 * - 3 ULTIMATE-TRUCO y 1 APOYO-TRUCO para el Umbral de 10 HP.
 */
export const CARD_CATALOG: Record<string, CardDefinition> = {
  // === PERSONAJES (14) ===
  pollo: {
    id: "pollo",
    name: "Pollo",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 0,
    attack: 1,
    health: 1,
    description: "Sin habilidad especial.",
    accentColor: "slate",
  },
  corzeo: {
    id: "corzeo",
    name: "Corzeo",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 1,
    attack: 1,
    health: 2,
    description: "Sin habilidad especial.",
    accentColor: "slate",
  },
  flyer: {
    id: "flyer",
    name: "Flyer",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 1,
    attack: 2,
    health: 2,
    description: "Sin habilidad especial.",
    accentColor: "cyan",
  },
  forjador: {
    id: "forjador",
    name: "Forjador",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 2,
    attack: 1,
    health: 3,
    protection: 1,
    description:
      "Protección 1: reduce en 1 todo el daño recibido (aún gana +1 Daño en el Volcán).",
    accentColor: "amber",
  },
  comando: {
    id: "comando",
    name: "Comando",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 2,
    attack: 2,
    health: 4,
    description: "Sin habilidad especial.",
    accentColor: "emerald",
  },
  taxer: {
    id: "taxer",
    name: "Taxer",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 2,
    attack: 1,
    health: 4,
    onHeroDamageDraw: 1,
    description: "Al hacer daño directo al jugador rival: robas 1 carta.",
    accentColor: "violet",
  },
  estratega: {
    id: "estratega",
    name: "Estratega",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 3,
    attack: 2,
    health: 3,
    description: "Al entrar: robas 1 carta.",
    accentColor: "violet",
    onPlayEffect: { kind: "DRAW_CARDS", amount: 1 },
  },
  marseo: {
    id: "marseo",
    name: "Marseo",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 3,
    attack: 4,
    health: 4,
    description: "Sin habilidad especial.",
    accentColor: "crimson",
  },
  medico_calmante: {
    id: "medico_calmante",
    name: "Médico Calmante",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 4,
    attack: 1,
    health: 5,
    description:
      "Al entrar en un ENTORNO: cura +2 HP a él mismo, a todos tus personajes y a tu jugador.",
    accentColor: "cyan",
    onPlayEffect: { kind: "HEAL_TEAM_IF_IN_ENVIRONMENT", amount: 2 },
  },
  asesin: {
    id: "asesin",
    name: "Asesin",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 4,
    attack: 3,
    health: 2,
    description: "Al entrar: realiza un ataque instantáneo extra.",
    accentColor: "crimson",
    onPlayEffect: { kind: "BONUS_ATTACK_SELF" },
  },
  bastion_orbital: {
    id: "bastion_orbital",
    name: "Bastión Orbital",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 4,
    attack: 2,
    health: 3,
    onHealGainHealth: 1,
    description:
      "Cuando cualquier personaje o jugador se cure, obtiene +1 de vida extra por cada uno.",
    accentColor: "emerald",
  },
  coloso_magma: {
    id: "coloso_magma",
    name: "Coloso de Magma",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 4,
    attack: 1,
    health: 5,
    protection: 1,
    focus: 2,
    description:
      "Protección 1, Focus 2 (+2 daño directo al jugador rival si no tiene bloqueo).",
    accentColor: "amber",
  },
  yeti: {
    id: "yeti",
    name: "Yeti",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 5,
    attack: 3,
    health: 5,
    description:
      "Al entrar: aplica Congelación al personaje del frente (no ataca en la pelea).",
    accentColor: "cyan",
    onPlayEffect: { kind: "FREEZE_OPPOSING_UNIT" },
  },
  titanium: {
    id: "titanium",
    name: "Titanium",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 6,
    attack: 5,
    health: 7,
    description:
      "Al entrar: ni tu jugador ni Titanium podrán sufrir daños este turno.",
    accentColor: "amber",
    onPlayEffect: { kind: "GRANT_IMMUNITY_THIS_TURN" },
  },

  // Token invocado por Ultimate
  drone_token: {
    id: "drone_token",
    name: "Dron Táctico",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 1,
    attack: 2,
    health: 2,
    description: "Unidad táctica conjurada.",
    accentColor: "cyan",
  },

  // === TRUCOS ESTÁNDAR ===
  quick_spark: {
    id: "quick_spark",
    name: "Chispa Precisa",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 1,
    description: "Inflige 2 de daño a una unidad enemiga.",
    accentColor: "crimson",
    targetType: "ENEMY_UNIT",
    trickEffects: [{ kind: "DAMAGE_UNIT", amount: 2 }],
  },
  nano_stim: {
    id: "nano_stim",
    name: "Nano-Inyección",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 1,
    description: "Otorga +2/+1 a una unidad aliada.",
    accentColor: "emerald",
    targetType: "ALLY_UNIT",
    trickEffects: [{ kind: "BUFF_UNIT", attack: 2, health: 1 }],
  },
  healing_pulse: {
    id: "healing_pulse",
    name: "Pulso Vital",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 2,
    description: "Cura +4 HP a tu jugador.",
    accentColor: "cyan",
    targetType: "NONE",
    trickEffects: [{ kind: "HEAL_HERO", amount: 4 }],
  },
  orbital_bolt: {
    id: "orbital_bolt",
    name: "Descarga Orbital",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 3,
    description: "Inflige 4 de daño a una unidad enemiga.",
    accentColor: "amber",
    targetType: "ENEMY_UNIT",
    trickEffects: [{ kind: "DAMAGE_UNIT", amount: 4 }],
  },
  tactical_surge: {
    id: "tactical_surge",
    name: "Sobrecarga Táctica",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 2,
    description: "Robas 2 cartas.",
    accentColor: "violet",
    targetType: "NONE",
    trickEffects: [{ kind: "DRAW_CARDS", amount: 2 }],
  },
  fortify_line: {
    id: "fortify_line",
    name: "Refuerzo de Línea",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 3,
    description: "Todas tus unidades ganan +1/+2.",
    accentColor: "emerald",
    targetType: "NONE",
    trickEffects: [{ kind: "BUFF_ALL_ALLIES", attack: 1, health: 2 }],
  },

  // === TRUCOS — SUBCATEGORÍA ENTORNO (Col. 2, 3 o 4; reemplaza al anterior) ===
  env_seismic_rift: {
    id: "env_seismic_rift",
    name: "Grieta Sísmica",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 2,
    description:
      "Entorno (Col. 2–4): al inicio del combate, cada unidad aquí recibe 1 de daño.",
    accentColor: "crimson",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "-1 HP",
      effect: { kind: "COMBAT_START_DAMAGE", amount: 1 },
    },
  },
  env_mist_sanctuary: {
    id: "env_mist_sanctuary",
    name: "Santuario de Niebla",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 2,
    description:
      "Entorno (Col. 2–4): al final del turno, cada unidad aquí gana +1/+1.",
    accentColor: "emerald",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "+1/+1",
      effect: { kind: "END_TURN_BUFF", attack: 1, health: 1 },
    },
  },
  env_gravity_field: {
    id: "env_gravity_field",
    name: "Campo de Gravedad",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 2,
    description:
      "Entorno (Col. 2–4): las unidades aquí tienen -1 Daño (mín. 0).",
    accentColor: "violet",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "-1 Daño",
      effect: { kind: "PASSIVE_ATTACK_DELTA", amount: -1 },
    },
  },
  env_overload_core: {
    id: "env_overload_core",
    name: "Núcleo de Sobrecarga",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 3,
    description:
      "Entorno (Col. 2–4): al inicio del combate, cada unidad aquí gana +2 Daño.",
    accentColor: "amber",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "+2 Daño",
      effect: { kind: "COMBAT_START_BUFF_ATTACK", amount: 2 },
    },
  },
  env_toxic_swamp: {
    id: "env_toxic_swamp",
    name: "Pantano Tóxico",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 3,
    description:
      "Entorno (Col. 2–4): al final del turno, cada unidad aquí pierde 2 de vida.",
    accentColor: "crimson",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "-2 HP",
      effect: { kind: "END_TURN_DAMAGE", amount: 2 },
    },
  },
  env_aether_spring: {
    id: "env_aether_spring",
    name: "Fuente de Aether",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 3,
    description:
      "Entorno (Col. 2–4): al final del turno, el dueño de cada unidad viva aquí cura +2 HP.",
    accentColor: "cyan",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "+2 Héroe",
      effect: { kind: "END_TURN_HEAL_HERO", amount: 2 },
    },
  },

  // === ULTIMATE-TRUCO (Elegible antes de empezar) ===
  ult_solar_cataclysm: {
    id: "ult_solar_cataclysm",
    name: "Cataclismo Solar",
    type: "TRUCO",
    tier: "ULTIMATE_TRUCO",
    cost: 1,
    description:
      "Inflige 2 de daño a todas las unidades enemigas y 3 de daño al héroe rival.",
    accentColor: "crimson",
    targetType: "NONE",
    trickEffects: [
      { kind: "DAMAGE_ALL_ENEMY_UNITS", amount: 2 },
      { kind: "DAMAGE_ENEMY_HERO", amount: 3 },
    ],
  },
  ult_aegis_protocol: {
    id: "ult_aegis_protocol",
    name: "Protocolo Aegis",
    type: "TRUCO",
    tier: "ULTIMATE_TRUCO",
    cost: 1,
    description:
      "Invoca 2 Drones Tácticos (2/2) en carriles libres y otorga +1/+2 a todos tus aliados.",
    accentColor: "cyan",
    targetType: "NONE",
    trickEffects: [
      { kind: "SUMMON_TOKENS", cardId: "drone_token", count: 2 },
      { kind: "BUFF_ALL_ALLIES", attack: 1, health: 2 },
    ],
  },
  ult_void_execution: {
    id: "ult_void_execution",
    name: "Juicio del Vacío",
    type: "TRUCO",
    tier: "ULTIMATE_TRUCO",
    cost: 1,
    description:
      "Destruye la unidad enemiga con mayor daño y robas 2 cartas.",
    accentColor: "violet",
    targetType: "NONE",
    trickEffects: [
      { kind: "DESTROY_STRONGEST_ENEMY_UNIT" },
      { kind: "DRAW_CARDS", amount: 2 },
    ],
  },

  // === APOYO-TRUCO (Fijo en el umbral de 10 HP) ===
  apoyo_tactical_reserve: {
    id: "apoyo_tactical_reserve",
    name: "Reserva de Emergencia",
    type: "TRUCO",
    tier: "APOYO_TRUCO",
    cost: 1,
    description:
      "Robas 1 carta, ganas +2 de energía este turno y tus aliados ganan +1/+1.",
    accentColor: "amber",
    targetType: "NONE",
    trickEffects: [
      { kind: "DRAW_CARDS", amount: 1 },
      { kind: "GAIN_ENERGY", amount: 2 },
      { kind: "BUFF_ALL_ALLIES", attack: 1, health: 1 },
    ],
  },
};

export const ULTIMATE_OPTIONS: CardDefinition[] = [
  CARD_CATALOG.ult_solar_cataclysm,
  CARD_CATALOG.ult_aegis_protocol,
  CARD_CATALOG.ult_void_execution,
];

export const DEFAULT_SUPPORT_CARD_ID = "apoyo_tactical_reserve";

/**
 * Mazo balanceado de 40 cartas usando los 14 personajes + trucos + entornos.
 */
export const DEFAULT_DECK_LIST: string[] = [
  // 26 Personajes (los 14 personajes representados)
  "pollo", "pollo",
  "corzeo", "corzeo",
  "flyer", "flyer",
  "forjador", "forjador",
  "comando", "comando",
  "taxer", "taxer",
  "estratega", "estratega",
  "marseo", "marseo",
  "medico_calmante", "medico_calmante",
  "asesin", "asesin",
  "bastion_orbital", "bastion_orbital",
  "coloso_magma", "coloso_magma",
  "yeti",
  "titanium",

  // 8 Trucos instantáneos + 6 Entornos = 14 Trucos (total 40)
  "quick_spark", "quick_spark",
  "nano_stim", "nano_stim",
  "healing_pulse",
  "orbital_bolt",
  "tactical_surge",
  "fortify_line",
  "env_seismic_rift",
  "env_mist_sanctuary",
  "env_gravity_field",
  "env_overload_core",
  "env_toxic_swamp",
  "env_aether_spring",
];

export function getCardDefinition(cardId: string): CardDefinition {
  const def = CARD_CATALOG[cardId];
  if (!def) {
    throw new Error(`Carta desconocida: ${cardId}`);
  }
  return def;
}
