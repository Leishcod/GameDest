"use client";

import { CardAccent } from "@/game/types";

interface UnitProjectileProps {
  cardId: string;
  accentColor: CardAccent;
  direction: "up" | "down";
}

const DEFAULT_BEAM_COLOR: Record<CardAccent, string> = {
  amber: "from-amber-200 via-amber-400 to-orange-500 shadow-[0_0_16px_#fbbf24]",
  crimson: "from-rose-200 via-rose-400 to-red-600 shadow-[0_0_16px_#f43f5e]",
  cyan: "from-cyan-100 via-sky-400 to-cyan-600 shadow-[0_0_16px_#38bdf8]",
  emerald:
    "from-emerald-100 via-emerald-400 to-teal-600 shadow-[0_0_16px_#34d399]",
  violet:
    "from-fuchsia-200 via-[#c084fc] to-[#6c5ce7] shadow-[0_0_16px_#c084fc]",
  slate: "from-white via-slate-300 to-slate-500 shadow-[0_0_14px_#cbd5e1]",
};

/**
 * Proyectiles personalizados por personaje al atacar:
 * - Pollo, Zorro, Planeador, Comando, Dron: disparo de luz estándar
 * - Forge, Estratega, Médic, Coloso de Magma, Titanium: AnimLanzar (instrumento girando horario)
 * - Taxer: carta dorada girando
 * - FF (marseo): piedra irregular ploma con fisuras
 * - Asesin: cuchillo/kunai metálico mejorado
 * - Bastión Orbital: láser verde esmeralda desde su centro
 * - Yeti: onda sónica ) ) ) creciente
 */
