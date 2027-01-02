"use client";

import { getCardDefinition } from "@/game/cards";
import { CardAccent, LaneIndex, PlayerId } from "@/game/types";
import React from "react";
import { CharacterSprite } from "./CharacterSprite";
import { EnergySquareBadge } from "./StatBadges";
import { TrickArtwork } from "./TrickArtwork";

export interface ActiveTrickVfx {
  id: string;
  cardId: string;
  lane?: LaneIndex;
  owner?: PlayerId;
  destinationLane?: LaneIndex;
}

const PREVIEW_ACCENT: Record<
  CardAccent,
  { border: string; glow: string; label: string; bg: string }
> = {
  amber: {
    border: "border-amber-400/90",
    glow: "shadow-[0_0_24px_rgba(251,191,36,0.55)]",
    label: "text-amber-300",
    bg: "from-amber-500/25",
  },
  crimson: {
    border: "border-rose-400/90",
    glow: "shadow-[0_0_24px_rgba(244,63,94,0.55)]",
    label: "text-rose-300",
    bg: "from-rose-500/25",
  },
  cyan: {
    border: "border-cyan-400/90",
    glow: "shadow-[0_0_24px_rgba(56,189,248,0.55)]",
    label: "text-cyan-300",
    bg: "from-cyan-500/25",
  },
  emerald: {
    border: "border-emerald-400/90",
    glow: "shadow-[0_0_24px_rgba(52,211,153,0.55)]",
    label: "text-emerald-300",
    bg: "from-emerald-500/25",
  },
  violet: {
    border: "border-[#c084fc]/95",
    glow: "shadow-[0_0_24px_rgba(192,132,252,0.6)]",
    label: "text-[#e9d5ff]",
    bg: "from-[#c084fc]/30",
  },
  slate: {
    border: "border-slate-300/85",
    glow: "shadow-[0_0_24px_rgba(203,213,225,0.45)]",
    label: "text-slate-200",
    bg: "from-slate-400/25",
  },
};

/** Mini carta de truco que aparece encima del objetivo durante 0.75s antes de la animación */
export function TrickCastPreview({ cardId }: { cardId: string }) {
  const def = getCardDefinition(cardId);
  const accent = PREVIEW_ACCENT[def.accentColor];
  const subLabel = def.subcategory ?? "TRUCO";

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
      <div
        className={`animate-trick-card-preview relative flex h-[92px] w-[66px] flex-col items-center justify-between rounded-xl border-2 bg-[#0d0a1a]/95 p-1.5 sm:h-[118px] sm:w-[84px] sm:rounded-2xl sm:p-2 ${accent.border} ${accent.glow}`}
      >
        <div className="absolute right-1 top-1 z-10 sm:right-1.5 sm:top-1.5">
          <EnergySquareBadge value={def.cost} size="sm" />
        </div>
        <div
          className={`mt-2.5 flex w-full flex-1 items-center justify-center rounded-lg bg-gradient-to-b ${accent.bg} to-transparent p-1 sm:mt-3`}
        >
          <TrickArtwork
            cardId={def.id}
            className="h-10 w-10 sm:h-12 sm:w-12"
          />
        </div>
        <span
          className={`mt-0.5 font-display text-[8px] font-black uppercase tracking-wider sm:text-[10px] ${accent.label}`}
        >
          {subLabel}
        </span>
      </div>
    </div>
  );
}

