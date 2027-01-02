"use client";

import { getCardDefinition } from "@/game/cards";
import { getCardCost } from "@/game/engine";
import {
  BoardUnit,
  CardAccent,
  CardDefinition,
  CardInstance,
} from "@/game/types";
import { Shield, Snowflake } from "lucide-react";
import { CharacterSprite, SpriteAnimState } from "./CharacterSprite";
import { FormattedDescription } from "./FormattedDescription";
import {
  AttackDiamondBadge,
  EnergySquareBadge,
  HealthHeartBadge,
} from "./StatBadges";
import { TrickArtwork } from "./TrickArtwork";
import { UnitProjectile } from "./UnitProjectile";

const FLOATING_UNITS = new Set([
  "flyer",
  "drone_token",
  "bastion_orbital",
  "taxer",
]);

const ANIM_LANZAR_UNITS = new Set([
  "forjador",
  "taxer",
  "estratega",
  "medico_calmante",
  "coloso_magma",
  "titanium",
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
  selected?: boolean;
  forcePortrait?: boolean;
  onDragStart: (instanceId: string) => void;
  onDragEnd: () => void;
  onTouchDragStart?: (instance: CardInstance, x: number, y: number) => void;
  onTouchDragMove?: (x: number, y: number) => void;
  onTouchDragEnd?: (x: number, y: number) => void;
  onInspect: (instance: CardInstance) => void;
}

export function HandCard({
  instance,
  playable,
  selected = false,
  forcePortrait = false,
  onDragStart,
  onDragEnd,
  onTouchDragStart,
  onTouchDragMove,
  onTouchDragEnd,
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
      onTouchStart={(e) => {
        if (!playable || !onTouchDragStart || e.touches.length !== 1) return;
        const t = e.touches[0];
        onTouchDragStart(instance, t.clientX, t.clientY);
      }}
      onTouchMove={(e) => {
        if (!playable || !onTouchDragMove || e.touches.length !== 1) return;
        const t = e.touches[0];
        onTouchDragMove(t.clientX, t.clientY);
      }}
      onTouchEnd={(e) => {
        if (!playable || !onTouchDragEnd || e.changedTouches.length === 0) return;
        const t = e.changedTouches[0];
        onTouchDragEnd(t.clientX, t.clientY);
      }}
      onClick={() => onInspect(instance)}
      className={`group relative flex select-none flex-col justify-between overflow-hidden rounded-xl border bg-gradient-to-b from-[#1a1730] via-[#110f22] to-[#0a0914] p-1 shadow-lg transition-[transform,border-color,box-shadow,opacity] duration-200 ease-out sm:h-[134px] sm:w-[94px] sm:shrink-0 sm:rounded-2xl sm:p-1.5 ${
        forcePortrait
          ? "h-[102px] w-[72px] shrink-0"
          : "h-[74px] w-full"
      } ${
        playable && onTouchDragStart ? "touch-none" : ""
      } ${
        selected
          ? "z-20 -translate-y-2 border-[#38bdf8] ring-2 ring-[#38bdf8] shadow-[0_0_24px_rgba(56,189,248,0.55)]"
          : isSpecial
            ? "border-[#c084fc]/75"
            : style.border
      } ${
        playable
          ? `cursor-grab active:cursor-grabbing hover:z-20 hover:-translate-y-2 ${style.glow}`
          : "cursor-pointer opacity-45 saturate-50 hover:opacity-75"
      }`}
    >
      {isSpecial && <div className="holo-sheen" aria-hidden="true" />}

      {/* Coste en cuadro amarillo arriba a la derecha */}
      <div className="absolute right-0.5 top-0.5 z-20 sm:relative sm:right-auto sm:top-auto sm:flex sm:justify-end">
        <EnergySquareBadge value={cost} />
      </div>

      {/* Centro: en celular el sprite se centra sobre toda la carta (detrás de las stats z-20) */}
      <div
        className={`z-10 flex min-h-0 flex-1 items-center justify-center rounded-lg bg-gradient-to-b px-0.5 sm:relative sm:my-1 sm:rounded-xl sm:px-1 ${
          forcePortrait ? "relative" : ""
        } ${style.radial}`}
      >
        {def.type === "PERSONAJE" ? (
          <CharacterSprite
            cardId={def.id}
            className={`drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105 sm:h-[60px] sm:w-[60px] ${
              forcePortrait
                ? "h-[50px] w-[50px]"
                : "absolute inset-0 m-auto h-[60px] w-[60px] sm:static"
            }`}
          />
        ) : (
          <TrickArtwork
            cardId={def.id}
            className={`drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105 sm:h-[54px] sm:w-[54px] sm:translate-y-0 ${
              forcePortrait
                ? "h-[46px] w-[46px]"
                : "absolute inset-0 m-auto h-[50px] w-[50px] -translate-y-1 sm:static"
            }`}
          />
        )}
      </div>

      {/* Pie: Rombo verde (Daño) + Corazón rojo (Vida) en Personajes, o solo Subcategoría en Trucos */}
      <div className="relative z-20 flex shrink-0 items-center justify-between pt-0.5">
        {def.type === "PERSONAJE" ? (
          <>
            <AttackDiamondBadge
              value={(def.attack ?? 0) + (instance.bonusAttack ?? 0)}
              highlight={instance.bonusAttack ? "buff" : "normal"}
            />
            <HealthHeartBadge
              value={(def.health ?? 0) + (instance.bonusHealth ?? 0)}
              highlight={instance.bonusHealth ? "buff" : "normal"}
            />
          </>
        ) : (
          <span
            className={`w-full truncate text-center font-display text-[8px] font-extrabold uppercase tracking-wider sm:text-[11px] ${style.tag}`}
          >
            {def.subcategory ?? "TRUCO"}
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
  conjureStage?: "returning" | "jumping" | "shouting" | null;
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
  conjureStage = null,
  onInspect,
}: BoardUnitCardProps) {
  const baseDef = getCardDefinition(unit.cardId);
  const baseAttack = baseDef.attack ?? unit.attack;
  const baseHealth = baseDef.health ?? unit.maxHealth;
  const shownAttack = effectiveAttack ?? unit.attack;
  const shownHealth = effectiveHealth ?? unit.health;
  const isAttackReduced = shownAttack < baseAttack;
  const isAttackBuffed = shownAttack > baseAttack;
  const isDamaged = shownHealth < baseHealth;
  const isHealthBuffed = shownHealth > baseHealth;

  const isFloater = FLOATING_UNITS.has(unit.cardId);
  const usesStraightJump =
    unit.cardId === "marseo" || unit.cardId === "asesin";
  const usesLaserRecoil = unit.cardId === "bastion_orbital";
  const usesAnimLanzar = ANIM_LANZAR_UNITS.has(unit.cardId);

  // La animación de movimiento se aplica SOLO al sprite, nunca a las stats (que quedan fijas)
  const spriteMotionClass = isBouncing
    ? "animate-trampoline-launch pointer-events-none"
    : isDying
      ? "animate-unit-death pointer-events-none"
      : conjureStage === "jumping"
        ? "animate-taxer-conjure-jump"
        : conjureStage === "shouting"
          ? "animate-taxer-conjure-tilt"
          : attackDirection
            ? usesLaserRecoil
              ? attackDirection === "up"
                ? "animate-recoil-down"
                : "animate-recoil-up"
              : usesStraightJump
                ? attackDirection === "up"
                  ? "animate-jump-straight-up"
                  : "animate-jump-straight-down"
                : usesAnimLanzar
                  ? attackDirection === "up"
                    ? "animate-lanzar-tilt"
                    : "animate-lanzar-tilt-right"
                  : attackDirection === "up"
                    ? "animate-attack-up"
                    : "animate-attack-down"
            : isDashIn
              ? "animate-dash-in"
              : damagePopup
                ? "animate-hit-shake"
                : isDeploying
                  ? "animate-card-deploy"
                  : "";

  const idleClass =
    unit.frozen ||
    isDying ||
    isBouncing ||
    isDeploying ||
    attackDirection ||
    conjureStage
      ? ""
      : isFloater
        ? "animate-unit-float"
        : "animate-unit-idle";

  const spriteState: SpriteAnimState = isDying
    ? "dead"
    : conjureStage === "shouting"
      ? "conjure"
      : conjureStage === "jumping"
        ? "deploy"
        : conjureStage === "returning" || attackDirection
          ? "attacking"
          : isDeploying
            ? "deploy"
            : "idle";

  const isTaxer = unit.cardId === "taxer";

  return (
    <div
      className={`relative flex h-full w-full max-w-[132px] flex-col items-center justify-end pb-1 select-none ${
        isDying || isBouncing ? "pointer-events-none" : ""
      }`}
    >
      {/* Proyectil personalizado por personaje */}
      {attackDirection && (
        <UnitProjectile
          cardId={unit.cardId}
          accentColor={unit.accentColor}
          direction={attackDirection}
        />
      )}

      {/* Carta dorada regresando a la mano de Taxer antes de saltar gritando "O" */}
      {conjureStage === "returning" && isTaxer && (
        <div
          className={`pointer-events-none absolute z-30 flex h-8 w-6 items-center justify-center rounded-[4px] border-2 border-[#0b0916] bg-[#fbbf24] shadow-[0_0_18px_rgba(251,191,36,0.95)] ${
            unit.owner === "human"
              ? "top-6 animate-taxer-return-up"
              : "bottom-6 animate-taxer-return-down"
          }`}
          aria-hidden="true"
        >
          <div className="h-2.5 w-2.5 rounded-full bg-[#fef08a]" />
        </div>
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

      {/* Personaje libre con movimiento continuo (solo pulsar el sprite inspecciona al personaje) */}
      <div
        className={`relative z-10 flex flex-1 items-center justify-center ${spriteMotionClass}`}
      >
        <div
          onClick={(e) => {
            if (!isDying && !isBouncing && onInspect) {
              e.stopPropagation();
              onInspect();
            }
          }}
          style={{ animationDelay: `${unit.lane * 260}ms` }}
          className={`flex cursor-pointer items-center justify-center ${idleClass}`}
        >
          <CharacterSprite
            cardId={unit.cardId}
            animState={spriteState}
            className={`h-[56px] w-[56px] drop-shadow-[0_8px_12px_rgba(0,0,0,0.75)] transition-transform duration-150 hover:scale-105 sm:h-[92px] sm:w-[92px] ${
              unit.frozen ? "brightness-110 saturate-75" : ""
            }`}
          />
        </div>
      </div>

      {/* Sombra ovalada en el suelo del carril */}
      <div
        className="pointer-events-none -mt-2 mb-0.5 h-2 w-12 rounded-full bg-black/60 blur-[3px] sm:-mt-3 sm:h-2.5 sm:w-16"
        aria-hidden="true"
      />

      {/* Stats flotantes a los pies del personaje: un poco más grandes con color buff/nerf estilo PvZ Heroes */}
      {!isDying && !isBouncing && (
        <div className="relative z-20 flex w-full items-center justify-center gap-1 sm:justify-between sm:px-1.5">
          <AttackDiamondBadge
            value={shownAttack}
            size="board"
            highlight={
              isAttackReduced ? "debuff" : isAttackBuffed ? "buff" : "normal"
            }
          />
          <HealthHeartBadge
            value={Math.max(0, shownHealth)}
            size="board"
            highlight={isDamaged ? "debuff" : isHealthBuffed ? "buff" : "normal"}
          />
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
        <h3 className="font-display text-lg font-extrabold text-white">
          {card.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
          <FormattedDescription text={card.description} />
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
