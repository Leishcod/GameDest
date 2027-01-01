"use client";

import { getCardDefinition } from "@/game/cards";
import { getCardCost } from "@/game/engine";
import { BoardUnit, CardAccent, CardDefinition, CardInstance } from "@/game/types";
import { Heart, Shield, Snowflake, Swords, Zap } from "lucide-react";

const ACCENT_STYLES: Record<
  CardAccent,
  { border: string; glow: string; radial: string; tag: string }
> = {
  amber: {
    border: "border-amber-400/45",
    glow: "hover:border-amber-300 hover:shadow-[0_14px_28px_rgba(245,158,11,0.28)]",
    radial: "from-amber-500/20 via-orange-950/10 to-transparent",
    tag: "text-amber-300",
  },
  crimson: {
    border: "border-rose-400/45",
    glow: "hover:border-rose-300 hover:shadow-[0_14px_28px_rgba(244,63,94,0.28)]",
    radial: "from-rose-500/20 via-red-950/10 to-transparent",
    tag: "text-rose-300",
  },
  cyan: {
    border: "border-cyan-400/45",
    glow: "hover:border-cyan-300 hover:shadow-[0_14px_28px_rgba(56,189,248,0.28)]",
    radial: "from-cyan-500/20 via-sky-950/10 to-transparent",
    tag: "text-cyan-300",
  },
  emerald: {
    border: "border-emerald-400/45",
    glow: "hover:border-emerald-300 hover:shadow-[0_14px_28px_rgba(16,185,129,0.28)]",
    radial: "from-emerald-500/20 via-teal-950/10 to-transparent",
    tag: "text-emerald-300",
  },
  violet: {
    border: "border-[#c084fc]/50",
    glow: "hover:border-[#c084fc] hover:shadow-[0_14px_28px_rgba(192,132,252,0.32)]",
    radial: "from-[#8b5cf6]/25 via-[#3b1f6e]/15 to-transparent",
    tag: "text-[#d8b4fe]",
  },
  slate: {
    border: "border-[#a29bfe]/35",
    glow: "hover:border-[#a29bfe] hover:shadow-[0_14px_28px_rgba(162,155,254,0.24)]",
    radial: "from-slate-400/15 via-slate-900/10 to-transparent",
    tag: "text-slate-300",
  },
};

interface HandCardProps {
  instance: CardInstance;
  playable: boolean;
  onDragStart: (instanceId: string) => void;
  onDragEnd: () => void;
  onInspect: (instance: CardInstance) => void;
}

export function HandCard({
  instance,
  playable,
  onDragStart,
  onDragEnd,
  onInspect,
}: HandCardProps) {
  const def = getCardDefinition(instance.cardId);
  const cost = getCardCost(instance);
  const style = ACCENT_STYLES[def.accentColor];
  const isSpecial = def.tier !== "STANDARD";

  return (
    <div
      draggable={playable}
      onDragStart={(e) => {
        if (!playable) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.setData("text/plain", instance.instanceId);
        e.dataTransfer.effectAllowed = "move";
        onDragStart(instance.instanceId);
      }}
      onDragEnd={onDragEnd}
      onClick={() => onInspect(instance)}
      className={`group relative flex h-[156px] w-[112px] shrink-0 select-none flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-b from-[#1a1730] via-[#110f22] to-[#0a0914] p-2 shadow-lg transition-[transform,border-color,box-shadow,opacity] duration-200 ease-out ${
        isSpecial ? "border-[#c084fc]/75" : style.border
      } ${
        playable
          ? `cursor-grab active:cursor-grabbing hover:-translate-y-2.5 ${style.glow}`
          : "cursor-pointer opacity-45 saturate-50 hover:opacity-75"
      }`}
    >
      {isSpecial && <div className="holo-sheen" aria-hidden="true" />}

      {/* Coste arriba a la derecha */}
      <div className="relative z-10 flex justify-end">
        <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#07070e]/90 px-1.5 py-0.5 font-display text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/40">
          <Zap className="h-3 w-3 fill-amber-400/50" />
          {cost}
        </span>
      </div>

      {/* Centro: Imagen del personaje o Nombre centrado */}
      <div
        className={`relative z-10 my-1 flex flex-1 items-center justify-center rounded-xl bg-gradient-to-b px-1.5 text-center ${style.radial}`}
      >
        {def.imageUrl ? (
          <img
            src={def.imageUrl}
            alt={def.name}
            className="h-full w-full rounded-lg object-contain"
            draggable={false}
          />
        ) : (
          <span className="line-clamp-3 font-display text-[13px] font-extrabold leading-tight tracking-tight text-white drop-shadow">
            {def.name}
          </span>
        )}
      </div>

      {/* Pie: Daño y Vida (o tipo si es Truco) */}
      <div className="relative z-10 flex items-center justify-between pt-1">
        {def.type === "PERSONAJE" ? (
          <>
            <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-500/15 px-1.5 py-0.5 font-display text-xs font-extrabold text-amber-300">
              <Swords className="h-3 w-3" />
              {def.attack}
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-display text-xs font-extrabold text-emerald-300">
              <Heart className="h-3 w-3 fill-emerald-400/35" />
              {def.health}
            </span>
          </>
        ) : (
          <span
            className={`w-full text-center font-display text-[10px] font-extrabold uppercase tracking-wider ${style.tag}`}
          >
            {def.tier === "ULTIMATE_TRUCO"
              ? "Ultimate"
              : def.tier === "APOYO_TRUCO"
                ? "Apoyo"
                : def.subcategory === "ENTORNO"
                  ? "Entorno"
                  : "Truco"}
          </span>
        )}
      </div>
    </div>
  );
}

