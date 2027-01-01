"use client";

import { getCardDefinition } from "@/game/cards";
import { getCardCost } from "@/game/engine";
import {
  BoardUnit,
  CardAccent,
  CardDefinition,
  CardInstance,
} from "@/game/types";
import { Heart, Shield, Snowflake, Swords, Zap } from "lucide-react";
import { CharacterSprite, SpriteAnimState } from "./CharacterSprite";
import { TrickArtwork } from "./TrickArtwork";

const PROJECTILE_COLOR: Record<CardAccent, string> = {
  amber: "from-amber-300 via-orange-500 to-transparent shadow-[0_0_16px_rgba(249,115,22,0.9)]",
  crimson: "from-rose-300 via-rose-500 to-transparent shadow-[0_0_16px_rgba(244,63,94,0.9)]",
  cyan: "from-cyan-200 via-sky-400 to-transparent shadow-[0_0_16px_rgba(56,189,248,0.9)]",
  emerald: "from-emerald-200 via-emerald-400 to-transparent shadow-[0_0_16px_rgba(16,185,129,0.9)]",
  violet: "from-fuchsia-200 via-[#a855f7] to-transparent shadow-[0_0_16px_rgba(168,85,247,0.9)]",
  slate: "from-white via-cyan-300 to-transparent shadow-[0_0_14px_rgba(56,189,248,0.8)]",
};

