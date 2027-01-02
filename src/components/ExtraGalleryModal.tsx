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
  const [trickPhase, setTrickPhase] = useState<"idle" | "preview" | "vfx">(
    "idle"
  );
  const trickPlaying = trickPhase === "vfx";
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
      setTrickPhase("idle");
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
    setTrickPhase("preview");
    setAnimKey((k) => k + 1);

    // 1) Mostrar la carta de truco encima del objetivo durante 0.75s
    timersRef.current.push(
      setTimeout(() => {
        setTrickPhase("vfx");
        setAnimKey((k) => k + 1);
      }, 750)
    );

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
        setTimeout(() => setJuicioHit(true), 750 + impactMs),
        setTimeout(() => {
          setTrickPhase("idle");
          setJuicioHit(false);
        }, 750 + 1600)
      );
    } else {
      timersRef.current.push(
        setTimeout(() => setTrickPhase("idle"), 750 + 1450)
      );
    }
  };

  const dummyUnit = useMemo(() => makePreviewUnit(CARD_CATALOG.comando), []);
  const dummyEnemy = useMemo(() => makePreviewUnit(CARD_CATALOG.pollo), []);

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
              Extra · <span className="text-gradient">Galería de Cartas</span>
            </h2>
            <p className="truncate text-[11px] text-slate-400 sm:text-sm">
              Inspecciona todas las cartas, sus stats y prueba sus animaciones en
              vivo.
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

        {/* Pestañas por categoría (fuente más pequeña en celular) */}
        <div className="mb-2.5 flex flex-wrap gap-1 sm:mb-4 sm:gap-1.5">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`cursor-pointer rounded-lg px-2 py-1 font-display text-[10px] font-extrabold tracking-wider transition-colors sm:rounded-xl sm:px-4 sm:py-2 sm:text-sm ${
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

        {/* Contenido: en celular 1 columna de cartas a la izquierda + vista previa fija a la derecha */}
        <div className="grid min-h-0 flex-1 grid-cols-[84px_minmax(0,1fr)] gap-2 overflow-hidden sm:gap-5 lg:grid-cols-[minmax(0,1fr)_370px]">
          {/* Lista de cartas: 1 carta por fila en columna izquierda en celular, scroll fluido sin desborde horizontal */}
          <div className="flex flex-col items-center gap-2 overflow-y-auto overflow-x-hidden overscroll-contain p-1 lg:flex-row lg:flex-wrap lg:content-start lg:items-start lg:justify-start lg:gap-3 lg:p-2">
            {filteredCards.map((card) => {
              const isSelected = selectedCard?.id === card.id;
              return (
                <div
                  key={card.id}
                  className={`shrink-0 rounded-xl p-0.5 transition-all sm:rounded-2xl ${
                    isSelected
                      ? "ring-2 ring-[#38bdf8] shadow-[0_0_24px_rgba(56,189,248,0.35)]"
                      : ""
                  }`}
                >
                  <HandCard
                    instance={{ instanceId: `g_${card.id}`, cardId: card.id }}
                    playable
                    forcePortrait
                    onDragStart={() => {}}
                    onDragEnd={() => {}}
                    onInspect={() => {
                      clearPreviewTimers();
                      setSelectedId(card.id);
                      setAnimMode("idle");
                      setConjureStage(null);
                      setTrickPhase("idle");
                      setJuicioHit(false);
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Panel derecho: Stats completas + Probador de animaciones (sin vacíos grandes) */}
          {selectedCard && (
            <div className="flex min-w-0 flex-col justify-start gap-2.5 overflow-y-auto rounded-xl border border-white/10 bg-[#0b0a17]/90 p-2.5 sm:gap-3 sm:rounded-2xl sm:p-4">
              <div>
                <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                  <div className="min-w-0">
                    <span className="font-display text-[10px] font-bold uppercase tracking-widest text-[#c4b5fd] sm:text-xs">
                      {selectedCard.subcategory
                        ? `${selectedCard.type}-${selectedCard.subcategory}`
                        : selectedCard.type}
                    </span>
                    <h3 className="truncate font-display text-lg font-extrabold text-white sm:text-2xl">
                      {selectedCard.name}
                    </h3>
                  </div>
                  <EnergySquareBadge value={selectedCard.cost} size="md" />
                </div>

                {/* Stats completas con los nuevos íconos */}
                {selectedCard.type === "PERSONAJE" && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:mt-2.5 sm:gap-2.5">
                    <AttackDiamondBadge
                      value={selectedCard.attack ?? 0}
                      size="md"
                    />
                    <HealthHeartBadge
                      value={selectedCard.health ?? 0}
                      size="md"
                    />
                    {(selectedCard.protection ?? 0) > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200 sm:px-2 sm:py-1 sm:text-xs">
                        <Shield className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        Protección {selectedCard.protection}
                      </span>
                    )}
                    {(selectedCard.focus ?? 0) > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 sm:px-2 sm:py-1 sm:text-xs">
                        <Crosshair className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        Focus {selectedCard.focus}
                      </span>
                    )}
                  </div>
                )}

                {selectedCard.description.trim().length > 0 && (
                  <p className="mt-1.5 rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-1.5 text-xs leading-snug text-slate-200 sm:mt-2.5 sm:rounded-xl sm:p-3 sm:text-sm">
                    <FormattedDescription text={selectedCard.description} />
                  </p>
                )}
              </div>

              {/* Escenario de prueba de animaciones */}
              <div>
                <div className="mb-1 font-display text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:mb-1.5 sm:text-xs">
                  Vista previa en partida
                </div>

                {selectedCard.subcategory === "ENTORNO" ? (
                  /* Vista previa con proporción real vertical de 1 línea del tablero */
                  <div className="flex justify-center py-0.5 sm:py-1">
                    <div className="relative flex h-[230px] w-[142px] flex-col overflow-hidden rounded-xl border border-white/20 p-1.5 shadow-xl sm:h-[286px] sm:w-[166px] sm:p-2">
                      <EnvironmentBackdrop
                        key={`env_${selectedCard.id}_${animKey}`}
                        cardId={selectedCard.id}
                      />
                      <div className="relative z-10 mb-1 flex items-center justify-between text-[9px] font-bold text-white/90 sm:text-[10px]">
                        <span className="truncate">{selectedCard.name}</span>
                        <span>{selectedCard.environmentConfig?.shortLabel}</span>
                      </div>
                      <div className="relative z-10 flex flex-1 items-center justify-center rounded-lg bg-[#07070e]/20">
                        <div className="h-[88px] w-[88px] sm:h-[112px] sm:w-[112px]">
                          <BoardUnitCard unit={dummyEnemy} />
                        </div>
                      </div>
                      <div className="relative z-10 my-1 h-px w-full bg-white/15" />
                      <div className="relative z-10 flex flex-1 items-center justify-center rounded-lg bg-[#07070e]/20">
                        <div className="h-[88px] w-[88px] sm:h-[112px] sm:w-[112px]">
                          <BoardUnitCard unit={dummyUnit} />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#080713] sm:h-56 sm:rounded-2xl">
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
                        {trickPhase === "preview" && (
                          <SlotTrickVfx
                            key={`prev_${animKey}`}
                            cardId={`preview:${selectedCard.id}`}
                          />
                        )}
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
                  <div className="mt-2 grid grid-cols-2 gap-1 sm:mt-2.5 sm:grid-cols-3 sm:gap-1.5">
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
                        className={`cursor-pointer rounded-lg px-1.5 py-1.5 font-display text-[10px] font-bold transition-colors sm:px-2 sm:py-2 sm:text-xs ${
                          animMode === mode
                            ? "bg-[#6c5ce7]/40 text-white ring-1 ring-[#c084fc]/70"
                            : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.1]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ) : !selectedCard.nonDeckable ? (
                  <button
                    type="button"
                    onClick={triggerTrickAnim}
                    className="btn-cosmic mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl py-1.5 font-display text-[11px] font-extrabold uppercase tracking-wider sm:mt-2.5 sm:py-2 sm:text-xs"
                  >
                    <Play className="h-3.5 w-3.5 fill-white" />
                    {selectedCard.subcategory === "ENTORNO"
                      ? "Probar colocación (1.5s)"
                      : "Probar animación"}
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
