"use client";

import { PlayerId } from "@/game/types";
import { Dices } from "lucide-react";

interface DiceRollProps {
  rolling: boolean;
  humanRoll: number | null;
  aiRoll: number | null;
  winner: PlayerId | null;
  onRoll: () => void;
}

export function DiceRoll({
  rolling,
  humanRoll,
  aiRoll,
  winner,
  onRoll,
}: DiceRollProps) {
  return (
    <section className="cosmic-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-200">
          2. Quién empieza
        </h3>

        <button
          type="button"
          disabled={rolling}
          onClick={onRoll}
          className="btn-cosmic inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 font-display text-xs font-extrabold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Dices className={`h-4 w-4 ${rolling ? "animate-spin" : ""}`} />
          {rolling ? "Lanzando..." : winner ? "Relanzar" : "Lanzar dado"}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3.5">
        <div
          className={`flex flex-col items-center justify-center rounded-2xl border py-4 transition-[border-color,background-color] duration-200 ${
            winner === "human"
              ? "border-emerald-400/70 bg-emerald-500/10"
              : "border-white/10 bg-[#100f1c]/65"
          }`}
        >
          <span className="text-xs font-medium text-slate-400">Tú</span>
          <div
            className={`mt-2 flex h-14 w-14 items-center justify-center rounded-2xl border-2 font-display text-2xl font-black ${
              rolling
                ? "animate-dice-tumble border-[#c084fc] bg-[#6c5ce7]/20 text-[#e9d5ff]"
                : winner === "human"
                  ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                  : "border-white/15 bg-[#0a0914] text-slate-200"
            }`}
          >
            {humanRoll ?? "?"}
          </div>
          {winner === "human" && !rolling && (
            <span className="mt-2 text-xs font-semibold text-emerald-300">
              Empiezas tú
            </span>
          )}
        </div>

        <div
          className={`flex flex-col items-center justify-center rounded-2xl border py-4 transition-[border-color,background-color] duration-200 ${
            winner === "ai"
              ? "border-rose-400/70 bg-rose-500/10"
              : "border-white/10 bg-[#100f1c]/65"
          }`}
        >
          <span className="text-xs font-medium text-slate-400">IA</span>
          <div
            className={`mt-2 flex h-14 w-14 items-center justify-center rounded-2xl border-2 font-display text-2xl font-black ${
              rolling
                ? "animate-dice-tumble border-[#c084fc] bg-[#6c5ce7]/20 text-[#e9d5ff]"
                : winner === "ai"
                  ? "border-rose-400 bg-rose-500/15 text-rose-200"
                  : "border-white/15 bg-[#0a0914] text-slate-200"
            }`}
          >
            {aiRoll ?? "?"}
          </div>
          {winner === "ai" && !rolling && (
            <span className="mt-2 text-xs font-semibold text-rose-300">
              Empieza la IA
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
