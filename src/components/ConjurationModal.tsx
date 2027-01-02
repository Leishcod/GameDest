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
  onResolve: (choice: ConjurationChoice) => void;
}

function FloatingSpecialCard({
  card,
  badgeLabel,
  highlighted = false,
  onClick,
}: {
  card: CardDefinition;
  badgeLabel: string;
  highlighted?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-[184px] cursor-pointer flex-col items-center gap-2.5 text-center transition-transform duration-200 hover:-translate-y-2 active:scale-[0.97]"
    >
      {/* Carta visual directa (presionar la carta la lanza al instante) */}
      <div
        className={`relative flex h-[214px] w-[154px] flex-col items-center justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-b from-[#1f1a3d] to-[#0a0915] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.85)] transition-[border-color,box-shadow] duration-200 ${
          highlighted
            ? "border-[#c084fc]/80 shadow-[0_0_38px_rgba(192,132,252,0.45)] group-hover:border-[#f0abfc] group-hover:shadow-[0_0_48px_rgba(192,132,252,0.7)]"
            : "border-[#38bdf8]/75 shadow-[0_0_34px_rgba(56,189,248,0.35)] group-hover:border-[#7dd3fc] group-hover:shadow-[0_0_46px_rgba(56,189,248,0.6)]"
        }`}
      >
        <div className="absolute right-2.5 top-2.5 z-20">
          <EnergySquareBadge value={0} size="sm" />
        </div>

        <div className="flex flex-1 items-center justify-center pt-3">
          <TrickArtwork
            cardId={card.id}
            className="h-24 w-24 drop-shadow-[0_12px_16px_rgba(0,0,0,0.75)] transition-transform duration-200 group-hover:scale-105"
          />
        </div>

        <span
          className={`font-display text-xs font-extrabold uppercase tracking-widest ${
            highlighted ? "text-[#e9d5ff]" : "text-amber-300"
          }`}
        >
          {badgeLabel}
        </span>
      </div>

      {/* Nombre y descripción corta flotando debajo de la carta */}
      <div className="rounded-xl bg-[#07070e]/85 px-3 py-2 ring-1 ring-white/10 backdrop-blur-md">
        <div className="font-display text-sm font-extrabold text-white">
          {card.name}
        </div>
        <p className="mt-0.5 text-xs leading-snug text-slate-300">
          <FormattedDescription text={card.description} />
        </p>
      </div>
    </button>
  );
}

export function ConjurationModal({ pause, onResolve }: ConjurationModalProps) {
  const ultimateDef = getCardDefinition(pause.ultimateCardId);
  const supportDef = getCardDefinition(pause.supportCardId);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#05050b]/65 p-4 backdrop-blur-[3px]">
      {/* Las 2 cartas superpuestas directamente sobre el tablero detenido */}
      <div className="animate-modal-pop flex flex-wrap items-start justify-center gap-6 sm:gap-8">
        <FloatingSpecialCard
          card={ultimateDef}
          badgeLabel="ULTIMATE"
          highlighted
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
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-[#121024]/95 px-6 py-2.5 font-display text-sm font-extrabold uppercase tracking-wider text-slate-100 shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-md transition-[border-color,background-color,transform] duration-150 hover:border-[#38bdf8] hover:bg-[#1b1836] active:scale-[0.97]"
      >
        <BookmarkPlus className="h-4 w-4 text-[#38bdf8]" />
        Guardar en mano
      </button>
    </div>
  );
}
