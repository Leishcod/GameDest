"use client";

import { DEFAULT_DECK_LIST, ULTIMATE_OPTIONS } from "@/game/cards";
import {
  loadSavedDecks,
  SavedDecks,
  saveDecksToStorage,
} from "@/game/deckStorage";
import { GameState, PlayerId } from "@/game/types";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Check,
  Copy,
  Globe,
  Layers,
  Loader2,
  Lock,
  Play,
  PlusCircle,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { HandCard } from "./CardView";
import { DeckBuilderModal } from "./DeckBuilderModal";
import { DiceRoll } from "./DiceRoll";
import { ExtraGalleryModal } from "./ExtraGalleryModal";

type ScreenMode = "HOME" | "VS_IA" | "CREATE_MATCH" | "FIND_MATCH";

export interface OnlineMatchSession {
  code: string;
  playerToken: string;
  role: PlayerId;
  initialState: GameState;
  version: number;
}

interface PublicRoomSummary {
  code: string;
  p1_name: string;
  created_at: string;
}

interface StartScreenProps {
  onStartGame: (config: {
    firstPlayer: PlayerId;
    humanUltimateId: string;
    aiUltimateId: string;
    humanDeck: string[];
    aiDeck: string[];
  }) => void;
  onStartOnlineMatch: (session: OnlineMatchSession) => void;
}

const PLAYER_NAME_KEY = "destlanes_player_name_v1";

