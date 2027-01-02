"use client";

interface BadgeProps {
  value: number;
  size?: "sm" | "board" | "md";
  highlight?: "buff" | "debuff" | "normal";
}

/** Silueta brillante de batería color celeste para el recurso de energía */
export function EnergyBatteryIcon({
  className = "h-5 w-4 sm:h-6 sm:w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 46"
      className={`shrink-0 drop-shadow-[0_0_8px_rgba(56,189,248,0.85)] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Terminal superior de silueta celeste */}
      <rect
        x="12"
        y="2.5"
        width="12"
        height="4.5"
        rx="2"
        fill="#7dd3fc"
      />
      {/* Silueta exterior celeste brillante (hueca con brillo interior sutil) */}
      <rect
        x="5"
        y="8.5"
        width="26"
        height="34.5"
        rx="6.5"
        fill="#38bdf8"
        fillOpacity="0.16"
        stroke="#38bdf8"
        strokeWidth="3"
      />
      {/* Rayo interior luminoso celeste claro */}
      <polygon
        points="20.5,14 11.5,26.5 17.8,26.5 15.5,37.5 25,24 18.8,24"
        fill="#bae6fd"
      />
    </svg>
  );
}

/** Cuadro amarillo con borde oscuro y el coste de energía en el centro */
export function EnergySquareBadge({ value, size = "sm" }: BadgeProps) {
  const dim =
    size === "md"
      ? "h-8 w-8 text-sm sm:h-9 sm:w-9 sm:text-base"
      : "h-[22px] w-[22px] text-[11px] sm:h-7 sm:w-7 sm:text-[13px]";
  return (
    <span
      title={`Coste: ${value} de energía`}
      className={`inline-flex shrink-0 items-center justify-center rounded-md border-2 border-[#05050a] bg-[#eab308] font-display font-black text-[#05050a] shadow-[0_2px_7px_rgba(0,0,0,0.75)] ${dim}`}
    >
      {value}
    </span>
  );
}

/** Rombo verde con el número de daño encerrado en su interior */
export function AttackDiamondBadge({
  value,
  size = "sm",
  highlight = "normal",
}: BadgeProps) {
  const box =
    size === "md"
      ? "h-9 w-9 sm:h-10 sm:w-10"
      : size === "board"
        ? "h-[29px] w-[29px] sm:h-9 sm:w-9"
        : "h-[25px] w-[25px] sm:h-8 sm:w-8";
  const text =
    size === "md"
      ? "text-sm sm:text-base"
      : size === "board"
        ? "text-[13px] sm:text-[15px]"
        : "text-[11px] sm:text-[13px]";

  const numColorClass =
    highlight === "buff"
      ? "text-[#86efac] [text-shadow:0_1px_3px_#05050a]"
      : highlight === "debuff"
        ? "text-[#fda4af] [text-shadow:0_1px_3px_#05050a]"
        : "text-white [text-shadow:0_1px_3px_#05050a]";

  return (
    <span
      title={`Daño: ${value}`}
      className={`relative inline-flex shrink-0 items-center justify-center ${box}`}
    >
      <svg
        viewBox="0 0 36 36"
        className="h-full w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <polygon
          points="18,2 34,18 18,34 2,18"
          fill="#15803d"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`absolute font-display font-black leading-none ${numColorClass} ${text}`}
      >
        {value}
      </span>
    </span>
  );
}

/** Corazón rojo fuerte con el número de vida encerrado en su interior */
export function HealthHeartBadge({
  value,
  size = "sm",
  highlight = "normal",
}: BadgeProps) {
  const box =
    size === "md"
      ? "h-9 w-9 sm:h-10 sm:w-10"
      : size === "board"
        ? "h-[29px] w-[29px] sm:h-9 sm:w-9"
        : "h-[25px] w-[25px] sm:h-8 sm:w-8";
  const text =
    size === "md"
      ? "text-sm sm:text-base"
      : size === "board"
        ? "text-[13px] sm:text-[15px]"
        : "text-[11px] sm:text-[13px]";

  const numColorClass =
    highlight === "buff"
      ? "text-[#86efac] [text-shadow:0_1px_3px_#05050a]"
      : highlight === "debuff"
        ? "text-[#fda4af] [text-shadow:0_1px_3px_#05050a]"
        : "text-white [text-shadow:0_1px_3px_#05050a]";

  return (
    <span
      title={`Vida: ${value}`}
      className={`relative inline-flex shrink-0 items-center justify-center ${box}`}
    >
      <svg
        viewBox="0 0 36 36"
        className="h-full w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <path
          d="M18 32 C18 32 4 23 4 12.5 C4 7.5 8 4 12.5 4 C15.2 4 17.2 5.4 18 7.2 C18.8 5.4 20.8 4 23.5 4 C28 4 32 7.5 32 12.5 C32 23 18 32 18 32 Z"
          fill="#dc2626"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`absolute -mt-0.5 font-display font-black leading-none ${numColorClass} ${text}`}
      >
        {value}
      </span>
    </span>
  );
}