/** Animaciones dirigidas a una casilla específica */
export function SlotTrickVfx({ cardId }: { cardId: string }) {
  if (cardId.startsWith("preview:")) {
    return <TrickCastPreview cardId={cardId.slice(8)} />;
  }

  switch (cardId) {
    case "chispa_precisa":
      return (
        <div className="pointer-events-none absolute -top-6 inset-x-0 bottom-0 z-40 flex items-center justify-center">
          {/* Rayos dibujándose progresivamente de arriba hacia abajo */}
          <svg viewBox="0 0 100 120" className="h-32 w-28 drop-shadow-[0_0_14px_#38bdf8]">
            <path
              d="M36 4 L52 34 L34 52 L58 82 L44 114"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-bolt-draw"
            />
            <path
              d="M68 8 L48 40 L64 58 L38 88 L52 114"
              fill="none"
              stroke="#fde047"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ animationDelay: "70ms" }}
              className="animate-bolt-draw"
            />
          </svg>
        </div>
      );

    case "adrenalina":
      return (
        <div className="animate-vfx-pop pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <div className="h-24 w-24 drop-shadow-[0_0_18px_#fbbf24]">
            <TrickArtwork cardId="adrenalina" className="h-full w-full" />
          </div>
        </div>
      );

    case "pulso":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <div className="animate-green-pulse absolute h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(110,231,183,0.92)_0%,rgba(16,185,129,0.55)_45%,rgba(16,185,129,0)_75%)] blur-[2px]" />
          <div className="animate-vfx-pop relative h-16 w-16 drop-shadow-[0_0_16px_#34d399]">
            <TrickArtwork cardId="pulso" className="h-full w-full" />
          </div>
        </div>
      );

    case "descarga":
      return (
        <div className="pointer-events-none absolute -top-10 inset-x-0 bottom-0 z-40 flex items-center justify-center">
          {/* Resplandor amarillo difuminado al llegar el rayo */}
          <div className="animate-descarga-pulse absolute bottom-2 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(254,240,138,0.95)_0%,rgba(250,204,21,0.58)_45%,rgba(250,204,21,0)_75%)] blur-[3px]" />
          {/* Rayo dibujándose de arriba hacia abajo */}
          <svg
            viewBox="0 0 80 140"
            className="animate-lightning-draw-down relative h-36 w-24 drop-shadow-[0_0_18px_#fde047]"
          >
            <polygon
              points="46,0 16,66 38,66 24,140 66,54 42,54"
              fill="#fde047"
            />
            <polygon
              points="45,10 24,62 40,62 30,124 58,56 42,56"
              fill="#fef9c3"
              opacity="0.8"
            />
          </svg>
        </div>
      );

    case "meteoro":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-visible">
          {/* Onda expansiva difuminada naranja-roja */}
          <div className="animate-meteor-splash absolute h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(254,215,170,0.9)_0%,rgba(249,115,22,0.68)_42%,rgba(220,38,38,0.35)_64%,rgba(220,38,38,0)_80%)] blur-[3px]" />
          {/* Un solo meteoro envuelto en llamas cayendo exactamente en el objetivo */}
          <div className="animate-meteor-fall relative h-28 w-28 drop-shadow-[0_0_22px_#f97316]">
            <TrickArtwork cardId="meteoro" className="h-full w-full" />
          </div>
        </div>
      );

    case "trampolin":
      return (
        <div className="animate-vfx-pop pointer-events-none absolute inset-x-0 bottom-1 z-40 flex justify-center">
          <svg viewBox="0 0 100 44" className="h-11 w-24 drop-shadow-[0_0_12px_#38bdf8]">
            <path d="M36 40 L64 32 L36 24 L64 16" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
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

    case "mordida":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <div className="animate-descarga-pulse absolute h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(248,250,252,0.85)_0%,rgba(148,163,184,0.48)_48%,rgba(148,163,184,0)_76%)] blur-[3px]" />
          <svg viewBox="0 0 100 100" className="relative h-28 w-28 drop-shadow-[0_0_16px_rgba(226,232,240,0.85)]">
            <g className="animate-jaw-top">
              <path
                d="M14 58 L58 18 L72 34 L63 40 L58 34 L50 45 L44 39 L38 50 L31 44 L25 55 Z"
                fill="#cbd5e1"
              />
              <path d="M22 52 L57 22 L62 28 L30 50 Z" fill="#f8fafc" opacity="0.75" />
            </g>
            <g className="animate-jaw-bottom">
              <path
                d="M14 60 L28 56 L36 48 L43 57 L52 47 L60 56 L69 44 L76 52 L88 76 Z"
                fill="#94a3b8"
              />
            </g>
          </svg>
        </div>
      );

    case "cohete_fantastico":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          {/* Explosión difuminada naranja-roja al impactar el cohete */}
          <div className="animate-descarga-pulse absolute h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(254,240,138,0.95)_0%,rgba(249,115,22,0.72)_45%,rgba(220,38,38,0)_78%)] blur-[3px]" />
          <div className="animate-rocket-strike relative h-28 w-28 drop-shadow-[0_0_18px_#f97316]">
            <TrickArtwork cardId="cohete_fantastico" className="h-full w-full" />
          </div>
        </div>
      );

    case "ult_juicio":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          {/* Resplandor dorado difuminado al clavar el martillo */}
          <div className="animate-descarga-pulse absolute h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(254,249,195,0.95)_0%,rgba(251,191,36,0.65)_48%,rgba(245,158,11,0)_78%)] blur-[3px]" />
          <div className="animate-gavel-slam relative h-28 w-28">
            <TrickArtwork
              cardId="ult_juicio"
              className="h-full w-full drop-shadow-[0_0_20px_#fbbf24]"
            />
          </div>
        </div>
      );

    case "medic_orb_pulse":
      return (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div className="animate-green-pulse h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(167,243,208,0.9)_0%,rgba(52,211,153,0.52)_46%,rgba(16,185,129,0)_76%)] blur-[2px]" />
        </div>
      );

    case "heal_wave":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <div className="animate-green-pulse h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(167,243,208,0.9)_0%,rgba(52,211,153,0.55)_46%,rgba(16,185,129,0)_76%)] blur-[2px]" />
        </div>
      );

    case "bastion_pulse":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <div className="animate-green-pulse h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(167,243,208,0.95)_0%,rgba(16,185,129,0.58)_46%,rgba(16,185,129,0)_76%)] blur-[2px]" />
          <span className="animate-bastion-plus absolute -top-1 font-display text-lg font-black text-emerald-300 drop-shadow-[0_2px_10px_rgba(52,211,153,0.95)]">
            +1
          </span>
        </div>
      );

    case "env_volcan_hit":
      return (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center pb-1">
          <div className="animate-env-foot-glow h-14 w-24 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(254,215,170,0.95)_0%,rgba(249,115,22,0.78)_42%,rgba(220,38,38,0)_76%)] blur-[3px]" />
        </div>
      );

    case "env_lake_heal":
      return (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center pb-1">
          <div className="animate-env-foot-glow h-14 w-24 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(207,250,254,0.95)_0%,rgba(56,189,248,0.75)_44%,rgba(6,182,212,0)_76%)] blur-[3px]" />
        </div>
      );

    case "env_espinas_hit":
      return (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex h-24 items-end justify-center overflow-hidden">
          <svg
            viewBox="0 0 120 72"
            className="animate-thorn-spikes-rise h-20 w-full max-w-[116px] drop-shadow-[0_0_12px_rgba(225,29,72,0.7)]"
          >
            {/* 5 puntas/espinas afiladas rojas surgiendo desde abajo */}
            <polygon points="4,72 16,14 28,72" fill="#be123c" />
            <polygon points="10,72 16,22 22,72" fill="#f43f5e" />

            <polygon points="24,72 38,8 52,72" fill="#e11d48" />
            <polygon points="31,72 38,16 44,72" fill="#fb7185" opacity="0.85" />

            <polygon points="46,72 60,4 74,72" fill="#be123c" />
            <polygon points="53,72 60,12 67,72" fill="#f43f5e" />

            <polygon points="68,72 82,9 96,72" fill="#e11d48" />
            <polygon points="75,72 82,17 88,72" fill="#fb7185" opacity="0.85" />

            <polygon points="90,72 104,15 116,72" fill="#be123c" />
            <polygon points="97,72 104,23 110,72" fill="#f43f5e" />
          </svg>
        </div>
      );

    default:
      return null;
  }
}