export function StartScreen({
  onStartGame,
  onStartOnlineMatch,
}: StartScreenProps) {
  const [mode, setMode] = useState<ScreenMode>("HOME");
  const [selectedUltimate, setSelectedUltimate] = useState<string>(
    ULTIMATE_OPTIONS[0].id
  );
  const [playerName, setPlayerName] = useState("Comandante");
  const [isPublicRoom, setIsPublicRoom] = useState(true);
  const [joinCode, setJoinCode] = useState("");
  const [waitingRoom, setWaitingRoom] = useState<{
    code: string;
    playerToken: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [publicRooms, setPublicRooms] = useState<PublicRoomSummary[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const [rolling, setRolling] = useState(false);
  const [humanRoll, setHumanRoll] = useState<number | null>(null);
  const [aiRoll, setAiRoll] = useState<number | null>(null);
  const [winner, setWinner] = useState<PlayerId | null>(null);
  const [showExtra, setShowExtra] = useState(false);
  const [showDecks, setShowDecks] = useState(false);
  const [decks, setDecks] = useState<SavedDecks>(() => ({
    human: [...DEFAULT_DECK_LIST],
    ai: [...DEFAULT_DECK_LIST],
  }));

  useEffect(() => {
    setDecks(loadSavedDecks());
    try {
      const savedName = window.localStorage.getItem(PLAYER_NAME_KEY);
      if (savedName && savedName.trim()) setPlayerName(savedName.trim());
    } catch {
      // ignorar
    }
  }, []);

  const updatePlayerName = (val: string) => {
    setPlayerName(val);
    try {
      window.localStorage.setItem(PLAYER_NAME_KEY, val);
    } catch {
      // ignorar
    }
  };

  const handleSaveDecks = (next: SavedDecks) => {
    setDecks(next);
    saveDecksToStorage(next);
  };

  const fetchPublicRooms = useCallback(async () => {
    setLoadingRooms(true);
    setOnlineError(null);
    try {
      const res = await fetch("/api/matches");
      const data = (await res.json()) as {
        rooms?: PublicRoomSummary[];
        error?: string;
      };
      if (!res.ok) {
        setOnlineError(data.error ?? "No se pudieron cargar las salas.");
      } else {
        setPublicRooms(data.rooms ?? []);
      }
    } catch {
      setOnlineError("Error de conexión con el servidor.");
    } finally {
      setLoadingRooms(false);
    }
  }, []);

  useEffect(() => {
    if (mode === "FIND_MATCH") {
      void fetchPublicRooms();
    }
  }, [mode, fetchPublicRooms]);

  // Esperar a que un rival se una a la sala creada (Realtime Broadcast + respaldo 2s)
  useEffect(() => {
    if (!waitingRoom) return;
    let cancelled = false;

    const checkJoined = async () => {
      try {
        const res = await fetch(
          `/api/matches/${waitingRoom.code}?token=${encodeURIComponent(
            waitingRoom.playerToken
          )}`
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          status?: string;
          version?: number;
          state?: GameState | null;
        };
        if (!cancelled && data.status === "PLAYING" && data.state) {
          onStartOnlineMatch({
            code: waitingRoom.code,
            playerToken: waitingRoom.playerToken,
            role: "human",
            initialState: data.state,
            version: data.version ?? 1,
          });
        }
      } catch {
        // reintentar
      }
    };

    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      ? supabase
          .channel(`match:${waitingRoom.code}`)
          .on("broadcast", { event: "match_sync" }, () => {
            void checkJoined();
          })
          .subscribe()
      : null;

    const interval = setInterval(() => {
      void checkJoined();
    }, 2000);

    return () => {
      cancelled = true;
      clearInterval(interval);
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [waitingRoom, onStartOnlineMatch]);

  const handleCreateRoom = async () => {
    setOnlineLoading(true);
    setOnlineError(null);
    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: playerName.trim() || "Jugador 1",
          ultimateId: selectedUltimate,
          deck: decks.human,
          isPublic: isPublicRoom,
        }),
      });
      const data = (await res.json()) as {
        code?: string;
        playerToken?: string;
        error?: string;
      };
      if (!res.ok || !data.code || !data.playerToken) {
        setOnlineError(data.error ?? "No se pudo crear la sala.");
      } else {
        setWaitingRoom({ code: data.code, playerToken: data.playerToken });
      }
    } catch {
      setOnlineError("Error de red al crear la sala.");
    } finally {
      setOnlineLoading(false);
    }
  };

  const handleJoinRoom = async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (clean.length < 4) {
      setOnlineError("Ingresa un código de sala válido.");
      return;
    }
    setOnlineLoading(true);
    setOnlineError(null);
    try {
      const res = await fetch(`/api/matches/${encodeURIComponent(clean)}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: playerName.trim() || "Jugador 2",
          ultimateId: selectedUltimate,
          deck: decks.human,
        }),
      });
      const data = (await res.json()) as {
        code?: string;
        playerToken?: string;
        version?: number;
        state?: GameState;
        error?: string;
      };
      if (!res.ok || !data.code || !data.playerToken || !data.state) {
        setOnlineError(data.error ?? "No se pudo unir a la sala.");
      } else {
        // Notificar al anfitrión al instante vía Realtime Broadcast
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const ch = supabase.channel(`match:${data.code}`);
          ch.subscribe((status) => {
            if (status === "SUBSCRIBED") {
              void ch.send({
                type: "broadcast",
                event: "match_sync",
                payload: { version: data.version ?? 1 },
              });
              setTimeout(() => void supabase.removeChannel(ch), 600);
            }
          });
        }
        onStartOnlineMatch({
          code: data.code,
          playerToken: data.playerToken,
          role: "ai",
          initialState: data.state,
          version: data.version ?? 1,
        });
      }
    } catch {
      setOnlineError("Error de red al unirse a la sala.");
    } finally {
      setOnlineLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!waitingRoom) return;
    void navigator.clipboard?.writeText(waitingRoom.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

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
      humanDeck: decks.human,
      aiDeck: decks.ai,
    });
  };

  const handleBackHome = () => {
    setMode("HOME");
    setWaitingRoom(null);
    setOnlineError(null);
    setRolling(false);
    setHumanRoll(null);
    setAiRoll(null);
    setWinner(null);
  };

  const renderUltimatePicker = (title: string) => (
    <section className="cosmic-card p-4 sm:p-5">
      <h2 className="mb-3.5 text-center font-display text-sm font-bold uppercase tracking-wider text-slate-100 sm:text-left sm:text-base">
        {title}
      </h2>

      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {ULTIMATE_OPTIONS.map((ult) => (
          <div key={ult.id} className="shrink-0">
            <HandCard
              instance={{ instanceId: `pick_${ult.id}`, cardId: ult.id }}
              playable
              forcePortrait
              selected={selectedUltimate === ult.id}
              onDragStart={() => {}}
              onDragEnd={() => {}}
              onInspect={() => setSelectedUltimate(ult.id)}
            />
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="relative mx-auto flex min-h-[100dvh] max-w-4xl flex-col gap-4 px-3 py-3 sm:justify-center sm:gap-5 sm:px-6 sm:py-8">
      {/* Botones EXTRA, MAZOS y RETROCEDER: siempre anclados arriba en celular, esquina sup. izq. en desktop */}
      <div className="z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 sm:fixed sm:left-4 sm:top-4 sm:flex-col sm:items-stretch">
        <div className="flex items-center gap-2 sm:flex-col sm:items-stretch">
          <button
            type="button"
            onClick={() => setShowExtra(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#a29bfe]/35 bg-[#121024]/90 px-3.5 py-2 font-display text-xs font-extrabold uppercase tracking-wider text-slate-100 backdrop-blur-md transition-[border-color,background-color,transform] duration-150 hover:border-[#c084fc] hover:bg-[#1e1a3a] active:scale-[0.97] sm:px-4"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#38bdf8]" />
            Extra
          </button>

          <button
            type="button"
            onClick={() => setShowDecks(true)}
            className="inline-flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-[#a29bfe]/35 bg-[#121024]/90 px-3.5 py-2 font-display text-xs font-extrabold uppercase tracking-wider text-slate-100 backdrop-blur-md transition-[border-color,background-color,transform] duration-150 hover:border-[#c084fc] hover:bg-[#1e1a3a] active:scale-[0.97] sm:px-4"
          >
            <span className="inline-flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-[#c084fc]" />
              Mazos
            </span>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-300 tabular-nums">
              {decks.human.length}
            </span>
          </button>
        </div>

        {mode !== "HOME" && (
          <button
            type="button"
            onClick={handleBackHome}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 font-display text-xs font-extrabold uppercase tracking-wider text-slate-200 backdrop-blur-md transition-[border-color,background-color,transform] duration-150 hover:border-[#38bdf8] hover:bg-white/[0.12] hover:text-white active:scale-[0.97] sm:mt-2 sm:px-4"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#38bdf8]" />
            Retroceder
          </button>
        )}
      </div>

      {/* Contenedor principal centrado verticalmente debajo de la barra superior en celular */}
      <div className="flex flex-1 flex-col justify-center gap-4 sm:gap-5">
      {/* === VISTA 1: MENÚ PRINCIPAL === */}
      {mode === "HOME" && (
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-7">
          <header className="text-center">
            <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
              <span className="text-gradient">DestLanes</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Batalla táctica en tablero 5×2
            </p>
          </header>

          <div className="cosmic-card flex w-full flex-col gap-3 p-5 sm:p-6">
            <button
              type="button"
              onClick={() => {
                setOnlineError(null);
                setMode("CREATE_MATCH");
              }}
              className="btn-cosmic flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-6 py-4 font-display text-base font-extrabold uppercase tracking-wider"
            >
              <PlusCircle className="h-5 w-5" />
              Crear partida
            </button>

            <button
              type="button"
              onClick={() => {
                setOnlineError(null);
                setMode("FIND_MATCH");
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-[#38bdf8]/45 bg-[#0e192d]/85 px-6 py-4 font-display text-base font-extrabold uppercase tracking-wider text-sky-100 transition-[border-color,background-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[#38bdf8] hover:bg-[#132542] hover:shadow-[0_0_24px_rgba(56,189,248,0.28)] active:scale-[0.98]"
            >
              <Search className="h-5 w-5 text-[#38bdf8]" />
              Encontrar partida
            </button>

            <div className="my-1 h-px w-full bg-white/10" />

            <button
              type="button"
              onClick={() => setMode("VS_IA")}
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-[#c084fc]/40 bg-[#181430]/90 px-6 py-4 font-display text-base font-extrabold uppercase tracking-wider text-slate-100 transition-[border-color,background-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[#c084fc] hover:bg-[#231d45] hover:shadow-[0_0_24px_rgba(192,132,252,0.28)] active:scale-[0.98]"
            >
              <Bot className="h-5 w-5 text-[#c084fc]" />
              Jugar vs IA
            </button>
          </div>
        </div>
      )}

      {/* === VISTA 2: JUGAR VS IA === */}
      {mode === "VS_IA" && (
        <>
          <header className="text-center">
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              <span className="text-gradient">VS IA</span>
            </h1>
          </header>

          {renderUltimatePicker("1. Elige tu Ultimate")}

          <DiceRoll
            rolling={rolling}
            humanRoll={humanRoll}
            aiRoll={aiRoll}
            winner={winner}
            onRoll={handleRollDice}
          />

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
        </>
      )}

      {/* === VISTA 3: CREAR PARTIDA (1v1 ONLINE) === */}
      {mode === "CREATE_MATCH" && (
        <div className="flex flex-col gap-4">
          <header className="text-center">
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              <span className="text-gradient">Crear partida</span>
            </h1>
          </header>

          {waitingRoom ? (
            <div className="cosmic-card mx-auto flex w-full max-w-md flex-col items-center gap-4 p-6 text-center">
              <span className="font-display text-xs font-bold uppercase tracking-widest text-slate-400">
                Código de sala
              </span>
              <div className="flex items-center gap-3 rounded-2xl border border-[#38bdf8]/50 bg-[#0b0f1f] px-6 py-3">
                <span className="font-mono text-3xl font-black tracking-[0.22em] text-white sm:text-4xl">
                  {waitingRoom.code}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.08] p-2 text-sky-300 transition hover:bg-white/[0.15]"
                  title="Copiar código"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="inline-flex items-center gap-2 text-sm text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-[#c084fc]" />
                Esperando a que se una tu rival...
              </div>
            </div>
          ) : (
            <>
              <section className="cosmic-card flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
                <div className="flex-1">
                  <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wider text-slate-300">
                    Tu nombre
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={playerName}
                    onChange={(e) => updatePlayerName(e.target.value)}
                    placeholder="Comandante"
                    className="w-full rounded-xl border border-white/15 bg-[#0a0916] px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-[#38bdf8]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPublicRoom(true)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2.5 font-display text-xs font-bold uppercase ${
                      isPublicRoom
                        ? "bg-[#38bdf8]/20 text-sky-200 ring-1 ring-[#38bdf8]/70"
                        : "border border-white/10 bg-white/[0.04] text-slate-400"
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Pública
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPublicRoom(false)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2.5 font-display text-xs font-bold uppercase ${
                      !isPublicRoom
                        ? "bg-[#c084fc]/20 text-purple-200 ring-1 ring-[#c084fc]/70"
                        : "border border-white/10 bg-white/[0.04] text-slate-400"
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Privada
                  </button>
                </div>
              </section>

              {renderUltimatePicker("Elige tu Ultimate")}

              {onlineError && (
                <p className="text-center text-xs font-semibold text-rose-300">
                  {onlineError}
                </p>
              )}

              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={onlineLoading}
                  onClick={handleCreateRoom}
                  className="btn-cosmic inline-flex cursor-pointer items-center gap-2 rounded-2xl px-8 py-3.5 font-display text-base font-extrabold uppercase tracking-wider disabled:opacity-50"
                >
                  {onlineLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <PlusCircle className="h-4 w-4" />
                  )}
                  Crear sala
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* === VISTA 4: ENCONTRAR PARTIDA (1v1 ONLINE) === */}
      {mode === "FIND_MATCH" && (
        <div className="flex flex-col gap-4">
          <header className="text-center">
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              <span className="text-gradient">Encontrar partida</span>
            </h1>
          </header>

          <section className="cosmic-card grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
            <div>
              <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wider text-slate-300">
                Tu nombre
              </label>
              <input
                type="text"
                maxLength={20}
                value={playerName}
                onChange={(e) => updatePlayerName(e.target.value)}
                placeholder="Comandante"
                className="w-full rounded-xl border border-white/15 bg-[#0a0916] px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-[#38bdf8]"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wider text-slate-300">
                Unirse con código
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={8}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="EJ: K7M9P2"
                  className="w-full rounded-xl border border-white/15 bg-[#0a0916] px-3.5 py-2.5 font-mono text-sm font-bold uppercase tracking-widest text-white outline-none focus:border-[#38bdf8]"
                />
                <button
                  type="button"
                  disabled={onlineLoading || joinCode.trim().length < 4}
                  onClick={() => handleJoinRoom(joinCode)}
                  className="btn-cosmic shrink-0 cursor-pointer rounded-xl px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider disabled:opacity-40"
                >
                  Unirse
                </button>
              </div>
            </div>
          </section>

          {renderUltimatePicker("Elige tu Ultimate")}

          {/* Salas públicas en vivo */}
          <section className="cosmic-card p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-slate-100">
                <Users className="h-4 w-4 text-[#38bdf8]" />
                Salas públicas disponibles
              </h2>
              <button
                type="button"
                onClick={() => void fetchPublicRooms()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1 font-display text-[11px] font-bold text-slate-200 hover:bg-white/[0.1]"
              >
                <RefreshCw
                  className={`h-3 w-3 text-[#38bdf8] ${
                    loadingRooms ? "animate-spin" : ""
                  }`}
                />
                Actualizar
              </button>
            </div>

            {onlineError && (
              <p className="mb-2 text-xs font-semibold text-rose-300">
                {onlineError}
              </p>
            )}

            {publicRooms.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                No hay salas públicas en espera ahora mismo. Puedes crear una o
                ingresar un código arriba.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {publicRooms.map((room) => (
                  <div
                    key={room.code}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0b0a17]/80 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="font-display text-sm font-extrabold text-white">
                        {room.p1_name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        Sala {room.code}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={onlineLoading}
                      onClick={() => void handleJoinRoom(room.code)}
                      className="btn-cosmic cursor-pointer rounded-lg px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider disabled:opacity-40"
                    >
                      Entrar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      </div>

      {showExtra && <ExtraGalleryModal onClose={() => setShowExtra(false)} />}
      {showDecks && (
        <DeckBuilderModal
          initialDecks={decks}
          onSave={handleSaveDecks}
          onClose={() => setShowDecks(false)}
        />
      )}
    </div>
  );
}
