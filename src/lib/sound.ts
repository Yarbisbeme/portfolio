"use client";

import { useSyncExternalStore } from "react";

/**
 * Sonido del portfolio: apagado por defecto, solo responde a algo que el visitante hace
 * y nunca suena solo. El AudioContext ni siquiera se crea hasta el primer sonido pedido.
 *
 * Piano: Salamander Grand Piano (Yamaha C5) de Alexander Holm, CC BY 3.0,
 * muestreado en terceras menores (/audio/piano/<midi>.mp3). Cada nota usa la muestra
 * más cercana y la reafina; como mucho, un semitono y medio, que no se nota.
 *
 * Lo que lo hace sonar a piano tocado y no a «sonidito»:
 * - dinámica: la intensidad cambia el volumen y el brillo (piano suave = más oscuro);
 * - sala: reverb por convolución con una respuesta generada (sin archivo extra);
 * - pedal: las notas se dejan sonar y se apagan como con los apagadores, no de golpe;
 * - mano humana: microdesfases de tiempo e intensidad, y acordes arpegiados del bajo hacia arriba;
 * - frases: todo se agenda junto cuando las muestras ya están, para que el ritmo no se rompa.
 */
const SAMPLES = [33, 36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81, 84, 87, 90, 93, 96];

const KEY = "sonido";
const listeners = new Set<() => void>();
let enabled = false;
let loaded = false;

function read() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      enabled = window.localStorage.getItem(KEY) === "si";
    } catch {
      enabled = false;
    }
  }
  return enabled;
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  loaded = true;
  try {
    window.localStorage.setItem(KEY, on ? "si" : "no");
  } catch {
    /* sin almacenamiento: vale solo para esta visita */
  }
  if (on) preload();
  listeners.forEach((l) => l());
}

export function useSoundEnabled() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => false,
  );
}

export const soundEnabled = () => read();

// ── Motor ──────────────────────────────────────────────────────────────────
type Engine = { ctx: AudioContext; dry: GainNode; wet: GainNode };
let engine: Engine | null = null;
const buffers = new Map<number, Promise<AudioBuffer | null>>();

/** Respuesta de una sala pequeña de madera: ruido estéreo que decae, con un poco de predelay. */
function room(ctx: AudioContext, seconds = 2.2) {
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * seconds);
  const ir = ctx.createBuffer(2, len, rate);
  const pre = Math.floor(rate * 0.018);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    for (let i = pre; i < len; i++) {
      const t = (i - pre) / (len - pre);
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * (ch ? 0.96 : 1);
    }
  }
  return ir;
}

function audio(): Engine {
  if (!engine) {
    const ctx = new AudioContext({ latencyHint: "interactive" });
    // Bus final: un compresor suave como limitador para que los acordes no saturen.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 4;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.25;
    // Sin retumbe: lo de debajo de 40 Hz no es música en unos altavoces de portátil.
    const clean = ctx.createBiquadFilter();
    clean.type = "highpass";
    clean.frequency.value = 40;
    const out = ctx.createGain();
    out.gain.value = 2.8; // las muestras vienen grabadas con mucho margen
    limiter.connect(clean).connect(out).connect(ctx.destination);

    const dry = ctx.createGain();
    dry.gain.value = 0.82;
    dry.connect(limiter);

    // Sala: la cola pierde agudos, como en una habitación real.
    const wet = ctx.createGain();
    const verb = ctx.createConvolver();
    verb.buffer = room(ctx);
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 4200;
    const ret = ctx.createGain();
    ret.gain.value = 0.32;
    wet.connect(verb).connect(tone).connect(ret).connect(limiter);

    engine = { ctx, dry, wet };
  }
  if (engine.ctx.state === "suspended") void engine.ctx.resume();
  return engine;
}

const nearest = (midi: number) => SAMPLES.reduce((a, b) => (Math.abs(b - midi) < Math.abs(a - midi) ? b : a));

function sample(midi: number) {
  if (!buffers.has(midi)) {
    const { ctx } = audio();
    buffers.set(
      midi,
      fetch(`/audio/piano/${midi}.mp3`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => null),
    );
  }
  return buffers.get(midi)!;
}

/** Al encender el sonido se descargan todas las muestras (~1 MB) para que nada llegue tarde. */
export function preload() {
  if (typeof window === "undefined") return;
  SAMPLES.forEach((m) => void sample(m));
}

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
const jitter = (amount: number) => (Math.random() * 2 - 1) * amount;

/** Si las muestras no cargan (sin red), un piano sintético discreto para no quedar en silencio. */
function synth(e: Engine, midi: number, at: number, dur: number, vel: number) {
  const { ctx } = e;
  const g = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900 + 3200 * vel * vel;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(0.22 * vel, at + 0.008);
  g.gain.setTargetAtTime(0.0001, at + 0.01, Math.min(dur, 1.4) / 3);
  lp.connect(g);
  g.connect(e.dry);
  g.connect(e.wet);
  for (const [mult, level] of [
    [1, 1],
    [2, 0.25],
    [3, 0.08],
  ] as const) {
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = "sine";
    o.frequency.value = hz(midi) * mult;
    og.gain.value = level;
    o.connect(og).connect(lp);
    o.start(at);
    o.stop(at + dur + 0.6);
  }
}

