"use client";

import { CARD_CATALOG } from "@/game/cards";
import { BoardUnit, CardDefinition } from "@/game/types";
import { Crosshair, Play, Shield, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BoardUnitCard, HandCard } from "./CardView";
import { EnvironmentBackdrop } from "./EnvironmentBackdrop";
import { FormattedDescription } from "./FormattedDescription";
import {
  AttackDiamondBadge,
  EnergySquareBadge,
  HealthHeartBadge,
} from "./StatBadges";
import {
  CenterBoardTrickVfx,
  LaneFrostBeamVfx,
  SlotTrickVfx,
} from "./TrickVfx";

type GalleryTab =
  | "PERSONAJE"
  | "TRUCO"
  | "TRUCO-ENTORNO"
  | "TRUCO-ULTIMATE"
  | "TRUCO-APOYO";

const TABS: Array<{ id: GalleryTab; label: string }> = [
  { id: "PERSONAJE", label: "PERSONAJE" },
  { id: "TRUCO", label: "TRUCO" },
  { id: "TRUCO-ENTORNO", label: "TRUCO-ENTORNO" },
  { id: "TRUCO-ULTIMATE", label: "TRUCO-ULTIMATE" },
  { id: "TRUCO-APOYO", label: "TRUCO-APOYO" },
];

type PreviewAnimMode =
  | "idle"
  | "deploy"
  | "attack_up"
  | "attack_down"
  | "conjure"
  | "hit"
  | "dead";

const CENTER_VFX_IDS = new Set([
  "sobrecarga",
  "ult_cataclismo",
  "ult_protocolo",
  "ult_invierno",
  "ult_infinito",
  "apoyo_tactical_reserve",
]);

function makePreviewUnit(def: CardDefinition): BoardUnit {
  return {
    instanceId: `preview_${def.id}`,
    cardId: def.id,
    owner: "human",
    lane: 2,
    name: def.name,
    attack: def.attack ?? 2,
    health: def.health ?? 3,
    maxHealth: def.health ?? 3,
    accentColor: def.accentColor,
    description: def.description,
    protection: def.protection ?? 0,
    focus: def.focus ?? 0,
    frozen: false,
    immuneThisTurn: false,
    onHealGainHealth: def.onHealGainHealth ?? 0,
    onHeroDamageDraw: def.onHeroDamageDraw ?? 0,
    onHeroDamageConjure: def.onHeroDamageConjure ?? 0,
    lakeHealCount: 0,
  };
}

interface ExtraGalleryModalProps {
  onClose: () => void;
}