export function UnitProjectile({
  cardId,
  accentColor,
  direction,
}: UnitProjectileProps) {
  const isUp = direction === "up";
  const ink = "#0b0916";

  switch (cardId) {
    // TAXER: Carta dorada girando
    case "taxer":
      return (
        <div
          className={`pointer-events-none absolute z-30 flex h-8 w-6 items-center justify-center rounded-[4px] border-2 border-[#0b0916] bg-[#fbbf24] shadow-[0_0_16px_rgba(251,191,36,0.9)] ${
            isUp
              ? "top-6 animate-taxer-card-up"
              : "bottom-6 animate-taxer-card-down"
          }`}
          aria-hidden="true"
        >
          <div className="h-2.5 w-2.5 rounded-full bg-[#fef08a]" />
        </div>
      );

    // FORGE: Martillo girando en sentido horario (AnimLanzar)
    case "forjador":
      return (
        <div
          className={`pointer-events-none absolute z-30 h-11 w-11 ${
            isUp ? "top-5 animate-lanzar-up" : "bottom-5 animate-lanzar-down"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-full w-full drop-shadow-[0_0_12px_rgba(249,115,22,0.8)]"
          >
            <line
              x1="32"
              y1="22"
              x2="32"
              y2="58"
              stroke="#78350f"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <rect
              x="14"
              y="8"
              width="36"
              height="20"
              rx="5"
              fill="#f97316"
              stroke={ink}
              strokeWidth="3.2"
            />
            <rect x="20" y="13" width="24" height="5" rx="2" fill="#fde047" />
          </svg>
        </div>
      );

    // ESTRATEGA: Bandera marrón + verde oscuro girando horario (AnimLanzar)
    case "estratega":
      return (
        <div
          className={`pointer-events-none absolute z-30 h-12 w-12 ${
            isUp ? "top-5 animate-lanzar-up" : "bottom-5 animate-lanzar-down"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-full w-full drop-shadow-[0_0_12px_rgba(16,185,129,0.75)]"
          >
            <line
              x1="18"
              y1="8"
              x2="18"
              y2="58"
              stroke="#78350f"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <circle cx="18" cy="8" r="4" fill="#fbbf24" stroke={ink} strokeWidth="2" />
            <rect
              x="21"
              y="11"
              width="34"
              height="22"
              rx="2.5"
              fill="#14532d"
              stroke={ink}
              strokeWidth="2.8"
            />
            <line
              x1="25"
              y1="22"
              x2="51"
              y2="22"
              stroke="#22c55e"
              strokeWidth="3"
              opacity="0.7"
            />
          </svg>
        </div>
      );

    // FF (marseo): Piedra irregular gris/plomo con fisuras
    case "marseo":
      return (
        <div
          className={`pointer-events-none absolute z-30 h-10 w-10 ${
            isUp ? "top-5 animate-lanzar-up" : "bottom-5 animate-lanzar-down"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-full w-full drop-shadow-[0_4px_10px_rgba(15,23,42,0.85)]"
          >
            <polygon
              points="20,10 44,8 56,26 50,48 30,56 12,46 8,24"
              fill="#64748b"
              stroke={ink}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <polygon
              points="20,10 44,8 48,22 26,24 14,18"
              fill="#94a3b8"
              opacity="0.65"
            />
            {/* Fisuras */}
            <path
              d="M24 16 L32 28 L26 38 M32 28 L46 32 M36 42 L44 48"
              fill="none"
              stroke="#1e293b"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    // MÉDIC: Esfera curativa verde girando (AnimLanzar)
    case "medico_calmante":
      return (
        <div
          className={`pointer-events-none absolute z-30 h-9 w-9 ${
            isUp ? "top-5 animate-lanzar-up" : "bottom-5 animate-lanzar-down"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 48 48"
            className="h-full w-full drop-shadow-[0_0_14px_rgba(52,211,153,0.95)]"
          >
            <circle
              cx="24"
              cy="24"
              r="18"
              fill="#34d399"
              stroke={ink}
              strokeWidth="3"
            />
            <circle cx="18" cy="18" r="6" fill="#d1fae5" opacity="0.9" />
            <circle cx="28" cy="29" r="3" fill="#059669" opacity="0.6" />
          </svg>
        </div>
      );

    // ASESIN: Cuchillo/kunai metálico mejorado (rombo con orificio central + mango)
    case "asesin":
      return (
        <div
          className={`pointer-events-none absolute z-30 h-12 w-8 ${
            isUp
              ? "top-4 animate-throw-straight-up"
              : "bottom-4 animate-throw-straight-down"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 48 76"
            className={`h-full w-full drop-shadow-[0_0_12px_rgba(244,63,94,0.85)] ${
              isUp ? "" : "rotate-180"
            }`}
          >
            {/* Hoja en rombo metálica */}
            <polygon
              points="24,4 40,26 30,50 18,50 8,26"
              fill="#cbd5e1"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Brillo de filo izquierdo */}
            <polygon
              points="24,7 24,48 18,48 11,26"
              fill="#f8fafc"
              opacity="0.7"
            />
            {/* Sombra de filo derecho */}
            <polygon
              points="24,7 37,26 29,48 24,48"
              fill="#64748b"
              opacity="0.55"
            />
            {/* Orificio circular central */}
            <circle
              cx="24"
              cy="26"
              r="5.2"
              fill="#0b0916"
              stroke="#e11d48"
              strokeWidth="2"
            />
            {/* Mango rectangular envuelto */}
            <rect
              x="18"
              y="50"
              width="12"
              height="21"
              rx="2.5"
              fill="#334155"
              stroke={ink}
              strokeWidth="3"
            />
            <line x1="18" y1="57" x2="30" y2="57" stroke="#f43f5e" strokeWidth="2.4" />
            <line x1="18" y1="64" x2="30" y2="64" stroke="#f43f5e" strokeWidth="2.4" />
          </svg>
        </div>
      );

    // BASTIÓN ORBITAL: Láser verde esmeralda saliendo exactamente desde su núcleo central
    case "bastion_orbital":
      return (
        <div
          className={`pointer-events-none absolute left-1/2 z-30 w-5 -translate-x-1/2 ${
            isUp
              ? "bottom-[62%] h-[155px] animate-laser-up"
              : "top-[38%] h-[155px] animate-laser-down"
          }`}
          aria-hidden="true"
        >
          <div className="relative h-full w-full rounded-full bg-emerald-400/45 blur-[3px]" />
          <div className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 rounded-full bg-gradient-to-t from-emerald-300 via-[#ecfdf5] to-emerald-400 shadow-[0_0_22px_#34d399]" />
          {/* Destello de origen exactamente sobre el núcleo central */}
          <div
            className={`absolute left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-[#ecfdf5] shadow-[0_0_18px_#34d399] ${
              isUp ? "-bottom-2" : "-top-2"
            }`}
          />
        </div>
      );

    // COLOSO DE MAGMA: Piedra flameante de magma girando (AnimLanzar)
    case "coloso_magma":
      return (
        <div
          className={`pointer-events-none absolute z-30 h-11 w-11 ${
            isUp ? "top-5 animate-lanzar-up" : "bottom-5 animate-lanzar-down"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-full w-full drop-shadow-[0_0_16px_rgba(249,115,22,0.95)]"
          >
            {/* Halo de llamas */}
            <path
              d="M32 4 C44 10 56 20 56 34 C56 48 45 58 32 58 C19 58 8 48 8 34 C8 20 20 10 32 4 Z"
              fill="#f97316"
              opacity="0.7"
            />
            {/* Roca volcánica quemada */}
            <polygon
              points="22,14 44,12 52,28 46,48 26,52 14,40 12,24"
              fill="#292524"
              stroke={ink}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Grietas ardientes de lava */}
            <path
              d="M22 22 L32 32 L26 44 M32 32 L44 26 M32 32 L40 42"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="32" cy="32" r="4.5" fill="#fef08a" />
          </svg>
        </div>
      );

    // YETI: Onda sónica ) ) ) creciente saliendo de su boca hacia el rival
    case "yeti":
      return (
        <div
          className={`pointer-events-none absolute z-30 h-16 w-20 ${
            isUp ? "top-4 animate-sonic-up" : "bottom-4 animate-sonic-down"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 100 84"
            className={`h-full w-full drop-shadow-[0_0_14px_rgba(56,189,248,0.9)] ${
              isUp ? "" : "rotate-180"
            }`}
          >
            {/* Arco pequeño (más cerca de la boca) */}
            <path
              d="M34 64 Q50 52 66 64"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {/* Arco mediano */}
            <path
              d="M22 44 Q50 26 78 44"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Arco grande (punta de la onda) */}
            <path
              d="M10 24 Q50 2 90 24"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    // TITANIUM: Espada girando horario (AnimLanzar)
    case "titanium":
      return (
        <div
          className={`pointer-events-none absolute z-30 h-12 w-12 ${
            isUp ? "top-5 animate-lanzar-up" : "bottom-5 animate-lanzar-down"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-full w-full drop-shadow-[0_0_14px_rgba(56,189,248,0.9)]"
          >
            <polygon
              points="32,4 38,14 36,42 28,42 26,14"
              fill="#38bdf8"
              stroke="#fef08a"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <rect
              x="20"
              y="40"
              width="24"
              height="6"
              rx="2.5"
              fill="#fbbf24"
              stroke={ink}
              strokeWidth="2.4"
            />
            <rect
              x="29"
              y="46"
              width="6"
              height="12"
              rx="2"
              fill="#1e3a8a"
              stroke={ink}
              strokeWidth="2.2"
            />
          </svg>
        </div>
      );

    // ESTÁNDAR: Pollo, Zorro, Planeador, Comando, Dron
    default:
      return (
        <div
          className={`pointer-events-none absolute z-30 h-9 w-3.5 rounded-full ${
            isUp
              ? `top-4 bg-gradient-to-b animate-projectile-up ${DEFAULT_BEAM_COLOR[accentColor]}`
              : `bottom-4 bg-gradient-to-t animate-projectile-down ${DEFAULT_BEAM_COLOR[accentColor]}`
          }`}
          aria-hidden="true"
        />
      );
  }
}