/** Una nota de piano en el instante `at` del AudioContext, con la muestra ya cargada. */
function strike(e: Engine, buf: AudioBuffer | null, midi: number, at: number, dur: number, vel: number) {
  const v = Math.max(0.05, Math.min(1, vel + jitter(0.04)));
  const t = at + jitter(0.006);
  if (!buf) return synth(e, midi, t, dur, v);
  const { ctx } = e;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = Math.pow(2, (midi - nearest(midi)) / 12);

  // Brillo según la intensidad: un piano tocado suave suena más redondo.
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2600 + 10000 * v * v;
  tone.Q.value = 0.3;

  // Las notas graves a la izquierda y las agudas a la derecha, como se oye desde el banco.
  const pan = ctx.createStereoPanner();
  pan.pan.value = Math.max(-0.45, Math.min(0.45, (midi - 62) / 60));

  const g = ctx.createGain();
  const level = 0.85 * Math.pow(v, 1.5);
  g.gain.setValueAtTime(level, t);
  // Apagadores: después de `dur` la nota se va en ~0.4 s (el pedal la deja respirar).
  g.gain.setTargetAtTime(0, t + dur, 0.14);

  src.connect(tone).connect(pan).connect(g);
  g.connect(e.dry);
  g.connect(e.wet);
  src.start(Math.max(t, ctx.currentTime));
  src.stop(t + dur + 1.2);
}

/** Un evento de una frase: cuándo (segundos), qué notas, cuánto suena y con qué intensidad. */
export type NoteEvent = { t: number; notes: number | number[]; dur?: number; vel?: number; roll?: number };

/**
 * Toca una frase completa. Espera a tener todas sus muestras y luego agenda cada nota
 * contra el reloj de audio, así el ritmo queda exacto aunque la red tarde.
 * Los acordes se arpegian del bajo hacia arriba (`roll` entre notas) y la voz de arriba
 * se canta un poco más fuerte, como haría un pianista.
 */
export function playPhrase(events: NoteEvent[], { delay = 0 } = {}) {
  if (typeof window === "undefined") return;
  const e = audio();
  const all = events.flatMap((ev) => (Array.isArray(ev.notes) ? ev.notes : [ev.notes]));
  const needed = [...new Set(all.map(nearest))];
  void Promise.all(needed.map(sample)).then((bufs) => {
    const map = new Map(needed.map((m, i) => [m, bufs[i]]));
    const start = e.ctx.currentTime + 0.03 + delay;
    for (const ev of events) {
      const notes = (Array.isArray(ev.notes) ? ev.notes : [ev.notes]).slice().sort((a, b) => a - b);
      const vel = ev.vel ?? 0.6;
      const dur = ev.dur ?? 1.6;
      const roll = ev.roll ?? (notes.length > 1 ? 0.022 : 0);
      notes.forEach((m, i) => {
        const top = notes.length > 1 && i === notes.length - 1;
        const bass = notes.length > 2 && i === 0;
        const v = notes.length > 1 ? vel * (top ? 1 : bass ? 0.9 : 0.72) : vel;
        strike(e, map.get(nearest(m)) ?? null, m, start + ev.t + i * roll, dur, v);
      });
    }
  });
}

/** Toca una nota (MIDI). `delay` en segundos desde ahora. */
export function playNote(midi: number, { delay = 0, dur = 1.6, vel = 0.6 } = {}) {
  playPhrase([{ t: 0, notes: midi, dur, vel }], { delay });
}

/** Un acorde arpegiado suavemente del bajo hacia arriba. */
export function playChord(notes: number[], { delay = 0, dur = 2.4, vel = 0.55, roll = 0.024 } = {}) {
  playPhrase([{ t: 0, notes, dur, vel, roll }], { delay });
}

// ── Teoría mínima ─────────────────────────────────────────────────────────
const DIATONIC = [0, 2, 4, 5, 7, 9, 11]; // escala de do mayor

/** Sube `steps` grados diatónicos desde una nota natural de do mayor. */
export function diatonic(fromMidi: number, steps: number) {
  const octave = Math.floor(fromMidi / 12);
  let degree = DIATONIC.indexOf(fromMidi % 12) + steps;
  const o = octave + Math.floor(degree / 7);
  degree = ((degree % 7) + 7) % 7;
  return o * 12 + DIATONIC[degree];
}

/**
 * Altura de una nota del gran pentagrama según dónde está dibujada.
 * `y` = medios espacios desde la línea superior (0 = línea de arriba, 8 = línea de abajo).
 * Build lee en clave de sol (línea superior = fa5); Verify en clave de fa (línea superior = la3).
 */
export function staffPitch(staff: "build" | "verify", y: number) {
  return staff === "build" ? diatonic(77, -y) : diatonic(57, -y);
}
