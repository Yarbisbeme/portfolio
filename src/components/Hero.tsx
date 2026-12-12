"use client";

import { playNote, playPhrase, setSoundEnabled, soundEnabled, staffPitch, useSoundEnabled } from "@/lib/sound";
import { HELLO, MODE_PHRASE } from "@/lib/music";
import { SpeakerGlyph } from "./VoiceSwitch";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { MOTION_OK, afterFonts, gsap, revealPage, useGSAP } from "@/lib/motion";
import { projects, staves, type Dictionary, type Mode } from "@/content/site";
import { ContactLinks } from "./ContactLinks";
import { Media } from "./Media";
import { modes, useMode } from "./mode";

type Note = { t: string; short?: string; y: number; desktopOnly?: boolean };

/**
 * Un pentagrama. Cada nota es un botón: al tocarla/enfocarla se marcan los proyectos que la usan.
 * `isOn(nota)` decide si suena (vino) o queda en silencio (gris).
 */
function Staff({
  label,
  notes,
  isOn,
  onNote,
  usedInLabel,
}: {
  label: string;
  notes: Note[];
  isOn: (t: string) => boolean;
  onNote: (t: string | null) => void;
  usedInLabel: (t: string) => string;
}) {
  return (
    <div className="relative h-[calc(var(--gap)*4+1px)]">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} aria-hidden="true" data-staff-line className="absolute inset-x-0 h-px bg-ink" style={{ top: `calc(var(--gap) * ${i})` }} />
      ))}
      <ul aria-label={label} data-staff={label.toLowerCase()} className="absolute inset-x-0 top-0 flex justify-between px-1 sm:px-4">
        {notes.map((n, i) => {
          const on = isOn(n.t);
          // min-w-0: las notas pueden acercarse si falta ancho (están a distinta altura, no chocan).
          // La última se alinea al final para que su etiqueta nunca salga del pentagrama.
          const last = notes.slice(i + 1).every((m) => m.desktopOnly);
          const lastAll = i === notes.length - 1;
          const show = n.desktopOnly ? "hidden md:flex" : "flex";
          const align = lastAll ? "justify-end" : last ? "justify-end md:justify-start" : "";
          return (
            <li key={n.t} className={`min-w-0 ${show} ${align}`} style={{ marginTop: `calc(var(--gap) * ${n.y / 2} - 0.75em)` }}>
              <button
                type="button"
                data-note={n.t}
                data-y={n.y}
                data-sounding={on}
                aria-label={n.short ? `${n.short} · ${usedInLabel(n.t)}` : usedInLabel(n.t)}
                onMouseEnter={() => onNote(n.t)}
                onMouseLeave={() => onNote(null)}
                onFocus={() => onNote(n.t)}
                onBlur={() => onNote(null)}
                onClick={() => {
                  if (soundEnabled()) playNote(staffPitch(label.toLowerCase() === "verify" ? "verify" : "build", n.y));
                }}
                className={`flex h-[1.5em] cursor-default items-center gap-[0.4em] whitespace-nowrap font-mono text-xs leading-none transition-colors duration-300 xs:text-[0.8125rem] sm:text-sm xl:text-base ${on ? "text-ink" : "text-muted"}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-[0.68em] w-[0.92em] shrink-0 -rotate-[20deg] rounded-[50%] transition-colors duration-300 ${on ? (label.toLowerCase() === "verify" ? "bg-verify" : "bg-wine") : "bg-rest"}`}
                />
                <span className="bg-paper px-[0.2em]">
                  {n.short ? (
                    <>
                      {/* Nombre corto donde el pentagrama es estrecho: móvil y portátil pequeño (lg). */}
                      <span className="md:hidden lg:inline xl:hidden">{n.short}</span>
                      <span className="hidden md:inline lg:hidden xl:inline">{n.t}</span>
                    </>
                  ) : (
                    n.t
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Hero({ d }: { d: Dictionary }) {
  const { mode, setMode } = useMode();
  const [active, setActive] = useState(0);
  const [focusProject, setFocusProject] = useState<number | null>(null);
  const [focusNote, setFocusNote] = useState<string | null>(null);

  const buildOn = mode !== "qa";
  const verifyOn = mode !== "backend";
  const buildSet = new Set(staves.build.map((n) => n.t));

  // Si hay un proyecto enfocado, suenan solo sus notas; si no, manda el enfoque elegido.
  const lit = focusProject !== null ? new Set(projects[focusProject].notes) : null;
  const isOn = (t: string) => (lit ? lit.has(t) : buildSet.has(t) ? buildOn : verifyOn);
  const projectsUsing = (t: string) => projects.filter((p) => p.notes.includes(t)).map((p) => p.name);
  const usedInLabel = (t: string) => `${t} — ${d.hero.usedIn}: ${projectsUsing(t).join(", ") || "—"}`;

  // ── Movimiento ──────────────────────────────────────────────────────────
  const heroRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const heads = useRef<{ x: number; el: HTMLElement; staff: "build" | "verify"; y: number }[]>([]);
  const lastX = useRef<number | null>(null);
  const firstMode = useRef(true);

  // Entrada: el titular por palabras, las líneas se trazan, la llave se dibuja y las notas caen
  // en su sitio de izquierda a derecha, como si se tocara la frase.
  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => revealPage());
      mm.add(MOTION_OK, () => {
        const root = heroRef.current;
        if (!root) return;
        const q = gsap.utils.selector(root);
        document.documentElement.dataset.intro = "running";
        let started = false;
        const run = contextSafe!(() => {
          if (started) return;
          started = true;
          const notes = (q("[data-grand-staff] [data-note]") as HTMLElement[])
            .filter((n) => n.offsetParent)
            .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
          const tl = gsap.timeline({
            defaults: { ease: "power3.out" },
            onComplete: () => {
              document.documentElement.dataset.intro = "done";
            },
          });
          // El titular ya está pintado (es lo primero que se lee): la entrada empieza por el pentagrama.
          tl.from(q("[data-staff-line]"), { scaleX: 0, transformOrigin: "left center", duration: 0.7, stagger: 0.035, ease: "power2.inOut" })
            .from(q("[data-brace] path"), { drawSVG: "50% 50%", duration: 0.55, ease: "power2.inOut" }, "<")
            .from(q("[data-voice-name]"), { opacity: 0, x: -10, duration: 0.4, stagger: 0.1 }, "<0.15")
            .from(notes, { y: -22, opacity: 0, duration: 0.5, stagger: 0.045, ease: "back.out(2.2)" }, "-=0.35")
            .from(q("[data-intro=selector]"), { opacity: 0, y: 12, duration: 0.45 }, "-=0.35")
            .from(q("[data-intro=foot]"), { opacity: 0, duration: 0.45 }, "<0.15");
          revealPage();
        });
        afterFonts(run);
        const t = window.setTimeout(run, 600);
        return () => window.clearTimeout(t);
      });
    },
    { scope: heroRef },
  );

  // Al cambiar de enfoque: la voz que suena da un golpe de acorde; la que calla baja y se apaga.
  useGSAP(
    () => {
      if (firstMode.current) {
        firstMode.current = false;
        return;
      }
      if (!window.matchMedia(MOTION_OK).matches || !heroRef.current) return;
      const q = gsap.utils.selector(heroRef.current);
      const on = q('[data-grand-staff] [data-note][data-sounding="true"] > span:first-child');
      const off = q('[data-grand-staff] [data-note][data-sounding="false"] > span:first-child');
      gsap.fromTo(on, { scale: 1.6 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.45)", stagger: 0.025, overwrite: "auto" });
      gsap.fromTo(off, { y: 5 }, { y: 0, duration: 0.6, ease: "power2.out", overwrite: "auto" });
    },
    { dependencies: [mode], scope: heroRef },
  );

  // Cursor de reproducción: una línea vino sigue al puntero sobre el pentagrama y enciende las
  // notas que cruza (y las toca, si el sonido está activado).
  const measureHeads = () => {
    const box = boxRef.current!.getBoundingClientRect();
    heads.current = (Array.from(boxRef.current!.querySelectorAll("[data-note]")) as HTMLElement[])
      .filter((b) => b.offsetParent)
      .map((b) => {
        const head = b.firstElementChild as HTMLElement;
        const r = head.getBoundingClientRect();
        const staff = b.closest("[data-staff]")?.getAttribute("data-staff") === "verify" ? "verify" : "build";
        return { x: r.left + r.width / 2 - box.left, el: head, staff, y: Number(b.dataset.y ?? 4) };
      });
    return box;
  };
  const strike = (h: { el: HTMLElement; staff: "build" | "verify"; y: number }) => {
    gsap.fromTo(h.el, { scale: 1.9 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.4)", overwrite: "auto" });
    if (soundEnabled()) playNote(staffPitch(h.staff, h.y), { dur: 1.5, vel: h.staff === "verify" ? 0.5 : 0.55 });
  };

  // D.C. (da capo): al volver al inicio desde la Coda, el cursor recorre el pentagrama al revés.
  useEffect(() => {
    const rewind = () => {
      if (!boxRef.current || !cursorRef.current) return;
      const box = measureHeads();
      const proxy = { x: box.width };
      let prev = box.width;
      gsap.set(cursorRef.current, { x: box.width, autoAlpha: 1 });
      gsap.to(proxy, {
        x: 0,
        duration: 1.3,
        ease: "power1.inOut",
        onUpdate: () => {
          gsap.set(cursorRef.current, { x: proxy.x });
          for (const h of heads.current) if (prev > h.x && proxy.x <= h.x) strike(h);
          prev = proxy.x;
        },
        onComplete: () => {
          gsap.to(cursorRef.current, { autoAlpha: 0, duration: 0.3 });
        },
      });
    };
    const onDc = () => {
      if (!window.matchMedia(MOTION_OK).matches) return;
      const t0 = performance.now();
      const wait = () => {
        if (window.scrollY < 40) window.setTimeout(rewind, 150);
        else if (performance.now() - t0 < 4000) window.requestAnimationFrame(wait);
      };
      window.requestAnimationFrame(wait);
    };
    window.addEventListener("score:dc", onDc);
    return () => window.removeEventListener("score:dc", onDc);
  }, []);

  const onStaffEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (!window.matchMedia(MOTION_OK).matches || !boxRef.current) return;
    const box = measureHeads();
    lastX.current = e.clientX - box.left;
    gsap.set(cursorRef.current, { x: lastX.current });
    gsap.to(cursorRef.current, { autoAlpha: 1, duration: 0.2 });
  };
  const onStaffMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!boxRef.current || lastX.current === null) return;
    const x = e.clientX - boxRef.current.getBoundingClientRect().left;
    gsap.to(cursorRef.current, { x, duration: 0.12, ease: "power2.out", overwrite: "auto" });
    const prev = lastX.current;
    for (const h of heads.current) {
      if ((prev < h.x && x >= h.x) || (prev > h.x && x <= h.x)) strike(h);
    }
    lastX.current = x;
  };
  const onStaffLeave = () => {
    lastX.current = null;
    gsap.to(cursorRef.current, { autoAlpha: 0, duration: 0.3 });
  };

  const pick = (i: number) => {
    setActive(i);
    setFocusProject(i);
  };
  const current = projects[active];

  return (
    <section ref={heroRef} data-hero aria-labelledby="hero-title" className="mx-auto flex max-w-[90rem] flex-col px-5 pt-5 sm:px-8 sm:pt-8 lg:block lg:min-h-0 lg:px-16 lg:pt-12">
      <div className="grid gap-8 pb-4 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-16 lg:pb-12">
        <div className="flex flex-col gap-7 py-1 sm:gap-8 lg:gap-10 lg:py-0">
          <div data-hero-static className="flex flex-col gap-3 sm:gap-6">
            <p data-intro="kicker" className="kicker">
              <span className="sm:hidden">{d.hero.eyebrowShort}</span>
              <span className="hidden sm:inline">{d.hero.eyebrow}</span>
            </p>
            <h1 id="hero-title" className="text-[2.875rem] font-normal leading-[1.01] tracking-[-0.02em] xs:text-[3.375rem] sm:text-6xl lg:text-[3.25rem] xl:text-[4.375rem] 2xl:text-[4.75rem]">
              {d.hero.line1}
              <br />
              <em className="text-wine">{d.hero.line2}</em>
            </h1>
          </div>

          {/* En pantallas estrechas el nombre de cada voz se abrevia (B. / V.), como en los sistemas
              siguientes de una partitura: así las notas caben sin desbordar. */}
          <figure data-grand-staff className="m-0 flex gap-2 [--gap:13px] xs:gap-3 xs:[--gap:14px] sm:gap-4 lg:[--gap:15px]" aria-label={d.hero.staffLabel}>
            <div className="flex w-7 shrink-0 flex-col justify-between py-1 xs:w-20 sm:w-24 xl:w-28">
              {[
                { name: "Build", on: buildOn },
                { name: "Verify", on: verifyOn },
              ].map((v) => (
                <span key={v.name} data-voice-name className={`text-xl italic transition-colors duration-300 xs:text-2xl ${lit ? "text-ink" : v.on ? "text-ink" : "text-muted"}`}>
                  <span aria-hidden="true" className="xs:hidden">
                    {v.name[0]}.
                  </span>
                  <span className="sr-only xs:not-sr-only">{v.name}</span>
                </span>
              ))}
            </div>
            <div aria-hidden="true" data-brace className="relative w-5 shrink-0 self-stretch">
              <svg viewBox="0 0 22 150" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 2C8 4 12 30 11 60C10 70 6 74 2 75C6 76 10 80 11 90C12 120 8 146 20 148" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <div
              ref={boxRef}
              onPointerEnter={onStaffEnter}
              onPointerMove={onStaffMove}
              onPointerLeave={onStaffLeave}
              className="relative flex min-w-0 flex-1 touch-pan-y flex-col gap-[calc(var(--gap)*3.1)] pb-1.5 sm:gap-[calc(var(--gap)*3.5)] sm:pb-2"
            >
              <span ref={cursorRef} aria-hidden="true" data-staff-cursor className="pointer-events-none invisible absolute -bottom-2 -top-2 left-0 z-10 w-[2px] -translate-x-1/2 bg-wine opacity-0" />
              <Staff label="Build" notes={staves.build} isOn={isOn} onNote={setFocusNote} usedInLabel={usedInLabel} />
              <Staff label="Verify" notes={staves.verify} isOn={isOn} onNote={setFocusNote} usedInLabel={usedInLabel} />
            </div>
          </figure>
          <SoundHint d={d} />

          <div data-intro="selector" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <span id="listen-label" className="sr-only sm:not-sr-only sm:kicker">{d.hero.listen}</span>
            <div role="group" aria-labelledby="listen-label" className="grid grid-cols-3 rule-top rule-bottom sm:flex">
              {modes.map((m: Mode, i) => {
                const on = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={on}
                    data-mode={m}
                    onClick={() => {
                      setMode(m);
                      if (soundEnabled()) playPhrase(MODE_PHRASE[m]);
                    }}
                    className={`min-h-[52px] cursor-pointer px-3 text-lg transition-colors xs:text-xl sm:px-7 ${i < 2 ? "border-r border-ink" : ""} ${on ? `italic ${m === "qa" ? "text-verify" : "text-wine"} underline decoration-1 underline-offset-[6px]` : "text-ink hover:text-wine"}`}
                  >
                    {d.hero.modes[m]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* En pantallas sin la vista del proyecto, un paso directo a Trabajo. */}
          <a
            href="#trabajo"
            data-see-work
            className="inline-flex min-h-11 items-center self-start font-mono text-sm text-ink underline decoration-wine decoration-1 underline-offset-4 hover:text-wine lg:hidden"
          >
            {d.hero.seeWork} ↓
          </a>
        </div>

        {/* La vista del proyecto se pinta desde el inicio, igual que el titular: es la prueba de trabajo
            de la primera pantalla y no debe esperar a la entrada del pentagrama. */}
        <aside data-hero-static data-intro="aside" aria-label={d.hero.preview} className="hidden flex-col gap-5 lg:flex">
          <figure className="m-0 flex flex-col gap-2">
            <div data-preview className="relative aspect-[4/3] overflow-hidden border-l-[6px] border-wine bg-panel">
              {projects.map((p, i) => {
                const shown = i === active;
                return (
                  <div
                    key={p.slug}
                    aria-hidden={!shown}
                    data-shown={shown}
                    className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${shown ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"}`}
                  >
                    <Media
                      name={p.heroImage ?? p.image}
                      loop={p.loop}
                      play={shown}
                      alt={shown ? (p.heroImage && d.work.items[p.slug].heroAlt) || d.work.items[p.slug].alt : ""}
                      priority={i === 0}
                      sizes="(min-width: 1024px) 30vw, 100vw"
                      className="h-full w-full"
                    />
                  </div>
                );
              })}
            </div>
            <figcaption className="flex items-baseline justify-between gap-4 font-mono text-xs text-muted">
              <span>
                {current.num} · {current.name} — {d.work.items[current.slug].period}
              </span>
              <a href={`#trabajo-${current.slug}`} className="inline-flex min-h-11 items-center text-ink underline decoration-1 underline-offset-4 hover:text-wine">
                {d.hero.seeCase} →
              </a>
            </figcaption>
          </figure>
          <nav aria-label={d.nav.work} className="rule-top" onMouseLeave={() => setFocusProject(null)}>
            <ul>
              {projects.map((p, i) => {
                const relevant = mode === "general" || p.modes.includes(mode);
                const isActive = i === active;
                const usesNote = focusNote !== null && p.notes.includes(focusNote);
                return (
                  <li key={p.slug} className="rule-bottom">
                    <button
                      type="button"
                      aria-current={isActive ? "true" : undefined}
                      data-project={p.slug}
                      data-marked={usesNote}
                      onClick={() => pick(i)}
                      onMouseEnter={() => pick(i)}
                      onFocus={() => pick(i)}
                      onBlur={() => setFocusProject(null)}
                      className={`grid min-h-[60px] w-full cursor-pointer grid-cols-[2.5rem_minmax(0,1fr)] py-2 text-left transition-colors ${relevant || usesNote ? "text-ink" : "text-muted"}`}
                    >
                      <span className={`pt-1 font-mono text-sm ${usesNote ? "text-wine" : ""}`}>{p.num}</span>
                      <span>
                        <span
                          className={`block text-[1.375rem] leading-tight decoration-wine decoration-1 underline-offset-[5px] ${isActive ? "italic text-wine" : ""} ${usesNote ? "underline" : ""}`}
                        >
                          {p.name}
                        </span>
                        <span className="block font-mono text-xs text-muted">{d.work.items[p.slug].role}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
      </div>
      <div data-intro="foot">
        <ContactLinks d={d} className="rule-top py-3 sm:py-2" />
      </div>
    </section>
  );
}

/**
 * Invitación junto al pentagrama, solo con ratón (en táctil no hay cursor que lo recorra):
 * en silencio ofrece encender el sonido; con sonido, explica cómo tocarlo.
 */
function SoundHint({ d }: { d: Dictionary }) {
  const on = useSoundEnabled();
  return (
    <p data-sound-hint className="-mt-3 hidden min-h-11 items-center gap-3 font-mono text-xs text-muted pointer-fine:lg:flex">
      <SpeakerGlyph on={on} className={on ? "text-wine" : ""} />
      {on ? (
        <span>{d.hero.playHint}</span>
      ) : (
        <>
          <span>{d.hero.soundHint}</span>
          <button
            type="button"
            onClick={() => {
              setSoundEnabled(true);
              playPhrase(HELLO);
            }}
            className="inline-flex min-h-11 cursor-pointer items-center text-ink underline decoration-wine decoration-1 underline-offset-4 hover:text-wine"
          >
            {d.nav.soundCta} →
          </button>
        </>
      )}
    </p>
  );
}
