"use client";

import { getCardDefinition } from "@/game/cards";
import {
  CardDefinition,
  ConjurationChoice,
  ConjurationPauseState,
} from "@/game/types";
import { BookmarkPlus } from "lucide-react";
import { FormattedDescription } from "./FormattedDescription";
import { EnergySquareBadge } from "./StatBadges";
import { TrickArtwork } from "./TrickArtwork";

interface ConjurationModalProps {
  pause: ConjurationPauseState;
  canCastUltimate?: boolean;
  onResolve: (choice: ConjurationChoice) => void;
}

function FloatingSpecialCard({
  card,
  badgeLabel,
  highlighted = false,
  disabled = false,
  disabledReason,
  onClick,
}: {
  card: CardDefinition;
  badgeLabel: string;
  highlighted?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`group flex w-full flex-col items-center gap-2 text-center transition-transform duration-200 sm:gap-2.5 ${
        disabled
          ? "cursor-not-allowed opacity-45 saturate-50"
          : "cursor-pointer hover:-translate-y-2 active:scale-[0.97]"
      }`}
    >
      {/* Carta visual directa (presionar la carta la lanza al instante) */}
      <div
        className={`relative flex h-[152px] w-[112px] flex-col items-center justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-b from-[#1f1a3d] to-[#0a0915] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.85)] transition-[border-color,box-shadow] duration-200 sm:h-[214px] sm:w-[154px] sm:p-3 ${
          highlighted
            ? "border-[#c084fc]/80 shadow-[0_0_34px_rgba(192,132,252,0.45)] group-hover:border-[#f0abfc] group-hover:shadow-[0_0_48px_rgba(192,132,252,0.7)]"
            : "border-[#38bdf8]/75 shadow-[0_0_30px_rgba(56,189,248,0.35)] group-hover:border-[#7dd3fc] group-hover:shadow-[0_0_46px_rgba(56,189,248,0.6)]"
        }`}
      >
        <div className="absolute right-2 top-2 z-20 sm:right-2.5 sm:top-2.5">
          <EnergySquareBadge value={0} size="sm" />
        </div>

        <div className="flex flex-1 items-center justify-center pt-2 sm:pt-3">
          <TrickArtwork
            cardId={card.id}
            className="h-16 w-16 drop-shadow-[0_10px_14px_rgba(0,0,0,0.75)] transition-transform duration-200 group-hover:scale-105 sm:h-24 sm:w-24"
          />
        </div>

        <span
          className={`font-display text-[10px] font-extrabold uppercase tracking-widest sm:text-xs ${
            highlighted ? "text-[#e9d5ff]" : "text-amber-300"
          }`}
        >
          {badgeLabel}
        </span>
      </div>

      {/* Nombre y descripción corta flotando debajo de la carta */}
      <div className="w-full rounded-xl bg-[#07070e]/88 px-2 py-1.5 ring-1 ring-white/10 backdrop-blur-md sm:px-3 sm:py-2">
        <div className="font-display text-xs font-extrabold text-white sm:text-sm">
          {card.name}
        </div>
        <p className="mt-0.5 text-[10px] leading-snug text-slate-300 sm:text-xs">
          <FormattedDescription text={card.description} />
        </p>
        {disabled && disabledReason && (
          <p className="mt-1 font-display text-[9px] font-bold text-rose-300 sm:text-[11px]">
            {disabledReason}
          </p>
        )}
      </div>
    </button>
  );
}

export function ConjurationModal({
  pause,
  canCastUltimate = true,
  onResolve,
}: ConjurationModalProps) {
  const ultimateDef = getCardDefinition(pause.ultimateCardId);
  const supportDef = getCardDefinition(pause.supportCardId);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#05050b]/65 p-3 backdrop-blur-[3px] sm:gap-6 sm:p-4">
      {/* Las 2 cartas siempre lado a lado incluso en celulares de 320px */}
      <div className="animate-modal-pop grid w-full max-w-[304px] grid-cols-2 items-start gap-2.5 sm:max-w-[420px] sm:gap-7">
        <FloatingSpecialCard
          card={ultimateDef}
          badgeLabel="ULTIMATE"
          highlighted
          disabled={!canCastUltimate}
          disabledReason="Sin enemigos en tablero"
          onClick={() => onResolve({ action: "CAST_ULTIMATE" })}
        />
        <FloatingSpecialCard
          card={supportDef}
          badgeLabel="APOYO"
          onClick={() => onResolve({ action: "CAST_SUPPORT" })}
        />
      </div>

      {/* Único botón abajo: Guardar en mano */}
      <button
        type="button"
        onClick={() => onResolve({ action: "SAVE_BOTH" })}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-[#121024]/95 px-5 py-2 font-display text-xs font-extrabold uppercase tracking-wider text-slate-100 shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-md transition-[border-color,background-color,transform] duration-150 hover:border-[#38bdf8] hover:bg-[#1b1836] active:scale-[0.97] sm:px-6 sm:py-2.5 sm:text-sm"
      >
        <BookmarkPlus className="h-3.5 w-3.5 text-[#38bdf8] sm:h-4 sm:w-4" />
        Guardar en mano
      </button>
    </div>
  );
}