const FLOATING_UNITS = new Set([
  "flyer",
  "drone_token",
  "bastion_orbital",
  "taxer",
]);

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
        <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#07070e]/90 px-1.5 py-0.5 font-display text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/45 shadow">
          <Zap className="h-3 w-3 fill-amber-400/50" />
          {cost}
        </span>
      </div>

      {/* Centro: Sprite original para Personajes o Dibujo original para Trucos */}
      <div
        className={`relative z-10 my-0.5 flex flex-1 flex-col items-center justify-center rounded-xl bg-gradient-to-b px-1 text-center ${style.radial}`}
      >
        {def.type === "PERSONAJE" ? (
          <CharacterSprite
            cardId={def.id}
            className="h-[88px] w-[88px] drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)] transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <>
            <TrickArtwork
              cardId={def.id}
              className="h-[68px] w-[68px] drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)] transition-transform duration-200 group-hover:scale-105"
            />
            <span className="mt-0.5 line-clamp-1 font-display text-[10px] font-bold leading-none text-slate-100">
              {def.name}
            </span>
          </>
        )}
      </div>

      {/* Pie: Daño y Vida (o tipo si es Truco) */}
      <div className="relative z-10 flex items-center justify-between pt-1">
        {def.type === "PERSONAJE" ? (
          <>
            <span
              className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-display text-xs font-extrabold ${
                instance.bonusAttack
                  ? "bg-amber-400/25 text-amber-200 ring-1 ring-amber-400/50"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              <Swords className="h-3 w-3" />
              {(def.attack ?? 0) + (instance.bonusAttack ?? 0)}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-display text-xs font-extrabold ${
                instance.bonusHealth
                  ? "bg-emerald-400/25 text-emerald-200 ring-1 ring-emerald-400/50"
                  : "bg-emerald-500/15 text-emerald-300"
              }`}
            >
              <Heart className="h-3 w-3 fill-emerald-400/35" />
              {(def.health ?? 0) + (instance.bonusHealth ?? 0)}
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
  effectiveHealth?: number;
  isTargeted?: boolean;
  isCombatActive?: boolean;
  attackDirection?: "up" | "down" | null;
  damagePopup?: number | null;
  isDeploying?: boolean;
  isDying?: boolean;
  isBouncing?: boolean;
  isDashIn?: boolean;
  onInspect?: () => void;
}

export function BoardUnitCard({
  unit,
  effectiveAttack,
  effectiveHealth,
  isTargeted = false,
  isCombatActive = false,
  attackDirection = null,
  damagePopup = null,
  isDeploying = false,
  isDying = false,
  isBouncing = false,
  isDashIn = false,
  onInspect,
}: BoardUnitCardProps) {
  const shownAttack = effectiveAttack ?? unit.attack;
  const shownHealth = effectiveHealth ?? unit.health;
  const isAttackReduced = shownAttack < unit.attack;
  const isAttackBuffed = shownAttack > unit.attack;
  const isDamaged = shownHealth < unit.maxHealth;
  const isHealthBuffed = shownHealth > unit.health;

  const isFloater = FLOATING_UNITS.has(unit.cardId);

  const outerAnimClass = isBouncing
    ? "animate-trampoline-launch pointer-events-none"
    : isDying
      ? "animate-unit-death pointer-events-none"
      : attackDirection === "up"
        ? "animate-attack-up"
        : attackDirection === "down"
          ? "animate-attack-down"
          : isDashIn
            ? "animate-dash-in"
            : damagePopup
              ? "animate-hit-shake"
              : "animate-card-deploy";

  const idleClass =
    unit.frozen || isDying || isBouncing || isDeploying || attackDirection
      ? ""
      : isFloater
        ? "animate-unit-float"
        : "animate-unit-idle";

  const spriteState: SpriteAnimState = isDying
    ? "dead"
    : attackDirection
      ? "attacking"
      : isDeploying
        ? "deploy"
        : "idle";

  return (
    <div
      onClick={(e) => {
        if (!isTargeted && !isDying && onInspect) {
          e.stopPropagation();
          onInspect();
        }
      }}
      className={`relative flex h-full w-full max-w-[132px] cursor-pointer flex-col items-center justify-end pb-1 select-none ${outerAnimClass}`}
    >
      {/* Proyectil / ráfaga de energía lanzada al atacar (sin rotate-180 para que baje bien) */}
      {attackDirection && (
        <div
          className={`pointer-events-none absolute z-30 h-9 w-3.5 rounded-full ${
            attackDirection === "up"
              ? `top-4 bg-gradient-to-b animate-projectile-up ${PROJECTILE_COLOR[unit.accentColor]}`
              : `bottom-4 bg-gradient-to-t animate-projectile-down ${PROJECTILE_COLOR[unit.accentColor]}`
          }`}
          aria-hidden="true"
        />
      )}

      {/* Partículas de desintegración tras caer al suelo */}
      {isDying && (
        <div
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center gap-3"
          aria-hidden="true"
        >
          <span className="animate-disintegrate-spark h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#38bdf8]" />
          <span
            style={{ animationDelay: "70ms" }}
            className="animate-disintegrate-spark h-2.5 w-2.5 rounded-full bg-[#c084fc] shadow-[0_0_10px_#c084fc]"
          />
          <span
            style={{ animationDelay: "130ms" }}
            className="animate-disintegrate-spark h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fbbf24]"
          />
        </div>
      )}

      {/* Popup flotante de daño recibido en tiempo real */}
      {damagePopup !== null && damagePopup > 0 && (
        <span className="animate-damage-float pointer-events-none absolute -top-2 z-30 font-display text-lg font-black text-rose-400 drop-shadow-[0_2px_8px_rgba(244,63,94,0.85)]">
          -{damagePopup}
        </span>
      )}

      {/* Indicadores mínimos de estado (Congelado / Protección / Inmune) */}
      {(unit.frozen || unit.immuneThisTurn || unit.protection > 0) &&
        !isDying && (
          <div className="absolute right-0.5 top-0.5 z-20 flex items-center gap-1 rounded-full bg-[#07070e]/80 p-1 ring-1 ring-white/15">
            {unit.frozen && (
              <Snowflake
                className="h-3.5 w-3.5 text-cyan-300"
                aria-label="Congelado"
              />
            )}
            {(unit.immuneThisTurn || unit.protection > 0) && (
              <Shield
                className={`h-3.5 w-3.5 ${
                  unit.immuneThisTurn
                    ? "fill-amber-400/50 text-amber-300"
                    : "text-slate-200"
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

      {/* Aura de objetivo o combate activo (sin caja rectangular) */}
      {(isTargeted || isCombatActive || unit.frozen || unit.immuneThisTurn) && (
        <div
          className={`pointer-events-none absolute inset-3 rounded-full blur-xl transition-opacity ${
            isTargeted
              ? "bg-rose-500/40"
              : unit.frozen
                ? "bg-cyan-400/35"
                : unit.immuneThisTurn
                  ? "bg-amber-400/35"
                  : "bg-amber-400/25"
          }`}
          aria-hidden="true"
        />
      )}

      {/* Personaje libre con movimiento continuo */}
      <div
        style={{ animationDelay: `${unit.lane * 260}ms` }}
        className={`relative z-10 flex flex-1 items-center justify-center ${idleClass}`}
      >
        <CharacterSprite
          cardId={unit.cardId}
          animState={spriteState}
          className={`h-[104px] w-[104px] drop-shadow-[0_10px_14px_rgba(0,0,0,0.75)] transition-transform duration-150 hover:scale-105 ${
            unit.frozen ? "brightness-110 saturate-75" : ""
          }`}
        />
      </div>

      {/* Sombra ovalada en el suelo del carril */}
      <div
        className="pointer-events-none -mt-3 mb-0.5 h-2.5 w-16 rounded-full bg-black/60 blur-[3px]"
        aria-hidden="true"
      />

      {/* Stats flotantes a los pies del personaje (Daño y Vida) */}
      {!isDying && !isBouncing && (
        <div className="relative z-20 flex w-full items-center justify-between px-1">
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-display text-xs font-extrabold shadow-md ring-1 ${
              isAttackReduced
                ? "bg-slate-900/95 text-slate-400 ring-white/15"
                : isAttackBuffed
                  ? "bg-amber-500/90 text-slate-950 ring-amber-200"
                  : "bg-[#1a1308]/95 text-amber-300 ring-amber-400/55"
            }`}
          >
            <Swords className="h-3 w-3" />
            {shownAttack}
          </span>
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-display text-xs font-extrabold shadow-md ring-1 ${
              isDamaged
                ? "bg-rose-950/95 text-rose-300 ring-rose-400/60"
                : isHealthBuffed
                  ? "bg-emerald-400/90 text-slate-950 ring-emerald-200"
                  : "bg-[#071c15]/95 text-emerald-300 ring-emerald-400/55"
            }`}
          >
            <Heart className="h-3 w-3 fill-current/35" />
            {shownHealth}
          </span>
        </div>
      )}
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
