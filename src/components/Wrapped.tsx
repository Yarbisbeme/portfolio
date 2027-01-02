"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { wrapped, wrappedStats, type WrappedBg } from "@/content/wrapped";
import type { Locale } from "@/content/site";
import { MOTION_OK, gsap, useGSAP } from "@/lib/motion";
import { playPhrase, soundEnabled } from "@/lib/sound";
import { wrappedBar } from "@/lib/music";
import { SoundToggle } from "./VoiceSwitch";
import type { Dictionary } from "@/content/site";

/** Tiempo de cada pantalla con reproducción automática. */
const DURATION = 7;

/** Fondo de respaldo en CSS (mismo espíritu que los de Higgsfield) por si falta la imagen. */
const FALLBACK: Record<WrappedBg, string> = {
  vino: "radial-gradient(60% 42% at 18% 22%, #b3302a 0, transparent 70%), radial-gradient(55% 40% at 88% 78%, #e0573f 0, transparent 72%), radial-gradient(40% 28% at 72% 8%, rgba(243,238,228,.22) 0, transparent 70%), #1b1a18",
  esmeralda: "radial-gradient(60% 42% at 82% 20%, #0b8a5a 0, transparent 70%), radial-gradient(55% 40% at 15% 80%, #5fd3a2 0, transparent 72%), radial-gradient(40% 28% at 25% 8%, rgba(243,238,228,.2) 0, transparent 70%), #1b1a18",
  papel: "radial-gradient(45% 32% at 0% 0%, rgba(192,57,43,.38) 0, transparent 70%), radial-gradient(48% 34% at 100% 100%, rgba(11,138,90,.38) 0, transparent 70%), #f3eee4",
  voces: "radial-gradient(55% 40% at 12% 88%, #b3302a 0, transparent 70%), radial-gradient(55% 40% at 88% 12%, #0b8a5a 0, transparent 70%), radial-gradient(35% 25% at 50% 50%, rgba(243,238,228,.28) 0, transparent 70%), #1b1a18",
};

/** Grano fino (SVG) encima de cada fondo. */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.55'/></svg>\")";

type Slide = { bg: WrappedBg; id: string; body: ReactNode };