const SNOW_PARTICLES = [
  { tx: "-120px", ty: "-70px", delay: "0ms" },
  { tx: "120px", ty: "-65px", delay: "50ms" },
  { tx: "-140px", ty: "50px", delay: "80ms" },
  { tx: "135px", ty: "55px", delay: "30ms" },
  { tx: "0px", ty: "-105px", delay: "60ms" },
  { tx: "0px", ty: "100px", delay: "90ms" },
  { tx: "-75px", ty: "-95px", delay: "110ms" },
  { tx: "80px", ty: "90px", delay: "40ms" },
];

const YETI_MINI_FLAKES = [
  { top: "18%", left: "26%", fx: "-18px", fy: "-14px", delay: "80ms" },
  { top: "28%", left: "66%", fx: "20px", fy: "-10px", delay: "140ms" },
  { top: "46%", left: "34%", fx: "-22px", fy: "6px", delay: "180ms" },
  { top: "58%", left: "64%", fx: "18px", fy: "12px", delay: "220ms" },
  { top: "74%", left: "30%", fx: "-14px", fy: "-12px", delay: "120ms" },
  { top: "82%", left: "62%", fx: "16px", fy: "-8px", delay: "260ms" },
];

/** Rectángulo celeste vertical con copos pequeños al desplegar a Yeti */
export function LaneFrostBeamVfx({ direction }: { direction: "up" | "down" }) {
  return (
    <div
      className="pointer-events-none absolute inset-x-1.5 inset-y-2 z-30 overflow-hidden rounded-xl"
      aria-hidden="true"
    >
      <div
        className={`h-full w-full rounded-xl border-x border-cyan-200/60 bg-gradient-to-t from-sky-400/45 via-cyan-300/35 to-sky-200/45 shadow-[inset_0_0_24px_rgba(125,211,252,0.55)] ${
          direction === "up"
            ? "animate-yeti-frost-up"
            : "animate-yeti-frost-down"
        }`}
      />
      {YETI_MINI_FLAKES.map((f, i) => (
        <div
          key={i}
          style={
            {
              top: f.top,
              left: f.left,
              "--fx": f.fx,
              "--fy": f.fy,
              animationDelay: f.delay,
            } as React.CSSProperties
          }
          className="animate-mini-flake absolute h-6 w-6"
        >
          <TrickArtwork cardId="ult_invierno" className="h-full w-full" />
        </div>
      ))}
    </div>
  );
}

