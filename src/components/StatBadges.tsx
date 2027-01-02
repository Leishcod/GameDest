"use client";

interface BadgeProps {
  value: number;
  size?: "sm" | "md";
  highlight?: "buff" | "debuff" | "normal";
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
      className={`inline-flex shrink-0 items-center justify-center rounded-md border-2 border-[#0b0916] bg-[#facc15] font-display font-black text-[#0b0916] shadow-[0_2px_6px_rgba(0,0,0,0.55)] ${dim}`}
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
      : "h-[25px] w-[25px] sm:h-8 sm:w-8";
  const text =
    size === "md"
      ? "text-sm sm:text-base"
      : "text-[11px] sm:text-[13px]";
  const fill =
    highlight === "debuff"
      ? "#64748b"
      : highlight === "buff"
        ? "#4ade80"
        : "#22c55e";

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
          fill={fill}
          stroke="#0b0916"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`absolute font-display font-black leading-none text-white [text-shadow:0_1px_2px_#0b0916] ${text}`}
      >
        {value}
      </span>
    </span>
  );
}

/** Corazón rojo con el número de vida encerrado en su interior */
export function HealthHeartBadge({
  value,
  size = "sm",
  highlight = "normal",
}: BadgeProps) {
  const box =
    size === "md"
      ? "h-9 w-9 sm:h-10 sm:w-10"
      : "h-[25px] w-[25px] sm:h-8 sm:w-8";
  const text =
    size === "md"
      ? "text-sm sm:text-base"
      : "text-[11px] sm:text-[13px]";
  const fill =
    highlight === "buff"
      ? "#fb7185"
      : highlight === "debuff"
        ? "#b91c1c"
        : "#ef4444";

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
          fill={fill}
          stroke="#0b0916"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`absolute -mt-0.5 font-display font-black leading-none text-white [text-shadow:0_1px_2px_#0b0916] ${text}`}
      >
        {value}
      </span>
    </span>
  );
}
