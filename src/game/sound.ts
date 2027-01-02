"use client";

/**
 * Biblioteca de efectos de sonido (Lote 1) usando Web Audio API.
 * Sin archivos externos ni peso de descarga; persiste preferencia de Mute en localStorage.
 */

const MUTE_STORAGE_KEY = "destlanes_sound_muted_v1";

let audioCtx: AudioContext | null = null;
let mutedCache: boolean | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (isSoundMuted()) return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted(): boolean {
  if (mutedCache !== null) return mutedCache;
  if (typeof window === "undefined") return false;
  try {
    mutedCache = window.localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    mutedCache = false;
  }
  return mutedCache;
}

export function setSoundMuted(muted: boolean): void {
  mutedCache = muted;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
  } catch {
    // ignorar si localStorage no está disponible
  }
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  return next;
}

function playTone(
  ctx: AudioContext,
  opts: {
    type?: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    duration: number;
    gain: number;
    delay?: number;
  }
): void {
  const now = ctx.currentTime + (opts.delay ?? 0);
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freqStart, now);
  if (opts.freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.freqEnd),
      now + opts.duration
    );
  }
  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.linearRampToValueAtTime(opts.gain, now + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + opts.duration + 0.02);
}

function playNoise(
  ctx: AudioContext,
  opts: {
    duration: number;
    gain: number;
    filterFreq: number;
    filterType?: BiquadFilterType;
    delay?: number;
  }
): void {
  const now = ctx.currentTime + (opts.delay ?? 0);
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * opts.duration));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = opts.filterType ?? "bandpass";
  filter.frequency.setValueAtTime(opts.filterFreq, now);
  filter.Q.setValueAtTime(1.2, now);

  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.linearRampToValueAtTime(opts.gain, now + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  src.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);
  src.start(now);
  src.stop(now + opts.duration + 0.02);
}

/** 1. Robo / conjuro de carta: swoosh de aire + campanilla cristalina */
export function playCardDraw(count = 1): void {
  const ctx = getCtx();
  if (!ctx) return;
  const capped = Math.min(4, Math.max(1, count));
  for (let i = 0; i < capped; i++) {
    const d = i * 0.11;
    playNoise(ctx, {
      duration: 0.14,
      gain: 0.08,
      filterFreq: 1800,
      filterType: "bandpass",
      delay: d,
    });
    playTone(ctx, {
      type: "triangle",
      freqStart: 520 + i * 55,
      freqEnd: 880 + i * 65,
      duration: 0.14,
      gain: 0.08,
      delay: d + 0.03,
    });
  }
}

/** 2. Aviso de límite de mano (10/10) */
export function playHandLimit(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "sawtooth",
    freqStart: 220,
    freqEnd: 170,
    duration: 0.11,
    gain: 0.07,
  });
  playTone(ctx, {
    type: "sawtooth",
    freqStart: 185,
    freqEnd: 140,
    duration: 0.14,
    gain: 0.07,
    delay: 0.12,
  });
}

/** 3. Suma de +X ENERGÍA: arpegio eléctrico ascendente */
export function playEnergyGain(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    playTone(ctx, {
      type: "triangle",
      freqStart: f,
      freqEnd: f * 1.03,
      duration: 0.18,
      gain: 0.09,
      delay: idx * 0.07,
    });
  });
}

/** 4. Despliegue de personaje en el tablero */
export function playDeploy(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "sine",
    freqStart: 170,
    freqEnd: 68,
    duration: 0.16,
    gain: 0.18,
  });
  playTone(ctx, {
    type: "triangle",
    freqStart: 360,
    freqEnd: 540,
    duration: 0.1,
    gain: 0.07,
    delay: 0.03,
  });
}

/** 5. Aparición previa de carta de truco (0.75s) */
export function playTrickPreview(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "sine",
    freqStart: 620,
    freqEnd: 1180,
    duration: 0.22,
    gain: 0.09,
  });
  playTone(ctx, {
    type: "triangle",
    freqStart: 930,
    freqEnd: 1480,
    duration: 0.18,
    gain: 0.06,
    delay: 0.05,
  });
}

/** 6. Colocación de entorno */
export function playEnvPlace(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "sine",
    freqStart: 110,
    freqEnd: 58,
    duration: 0.36,
    gain: 0.18,
  });
  playNoise(ctx, {
    duration: 0.28,
    gain: 0.08,
    filterFreq: 640,
    filterType: "lowpass",
    delay: 0.02,
  });
}

/** 7. Pasar fase */
export function playPassPhase(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "triangle",
    freqStart: 420,
    freqEnd: 580,
    duration: 0.09,
    gain: 0.08,
  });
}

/** 8. Inicio de fase de Combate */
export function playCombatStart(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "sawtooth",
    freqStart: 196,
    freqEnd: 293.66,
    duration: 0.18,
    gain: 0.08,
  });
  playTone(ctx, {
    type: "triangle",
    freqStart: 293.66,
    freqEnd: 392,
    duration: 0.26,
    gain: 0.1,
    delay: 0.12,
  });
}

/** 9. Ataque de unidad */
export function playAttack(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playNoise(ctx, {
    duration: 0.12,
    gain: 0.09,
    filterFreq: 1400,
    filterType: "bandpass",
  });
  playTone(ctx, {
    type: "triangle",
    freqStart: 540,
    freqEnd: 220,
    duration: 0.13,
    gain: 0.09,
  });
}

/** 10. Impacto en unidad */
export function playHit(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "square",
    freqStart: 150,
    freqEnd: 55,
    duration: 0.12,
    gain: 0.12,
  });
  playNoise(ctx, {
    duration: 0.09,
    gain: 0.1,
    filterFreq: 900,
    filterType: "lowpass",
  });
}

/** 11. Impacto directo al héroe */
export function playHeroHit(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "sawtooth",
    freqStart: 120,
    freqEnd: 42,
    duration: 0.24,
    gain: 0.16,
  });
  playNoise(ctx, {
    duration: 0.14,
    gain: 0.12,
    filterFreq: 520,
    filterType: "lowpass",
  });
}

/** 12. Muerte / desintegración de unidad K.O. */
export function playUnitDeath(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    type: "sawtooth",
    freqStart: 320,
    freqEnd: 75,
    duration: 0.34,
    gain: 0.1,
  });
  playNoise(ctx, {
    duration: 0.26,
    gain: 0.08,
    filterFreq: 1100,
    filterType: "highpass",
    delay: 0.06,
  });
}

/** 13. Umbral de 10 HP (Conjuración) */
export function playThreshold10(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const chord = [261.63, 329.63, 392.0, 523.25];
  chord.forEach((f, idx) => {
    playTone(ctx, {
      type: "triangle",
      freqStart: f,
      freqEnd: f * 1.02,
      duration: 0.45,
      gain: 0.08,
      delay: idx * 0.04,
    });
  });
}
