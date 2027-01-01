"use client";

import { LaneIndex, PlayerId } from "@/game/types";

export interface ActiveTrickVfx {
  id: string;
  cardId: string;
  lane?: LaneIndex;
  owner?: PlayerId;
  destinationLane?: LaneIndex;
}

/**
 * Animaciones visuales dedicadas para cada uno de los 9 Trucos:
 * - chispa_precisa: electricidad
 * - adrenalina: frasco dorado brillante
 * - pulso: destello verde brillante
 * - sobrecarga: flechas girando en medio del mapa
 * - descarga: rayo cayendo sobre el objetivo
 * - meteoro: meteoro rojo y naranja cayendo
 * - trampolin: trampolín debajo del objetivo
 * - hierrizar: bola de hierro plata + destello plateado
 * - furtivador: bomba de humo sobre el aliado
 */
export function SlotTrickVfx({ cardId }: { cardId: string }) {
  switch (cardId) {
    case "chispa_precisa":
      return (
        <div className="animate-vfx-pop pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="h-24 w-24 drop-shadow-[0_0_12px_#38bdf8]">
            <path d="M18 30 L42 42 L32 54 L62 66 L50 78 L82 88" fill="none" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M78 18 L52 38 L66 48 L36 68 L22 82" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      );

    case "adrenalina":
      return (
        <div className="animate-vfx-pop pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="h-24 w-24 drop-shadow-[0_0_16px_#fbbf24]">
            {/* Frasco dorado brillante */}
            <rect x="40" y="16" width="20" height="10" rx="3" fill="#fde68a" stroke="#0b0916" strokeWidth="3" />
            <path d="M36 26 H64 L76 62 C78 76 68 86 50 86 C32 86 22 76 24 62 Z" fill="#f59e0b" stroke="#0b0916" strokeWidth="3.2" />
            <path d="M32 56 H68 L72 68 C72 76 62 82 50 82 C38 82 28 76 28 68 Z" fill="#fef08a" />
            <circle cx="44" cy="64" r="4" fill="#ffffff" />
            <circle cx="58" cy="72" r="3" fill="#ffffff" />
          </svg>
        </div>
      );

    case "pulso":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <div className="animate-green-pulse h-24 w-24 rounded-full bg-emerald-400/50 ring-4 ring-emerald-300 shadow-[0_0_32px_#34d399]" />
        </div>
      );

    case "descarga":
      return (
        <div className="animate-lightning-drop pointer-events-none absolute -top-10 inset-x-0 bottom-0 z-40 flex items-center justify-center">
          <svg viewBox="0 0 80 140" className="h-36 w-24 drop-shadow-[0_0_18px_#fde047]">
            <polygon
              points="46,0 16,66 38,66 24,140 66,54 42,54"
              fill="#fde047"
              stroke="#f59e0b"
              strokeWidth="3"
            />
          </svg>
        </div>
      );

    case "meteoro":
      return (
        <div className="animate-meteor-fall pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <svg viewBox="0 0 110 110" className="h-28 w-28 drop-shadow-[0_0_20px_#f97316]">
            {/* Estela de fuego */}
            <path d="M88 12 L40 48 L62 70 L98 22 Z" fill="#fb923c" opacity="0.85" />
            <path d="M78 16 L46 46 L60 60 L88 26 Z" fill="#fde047" />
            {/* Roca meteórica roja/naranja */}
            <circle cx="44" cy="66" r="24" fill="#dc2626" stroke="#0b0916" strokeWidth="3.5" />
            <circle cx="38" cy="60" r="9" fill="#f97316" />
            <circle cx="52" cy="74" r="6" fill="#fbbf24" />
          </svg>
        </div>
      );

    case "trampolin":
      return (
        <div className="animate-vfx-pop pointer-events-none absolute inset-x-0 bottom-1 z-40 flex justify-center">
          <svg viewBox="0 0 100 44" className="h-11 w-24 drop-shadow-[0_0_12px_#38bdf8]">
            {/* Resorte */}
            <path d="M36 40 L64 32 L36 24 L64 16" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
            {/* Base elástica */}
            <rect x="12" y="8" width="76" height="11" rx="5.5" fill="#06b6d4" stroke="#0b0916" strokeWidth="3" />
            <rect x="24" y="10" width="52" height="4" rx="2" fill="#bae6fd" />
          </svg>
        </div>
      );

    case "hierrizar":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <div className="animate-silver-flash absolute h-24 w-24 rounded-full bg-slate-200/70 blur-md" />
          <svg viewBox="0 0 100 100" className="animate-vfx-pop relative h-20 w-20 drop-shadow-[0_0_16px_#e2e8f0]">
            {/* Bola de hierro plateado */}
            <circle cx="50" cy="50" r="28" fill="#cbd5e1" stroke="#0b0916" strokeWidth="3.5" />
            <circle cx="42" cy="40" r="10" fill="#ffffff" opacity="0.85" />
            <path d="M28 58 Q50 76 72 56" fill="none" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
      );

    case "furtivador":
      return (
        <div className="animate-smoke-bomb pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <svg viewBox="0 0 120 100" className="h-28 w-28">
            <circle cx="42" cy="56" r="24" fill="#94a3b8" opacity="0.88" />
            <circle cx="76" cy="54" r="22" fill="#cbd5e1" opacity="0.88" />
            <circle cx="58" cy="40" r="26" fill="#e2e8f0" opacity="0.9" />
            <circle cx="60" cy="64" r="20" fill="#64748b" opacity="0.8" />
          </svg>
        </div>
      );

    case "heal_wave":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <div className="animate-green-pulse h-24 w-24 rounded-full bg-cyan-400/45 ring-4 ring-cyan-300 shadow-[0_0_28px_#22d3ee]" />
        </div>
      );

    default:
      return null;
  }
}

/** VFX global centrado en medio del mapa (ej. Sobrecarga con flechas girando 🔄) */
export function CenterBoardTrickVfx({ cardId }: { cardId: string }) {
  if (cardId !== "sobrecarga") return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
      <div className="animate-vfx-pop flex h-28 w-28 items-center justify-center rounded-full bg-[#1e1b4b]/80 ring-2 ring-[#38bdf8]/70 shadow-[0_0_40px_rgba(56,189,248,0.5)]">
        <svg
          viewBox="0 0 100 100"
          className="animate-spin-fast h-20 w-20 text-[#38bdf8]"
        >
          <path
            d="M50 14 A36 36 0 0 1 84 40"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <polygon points="88,22 92,48 68,42" fill="#38bdf8" />
          <path
            d="M50 86 A36 36 0 0 1 16 60"
            fill="none"
            stroke="#c084fc"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <polygon points="12,78 8,52 32,58" fill="#c084fc" />
        </svg>
      </div>
    </div>
  );
}