export function ExtraGalleryModal({ onClose }: ExtraGalleryModalProps) {
  const [tab, setTab] = useState<GalleryTab>("PERSONAJE");
  const [selectedId, setSelectedId] = useState<string>("pollo");
  const [animMode, setAnimMode] = useState<PreviewAnimMode>("idle");
  const [conjureStage, setConjureStage] = useState<
    "returning" | "jumping" | "shouting" | null
  >(null);
  const [medicPulseVisible, setMedicPulseVisible] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [trickPlaying, setTrickPlaying] = useState(false);
  const [juicioHit, setJuicioHit] = useState(false);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearPreviewTimers = () => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  };

  useEffect(() => clearPreviewTimers, []);

  const allCards = useMemo(() => Object.values(CARD_CATALOG), []);

  const filteredCards = useMemo(() => {
    return allCards.filter((c) => {
      if (tab === "PERSONAJE") return c.type === "PERSONAJE";
      if (tab === "TRUCO") return c.type === "TRUCO" && !c.subcategory;
      if (tab === "TRUCO-ENTORNO")
        return c.type === "TRUCO" && c.subcategory === "ENTORNO";
      if (tab === "TRUCO-ULTIMATE")
        return c.type === "TRUCO" && c.subcategory === "ULTIMATE";
      return c.type === "TRUCO" && c.subcategory === "APOYO";
    });
  }, [allCards, tab]);

  const selectedCard =
    filteredCards.find((c) => c.id === selectedId) ?? filteredCards[0];

  useEffect(() => {
    if (filteredCards.length > 0) {
      clearPreviewTimers();
      setSelectedId(filteredCards[0].id);
      setAnimMode("idle");
      setConjureStage(null);
      setTrickPlaying(false);
      setJuicioHit(false);
    }
  }, [tab, filteredCards]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const triggerCharAnim = (mode: PreviewAnimMode) => {
    clearPreviewTimers();
    setMedicPulseVisible(false);
    setAnimMode(mode);
    setAnimKey((k) => k + 1);
    if (mode === "conjure") {
      setConjureStage("returning");
      timersRef.current.push(
        setTimeout(() => setConjureStage("jumping"), 320),
        setTimeout(() => setConjureStage("shouting"), 570),
        setTimeout(() => {
          setConjureStage(null);
          setAnimMode("idle");
        }, 1870)
      );
    } else if (mode === "deploy" && selectedCard?.id === "estratega") {
      // Estratega espera 1 segundo al desplegarse, luego grita al aire agitando la bandera
      setConjureStage(null);
      timersRef.current.push(
        setTimeout(() => setConjureStage("shouting"), 1000),
        setTimeout(() => {
          setConjureStage(null);
          setAnimMode("idle");
        }, 2300)
      );
    } else if (mode === "deploy" && selectedCard?.id === "medico_calmante") {
      // Médic espera 1 segundo al desplegarse, luego alza su esfera con pulso verde
      setConjureStage(null);
      timersRef.current.push(
        setTimeout(() => setMedicPulseVisible(true), 1000),
        setTimeout(() => {
          setMedicPulseVisible(false);
          setAnimMode("idle");
        }, 1950)
      );
    } else {
      setConjureStage(null);
    }
  };

  const triggerTrickAnim = () => {
    clearPreviewTimers();
    setJuicioHit(false);
    setTrickPlaying(true);
    setAnimKey((k) => k + 1);

    if (
      selectedCard?.id === "ult_juicio" ||
      selectedCard?.id === "mordida" ||
      selectedCard?.id === "cohete_fantastico"
    ) {
      const impactMs =
        selectedCard.id === "mordida"
          ? 480
          : selectedCard.id === "cohete_fantastico"
            ? 540
            : 550;
      timersRef.current.push(
        setTimeout(() => setJuicioHit(true), impactMs),
        setTimeout(() => {
          setTrickPlaying(false);
          setJuicioHit(false);
        }, 1600)
      );
    } else {
      timersRef.current.push(
        setTimeout(() => setTrickPlaying(false), 1450)
      );
    }
  };

  const dummyUnit = useMemo(() => makePreviewUnit(CARD_CATALOG.comando), []);
  const dummyEnemy = useMemo(() => makePreviewUnit(CARD_CATALOG.pollo), []);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05050b]/88 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cosmic-card animate-modal-pop flex h-[88vh] max-h-[760px] w-full max-w-6xl flex-col p-5"
      >
        {/* Cabecera */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-white">
              Extra · <span className="text-gradient">Galería de Cartas</span>
            </h2>
            <p className="text-sm text-slate-400">
              Inspecciona todas las cartas, sus stats y prueba sus animaciones en
              vivo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="cursor-pointer rounded-xl border border-white/12 bg-white/[0.06] p-2 text-slate-300 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pestañas por categoría */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`cursor-pointer rounded-xl px-4 py-2 font-display text-sm font-extrabold tracking-wider transition-colors ${
                  active
                    ? "bg-[#6c5ce7]/35 text-white ring-1 ring-[#c084fc]/70"
                    : "border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Contenido: Grilla de cartas + Panel de inspección/animación */}
        <div className="grid min-h-0 flex-1 gap-5 overflow-hidden lg:grid-cols-[minmax(0,1fr)_370px]">
          {/* Lista de cartas */}
          <div className="flex flex-wrap content-start gap-3 overflow-y-auto p-2">
            {filteredCards.map((card) => {
              const isSelected = selectedCard?.id === card.id;
              return (
                <div
                  key={card.id}
                  className={`rounded-2xl p-0.5 transition-all ${
                    isSelected
                      ? "ring-2 ring-[#38bdf8] shadow-[0_0_24px_rgba(56,189,248,0.35)]"
                      : ""
                  }`}
                >
                  <HandCard
                    instance={{ instanceId: `g_${card.id}`, cardId: card.id }}
                    playable
                    onDragStart={() => {}}
                    onDragEnd={() => {}}
                    onInspect={() => {
                      clearPreviewTimers();
                      setSelectedId(card.id);
                      setAnimMode("idle");
                      setConjureStage(null);
                      setTrickPlaying(false);
                      setJuicioHit(false);
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Panel derecho: Stats completas + Probador de animaciones */}
          {selectedCard && (
            <div className="flex flex-col justify-between gap-3 overflow-y-auto rounded-2xl border border-white/10 bg-[#0b0a17]/90 p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-display text-xs font-bold uppercase tracking-widest text-[#c4b5fd]">
                      {selectedCard.subcategory
                        ? `${selectedCard.type}-${selectedCard.subcategory}`
                        : selectedCard.type}
                    </span>
                    <h3 className="font-display text-2xl font-extrabold text-white">
                      {selectedCard.name}
                    </h3>
                  </div>
                  <EnergySquareBadge value={selectedCard.cost} size="md" />
                </div>

                {/* Stats completas con los nuevos íconos */}
                {selectedCard.type === "PERSONAJE" && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <AttackDiamondBadge
                      value={selectedCard.attack ?? 0}
                      size="md"
                    />
                    <HealthHeartBadge
                      value={selectedCard.health ?? 0}
                      size="md"
                    />
                    {(selectedCard.protection ?? 0) > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs font-semibold text-slate-200">
                        <Shield className="h-3.5 w-3.5" />
                        Protección {selectedCard.protection}
                      </span>
                    )}
                    {(selectedCard.focus ?? 0) > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-xs font-semibold text-amber-200">
                        <Crosshair className="h-3.5 w-3.5" />
                        Focus {selectedCard.focus}
                      </span>
                    )}
                  </div>
                )}

                {selectedCard.description.trim().length > 0 && (
                  <p className="mt-3 rounded-xl border border-white/8 bg-white/[0.03] p-3.5 text-sm leading-relaxed text-slate-200">
                    <FormattedDescription text={selectedCard.description} />
                  </p>
                )}
              </div>

              {/* Escenario de prueba de animaciones */}
              <div>
                <div className="mb-1.5 font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                  Vista previa en partida
                </div>

                {selectedCard.subcategory === "ENTORNO" ? (
                  /* Vista previa con proporción real vertical de 1 línea del tablero */
                  <div className="flex justify-center py-1">
                    <div className="relative flex h-[286px] w-[166px] flex-col overflow-hidden rounded-xl border border-white/20 p-2 shadow-xl">
                      <EnvironmentBackdrop
                        key={`env_${selectedCard.id}_${animKey}`}
                        cardId={selectedCard.id}
                      />
                      <div className="relative z-10 mb-1 flex items-center justify-between text-[10px] font-bold text-white/90">
                        <span className="truncate">{selectedCard.name}</span>
                        <span>{selectedCard.environmentConfig?.shortLabel}</span>
                      </div>
                      <div className="relative z-10 flex flex-1 items-center justify-center rounded-lg bg-[#07070e]/20">
                        <div className="h-[112px] w-[112px]">
                          <BoardUnitCard unit={dummyEnemy} />
                        </div>
                      </div>
                      <div className="relative z-10 my-1 h-px w-full bg-white/15" />
                      <div className="relative z-10 flex flex-1 items-center justify-center rounded-lg bg-[#07070e]/20">
                        <div className="h-[112px] w-[112px]">
                          <BoardUnitCard unit={dummyUnit} />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#080713]">
                    {selectedCard.type === "PERSONAJE" ? (
                      <div key={animKey} className="relative flex h-full w-full items-center justify-center">
                        {animMode === "deploy" && selectedCard.id === "yeti" && (
                          <div className="pointer-events-none absolute inset-y-1 w-32">
                            <LaneFrostBeamVfx direction="up" />
                          </div>
                        )}
                        <div className="relative h-40 w-32">
                          {medicPulseVisible &&
                            selectedCard.id === "medico_calmante" && (
                              <SlotTrickVfx cardId="medic_orb_pulse" />
                            )}
                          <BoardUnitCard
                            unit={makePreviewUnit(selectedCard)}
                            isDeploying={
                              animMode === "deploy" &&
                              (selectedCard.id !== "medico_calmante" ||
                                medicPulseVisible)
                            }
                            conjureStage={conjureStage}
                            attackDirection={
                              animMode === "attack_up"
                                ? "up"
                                : animMode === "attack_down"
                                  ? "down"
                                  : null
                            }
                            damagePopup={animMode === "hit" ? 2 : null}
                            isDying={animMode === "dead"}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="relative flex h-full w-full items-center justify-center">
                        {trickPlaying && CENTER_VFX_IDS.has(selectedCard.id) && (
                          <CenterBoardTrickVfx
                            key={`cvfx_${animKey}`}
                            cardId={selectedCard.id}
                          />
                        )}
                        {trickPlaying &&
                          !CENTER_VFX_IDS.has(selectedCard.id) && (
                            <SlotTrickVfx
                              key={`svfx_${animKey}`}
                              cardId={selectedCard.id}
                            />
                          )}
                        <div key={animKey} className="h-36 w-32">
                          <BoardUnitCard
                            unit={dummyUnit}
                            isDying={juicioHit}
                            isBouncing={
                              trickPlaying && selectedCard.id === "trampolin"
                            }
                            isDashIn={
                              trickPlaying && selectedCard.id === "furtivador"
                            }
                            attackDirection={
                              trickPlaying && selectedCard.id === "adrenalina"
                                ? "up"
                                : null
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Controles de prueba */}
                {selectedCard.type === "PERSONAJE" ? (
                  <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ["idle", "Idle"],
                        ["deploy", "Despliegue"],
                        ["attack_up", "Atacar ↑"],
                        ["attack_down", "Atacar ↓"],
                        ["hit", "Daño"],
                        ["dead", "Muerte K.O."],
                        ...(selectedCard.id === "taxer"
                          ? ([["conjure", "Conjurar"]] as Array<
                              [PreviewAnimMode, string]
                            >)
                          : []),
                      ] as Array<[PreviewAnimMode, string]>
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => triggerCharAnim(mode)}
                        className={`cursor-pointer rounded-lg px-2 py-2 font-display text-xs font-bold transition-colors ${
                          animMode === mode
                            ? "bg-[#6c5ce7]/40 text-white ring-1 ring-[#c084fc]/70"
                            : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.1]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={triggerTrickAnim}
                    className="btn-cosmic mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 font-display text-xs font-extrabold uppercase tracking-wider"
                  >
                    <Play className="h-3.5 w-3.5 fill-white" />
                    {selectedCard.subcategory === "ENTORNO"
                      ? "Probar colocación (1.5s)"
                      : "Probar animación"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