/** VFX globales sobre todo el tablero (Sobrecarga y Ultimates globales) */
export function CenterBoardTrickVfx({ cardId }: { cardId: string }) {
  if (cardId.startsWith("preview:")) {
    return <TrickCastPreview cardId={cardId.slice(8)} />;
  }

  switch (cardId) {
    case "sobrecarga":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-2xl">
          <div className="animate-vfx-pop flex h-28 w-28 items-center justify-center rounded-full bg-[#1e1b4b]/80 ring-2 ring-[#38bdf8]/70 shadow-[0_0_40px_rgba(56,189,248,0.5)]">
            <svg viewBox="0 0 100 100" className="animate-spin-fast h-20 w-20">
              <path d="M50 14 A36 36 0 0 1 84 40" fill="none" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" />
              <polygon points="88,22 92,48 68,42" fill="#38bdf8" />
              <path d="M50 86 A36 36 0 0 1 16 60" fill="none" stroke="#c084fc" strokeWidth="8" strokeLinecap="round" />
              <polygon points="12,78 8,52 32,58" fill="#c084fc" />
            </svg>
          </div>
        </div>
      );

    case "ult_cataclismo":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-2xl">
          <div className="animate-map-pulse absolute h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(251,113,133,0.85)_0%,rgba(225,29,72,0.55)_48%,rgba(190,18,60,0)_76%)] blur-[4px]" />
          <div className="animate-vfx-pop relative h-28 w-28">
            <TrickArtwork
              cardId="ult_cataclismo"
              className="h-full w-full drop-shadow-[0_0_24px_#f43f5e]"
            />
          </div>
        </div>
      );

    case "medic_map_heal":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-2xl">
          <div className="animate-map-pulse absolute h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(167,243,208,0.82)_0%,rgba(52,211,153,0.48)_48%,rgba(16,185,129,0)_76%)] blur-[4px]" />
        </div>
      );

    case "ult_protocolo":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-2xl">
          {/* Resplandor verde difuminado en todo el mapa */}
          <div className="animate-map-pulse absolute h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(134,239,172,0.82)_0%,rgba(34,197,94,0.48)_48%,rgba(22,163,74,0)_76%)] blur-[4px]" />
          {/* Drones cayendo desde arriba del tablero */}
          <div className="relative flex items-center gap-12">
            <div className="animate-drone-drop h-24 w-24">
              <CharacterSprite cardId="drone_token" className="h-full w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.7)]" />
            </div>
            <div
              style={{ animationDelay: "120ms" }}
              className="animate-drone-drop h-24 w-24"
            >
              <CharacterSprite cardId="drone_token" className="h-full w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.7)]" />
            </div>
          </div>
        </div>
      );

    case "ult_invierno":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-2xl">
          {/* Resplandor celeste difuminado desde el centro */}
          <div className="animate-map-pulse absolute h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(186,230,253,0.85)_0%,rgba(56,189,248,0.5)_48%,rgba(14,165,233,0)_76%)] blur-[4px]" />
          {/* Copos de nieve saliendo en todas direcciones */}
          {SNOW_PARTICLES.map((p, i) => (
            <div
              key={i}
              style={
                {
                  "--tx": p.tx,
                  "--ty": p.ty,
                  animationDelay: p.delay,
                } as React.CSSProperties
              }
              className="animate-snow-burst absolute h-12 w-12"
            >
              <TrickArtwork cardId="ult_invierno" className="h-full w-full" />
            </div>
          ))}
        </div>
      );

    case "ult_infinito":
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-2xl">
          <svg
            viewBox="0 0 140 80"
            className="h-32 w-56 drop-shadow-[0_0_24px_#fbbf24]"
          >
            <path
              d="M32 40 C32 18 56 18 70 40 C84 62 108 62 108 40 C108 18 84 18 70 40 C56 62 32 62 32 40 Z"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="10"
              strokeLinecap="round"
              className="animate-infinity-draw"
            />
            <path
              d="M32 40 C32 18 56 18 70 40 C84 62 108 62 108 40 C108 18 84 18 70 40 C56 62 32 62 32 40 Z"
              fill="none"
              stroke="#fef08a"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="animate-infinity-draw"
            />
          </svg>
        </div>
      );

    case "apoyo_tactical_reserve": {
      // 3 rayitos de energía con efecto de levantamiento: 1º centro, 2º derecha, 3º izquierda (total ~1s)
      const bolts = [
        { key: "center", offsetClass: "translate-x-0", delay: "0ms", size: "h-20 w-20" },
        { key: "right", offsetClass: "translate-x-[74px]", delay: "200ms", size: "h-16 w-16" },
        { key: "left", offsetClass: "-translate-x-[74px]", delay: "400ms", size: "h-16 w-16" },
      ];
      return (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-2xl">
          <div className="animate-map-pulse absolute h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(254,240,138,0.6)_0%,rgba(250,204,21,0.3)_50%,rgba(250,204,21,0)_76%)] blur-[3px]" />
          {bolts.map((b) => (
            <div key={b.key} className={`absolute ${b.offsetClass}`}>
              <svg
                viewBox="0 0 64 64"
                style={{ animationDelay: b.delay }}
                className={`animate-energy-bolt-rise ${b.size} drop-shadow-[0_0_16px_rgba(250,204,21,0.95)]`}
              >
                <polygon
                  points="36,6 12,35 30,35 26,58 52,27 34,27"
                  fill="#ca8a04"
                  fillOpacity="0.6"
                  stroke="#facc15"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                />
                <polygon
                  points="35,12 18,33 32,33 29,51 46,29 33,29"
                  fill="#fef08a"
                  fillOpacity="0.45"
                />
              </svg>
            </div>
          ))}
        </div>
      );
    }

    default:
      return null;
  }
}
