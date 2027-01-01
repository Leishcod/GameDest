import { CardDefinition } from "./types";

/**
 * Catálogo oficial de DestLanes:
 * - 14 Personajes
 * - 9 Trucos estándar
 * - 5 Trucos de subcategoría ENTORNO ((A) Apoyo al dueño / (N) Neutro)
 * - 3 ULTIMATE-TRUCO y 1 APOYO-TRUCO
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
    imageUrl: "/cards/pollo.jpg",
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
    imageUrl: "/cards/corzeo.jpg",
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
    imageUrl: "/cards/flyer.jpg",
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
    imageUrl: "/cards/forjador.jpg",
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
    imageUrl: "/cards/comando.jpg",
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
    imageUrl: "/cards/taxer.jpg",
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
    imageUrl: "/cards/estratega.jpg",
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
    imageUrl: "/cards/coloso_magma.jpg",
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
    description: "Al entrar: Titanium no podrá sufrir daños este turno.",
    accentColor: "amber",
    imageUrl: "/cards/titanium.jpg",
    onPlayEffect: { kind: "GRANT_IMMUNITY_THIS_TURN" },
  },

  // Token invocado por Ultimate Protocolo
  drone_token: {
    id: "drone_token",
    name: "Dron",
    type: "PERSONAJE",
    tier: "STANDARD",
    cost: 1,
    attack: 1,
    health: 2,
    description: "Unidad conjurada por Protocolo.",
    accentColor: "cyan",
  },

  // === TRUCOS ESTÁNDAR (9) ===
  chispa_precisa: {
    id: "chispa_precisa",
    name: "Chispa Precisa",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 1,
    description: "Inflige 2 de daño a una unidad enemiga.",
    accentColor: "crimson",
    targetType: "ENEMY_UNIT",
    trickEffects: [{ kind: "DAMAGE_UNIT", amount: 2 }],
  },
  pulso: {
    id: "pulso",
    name: "Pulso",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 1,
    description: "Otorga +1/+1 a una unidad aliada.",
    accentColor: "emerald",
    targetType: "ALLY_UNIT",
    trickEffects: [{ kind: "BUFF_UNIT", attack: 1, health: 1 }],
  },
  hierrizar: {
    id: "hierrizar",
    name: "Hierrizar",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 2,
    description: "Cura 3 de vida al jugador o a una carta aliada.",
    accentColor: "cyan",
    targetType: "ALLY_UNIT_OR_HERO",
    trickEffects: [{ kind: "HEAL_ALLY_OR_HERO", amount: 3 }],
  },
  furtivador: {
    id: "furtivador",
    name: "Furtivador",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 2,
    description: "Mueve una unidad aliada a otra línea libre y robas 1 carta.",
    accentColor: "violet",
    targetType: "ALLY_UNIT",
    trickEffects: [
      { kind: "MOVE_ALLY_UNIT" },
      { kind: "DRAW_CARDS", amount: 1 },
    ],
  },
  sobrecarga: {
    id: "sobrecarga",
    name: "Sobrecarga",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 3,
    description: "Robas 2 cartas.",
    accentColor: "violet",
    targetType: "NONE",
    trickEffects: [{ kind: "DRAW_CARDS", amount: 2 }],
  },
  descarga: {
    id: "descarga",
    name: "Descarga",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 3,
    description: "Inflige 4 de daño a una unidad enemiga.",
    accentColor: "amber",
    targetType: "ENEMY_UNIT",
    trickEffects: [{ kind: "DAMAGE_UNIT", amount: 4 }],
  },
  trampolin: {
    id: "trampolin",
    name: "Trampolín",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 3,
    description: "Rebota una unidad enemiga de vuelta al mazo del rival.",
    accentColor: "cyan",
    targetType: "ENEMY_UNIT",
    trickEffects: [{ kind: "BOUNCE_TO_DECK" }],
  },
  adrenalina: {
    id: "adrenalina",
    name: "Adrenalina",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 4,
    description:
      "Otorga +1/+1 a una unidad aliada y realiza un ataque extra instantáneo.",
    accentColor: "amber",
    targetType: "ALLY_UNIT",
    trickEffects: [
      { kind: "BUFF_UNIT", attack: 1, health: 1 },
      { kind: "BONUS_ATTACK_TARGET" },
    ],
  },
  meteoro: {
    id: "meteoro",
    name: "Meteoro",
    type: "TRUCO",
    tier: "STANDARD",
    cost: 5,
    description:
      "Las unidades enemigas en la línea objetivo y en las del costado sufren 3 de daño.",
    accentColor: "crimson",
    targetType: "ENEMY_UNIT",
    trickEffects: [{ kind: "DAMAGE_ADJACENT_ENEMIES", amount: 3 }],
  },

  // === TRUCOS — SUBCATEGORÍA ENTORNO (5) ===
  // (A): Apoyo al jugador que lo colocó | (N): Neutro, afecta a ambos
  env_grieta_sismica: {
    id: "env_grieta_sismica",
    name: "Grieta Sísmica",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 0,
    description:
      "Entorno (N): al inicio del combate, TODAS las unidades aquí reciben 1 de daño antes de atacar.",
    accentColor: "crimson",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "-1 (N)",
      scope: "NEUTRAL",
      effect: { kind: "COMBAT_START_DAMAGE_ALL", amount: 1 },
    },
  },
  env_santuario: {
    id: "env_santuario",
    name: "Santuario",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 2,
    description:
      "Entorno (A) Pasivo: tu unidad aquí gana +1/+1 mientras esté en este entorno.",
    accentColor: "emerald",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "+1/+1",
      scope: "ALLY",
      effect: { kind: "PASSIVE_ALLY_BUFF", attack: 1, health: 1 },
    },
  },
  env_niebla: {
    id: "env_niebla",
    name: "Niebla",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 2,
    description:
      "Entorno (A) Pasivo: las unidades enemigas aquí tienen -1/-1 (mín. 0 daño; enemigas con 1 vida mueren al instante).",
    accentColor: "violet",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "-1/-1",
      scope: "ALLY",
      effect: { kind: "PASSIVE_ENEMY_DEBUFF", attack: 1, health: 1 },
    },
  },
  env_nucleo_carga: {
    id: "env_nucleo_carga",
    name: "Núcleo de carga",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 3,
    description:
      "Entorno (A): al inicio del combate, tu unidad aquí gana +2 Daño antes de atacar.",
    accentColor: "amber",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "+2 Daño",
      scope: "ALLY",
      effect: { kind: "COMBAT_START_ALLY_BUFF_ATTACK", amount: 2 },
    },
  },
  env_espinas: {
    id: "env_espinas",
    name: "Espinas",
    type: "TRUCO",
    subcategory: "ENTORNO",
    tier: "STANDARD",
    cost: 3,
    description:
      "Entorno (A): al inicio del combate, la unidad enemiga aquí pierde 2 de vida.",
    accentColor: "crimson",
    targetType: "CENTRAL_LANE",
    environmentConfig: {
      shortLabel: "-2 Enem.",
      scope: "ALLY",
      effect: { kind: "COMBAT_START_ENEMY_DAMAGE", amount: 2 },
    },
  },

  // === ULTIMATE-TRUCO (5 opciones elegibles antes de empezar) ===
  ult_cataclismo: {
    id: "ult_cataclismo",
    name: "Cataclismo",
    type: "TRUCO",
    tier: "ULTIMATE_TRUCO",
    cost: 1,
    description: "Todos los enemigos tienen -2/-2.",
    accentColor: "crimson",
    targetType: "NONE",
    trickEffects: [{ kind: "DEBUFF_ALL_ENEMY_UNITS", attack: 2, health: 2 }],
  },
  ult_protocolo: {
    id: "ult_protocolo",
    name: "Protocolo",
    type: "TRUCO",
    tier: "ULTIMATE_TRUCO",
    cost: 1,
    description:
      "Invoca 2 Drones (1/2) en carriles libres y da +3 de vida a todos tus aliados.",
    accentColor: "cyan",
    targetType: "NONE",
    trickEffects: [
      { kind: "SUMMON_TOKENS", cardId: "drone_token", count: 2 },
      { kind: "BUFF_ALL_ALLIES", attack: 0, health: 3 },
    ],
  },
  ult_juicio: {
    id: "ult_juicio",
    name: "Juicio",
    type: "TRUCO",
    tier: "ULTIMATE_TRUCO",
    cost: 1,
    description:
      "Destruye una unidad enemiga y robas 1 carta (que obtiene +2/+2).",
    accentColor: "violet",
    targetType: "NONE",
    trickEffects: [
      { kind: "DESTROY_STRONGEST_ENEMY_UNIT" },
      { kind: "DRAW_BUFFED_CARD", attack: 2, health: 2 },
    ],
  },
  ult_invierno: {
    id: "ult_invierno",
    name: "Invierno",
    type: "TRUCO",
    tier: "ULTIMATE_TRUCO",
    cost: 1,
    description: "Congela a todas las unidades enemigas.",
    accentColor: "cyan",
    targetType: "NONE",
    trickEffects: [{ kind: "FREEZE_ALL_ENEMY_UNITS" }],
  },
  ult_infinito: {
    id: "ult_infinito",
    name: "Infinito",
    type: "TRUCO",
    tier: "ULTIMATE_TRUCO",
    cost: 1,
    description: "Tu jugador no podrá sufrir daños este turno y robas 1 carta.",
    accentColor: "amber",
    targetType: "NONE",
    trickEffects: [
      { kind: "GRANT_HERO_IMMUNITY_THIS_TURN" },
      { kind: "DRAW_CARDS", amount: 1 },
    ],
  },

  // === APOYO-TRUCO (Fijo en el umbral de 10 HP) ===
  apoyo_tactical_reserve: {
    id: "apoyo_tactical_reserve",
    name: "Reserva de Emergencia",
    type: "TRUCO",
    tier: "APOYO_TRUCO",
    cost: 1,
    description: "Robas 2 cartas y ganas +2 de energía este turno.",
    accentColor: "amber",
    targetType: "NONE",
    trickEffects: [
      { kind: "DRAW_CARDS", amount: 2 },
      { kind: "GAIN_ENERGY", amount: 2 },
    ],
  },
};

export const ULTIMATE_OPTIONS: CardDefinition[] = [
  CARD_CATALOG.ult_cataclismo,
  CARD_CATALOG.ult_protocolo,
  CARD_CATALOG.ult_juicio,
  CARD_CATALOG.ult_invierno,
  CARD_CATALOG.ult_infinito,
];

export const DEFAULT_SUPPORT_CARD_ID = "apoyo_tactical_reserve";

/**
 * Mazo balanceado de 40 cartas:
 * 24 Personajes (los 14) + 11 Trucos (los 9) + 5 Entornos (los 5) = 40
 */
export const DEFAULT_DECK_LIST: string[] = [
  // 24 Personajes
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
  "bastion_orbital",
  "coloso_magma",
  "yeti",
  "titanium",

  // 11 Trucos estándar (todos representados)
  "chispa_precisa", "chispa_precisa",
  "pulso", "pulso",
  "hierrizar",
  "furtivador",
  "sobrecarga",
  "descarga",
  "trampolin",
  "adrenalina",
  "meteoro",

  // 5 Entornos (todos representados)
  "env_grieta_sismica",
  "env_santuario",
  "env_niebla",
  "env_nucleo_carga",
  "env_espinas",
];

export function getCardDefinition(cardId: string): CardDefinition {
  const def = CARD_CATALOG[cardId];
  if (!def) {
    throw new Error(`Carta desconocida: ${cardId}`);
  }
  return def;
}