interface BoardUnitCardProps {
  unit: BoardUnit;
  effectiveAttack?: number;
  isTargeted?: boolean;
  isCombatActive?: boolean;
  attackDirection?: "up" | "down" | null;
  onInspect?: () => void;
}

export function BoardUnitCard({
  unit,
  effectiveAttack,
  isTargeted = false,
  isCombatActive = false,
  attackDirection = null,
  onInspect,
}: BoardUnitCardProps) {
  const style = ACCENT_STYLES[unit.accentColor];
  const isDamaged = unit.health < unit.maxHealth;
  const shownAttack = effectiveAttack ?? unit.attack;
  const isAttackReduced = shownAttack < unit.attack;

  const animClass =
    attackDirection === "up"
      ? "animate-attack-up"
      : attackDirection === "down"
        ? "animate-attack-down"
        : "animate-card-deploy";

  return (
    <div
      onClick={(e) => {
        if (!isTargeted && onInspect) {
          e.stopPropagation();
          onInspect();
        }
      }}
      className={`relative flex h-full w-full max-w-[128px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-b from-[#1b1832] via-[#110f23] to-[#0a0915] p-2 shadow-lg transition-[box-shadow,border-color] duration-200 ease-out hover:border-white/40 ${animClass} ${
        unit.frozen
          ? "border-cyan-300/80 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
          : unit.immuneThisTurn
            ? "border-amber-300/85 shadow-[0_0_20px_rgba(251,191,36,0.3)]"
            : style.border
      } ${
        isTargeted
          ? "ring-2 ring-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.45)]"
          : ""
      } ${
        isCombatActive
          ? "ring-2 ring-amber-400 shadow-[0_0_26px_rgba(251,191,36,0.45)]"
          : ""
      }`}
    >
      {/* Indicadores mínimos de estado arriba a la derecha */}
      {(unit.frozen || unit.immuneThisTurn || unit.protection > 0) && (
        <div className="absolute right-1.5 top-1.5 z-10 flex items-center gap-1">
          {unit.frozen && (
            <Snowflake
              className="h-3.5 w-3.5 text-cyan-300 drop-shadow"
              aria-label="Congelado"
            />
          )}
          {(unit.immuneThisTurn || unit.protection > 0) && (
            <Shield
              className={`h-3.5 w-3.5 drop-shadow ${
                unit.immuneThisTurn
                  ? "fill-amber-400/50 text-amber-300"
                  : "text-slate-300"
              }`}
              aria-label={
                unit.immuneThisTurn
                  ? "Inmune este turno"
                  : `Protección ${unit.protection}`
              }
            />
          )}
        </div>
      )}

      {/* Centro: Imagen o Nombre */}
      <div
        className={`flex flex-1 items-center justify-center rounded-xl bg-gradient-to-b px-1.5 text-center ${style.radial}`}
      >
        {unit.imageUrl ? (
          <img
            src={unit.imageUrl}
            alt={unit.name}
            className="h-full w-full rounded-lg object-contain"
            draggable={false}
          />
        ) : (
          <span className="line-clamp-3 font-display text-sm font-extrabold leading-tight tracking-tight text-white">
            {unit.name}
          </span>
        )}
      </div>

      {/* Pie: Daño y Vida */}
      <div className="mt-1.5 flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-display text-sm font-extrabold ${
            isAttackReduced
              ? "bg-slate-800/80 text-slate-400"
              : "bg-amber-500/18 text-amber-300"
          }`}
        >
          <Swords className="h-3.5 w-3.5" />
          {shownAttack}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-display text-sm font-extrabold ${
            isDamaged
              ? "bg-rose-500/20 text-rose-300"
              : "bg-emerald-500/18 text-emerald-300"
          }`}
        >
          <Heart className="h-3.5 w-3.5 fill-current/30" />
          {unit.health}
        </span>
      </div>
    </div>
  );
}

interface SpecialCardPreviewProps {
  card: CardDefinition;
  selected?: boolean;
  onClick?: () => void;
}

export function SpecialCardPreview({
  card,
  selected = false,
  onClick,
}: SpecialCardPreviewProps) {
  const style = ACCENT_STYLES[card.accentColor];

  const innerContent = (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[14px] bg-gradient-to-b from-[#17152b] to-[#0b0a17] p-4 text-left transition-colors duration-200 ${
        selected ? "" : `border ${style.border} hover:border-[#c084fc]/60`
      }`}
    >
      {selected && <div className="holo-sheen" aria-hidden="true" />}
      <div className="relative z-10">
        <h3 className="font-display text-base font-extrabold text-white">
          {card.name}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
          {card.description}
        </p>
      </div>
    </div>
  );

  if (selected) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="holo-sticker-border w-full cursor-pointer text-left transition-transform duration-200 ease-out active:scale-[0.98]"
      >
        {innerContent}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full cursor-pointer rounded-2xl text-left transition-transform duration-200 ease-out hover:-translate-y-1 active:scale-[0.98]"
    >
      {innerContent}
    </button>
  );
}
