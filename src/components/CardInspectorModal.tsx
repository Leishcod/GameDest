"use client";

import { getCardDefinition } from "@/game/cards";
import { GAME_CONSTANTS } from "@/game/constants";
import { getCardCost } from "@/game/engine";
import { BoardUnit, CardAccent, CardInstance } from "@/game/types";
import {
  Crosshair,
  Droplets,
  Shield,
  Snowflake,
  X,
} from "lucide-react";
import { useEffect } from "react";
import { CharacterSprite } from "./CharacterSprite";
import { FormattedDescription } from "./FormattedDescription";
import {
  AttackDiamondBadge,
  EnergySquareBadge,
  HealthHeartBadge,
} from "./StatBadges";
import { TrickArtwork } from "./TrickArtwork";

export type InspectedCardTarget =
  | { kind: "HAND"; instance: CardInstance }
  | { kind: "ENVIRONMENT"; cardId: string; ownerLabel?: string }
  | {
      kind: "UNIT";
      unit: BoardUnit;
      effectiveAttack: number;
      effectiveHealth: number;
    };

interface CardInspectorModalProps {
  target: InspectedCardTarget;
  onClose: () => void;
}

const ACCENT_RADIAL: Record<CardAccent, string> = {
  amber: "from-amber-500/25 via-orange-950/20 to-transparent",
  crimson: "from-rose-500/25 via-red-950/20 to-transparent",
  cyan: "from-cyan-500/25 via-sky-950/20 to-transparent",
  emerald: "from-emerald-500/25 via-teal-950/20 to-transparent",
  violet: "from-[#8b5cf6]/30 via-[#3b1f6e]/20 to-transparent",
  slate: "from-slate-400/20 via-slate-900/20 to-transparent",
};

export function CardInspectorModal({
  target,
  onClose,
}: CardInspectorModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const cardId =
    target.kind === "HAND"
      ? target.instance.cardId
      : target.kind === "ENVIRONMENT"
        ? target.cardId
        : target.unit.cardId;
  const def = getCardDefinition(cardId);
  const cost =
    target.kind === "HAND" ? getCardCost(target.instance) : def.cost;

  const isUnit = def.type === "PERSONAJE";
  const attack =
    target.kind === "UNIT"
      ? target.effectiveAttack
      : target.kind === "HAND"
        ? (def.attack ?? 0) + (target.instance.bonusAttack ?? 0)
        : (def.attack ?? 0);
  const health =
    target.kind === "UNIT"
      ? target.effectiveHealth
      : target.kind === "HAND"
        ? (def.health ?? 0) + (target.instance.bonusHealth ?? 0)
        : (def.health ?? 0);

  const protection =
    target.kind === "UNIT" ? target.unit.protection : (def.protection ?? 0);
  const focus = target.kind === "UNIT" ? target.unit.focus : (def.focus ?? 0);
  const frozen = target.kind === "UNIT" ? target.unit.frozen : false;
  const immune = target.kind === "UNIT" ? target.unit.immuneThisTurn : false;
  const lakeCount =
    target.kind === "UNIT" &&
    target.unit.lane === GAME_CONSTANTS.HEALING_LAKE_LANE_INDEX
      ? target.unit.lakeHealCount
      : null;

  const typeLabel =
    def.nonDeckable && def.subcategory === "ENTORNO"
      ? "Entorno Fijo"
      : def.tier === "ULTIMATE_TRUCO"
        ? "Ultimate-Truco"
        : def.tier === "APOYO_TRUCO"
          ? "Apoyo-Truco"
          : def.subcategory === "ENTORNO"
            ? target.kind === "ENVIRONMENT" && target.ownerLabel
              ? `Entorno · ${target.ownerLabel}`
              : "Truco · Entorno"
            : def.type === "PERSONAJE"
              ? "Personaje"
              : "Truco";

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05050b]/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-pop holo-sticker-border w-full max-w-sm"
      >
        <div className="relative overflow-hidden rounded-[14px] bg-gradient-to-b from-[#1a1732] via-[#110f24] to-[#0a0915] p-5">
          <div className="cosmic-grid opacity-45" aria-hidden="true" />

          {/* Botón cerrar */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-3.5 top-3.5 z-20 cursor-pointer rounded-lg border border-white/10 bg-white/[0.06] p-1.5 text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative z-10">
            {/* Tipo y Coste */}
            <div className="flex items-center gap-2.5 pr-8">
              <EnergySquareBadge value={cost} size="md" />
              <span className="font-display text-sm font-bold uppercase tracking-wider text-[#c4b5fd]">
                {typeLabel}
              </span>
            </div>

            {/* Retrato del personaje o dibujo del truco */}
            <div
              className={`mt-3.5 flex h-56 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b p-4 text-center ${ACCENT_RADIAL[def.accentColor]}`}
            >
              {isUnit ? (
                <CharacterSprite
                  cardId={def.id}
                  className="animate-unit-idle h-44 w-44 drop-shadow-[0_12px_18px_rgba(0,0,0,0.75)]"
                />
              ) : (
                <TrickArtwork
                  cardId={def.id}
                  className="animate-unit-float h-40 w-40 drop-shadow-[0_12px_18px_rgba(0,0,0,0.75)]"
                />
              )}
            </div>

            {/* Nombre + Stats de combate */}
            <div className="mt-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold text-white">
                {def.name}
              </h2>

              {isUnit && (
                <div className="flex items-center gap-2">
                  <AttackDiamondBadge value={attack} size="md" />
                  <HealthHeartBadge value={health} size="md" />
                </div>
              )}
            </div>

            {/* Palabras clave / Estados activos (solo si aplican) */}
            {(protection > 0 ||
              focus > 0 ||
              frozen ||
              immune ||
              lakeCount !== null) && (
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold">
                {protection > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-500/20 px-2 py-0.5 text-slate-200 ring-1 ring-white/15">
                    <Shield className="h-3 w-3" />
                    Protección {protection}
                  </span>
                )}
                {focus > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-0.5 text-amber-200 ring-1 ring-amber-400/35">
                    <Crosshair className="h-3 w-3" />
                    Focus {focus}
                  </span>
                )}
                {frozen && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 px-2 py-0.5 text-cyan-200 ring-1 ring-cyan-400/40">
                    <Snowflake className="h-3 w-3" />
                    Congelado
                  </span>
                )}
                {immune && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-0.5 text-amber-200 ring-1 ring-amber-400/45">
                    <Shield className="h-3 w-3 fill-amber-400/40" />
                    Inmune este turno
                  </span>
                )}
                {lakeCount !== null && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2 py-0.5 text-cyan-200 ring-1 ring-cyan-400/35">
                    <Droplets className="h-3 w-3" />
                    Lago {lakeCount}/{GAME_CONSTANTS.HEALING_LAKE_MAX_TRIGGERS}
                  </span>
                )}
              </div>
            )}

            {/* Habilidad completa (solo si la carta tiene descripción) */}
            {def.description.trim().length > 0 && (
              <div className="mt-3.5 rounded-xl border border-white/10 bg-[#080712]/80 p-4">
                <div className="mb-1 font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                  Habilidad
                </div>
                <p className="text-base leading-relaxed text-slate-200">
                  <FormattedDescription text={def.description} />
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
