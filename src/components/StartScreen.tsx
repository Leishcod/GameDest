"use client";

import { ULTIMATE_OPTIONS } from "@/game/cards";
import { PlayerId } from "@/game/types";
import { BookOpen, Play } from "lucide-react";
import { useState } from "react";
import { SpecialCardPreview } from "./CardView";
import { DiceRoll } from "./DiceRoll";
import { ExtraGalleryModal } from "./ExtraGalleryModal";

interface StartScreenProps {
  onStartGame: (config: {
    firstPlayer: PlayerId;
    humanUltimateId: string;
    aiUltimateId: string;
  }) => void;
}

export function StartScreen({ onStartGame }: StartScreenProps) {
  const [selectedUltimate, setSelectedUltimate] = useState<string>(
    ULTIMATE_OPTIONS[0].id
  );
  const [rolling, setRolling] = useState(false);
  const [humanRoll, setHumanRoll] = useState<number | null>(null);
  const [aiRoll, setAiRoll] = useState<number | null>(null);
  const [winner, setWinner] = useState<PlayerId | null>(null);
  const [showExtra, setShowExtra] = useState(false);

  const handleRollDice = () => {
    if (rolling) return;
    setRolling(true);
    setWinner(null);

    let ticks = 0;
    const interval = setInterval(() => {
      ticks++;
      setHumanRoll(Math.floor(Math.random() * 6) + 1);
      setAiRoll(Math.floor(Math.random() * 6) + 1);

      if (ticks >= 10) {
        clearInterval(interval);
        let h = Math.floor(Math.random() * 6) + 1;
        let a = Math.floor(Math.random() * 6) + 1;
        while (h === a) {
          a = Math.floor(Math.random() * 6) + 1;
        }
        setHumanRoll(h);
        setAiRoll(a);
        setWinner(h > a ? "human" : "ai");
        setRolling(false);
      }
    }, 85);
  };

  const handleLaunch = () => {
    if (!winner) return;
    const aiUltimate =
      ULTIMATE_OPTIONS[Math.floor(Math.random() * ULTIMATE_OPTIONS.length)].id;
    onStartGame({
      firstPlayer: winner,
      humanUltimateId: selectedUltimate,
      aiUltimateId: aiUltimate,
    });
  };

  return (
    <div className="relative mx-auto flex min-h-screen max-w-4xl flex-col justify-center gap-5 px-4 py-8 sm:px-6">
      {/* Botón EXTRA en la parte superior izquierda */}
      <button
        type="button"
        onClick={() => setShowExtra(true)}
        className="fixed left-4 top-4 z-30 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#a29bfe]/35 bg-[#121024]/90 px-4 py-2 font-display text-xs font-extrabold uppercase tracking-wider text-slate-100 backdrop-blur-md transition-[border-color,background-color,transform] duration-150 hover:border-[#c084fc] hover:bg-[#1e1a3a] active:scale-[0.97]"
      >
        <BookOpen className="h-3.5 w-3.5 text-[#38bdf8]" />
        Extra
      </button>

      {/* Título limpio */}
      <header className="text-center">
        <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
          <span className="text-gradient">DestLanes</span>
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Tablero 5×2 · 1vIA
        </p>
      </header>

      {/* Paso 1: Elegir Ultimate */}
      <section className="cosmic-card p-5">
        <h2 className="mb-3.5 font-display text-base font-bold uppercase tracking-wider text-slate-100">
          1. Elige tu Ultimate
        </h2>

        <div className="grid gap-3 md:grid-cols-3">
          {ULTIMATE_OPTIONS.map((ult) => (
            <SpecialCardPreview
              key={ult.id}
              card={ult}
              selected={selectedUltimate === ult.id}
              onClick={() => setSelectedUltimate(ult.id)}
            />
          ))}
        </div>
      </section>

      {/* Paso 2: Dado inicial */}
      <DiceRoll
        rolling={rolling}
        humanRoll={humanRoll}
        aiRoll={aiRoll}
        winner={winner}
        onRoll={handleRollDice}
      />

      {/* CTA */}
      <div className="mt-1 flex justify-center">
        <button
          type="button"
          disabled={!winner || rolling}
          onClick={handleLaunch}
          className="btn-cosmic inline-flex cursor-pointer items-center gap-2 rounded-2xl px-9 py-3.5 font-display text-base font-extrabold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:transform-none"
        >
          <Play className="h-4 w-4 fill-white" />
          Jugar
        </button>
      </div>

      {showExtra && <ExtraGalleryModal onClose={() => setShowExtra(false)} />}
    </div>
  );
}
