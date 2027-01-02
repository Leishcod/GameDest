"use client";

interface BadgeProps {
  value: number;
  size?: "sm" | "board" | "md";
  highlight?: "buff" | "debuff" | "normal";
}

/** Batería azul celeste con rayo amarillo para el recurso de energía */
export function EnergyBatteryIcon({
  className = "h-5 w-4 sm:h-6 sm:w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 46"
      className={`shrink-0 drop-shadow-[0_2px_5px_rgba(56,189,248,0.55)] ${className}`}
      aria-hidden="true"
    >
      {/* Terminal metálico superior */}
      <rect
        x="11"
        y="2"
        width="14"
        height="6"
        rx="2.5"
        fill="#cbd5e1"
        stroke="#05050a"
        strokeWidth="2.4"
      />
      {/* Cuerpo de la batería azul celeste */}
      <rect
        x="4"
        y="7"
        width="28"
        height="36"
        rx="7"
        fill="#0284c7"
        stroke="#05050a"
        strokeWidth="2.8"
      />
      <rect
        x="6.5"
        y="9.5"
        width="23"
        height="31"
        rx="5"
        fill="#0ea5e9"
      />
      {/* Brillo de cristal izquierdo */}
      <rect
        x="9"
        y="12"
        width="4"
        height="24"
        rx="2"
        fill="#7dd3fc"
        opacity="0.65"
      />
      {/* Rayo amarillo brillante central */}
      <polygon
        points="20,13 11,26 17.5,26 15.5,37 25.5,23 19,23"
        fill="#fde047"
        stroke="#05050a"
        strokeWidth="1.8"
        strokeLinejoin="round"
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
