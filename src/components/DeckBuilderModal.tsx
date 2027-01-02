"use client";

import { CARD_CATALOG, DEFAULT_DECK_LIST } from "@/game/cards";
import { GAME_CONSTANTS } from "@/game/constants";
import { isDeckEligibleCard, SavedDecks } from "@/game/deckStorage";
import { CardDefinition } from "@/game/types";
import { Minus, Plus, RotateCcw, Save, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { HandCard } from "./CardView";

type DeckOwnerTab = "human" | "ai";
type CategoryTab = "PERSONAJE" | "TRUCO" | "TRUCO-ENTORNO";

interface DeckBuilderModalProps {
  initialDecks: SavedDecks;
  onSave: (decks: SavedDecks) => void;
  onClose: () => void;
}

function listToCounts(list: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const id of list) {
    map[id] = (map[id] ?? 0) + 1;
  }
  return map;
}

function countsToList(counts: Record<string, number>): string[] {
  const list: string[] = [];
  for (const [id, qty] of Object.entries(counts)) {
    for (let i = 0; i < qty; i++) list.push(id);
  }
  return list;
}

export function DeckBuilderModal({
  initialDecks,
  onSave,
  onClose,
}: DeckBuilderModalProps) {
  const [ownerTab, setOwnerTab] = useState<DeckOwnerTab>("human");
  const [categoryTab, setCategoryTab] = useState<CategoryTab>("PERSONAJE");

  const [humanCounts, setHumanCounts] = useState<Record<string, number>>(() =>
    listToCounts(initialDecks.human)
  );
  const [aiCounts, setAiCounts] = useState<Record<string, number>>(() =>
    listToCounts(initialDecks.ai)
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const activeCounts = ownerTab === "human" ? humanCounts : aiCounts;
  const setActiveCounts = ownerTab === "human" ? setHumanCounts : setAiCounts;

  const eligibleCards = useMemo<CardDefinition[]>(() => {
    return Object.values(CARD_CATALOG).filter((c) => isDeckEligibleCard(c.id));
  }, []);

  const filteredCards = useMemo(() => {
    return eligibleCards.filter((c) => {
      if (categoryTab === "PERSONAJE") return c.type === "PERSONAJE";
      if (categoryTab === "TRUCO") return c.type === "TRUCO" && !c.subcategory;
      return c.type === "TRUCO" && c.subcategory === "ENTORNO";
    });
  }, [eligibleCards, categoryTab]);

  const stats = useMemo(() => {
    let total = 0;
    let personajes = 0;
    let trucos = 0;
    let entornos = 0;
    for (const [id, qty] of Object.entries(activeCounts)) {
      if (qty <= 0) continue;
      const def = CARD_CATALOG[id];
      if (!def) continue;
      total += qty;
      if (def.type === "PERSONAJE") personajes += qty;
      else if (def.subcategory === "ENTORNO") entornos += qty;
      else trucos += qty;
    }
    return { total, personajes, trucos, entornos };
  }, [activeCounts]);

  const humanTotal = useMemo(
    () => Object.values(humanCounts).reduce((a, b) => a + b, 0),
    [humanCounts]
  );
  const aiTotal = useMemo(
    () => Object.values(aiCounts).reduce((a, b) => a + b, 0),
    [aiCounts]
  );

  const canSave =
    humanTotal >= GAME_CONSTANTS.MIN_DECK_SIZE &&
    aiTotal >= GAME_CONSTANTS.MIN_DECK_SIZE;

  const changeQty = (cardId: string, delta: number) => {
    setActiveCounts((prev) => {
      const curr = prev[cardId] ?? 0;
      const totalNow = Object.values(prev).reduce((a, b) => a + b, 0);
      if (delta > 0) {
        if (curr >= GAME_CONSTANTS.MAX_COPIES_PER_CARD) return prev;
        if (totalNow >= GAME_CONSTANTS.MAX_DECK_SIZE) return prev;
      }
      const nextQty = Math.max(
        0,
        Math.min(GAME_CONSTANTS.MAX_COPIES_PER_CARD, curr + delta)
      );
      if (nextQty === curr) return prev;
      const copy = { ...prev };
      if (nextQty === 0) delete copy[cardId];
      else copy[cardId] = nextQty;
      return copy;
    });
  };

  const handleResetDefault = () => {
    setActiveCounts(listToCounts(DEFAULT_DECK_LIST));
  };

  const handleClear = () => {
    setActiveCounts({});
  };

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      human: countsToList(humanCounts),
      ai: countsToList(aiCounts),
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05050b]/88 p-2 backdrop-blur-md sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cosmic-card animate-modal-pop flex h-[94dvh] max-h-[820px] w-full max-w-6xl flex-col p-2.5 sm:h-[88vh] sm:max-h-[760px] sm:p-5"
      >
        {/* Cabecera */}
        <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/10 pb-2 sm:mb-4 sm:gap-3 sm:pb-3">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-extrabold text-white sm:text-2xl">
              Mazos · <span className="text-gradient">Constructor</span>
            </h2>
            <p className="truncate text-[11px] text-slate-400 sm:text-sm">
              Hasta {GAME_CONSTANTS.MAX_COPIES_PER_CARD} copias por carta · máx.{" "}
              {GAME_CONSTANTS.MAX_DECK_SIZE} cartas (guardado local).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="shrink-0 cursor-pointer rounded-xl border border-white/12 bg-white/[0.06] p-1.5 text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white sm:p-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selector: Tu Mazo vs Mazo de la IA + resumen */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 sm:mb-4 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setOwnerTab("human")}
              className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-display text-[11px] font-extrabold tracking-wide transition-colors sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm ${
                ownerTab === "human"
                  ? "bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/70"
                  : "border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
              }`}
            >
              Tu Mazo ({humanTotal}/{GAME_CONSTANTS.MAX_DECK_SIZE})
            </button>
            <button
              type="button"
              onClick={() => setOwnerTab("ai")}
              className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-display text-[11px] font-extrabold tracking-wide transition-colors sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm ${
                ownerTab === "ai"
                  ? "bg-rose-500/25 text-rose-100 ring-1 ring-rose-400/70"
                  : "border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
              }`}
            >
              Mazo IA ({aiTotal}/{GAME_CONSTANTS.MAX_DECK_SIZE})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-300 sm:gap-3 sm:text-xs">
            <span>P: {stats.personajes}</span>
            <span>T: {stats.trucos}</span>
            <span>E: {stats.entornos}</span>
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/12 bg-white/[0.05] px-2 py-1 font-display text-[10px] font-bold text-slate-200 hover:bg-white/[0.1] sm:px-2.5 sm:py-1.5 sm:text-xs"
            >
              <RotateCcw className="h-3 w-3 text-[#38bdf8] sm:h-3.5 sm:w-3.5" />
              Por defecto
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 font-display text-[10px] font-bold text-rose-200 hover:bg-rose-500/20 sm:px-2.5 sm:py-1.5 sm:text-xs"
            >
              <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              Vaciar
            </button>
          </div>
        </div>

        {/* Pestañas por categoría */}
        <div className="mb-2 flex flex-wrap gap-1 sm:mb-3 sm:gap-1.5">
          {(
            [
              ["PERSONAJE", "PERSONAJE"],
              ["TRUCO", "TRUCO"],
              ["TRUCO-ENTORNO", "TRUCO-ENTORNO"],
            ] as Array<[CategoryTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategoryTab(id)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 font-display text-[10px] font-extrabold tracking-wider transition-colors sm:rounded-xl sm:px-4 sm:py-1.5 sm:text-sm ${
                categoryTab === id
                  ? "bg-[#6c5ce7]/35 text-white ring-1 ring-[#c084fc]/70"
                  : "border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Grilla de cartas con controles - / + (0 a 4) */}
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-1.5 overflow-y-auto overflow-x-hidden overscroll-contain p-0.5 sm:grid-cols-4 sm:gap-3 sm:p-1 lg:grid-cols-5">
          {filteredCards.map((card) => {
            const qty = activeCounts[card.id] ?? 0;
            const canAdd =
              qty < GAME_CONSTANTS.MAX_COPIES_PER_CARD &&
              stats.total < GAME_CONSTANTS.MAX_DECK_SIZE;

            return (
              <div
                key={card.id}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-1.5 transition-colors sm:gap-2 sm:rounded-2xl sm:p-2.5 ${
                  qty > 0
                    ? "border-[#c084fc]/55 bg-[#16132b]/90"
                    : "border-white/8 bg-[#0b0a17]/75"
                }`}
              >
                <HandCard
                  instance={{ instanceId: `dk_${card.id}`, cardId: card.id }}
                  playable
                  forcePortrait
                  onDragStart={() => {}}
                  onDragEnd={() => {}}
                  onInspect={() => canAdd && changeQty(card.id, 1)}
                />

                <div className="w-full text-center">
                  <div className="truncate font-display text-[10px] font-bold text-slate-200 sm:text-xs">
                    {card.name}
                  </div>
                </div>

                {/* Selector de cantidad 0..4 */}
                <div className="flex w-full items-center justify-between gap-0.5 rounded-lg border border-white/10 bg-[#07070e]/90 px-1 py-0.5 sm:gap-1.5 sm:rounded-xl sm:px-2 sm:py-1">
                  <button
                    type="button"
                    disabled={qty <= 0}
                    onClick={() => changeQty(card.id, -1)}
                    aria-label={`Quitar ${card.name}`}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-white/[0.06] text-slate-200 transition hover:bg-rose-500/30 disabled:cursor-not-allowed disabled:opacity-30 sm:h-7 sm:w-7 sm:rounded-lg"
                  >
                    <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </button>
                  <span
                    className={`font-display text-[11px] font-black sm:text-sm ${
                      qty > 0 ? "text-amber-300" : "text-slate-500"
                    }`}
                  >
                    {qty}/{GAME_CONSTANTS.MAX_COPIES_PER_CARD}
                  </span>
                  <button
                    type="button"
                    disabled={!canAdd}
                    onClick={() => changeQty(card.id, 1)}
                    aria-label={`Agregar ${card.name}`}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-white/[0.06] text-slate-200 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-30 sm:h-7 sm:w-7 sm:rounded-lg"
                  >
                    <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pie: Guardar en localStorage */}
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/10 pt-2 sm:mt-4 sm:gap-3 sm:pt-3">
          <span className="text-[11px] text-slate-400 sm:text-xs">
            {!canSave
              ? `Mínimo ${GAME_CONSTANTS.MIN_DECK_SIZE} cartas por mazo.`
              : `Tú (${humanTotal}) · IA (${aiTotal})`}
          </span>
          <button
            type="button"
            disabled={!canSave}
            onClick={handleSave}
            className="btn-cosmic inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 font-display text-xs font-extrabold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-40 sm:gap-2 sm:px-6 sm:py-2.5 sm:text-sm"
          >
            <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Guardar Mazos
          </button>
        </div>
      </div>
    </div>
  );
}
