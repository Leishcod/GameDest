"use client";

import { getCardDefinition } from "@/game/cards";
import { ConjurationChoice, ConjurationPauseState } from "@/game/types";
import { BookmarkPlus, ShieldAlert } from "lucide-react";
import { SpecialCardPreview } from "./CardView";

interface ConjurationModalProps {
  pause: ConjurationPauseState;
  onResolve: (choice: ConjurationChoice) => void;
}

export function ConjurationModal({ pause, onResolve }: ConjurationModalProps) {
  const ultimateDef = getCardDefinition(pause.ultimateCardId);
  const supportDef = getCardDefinition(pause.supportCardId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05050b]/85 p-4 backdrop-blur-md">
      <div className="holo-sticker-border w-full max-w-xl">
        <div className="relative overflow-hidden rounded-[14px] bg-gradient-to-b from-[#17142b] to-[#0b0a17] p-6">
          <div className="cosmic-grid opacity-45" aria-hidden="true" />
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white">
                  Conjuración · 10 HP
                </h2>
                <p className="text-sm text-slate-300">
                  Lanza 1 carta gratis ahora (la otra va a tu mano) o guarda
                  ambas con coste 1.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <SpecialCardPreview
                  card={ultimateDef}
                  selected
                  onClick={() => onResolve({ action: "CAST_ULTIMATE" })}
                />
                <button
                  type="button"
                  onClick={() => onResolve({ action: "CAST_ULTIMATE" })}
                  className="btn-cosmic w-full cursor-pointer rounded-xl py-2.5 font-display text-sm font-extrabold uppercase tracking-wider"
                >
                  Lanzar gratis
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <SpecialCardPreview
                  card={supportDef}
                  onClick={() => onResolve({ action: "CAST_SUPPORT" })}
                />
                <button
                  type="button"
                  onClick={() => onResolve({ action: "CAST_SUPPORT" })}
                  className="w-full cursor-pointer rounded-xl border border-[#38bdf8]/45 bg-[#38bdf8]/15 py-2.5 font-display text-sm font-extrabold uppercase tracking-wider text-cyan-100 transition-[background-color,transform] duration-150 hover:bg-[#38bdf8]/25 active:scale-[0.97]"
                >
                  Lanzar gratis
                </button>
              </div>
            </div>

            <div className="mt-4 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => onResolve({ action: "SAVE_BOTH" })}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] py-2.5 font-display text-sm font-bold uppercase tracking-wider text-slate-200 transition-[background-color,border-color,transform] duration-150 hover:border-[#a29bfe]/50 hover:bg-white/[0.11] active:scale-[0.98]"
              >
                <BookmarkPlus className="h-4 w-4 text-[#38bdf8]" />
                Guardar ambas en mano (coste 1)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
