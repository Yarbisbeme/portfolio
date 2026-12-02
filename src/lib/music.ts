import type { NoteEvent } from "./sound";

/**
 * Lo que suena en el portfolio, escrito como música y no como efectos.
 * Todo en do mayor, la tonalidad del pentagrama del hero. Alturas en MIDI (do central = 60).
 * Voicings abiertos de piano: bajo en octava o quinta con la izquierda, acorde cerrado
 * con la derecha y una melodía arriba.
 */

// ── Encender el sonido: un saludo, Cmaj9 desplegado y una nota que canta arriba ─
export const HELLO: NoteEvent[] = [
  { t: 0, notes: [36, 43], dur: 2.8, vel: 0.5, roll: 0.03 },
  { t: 0.16, notes: 55, dur: 2.6, vel: 0.42 },
  { t: 0.32, notes: 62, dur: 2.4, vel: 0.44 },
  { t: 0.48, notes: 64, dur: 2.3, vel: 0.46 },
  { t: 0.64, notes: 71, dur: 2.2, vel: 0.5 },
  { t: 0.86, notes: 76, dur: 2.2, vel: 0.6 },
];

// ── Las tres formas de leer el portfolio: qué voz suena ─────────────────────
/** General: las dos manos juntas. Backend: la voz de arriba. QA: la de abajo. */
export const MODE_PHRASE: Record<string, NoteEvent[]> = {
  general: [
    { t: 0, notes: [36, 43, 48], dur: 2.6, vel: 0.52, roll: 0.03 },
    { t: 0.06, notes: [64, 67, 71, 74], dur: 2.5, vel: 0.5, roll: 0.03 },
  ],
  // Build, clave de sol: un giro melódico que sube y se posa.
  backend: [
    { t: 0, notes: [64, 67, 71], dur: 2.2, vel: 0.36, roll: 0.02 },
    { t: 0.02, notes: 72, dur: 0.4, vel: 0.55 },
    { t: 0.22, notes: 74, dur: 0.4, vel: 0.55 },
    { t: 0.42, notes: 79, dur: 1.9, vel: 0.62 },
    { t: 0.8, notes: 76, dur: 1.8, vel: 0.5 },
  ],
  // Verify, clave de fa: una línea de bajo que camina y sostiene.
  qa: [
    { t: 0, notes: 36, dur: 2.4, vel: 0.6 },
    { t: 0.24, notes: 43, dur: 2.2, vel: 0.48 },
    { t: 0.48, notes: 48, dur: 2, vel: 0.46 },
    { t: 0.72, notes: [52, 55, 59], dur: 1.8, vel: 0.42, roll: 0.025 },
  ],
};

// ── Developer Wrapped: una balada de diez compases, uno por pantalla ───────
/**
 * Cada pantalla es un acorde con su nota de melodía arriba; pasadas en orden forman
 * una frase que baja, se abre y vuelve a casa:
 * C · G/B · Am7 · Em7 · Fmaj7 · C/E · Dm7 · G7sus · G7 · Cmaj9
 */
const BALLAD: { bass: number[]; chord: number[]; melody: number }[] = [
  { bass: [36, 43], chord: [55, 60, 64], melody: 76 }, // C        — mi
  { bass: [35, 43], chord: [55, 62, 67], melody: 74 }, // G/B      — re
  { bass: [33, 40], chord: [55, 60, 64], melody: 72 }, // Am7      — do
  { bass: [40, 47], chord: [55, 62, 67], melody: 71 }, // Em7      — si
  { bass: [41, 48], chord: [57, 64, 69], melody: 72 }, // Fmaj7    — do
  { bass: [40, 48], chord: [55, 60, 67], melody: 76 }, // C/E      — mi
  { bass: [38, 45], chord: [57, 60, 65], melody: 77 }, // Dm7      — fa
  { bass: [43, 50], chord: [57, 60, 65], melody: 74 }, // G7sus    — re
  { bass: [43, 50], chord: [59, 65, 67], melody: 71 }, // G7       — si
  { bass: [36, 43, 48], chord: [59, 62, 64, 67], melody: 72 }, // Cmaj9 — do
];

export function wrappedBar(i: number, last: boolean): NoteEvent[] {
  const b = BALLAD[Math.max(0, Math.min(BALLAD.length - 1, i))];
  const bar: NoteEvent[] = [
    { t: 0, notes: b.bass, dur: 4.2, vel: 0.5, roll: 0.035 },
    { t: 0.09, notes: b.chord, dur: 3.8, vel: 0.4, roll: 0.03 },
    { t: 0.2, notes: b.melody, dur: 3.4, vel: 0.62 },
  ];
  if (last) bar.push({ t: 0.9, notes: 84, dur: 3.6, vel: 0.36 }, { t: 1.3, notes: 79, dur: 3.2, vel: 0.3 });
  return bar;
}

// ── Afinación: la suite tocada sobre una progresión ────────────────────────
/** Acompañamiento de la izquierda, un acorde cada `per` notas de la melodía. */
const TUNING_HARMONY = [
  [33, 45, 52, 55], // Am7
  [29, 41, 48, 52], // Fmaj7
  [36, 48, 55, 59], // Cmaj7
  [31, 43, 50, 53], // G7
];

/**
 * Cada escenario es una nota (`pitches`); los fallidos suenan con el semitono de al lado
 * y los que no se ejecutaron son silencios (la armonía sigue, la melodía calla).
 * Si todo pasó, la frase cadencia en do (G7 → Cmaj9); si algo falló, queda suspendida
 * en un acorde disminuido que no resuelve.
 */
export function tuningPiece(pitches: number[], status: string[], beat: number, allPassed: boolean): NoteEvent[] {
  const per = 6;
  const out: NoteEvent[] = [];
  pitches.forEach((m, k) => {
    const strong = k % per === 0;
    const ran = status[k] === "passed" || status[k] === "failed";
    if (ran) out.push({ t: k * beat, notes: m, dur: beat * 2.2, vel: strong ? 0.58 : 0.46 + (k % 2) * 0.04 });
    if (status[k] === "failed") out.push({ t: k * beat, notes: m + 1, dur: beat * 2.2, vel: 0.5 });
    if (strong) {
      const h = TUNING_HARMONY[(k / per) % TUNING_HARMONY.length];
      out.push({ t: k * beat, notes: h, dur: beat * per * 1.05, vel: 0.34, roll: 0.03 });
    }
  });
  const end = pitches.length * beat;
  if (allPassed) {
    out.push(
      { t: end, notes: [43, 53, 59, 62, 67], dur: 0.9, vel: 0.46, roll: 0.025 },
      { t: end + 0.7, notes: [36, 43, 52, 59, 62, 72], dur: 3.4, vel: 0.52, roll: 0.03 },
    );
  } else {
    out.push({ t: end, notes: [47, 53, 59, 62, 68], dur: 2.6, vel: 0.45, roll: 0.04 });
  }
  return out;
}
