"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Flip, MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/motion";
import { contact, projects, stackGroups, stackUsage, type Dictionary, type Project } from "@/content/site";
import { Media } from "./Media";
import { NoteHead, Rehearsal, VoiceSign } from "./Score";
import { Polyphony } from "./Polyphony";
import { useMode } from "./mode";

function SectionHead({
  kicker,
  label,
  title,
  intro,
  id,
  hideIntroMobile = false,
}: {
  kicker: string;
  label: string;
  title: string;
  intro?: string;
  id: string;
  hideIntroMobile?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <Rehearsal mark={kicker} label={label} />
      <h2 id={id} className="text-4xl font-normal leading-tight xs:text-[2.625rem] sm:text-5xl lg:text-6xl lg:leading-none">
        {title}
      </h2>
      {intro ? <p data-lines className={`max-w-md text-base text-muted sm:text-lg sm:text-ink ${hideIntroMobile ? "hidden sm:block" : ""}`}>{intro}</p> : null}
    </div>
  );
}

const wrap = "mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-16";
const grid = "grid gap-6 sm:gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16";

export function Work({ d }: { d: Dictionary }) {
  const { mode } = useMode();
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  // Al cambiar de enfoque los proyectos se reordenan por relevancia: Flip los desliza a su sitio
  // en lugar de que salten. La foto del orden se toma justo antes del cambio (evento mode:before).
  useEffect(() => {
    const before = () => {
      if (!listRef.current || !window.matchMedia(MOTION_OK).matches) return;
      flipState.current = Flip.getState(listRef.current.children);
    };
    window.addEventListener("mode:before", before);
    return () => window.removeEventListener("mode:before", before);
  }, []);
  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state) return;
    Flip.from(state, { duration: 0.75, ease: "power3.inOut", stagger: 0.04, onComplete: () => ScrollTrigger.refresh() });
  }, [mode]);

  // Las imágenes se revelan con una cortina guiada por el scroll, como al pasar la página.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-work] [data-curtain]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top 92%", end: "top 55%", scrub: 0.5 } },
          );
          const img = el.querySelector("img, video");
          if (img) gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 92%", end: "top 40%", scrub: 0.5 } });
        });
      });
    },
    { scope: sectionRef },
  );

  const ordered = [...projects].sort((a, b) => {
    const ra = mode === "general" || a.modes.includes(mode) ? 0 : 1;
    const rb = mode === "general" || b.modes.includes(mode) ? 0 : 1;
    return ra - rb;
  });

  // Proyecto en pantalla: el que cruza una franja en el tercio superior de la ventana.
  const [inView, setInView] = useState<string | null>(null);
  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-work]");
    if (!items?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setInView((e.target as HTMLElement).dataset.work ?? null);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="trabajo" aria-labelledby="work-title" className="bar-double surface-panel section-y">
      <div className={`${wrap} ${grid}`}>
        {/* En escritorio la columna izquierda acompaña la lista: el título y un índice que marca el proyecto en pantalla. */}
        <div className="flex flex-col gap-8 lg:sticky lg:top-[calc(var(--header-h,4rem)+2.5rem)] lg:self-start">
          <SectionHead id="work-title" kicker={d.work.kicker} label={d.nav.section} title={d.work.title} intro={d.work.intro} hideIntroMobile />
          <WorkIndex d={d} order={ordered.map((p) => p.slug)} active={inView} />
        </div>
        <ol ref={listRef} className="rule-top">
          {ordered.map((p) => {
            const it = d.work.items[p.slug];
            const relevant = mode !== "general" && p.modes.includes(mode);
            const silent = mode !== "general" && !p.modes.includes(mode);
            return (
              <li key={p.slug} id={`trabajo-${p.slug}`} data-work={p.slug} data-silent={silent} className="group scroll-mt-24 rule-bottom grid gap-4 py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:py-8">
                {/* Al pasar el cursor la imagen se acerca un poco; la de YBank viaja a la página del caso. */}
                <div data-curtain className="overflow-hidden" style={p.links?.case ? { viewTransitionName: `case-${p.slug}` } : undefined}>
                  <Media
                    name={p.image}
                    loop={p.loop}
                    alt={it.alt}
                    sizes="(min-width: 768px) 30vw, 100vw"
                    className={`aspect-[16/9] transition-[filter,scale] duration-700 ease-out motion-safe:group-hover:scale-[1.035] md:aspect-[4/3] ${silent ? "grayscale-[0.85]" : ""}`}
                  />
                </div>
                <div className={`flex flex-col gap-2 sm:gap-3 ${relevant ? `border-l-[3px] ${mode === "qa" ? "border-verify" : "border-wine"} pl-3 sm:border-l-0 sm:pl-0` : ""}`}>
                  <p className="flex flex-wrap items-baseline gap-x-3 font-mono text-sm text-muted">
                    <span>{p.num}.</span>
                    <span>{it.period}</span>
                    <span className="basis-full text-xs sm:ml-auto sm:basis-auto">
                      <VoiceSign
                        voices={p.modes.map((m) => (m === "backend" ? "build" : "verify"))}
                        sounding={(v) => mode === "general" || (v === "build" ? mode === "backend" : mode === "qa")}
                        solo={d.work.solo}
                        ensemble={d.work.ensemble}
                      />
                    </span>
                  </p>
                  <h3 className={`flex flex-wrap items-baseline gap-x-2 text-2xl font-normal leading-tight transition-colors duration-300 sm:text-3xl lg:text-4xl ${silent ? "text-muted" : ""}`}>
                    <NoteHead on={!silent} tone={p.modes.length === 1 && p.modes[0] === "qa" ? "verify" : "wine"} className="self-center text-base sm:text-lg" />
                    {p.name}{" "}
                    {silent ? <span className="sr-only">({d.nav.silent})</span> : null}
                    <em className="mt-0.5 block text-base text-muted sm:mt-0 sm:inline sm:text-xl lg:text-2xl">
                      <span className="hidden sm:inline">— </span>
                      {it.role}
                    </em>
                  </h3>
                  {relevant ? <p className={`hidden font-mono text-xs uppercase tracking-[0.12em] sm:block ${mode === "qa" ? "text-verify" : "text-wine"}`}>{d.work.relevant}</p> : null}
                  <p data-summary className="max-w-[60ch] text-[0.9375rem] leading-relaxed md:text-base">
                    {it.summary}
                  </p>
                  {it.note ? (
                    <p className="text-sm italic text-muted md:text-base">{it.note}</p>
                  ) : null}
                  <ul className="flex flex-wrap gap-1.5 pt-1 md:hidden">
                    {p.stack.map((tech) => (
                      <li key={tech} className="bg-panel px-2.5 py-0.5 font-mono text-xs text-ink">
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <p className="hidden font-mono text-[0.8125rem] leading-relaxed text-muted md:block">{p.stack.join(" · ")}</p>
                  <ProjectLinks links={p.links} labels={d.work.links} external={d.work.external} />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** Índice de Trabajo (solo escritorio): número, nombre y rol de cada proyecto; resalta el que está en pantalla. */
function WorkIndex({ d, order, active }: { d: Dictionary; order: Project["slug"][]; active: string | null }) {
  const { mode } = useMode();
  return (
    <nav aria-label={d.work.indexLabel} data-work-index className="hidden lg:block">
      <ol className="rule-top">
        {order.map((slug) => {
          const p = projects.find((x) => x.slug === slug)!;
          const on = active === slug;
          const silent = mode !== "general" && !p.modes.includes(mode);
          return (
            <li key={slug} className="rule-bottom">
              <a
                href={`#trabajo-${slug}`}
                aria-current={on ? "true" : undefined}
                data-index-item={slug}
                className={`group grid min-h-14 grid-cols-[2.5rem_minmax(0,1fr)] items-baseline py-2.5 no-underline transition-colors duration-300 hover:text-wine ${on ? "text-wine" : silent ? "text-muted" : "text-ink"}`}
              >
                <span className="font-mono text-sm">{p.num}</span>
                <span>
                  <span className={`relative block text-xl leading-tight transition-transform duration-300 ${on ? "translate-x-1 italic" : "group-hover:translate-x-1"}`}>
                    {p.name}
                  </span>
                  <span className="block font-mono text-xs text-muted">{d.work.items[slug].role}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Fila de acciones del proyecto: solo las que tienen dirección. Las externas abren aparte. */
function ProjectLinks({
  links,
  labels,
  external,
}: {
  links?: { case?: string; repo?: string; demo?: string; report?: string };
  labels: { case: string; repo: string; demo: string; report: string };
  external: string;
}) {
  const items = (["case", "demo", "repo", "report"] as const).filter((k) => links?.[k]).map((k) => [k, links![k]!] as const);
  if (items.length === 0) return null;
  return (
    <ul data-project-links className="flex flex-wrap gap-x-6 gap-y-1 pt-1">
      {items.map(([k, href]) => {
        const out = /^https?:\/\//.test(href);
        return (
          <li key={k}>
            <a
              href={href}
              data-project-link={k}
              {...(out ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-wine underline underline-offset-4 hover:text-ink"
            >
              {labels[k]}
              {out ? (
                <>
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> ({external})</span>
                </>
              ) : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export { HowIWork } from "./HowIWork";

/** Signo de repetición (‖: … :‖) a los lados de las cuatro columnas. Decorativo. */
function RepeatSign({ side }: { side: "start" | "end" }) {
  const dots = (
    <span className="flex flex-col gap-3">
      <span className="h-[5px] w-[5px] rounded-full bg-ink" />
      <span className="h-[5px] w-[5px] rounded-full bg-ink" />
    </span>
  );
  return (
    <span aria-hidden="true" data-repeat-sign={side} className={`absolute inset-y-0 hidden items-center gap-[3px] lg:flex ${side === "start" ? "left-0" : "right-0 flex-row-reverse"}`}>
      <span className="h-full w-[4px] bg-ink" />
      <span className="h-full w-px bg-ink" />
      <span className="w-1" />
      {dots}
    </span>
  );
}

/** Voz de cada grupo del Stack: construir y datos suenan en vino; verificar y observar, en esmeralda. */
const stackVoice = (id: string) => (id === "verify" || id === "observe" ? "verify" : "wine");

/** Números romanos de los proyectos donde se usó una tecnología, enlazados a su ficha en Trabajo. */
function UsedIn({ tech, label }: { tech: string; label: string }) {
  const used = stackUsage[tech];
  if (!used?.length) return null;
  return (
    <span data-used-in={used.join(",")} className={`ml-2 inline-flex gap-1 font-mono text-[0.6875rem] text-muted`}>
      <span className="sr-only">({label} </span>
      {used.map((slug, i) => {
        const p = projects.find((x) => x.slug === slug)!;
        return (
          <a key={slug} href={`#trabajo-${slug}`} title={p.name} className="no-underline hover:text-wine hover:underline">
            <span aria-hidden="true">{p.num}</span>
            <span className="sr-only">
              {p.name}
              {i < used.length - 1 ? ", " : ""}
            </span>
          </a>
        );
      })}
      <span className="sr-only">)</span>
    </span>
  );
}

export function Stack({ d }: { d: Dictionary }) {
  const { mode } = useMode();
  const ordered = [...stackGroups].sort((a, b) => {
    const ra = mode === "general" || (a.modes as readonly string[]).includes(mode) ? 0 : 1;
    const rb = mode === "general" || (b.modes as readonly string[]).includes(mode) ? 0 : 1;
    return ra - rb;
  });
  const primary = mode === "general" ? ordered : ordered.filter((g) => (g.modes as readonly string[]).includes(mode));
  const rest = mode === "general" ? [] : ordered.filter((g) => !(g.modes as readonly string[]).includes(mode));
  const stackRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Escritorio: una sola pasada tenue de un cursor por las cuatro columnas; cada una se
      // enciende con suavidad al pasar. Es una referencia para leer, no un espectáculo.
      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
        const grid = stackRef.current?.querySelector<HTMLElement>("[data-stack-grid]");
        const head = grid?.querySelector<HTMLElement>("[data-stack-head]");
        if (!grid || !head) return;
        const cols = gsap.utils.toArray<HTMLElement>("[data-stack]", grid);
        const step = 0.28;
        const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 72%", once: true } });
        tl.set(head, { autoAlpha: 0.55, x: 0 }).to(head, { x: () => grid.clientWidth, duration: cols.length * step, ease: "power1.inOut" }, 0);
        cols.forEach((c, i) => {
          const at = i * step + 0.05;
          tl.from(c.querySelectorAll("li"), { opacity: 0, duration: 0.45, stagger: 0.02, ease: "power1.out" }, at);
          tl.fromTo(c.querySelector("dt > span"), { scale: 1.25 }, { scale: 1, duration: 0.5, ease: "power2.out" }, at);
        });
        tl.to(head, { autoAlpha: 0, duration: 0.35 }, ">-0.1");
      });
      // Tablet y móvil (sin columnas en fila): los grupos entran en secuencia.
      mm.add(`${MOTION_OK} and (max-width: 1023px)`, () => {
        gsap.utils.toArray<HTMLElement>("[data-stack], [data-stack-mobile]", stackRef.current).forEach((el) => {
          if (!el.offsetParent) return;
          gsap.from(el, { opacity: 0, duration: 0.5, ease: "power1.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });
      });
    },
    { scope: stackRef },
  );

  return (
    <section ref={stackRef} id="stack" aria-labelledby="stack-title" className="bar-double section-y scroll-mt-4">
      <div className={wrap}>
        <div className="flex flex-col gap-3 sm:gap-4">
          <Rehearsal mark={d.stack.kicker} label={d.nav.section} />
          <h2 id="stack-title" className="text-4xl font-normal leading-tight xs:text-[2.625rem] sm:text-5xl lg:text-6xl lg:leading-none">
            {d.stack.title}
          </h2>
        </div>

        <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-sm lg:hidden" data-repeat>
          <span className="sr-only">{d.stack.repeat}: </span>
          <span aria-hidden="true" className="font-serif text-lg tracking-tighter">‖:</span>
          {stackGroups.map((g, i) => {
            const silent = mode !== "general" && !(g.modes as readonly string[]).includes(mode);
            return (
              <span key={g.id} className={`transition-colors duration-300 ${silent ? "text-muted" : "text-ink"}`}>
                {d.stack.groups[g.id]}
                {i < stackGroups.length - 1 ? <span aria-hidden="true" className="pl-2 text-ink">|</span> : null}
              </span>
            );
          })}
          <span aria-hidden="true" className="font-serif text-lg tracking-tighter">:‖</span>
        </p>

        <div className="rule-top mt-6 sm:hidden">
          {primary.map((g) => (
            <div key={g.id} data-stack-mobile className="rule-bottom py-4">
              <p className="flex items-baseline gap-2 text-xl italic">
                <NoteHead on tone={stackVoice(g.id)} className="self-center text-base" />
                {d.stack.groups[g.id]}
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5 font-mono text-xs">
                {[...g.items].sort((a, b) => Number(!stackUsage[a]?.length) - Number(!stackUsage[b]?.length)).map((it) => (
                  <li key={it} data-evidence={Boolean(stackUsage[it]?.length)} className={`bg-panel px-2.5 py-1 ${stackUsage[it]?.length ? "text-ink" : "text-muted"}`}>
                    {it}
                    <UsedIn tech={it} label={d.stack.usedIn} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {rest.length > 0 ? (
            <details className="group rule-bottom">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between py-3 font-mono text-xs uppercase tracking-[0.12em] text-ink">
                <span>{d.stack.other}</span>
                <span aria-hidden="true" className="text-wine transition-transform group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <div className="flex flex-col gap-4 pb-4">
                {rest.map((g) => (
                  <div key={g.id}>
                    <p className="flex items-baseline gap-2 text-lg italic text-muted">
                      <NoteHead on={false} className="self-center text-base" />
                      {d.stack.groups[g.id]}
                      <span className="sr-only">({d.nav.silent})</span>
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-1.5 font-mono text-xs text-muted">
                      {g.items.map((it) => (
                        <li key={it} className="bg-panel px-2.5 py-1">
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          ) : null}
        </div>

        <div data-stack-grid className="relative mt-10 hidden sm:block lg:border-y lg:border-ink lg:px-7">
          <span aria-hidden="true" data-stack-head className="pointer-events-none invisible absolute inset-y-0 left-0 z-10 w-px bg-wine opacity-0" />
          <RepeatSign side="start" />
          <RepeatSign side="end" />
        <dl className="rule-top gap-x-10 sm:grid sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-0 lg:border-t-0">
          {(mode === "general" ? ordered : stackGroups).map((g, i) => {
            const silent = mode !== "general" && !(g.modes as readonly string[]).includes(mode);
            return (
              <div key={g.id} data-stack={g.id} data-silent={silent} className={`rule-bottom py-6 transition-colors duration-300 lg:border-b-0 lg:px-6 ${i > 0 ? "lg:border-l lg:border-ink" : ""} ${stackVoice(g.id) === "verify" ? "bg-verify-soft" : "bg-wine-soft"}`} data-voice={stackVoice(g.id)}>
                <dt className={`flex items-baseline gap-2 text-2xl italic transition-colors duration-300 ${silent ? "text-muted" : ""}`}>
                  <NoteHead on={!silent} tone={stackVoice(g.id)} className="self-center text-lg" />
                  {d.stack.groups[g.id]}
                  {silent ? <span className="sr-only">({d.nav.silent})</span> : null}
                </dt>
                <dd className="mt-4">
                  <ul className={`flex flex-wrap gap-1.5 font-mono text-sm transition-colors duration-300 lg:flex-col lg:gap-1.5 ${silent ? "text-muted" : "text-ink"}`}>
                    {[...g.items].sort((a, b) => Number(!stackUsage[a]?.length) - Number(!stackUsage[b]?.length)).map((it) => (
                      <li key={it} data-evidence={Boolean(stackUsage[it]?.length)} className={`bg-panel px-2.5 py-1 lg:bg-transparent lg:p-0 ${!silent && !stackUsage[it]?.length ? "text-muted" : ""}`}>
                        {it}
                        <UsedIn tech={it} label={d.stack.usedIn} />
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            );
          })}
        </dl>
        </div>
        <p data-stack-legend className="mt-4 font-mono text-xs text-muted">{d.stack.legend}</p>
      </div>
    </section>
  );
}

export function About({ d, now }: { d: Dictionary; now: string }) {
  return (
    <section id="sobre-mi" aria-labelledby="about-title" className="bar-double section-y">
      <div className={`${wrap} ${grid}`}>
        <div className="flex flex-col gap-5 sm:gap-8 lg:sticky lg:top-[calc(var(--header-h,4rem)+2.5rem)] lg:self-start">
          <SectionHead id="about-title" kicker={d.about.kicker} label={d.nav.section} title={d.about.title} />
          <Media name="retrato" ratio={1150 / 1600} alt={d.about.alt} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 18rem" className="aspect-[23/32] w-full max-w-[18rem] border-l-[6px] border-wine md:max-w-none" />
        </div>
        <div className="flex flex-col gap-6 sm:gap-12">
          <div className="flex max-w-[60ch] flex-col gap-3 text-base leading-relaxed sm:gap-4 sm:text-xl lg:text-2xl">
            {d.about.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>


          <Polyphony d={d} now={now} />

          <div className="flex flex-col md:hidden">
            <details className="group rule-top rule-bottom">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between py-3 font-mono text-xs uppercase tracking-[0.12em] text-ink">
                <span>{d.about.eduTitle}</span>
                <span aria-hidden="true" className="text-wine transition-transform group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <ul className="pb-4">
                {d.about.edu.map((e) => (
                  <li key={e} className="rule-top py-2.5 text-sm">
                    {e}
                  </li>
                ))}
              </ul>
            </details>
          </div>

          {/* La trayectoria se ve una sola vez (en la figura de arriba); esta lista es su texto para lectores de pantalla. */}
          <div className="sr-only">
            <h3>{d.about.timelineTitle}</h3>
            <ol data-timeline>
              {d.about.timeline.map((t) => (
                <li key={t.when + t.what}>
                  {t.when}: {t.what}, {t.where}
                </li>
              ))}
            </ol>
          </div>
          <div className="hidden md:block">
            <h3 className="kicker mb-3">{d.about.eduTitle}</h3>
            <ul className="rule-top">
              {d.about.edu.map((e) => (
                <li key={e} className="rule-bottom py-3">
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Evita que un compuesto con guion ("back-end") se parta al final de una línea. */
function keepCompoundsWhole(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** Copiar el correo: sirve aunque el visitante no tenga un cliente de correo configurado. */
function CopyEmail({ email, label, done }: { email: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(t);
  }, [copied]);
  return (
    <p className="flex items-center gap-3 font-mono text-sm">
      <button
        type="button"
        data-copy-email
        onClick={() => {
          void navigator.clipboard?.writeText(email).then(() => setCopied(true));
        }}
        className="inline-flex min-h-11 w-fit cursor-pointer items-center border border-paper px-3 hover:bg-paper hover:text-wine"
      >
        {label}
      </button>
      <span role="status" aria-live="polite" data-copy-status>
        {copied ? `✓ ${done}` : ""}
      </span>
    </p>
  );
}

export function Contact({ d }: { d: Dictionary }) {
  // La barra final se traza al llegar a la Coda.
  const finalRef = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(finalRef.current, {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.1,
        ease: "power2.inOut",
        scrollTrigger: { trigger: finalRef.current, start: "top 95%", once: true },
      });
    });
  });
  const { mode } = useMode();
  const cvs = (
    mode === "backend"
      ? [{ href: contact.cv.backend, label: d.contact.cv }]
      : mode === "qa"
        ? [{ href: contact.cv.qa, label: d.contact.cv }]
        : [
            { href: contact.cv.backend, label: d.contact.cvBackend },
            { href: contact.cv.qa, label: d.contact.cvQa },
          ]
  ).filter((c) => Boolean(c.href));
  return (
    <footer id="contacto" aria-labelledby="contact-title" className="rule-top section-y bg-wine text-paper">
      <div className={`${wrap} ${grid}`}>
        <div className="flex flex-col gap-3 sm:gap-4">
          <p className="font-mono text-[0.8125rem] uppercase tracking-[0.12em] text-panel">{d.contact.kicker}</p>
          <h2 id="contact-title" className="text-4xl font-normal leading-tight xs:text-[2.625rem] sm:text-5xl lg:text-6xl lg:leading-none">
            {d.contact.title}
          </h2>
        </div>
        <div className="flex flex-col gap-7 sm:gap-10">
          <p data-lines className="max-w-[40ch] text-xl leading-snug sm:text-2xl lg:text-3xl">{keepCompoundsWhole(d.contact.body)}</p>
          {contact.email ? (
            <div className="flex flex-col gap-3">
              <a href={`mailto:${contact.email}`} className="w-fit break-all text-xl italic underline decoration-1 underline-offset-[6px] hover:text-panel sm:text-3xl lg:text-4xl">
                {contact.email}
              </a>
              <CopyEmail email={contact.email} label={d.contact.copy} done={d.contact.copied} />
            </div>
          ) : null}
          <ul className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-sm">
            {contact.github ? (
              <li>
                <a href={contact.github} className="inline-block py-3 underline underline-offset-4" rel="me">
                  GitHub
                </a>
              </li>
            ) : null}
            {contact.linkedin ? (
              <li>
                <a href={contact.linkedin} className="inline-block py-3 underline underline-offset-4" rel="me">
                  LinkedIn
                </a>
              </li>
            ) : null}
            {cvs.map((c) => (
              <li key={c.href}>
                <a href={c.href} download className="inline-block py-3 underline underline-offset-4">
                  {c.label} ↓
                </a>
              </li>
            ))}
          </ul>
          <p className="font-mono text-xs text-panel">{d.contact.footer}</p>
          <p className="font-mono text-xs text-panel">
            <a href="https://creativecommons.org/licenses/by/3.0/" className="underline decoration-1 underline-offset-4 hover:text-paper">
              {d.contact.soundCredit}
            </a>
          </p>
        </div>
      </div>
      <div className={`${wrap} mt-12 sm:mt-16`}>
        <span ref={finalRef} aria-hidden="true" data-bar="final" className="bar-final text-panel" />
        <p className="mt-3 flex justify-end font-mono text-sm">
          <a href="#top" data-dc onClick={() => window.dispatchEvent(new Event("score:dc"))} className="inline-flex min-h-11 items-center gap-2 underline decoration-1 underline-offset-4 hover:text-panel">
            {d.contact.dc} <span aria-hidden="true">↑</span>
          </a>
        </p>
      </div>
    </footer>
  );
}