/** Preferencia de movimiento reducido, leída sin efectos (en el servidor: sin preferencia). */
function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function Wrapped({ lang, d, author, handle, images, scenarios }: { lang: Locale; d: Dictionary; author: string; handle: string; images: Partial<Record<WrappedBg, string>>; scenarios?: number }) {
  const t = wrapped[lang];
  const s = wrappedStats;
  const [index, setIndex] = useState(0);
  // Reproducción automática salvo con "reducir movimiento"; el botón de pausa manda sobre eso.
  const reduced = useReducedMotion();
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const playing = userPaused === null ? !reduced : !userPaused;
  const setPlaying = (next: boolean | ((p: boolean) => boolean)) => setUserPaused(!(typeof next === "function" ? next(playing) : next));
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<(HTMLSpanElement | null)[]>([]);
  const progress = useRef<gsap.core.Tween | null>(null);
  const held = useRef(false);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: t.meta.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* el usuario canceló */
    }
  }

  // ── Contenido de cada pantalla ─────────────────────────────────────────
  const dark = (bg: WrappedBg) => bg !== "papel";
  const kicker = (text: string) => (
    <p data-w className="font-mono text-[3.3cqw] uppercase tracking-[0.18em] opacity-80">
      {text}
    </p>
  );

  const slides: Slide[] = [
    {
      id: "intro",
      bg: "voces",
      body: (
        <div className="flex h-full flex-col items-center justify-center gap-[5cqw] text-center">
          <svg data-w aria-hidden="true" viewBox="0 0 120 70" className="w-[34cqw]">
            {[0, 1, 2, 3, 4].map((l) => (
              <line key={l} x1="0" x2="120" y1={10 + l * 8} y2={10 + l * 8} stroke="currentColor" strokeWidth="1" opacity=".7" />
            ))}
            <ellipse cx="38" cy="30" rx="7" ry="5" transform="rotate(-20 38 30)" fill="#ff8a78" />
            <ellipse cx="82" cy="42" rx="7" ry="5" transform="rotate(-20 82 42)" fill="#5fd3a2" />
          </svg>
          {kicker(t.intro.kicker)}
          <h2 data-w className="max-w-[12ch] font-[family-name:var(--font-display)] text-[13cqw] leading-[0.95] tracking-[-0.02em]">
            {t.intro.title}
          </h2>
          <p data-w className="font-serif text-[5cqw] italic">{author}</p>
          <p data-w className="-rotate-2 rounded-full bg-paper px-[5cqw] py-[2cqw] font-mono text-[3.8cqw] font-medium text-ink">
            {t.intro.edition}
          </p>
        </div>
      ),
    },
    {
      id: "plot",
      bg: "papel",
      body: (
        <div className="flex h-full flex-col justify-center gap-[5cqw]">
          {kicker(t.plot.kicker)}
          <h2 data-w className="font-[family-name:var(--font-display)] text-[9cqw] leading-[1] tracking-[-0.015em]">
            {t.plot.title}
          </h2>
          <ol className="flex flex-col gap-[3.5cqw]">
            {t.plot.items.map((it, i) => (
              <li key={it.title} data-w className="border-t border-ink/70 pt-[2.5cqw]">
                <p className={`font-mono text-[3.4cqw] uppercase tracking-[0.12em] ${i === 1 ? "text-verify" : "text-wine"}`}>{it.title}</p>
                <p className="mt-[1cqw] text-[4.3cqw] leading-snug">{it.body}</p>
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    {
      id: "commits",
      bg: "vino",
      body: (
        <div className="flex h-full flex-col items-center justify-center text-center">
          {kicker(t.commits.kicker)}
          <p data-w data-count={s.ybank.commits} className="mt-[3cqw] font-[family-name:var(--font-display)] text-[40cqw] leading-[0.85] tracking-[-0.04em] text-[#ffb0a3]">
            {s.ybank.commits}
          </p>
          <p data-w className="mt-[2cqw] font-[family-name:var(--font-display)] text-[8.5cqw] leading-none">{t.commits.unit}</p>
          <p data-w className="mt-[6cqw] max-w-[30ch] text-[4.4cqw] leading-snug opacity-90">{t.commits.body}</p>
        </div>
      ),
    },
    {
      id: "peak",
      bg: "esmeralda",
      body: (
        <div className="flex h-full flex-col justify-center gap-[3cqw]">
          {kicker(t.peak.kicker)}
          <p data-w className="font-serif text-[6cqw] italic">{t.peak.date}</p>
          <p data-w className="flex items-baseline gap-[3cqw]">
            <span data-count={s.ybank.peakDay.commits} className="font-[family-name:var(--font-display)] text-[34cqw] leading-[0.85] tracking-[-0.04em] text-[#9ff0c8]">
              {s.ybank.peakDay.commits}
            </span>
            <span className="max-w-[8ch] font-[family-name:var(--font-display)] text-[7cqw] leading-none">{t.peak.unit}</span>
          </p>
          <ul className="mt-[3cqw] flex flex-col gap-[3cqw]">
            {t.peak.facts.map((f) => (
              <li key={f.title} data-w className="grid grid-cols-[30cqw_1fr] items-baseline gap-[3cqw] border-t border-paper/40 pt-[2.5cqw]">
                <span className="font-[family-name:var(--font-display)] text-[7cqw] leading-none">{f.title}</span>
                <span className="text-[3.9cqw] leading-snug opacity-90">{f.body}</span>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      id: "tracks",
      bg: "voces",
      body: (
        <div className="flex h-full flex-col justify-center gap-[2cqw]">
          {kicker(t.tracks.kicker)}
          <h2 data-w className="font-[family-name:var(--font-display)] text-[9cqw] leading-none">{t.tracks.title}</h2>
          <ol className="mt-[1cqw] flex flex-col">
            {t.tracks.list.map((tr, i) => (
              <li key={tr.n} data-w className="grid grid-cols-[8cqw_1fr] gap-[2.5cqw] border-t border-paper/35 py-[1.6cqw]">
                <span className={`font-mono text-[4cqw] ${i === 0 ? "text-[#ff8a78]" : "opacity-70"}`}>{tr.n}</span>
                <span>
                  <span className="flex flex-wrap items-baseline gap-x-[2.5cqw]">
                    <span className={`font-[family-name:var(--font-display)] leading-tight ${i === 0 ? "text-[6.8cqw]" : "text-[4.8cqw]"}`}>{tr.title}</span>
                    <span className="font-mono text-[2.9cqw] uppercase tracking-[0.1em] opacity-75">{tr.tag}</span>
                  </span>
                  {i === 0 ? <span className="mt-[0.6cqw] block text-[3.5cqw] leading-snug opacity-90">{tr.body}</span> : null}
                  <span className="mt-[0.4cqw] block font-mono text-[2.8cqw] opacity-75">{tr.stack}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    {
      id: "genres",
      bg: "papel",
      body: (
        <div className="flex h-full flex-col justify-center gap-[3.5cqw]">
          {kicker(t.genres.kicker)}
          <h2 data-w className="font-[family-name:var(--font-display)] text-[9.5cqw] leading-none">{t.genres.title}</h2>
          <div className="mt-[2cqw] flex flex-col gap-[3.2cqw]">
            {t.genres.list.map((g, i) => (
              <div key={g.name} data-w>
                <p className={`font-mono text-[3.3cqw] uppercase tracking-[0.12em] ${i === 2 ? "text-verify" : "text-wine"}`}>{g.name}</p>
                <ul className="mt-[1.5cqw] flex flex-wrap gap-[1.6cqw]">
                  {g.items.map((it) => (
                    <li key={it} className={`rounded-full border px-[2.6cqw] py-[0.9cqw] font-mono text-[3cqw] ${i === 2 ? "border-verify/60 bg-verify-soft" : "border-wine/50 bg-wine-soft"}`}>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "tour",
      bg: "vino",
      body: (
        <div className="flex h-full flex-col justify-center gap-[3cqw]">
          {kicker(t.tour.kicker)}
          <h2 data-w className="font-[family-name:var(--font-display)] text-[16cqw] leading-none">{t.tour.title}</h2>
          <ol className="mt-[3cqw] flex flex-col">
            {t.tour.list.map((it, i) => (
              <li key={it.title} data-w className="grid grid-cols-[10cqw_1fr] gap-[3cqw] border-t border-paper/40 py-[2.6cqw]">
                <span className="font-mono text-[3.6cqw] opacity-75">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-[family-name:var(--font-display)] text-[5.8cqw] leading-tight">{it.title}</span>
                  <span className="mt-[0.8cqw] block text-[3.8cqw] leading-snug opacity-90">{it.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    {
      id: "status",
      bg: "esmeralda",
      body: (
        <div className="flex h-full flex-col justify-center gap-[4cqw] text-center">
          {kicker(t.status.kicker)}
          <h2 data-w className="font-[family-name:var(--font-display)] text-[10.5cqw] leading-[0.98] text-[#9ff0c8]">
            {t.status.title}
          </h2>
          <p data-w className="text-[4.4cqw] leading-snug">{t.status.body}</p>
          <ul className="mt-[2cqw] flex flex-col gap-[2.4cqw]">
            {t.status.options.map((o) => (
              <li key={o} data-w className="rounded-full border border-paper/50 py-[2.6cqw] font-mono text-[3.8cqw] opacity-75">
                <s className="decoration-[#ff8a78] decoration-2">{o}</s>
              </li>
            ))}
            <li data-w className="flex -rotate-1 items-center justify-center gap-[2.5cqw] rounded-full bg-[#9ff0c8] py-[3cqw] font-mono text-[4.2cqw] font-medium text-ink">
              {t.status.chosen}
              <svg aria-hidden="true" viewBox="0 0 20 20" className="w-[5cqw]">
                <circle cx="10" cy="10" r="9.5" fill="#1b1a18" />
                <path d="M5.5 10.5l3 3 6-7" stroke="#9ff0c8" strokeWidth="2" fill="none" />
              </svg>
            </li>
          </ul>
          <p data-w className="font-mono text-[3.1cqw] opacity-80">{t.status.proof(scenarios ?? s.portfolio.scenarios)}</p>
        </div>
      ),
    },
    {
      id: "persona",
      bg: "voces",
      body: (
        <div className="flex h-full flex-col justify-center gap-[4cqw]">
          {kicker(t.persona.kicker)}
          <h2 data-w className="font-[family-name:var(--font-display)] text-[12cqw] leading-[0.95]">{t.persona.title}</h2>
          <p data-w className="font-serif text-[5cqw] italic leading-snug">{t.persona.body}</p>
          <ul className="flex flex-col gap-[3cqw]">
            {t.persona.items.map((it, i) => (
              <li key={it.title} data-w className="border-t border-paper/40 pt-[2.5cqw]">
                <p className={`font-mono text-[3.3cqw] uppercase tracking-[0.12em] ${i === 0 ? "text-[#9ff0c8]" : "text-[#ffb0a3]"}`}>{it.title}</p>
                <p className="mt-[1cqw] text-[3.9cqw] leading-snug opacity-90">{it.body}</p>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      id: "outro",
      bg: "papel",
      body: (
        <div className="pointer-events-auto flex h-full flex-col justify-center gap-[4cqw]">
          {kicker(t.outro.kicker)}
          <div data-w className="rounded-[3cqw] bg-ink p-[6cqw] text-paper shadow-[0_2cqw_6cqw_rgba(28,26,23,.25)]">
            <p className="font-mono text-[3cqw] uppercase tracking-[0.16em] text-[#ffb0a3]">2026 Wrapped · Dev</p>
            <p className="mt-[2cqw] font-[family-name:var(--font-display)] text-[8.5cqw] leading-none">{author}</p>
            <dl className="mt-[4cqw] grid grid-cols-2 gap-x-[4cqw] gap-y-[3cqw]">
              {t.outro.rows.map((r, i) => (
                <div key={r.label} className={i === 0 ? "col-span-2" : ""}>
                  <dt className="font-mono text-[2.8cqw] uppercase tracking-[0.12em] opacity-70">{r.label}</dt>
                  <dd className={`mt-[0.6cqw] font-[family-name:var(--font-display)] leading-tight ${i === 0 ? "text-[8cqw] text-[#ffb0a3]" : "text-[5cqw]"} ${i === 3 ? "text-[#9ff0c8]" : ""}`}>{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <h2 data-w className="text-center font-[family-name:var(--font-display)] text-[9cqw] leading-none">{t.outro.title}</h2>
          <div data-w className="flex flex-wrap justify-center gap-[3cqw]">
            <a href={`/${lang}/`} data-wrapped-back className="inline-flex min-h-11 items-center rounded-full bg-wine px-[5cqw] font-mono text-[3.6cqw] text-paper">
              {t.ui.back}
            </a>
            <button type="button" data-wrapped-share onClick={() => share()} className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink px-[5cqw] font-mono text-[3.6cqw]">
              {copied ? t.ui.copied : t.ui.share}
            </button>
          </div>
        </div>
      ),
    },
  ];
  const n = slides.length;
  const current = slides[index];

  // ── Navegación ─────────────────────────────────────────────────────────
  const go = useCallback(
    (to: number) => {
      const next = Math.max(0, Math.min(n - 1, to));
      setIndex(next);
      if (soundEnabled()) {
        playPhrase(wrappedBar(next, next === n - 1));
      }
    },
    [n],
  );

  // Barra de progreso + avance automático (pausable).
  useEffect(() => {
    fillRef.current.forEach((el, i) => el && gsap.set(el, { scaleX: i < index ? 1 : 0 }));
    const el = fillRef.current[index];
    if (!el) return;
    progress.current?.kill();
    progress.current = gsap.fromTo(
      el,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: DURATION,
        ease: "none",
        paused: !playing,
        onComplete: () => {
          if (index < n - 1) go(index + 1);
          else setPlaying(false);
        },
      },
    );
    return () => {
      progress.current?.kill();
    };
    // playing se aplica en el efecto de abajo, sin reiniciar la barra.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, n, go]);

  useEffect(() => {
    if (!progress.current) return;
    if (playing) progress.current.play();
    else progress.current.pause();
  }, [playing]);

  // Teclado: flechas para moverse, espacio para pausar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("a, button") && e.key === " ") return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // setPlaying solo envuelve setUserPaused (estable) con el valor vigente de playing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go, index, playing]);

  // Entrada de cada pantalla: sus piezas suben en secuencia y los números cuentan hasta su valor.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const slide = rootRef.current?.querySelector<HTMLElement>(`[data-slide="${index}"]`);
        if (!slide) return;
        gsap.from(slide.querySelectorAll("[data-w]"), { y: 28, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" });
        slide.querySelectorAll<HTMLElement>("[data-count]").forEach((c) => {
          const to = Number(c.dataset.count);
          const o = { v: 0 };
          gsap.to(o, { v: to, duration: 1.4, ease: "power2.out", onUpdate: () => (c.textContent = String(Math.round(o.v))) });
        });
      });
    },
    { dependencies: [index], scope: rootRef },
  );

  const bgStyle = (bg: WrappedBg): CSSProperties => ({
    background: images[bg] ? `center / cover no-repeat url(${images[bg]}), ${FALLBACK[bg]}` : FALLBACK[bg],
  });

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-[#0f0e0d] sm:py-[4svh]">
      <section
        ref={rootRef}
        data-wrapped
        data-index={index}
        aria-roledescription="carrusel"
        aria-label={t.ui.label}
        className="@container relative h-[100svh] w-full overflow-hidden sm:aspect-[9/16] sm:h-[min(92svh,960px)] sm:w-auto sm:rounded-[18px] sm:shadow-2xl"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) return;
          held.current = playing;
          if (playing) progress.current?.pause();
        }}
        onPointerUp={() => {
          if (held.current) progress.current?.play();
          held.current = false;
        }}
      >
        {slides.map((sl, i) => (
          <div
            key={sl.id}
            data-slide={i}
            role="group"
            aria-roledescription="pantalla"
            aria-label={t.ui.slide(i + 1, n)}
            aria-hidden={i !== index}
            inert={i !== index}
            className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${i === index ? "opacity-100" : "pointer-events-none opacity-0"} ${dark(sl.bg) ? "text-paper" : "text-ink"}`}
            style={bgStyle(sl.bg)}
          >
            {/* Velo: asegura el contraste del texto sobre cualquier mancha del fondo. */}
            <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${dark(sl.bg) ? "bg-[#1b1a18]/45" : "bg-paper/45"}`} />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[.18] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
            {/* El texto de la pantalla que se va desaparece rápido: solo el fondo se funde,
                así los dos textos nunca se montan uno sobre otro. */}
            <div
              className={`pointer-events-none relative z-10 h-full px-[8cqw] pb-[24cqw] pt-[20cqw] transition-opacity motion-reduce:transition-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto ${i === index ? "opacity-100 duration-300" : "opacity-0 duration-100"}`}
            >
              {sl.body}
            </div>
          </div>
        ))}

        {/* Zonas de toque: mitad izquierda = anterior, mitad derecha = siguiente (como en las historias). */}
        <button type="button" tabIndex={-1} aria-hidden="true" className="absolute inset-y-[16%] left-0 z-[5] w-1/3 cursor-w-resize" onClick={() => go(index - 1)} />
        <button type="button" tabIndex={-1} aria-hidden="true" className="absolute inset-y-[16%] right-0 z-[5] w-1/3 cursor-e-resize" onClick={() => go(index + 1)} />

        {/* Barra superior: progreso, cerrar, pausa y sonido. */}
        <div className={`absolute inset-x-0 top-0 z-20 px-[4cqw] pt-[3.5cqw] ${dark(current.bg) ? "text-paper [--color-muted:#c9c1b4]" : "text-ink"}`}>
          <ol aria-hidden="true" className="flex gap-[1.2cqw]">
            {slides.map((sl, i) => (
              <li key={sl.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-current/30">
                <span
                  ref={(el) => {
                    fillRef.current[i] = el;
                  }}
                  className="block h-full origin-left bg-current"
                  style={{ transform: `scaleX(${i < index ? 1 : 0})` }}
                />
              </li>
            ))}
          </ol>
          <div className="mt-[2.5cqw] flex items-center justify-between gap-2 font-mono text-[3.2cqw]">
            <a href={`/${lang}/`} data-wrapped-close className="inline-flex min-h-11 min-w-11 items-center gap-2" aria-label={`${t.ui.close}: ${author}`}>
              <span aria-hidden="true" className="text-[5cqw] leading-none">×</span>
              {/* El nombre accesible incluye lo que se ve (el autor), como piden las pautas. */}
              <span className="tracking-[0.1em]">{author}</span>
            </a>
            <div className="flex items-center">
              <SoundToggle d={d} className="text-[3.2cqw]" />
              <button
                type="button"
                data-wrapped-pause
                aria-pressed={!playing}
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center"
                aria-label={playing ? t.ui.pause : t.ui.play}
              >
                <span aria-hidden="true" className="text-[4.4cqw]">
                  {playing ? "❚❚" : "▶"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Pie: anterior / siguiente, hashtag y usuario. */}
        <div className={`absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-[4cqw] pb-[4cqw] ${dark(current.bg) ? "text-paper" : "text-ink"}`}>
          <button type="button" data-wrapped-prev onClick={() => go(index - 1)} disabled={index === 0} aria-label={t.ui.prev} className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-current/40 disabled:cursor-default disabled:opacity-30">
            <span aria-hidden="true">←</span>
          </button>
          <div className="flex flex-col items-center gap-[1.5cqw]">
            <p className="rounded-full bg-paper px-[5cqw] py-[1.8cqw] font-[family-name:var(--font-display)] text-[4.2cqw] text-ink">{t.ui.hashtag}</p>
            <p className="font-mono text-[2.8cqw] opacity-80">{handle}</p>
          </div>
          <button type="button" data-wrapped-next onClick={() => go(index + 1)} disabled={index === n - 1} aria-label={t.ui.next} className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-current/40 disabled:cursor-default disabled:opacity-30">
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <p aria-live={playing ? "off" : "polite"} className="sr-only">
          {t.ui.slide(index + 1, n)}
        </p>
      </section>
    </div>
  );
}
