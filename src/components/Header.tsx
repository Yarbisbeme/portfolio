"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig, type Dictionary, type Locale } from "@/content/site";
import { SoundToggle, VoiceSwitch, VoicesGlyph } from "./VoiceSwitch";

export function Header({ d, lang }: { d: Dictionary; lang: Locale }) {
  const [open, setOpen] = useState(false);
  const [extrasOpen, setExtrasOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const extrasRef = useRef<HTMLDivElement>(null);
  // Cuatro anclas de la partitura; las páginas aparte van en «Extras» (y todas en el menú móvil).
  const anchors = [
    [`/${lang}/#trabajo`, d.nav.work],
    [`/${lang}/#como-trabajo`, d.nav.how],
    [`/${lang}/#sobre-mi`, d.nav.about],
    [`/${lang}/#contacto`, d.nav.contact],
  ] as const;
  const extras = [
    [`/${lang}/automation/`, d.nav.automation],
    [`/${lang}/dev/`, d.nav.code],
    [`/${lang}/wrapped/`, d.nav.wrapped],
  ] as const;
  const links = [...anchors.slice(0, 3), ...extras, anchors[3]] as const;

  // El header queda fijo arriba: el alto de su barra (sin el menú abierto) en --header-h deja sitio a lo que también se fija (p. ej. «Cómo trabajo»).
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const root = document.documentElement;
    const set = () => root.style.setProperty("--header-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--header-h");
    };
  }, []);

  useEffect(() => {
    if (!extrasOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExtrasOpen(false);
        extrasRef.current?.querySelector("button")?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!extrasRef.current?.contains(e.target as Node)) setExtrasOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [extrasOpen]);

  return (
    <>
      {/* Ancla del da capo fuera del header: un elemento fijo no sirve de destino para volver arriba. */}
      <div id="top" aria-hidden="true" className="h-0" />
      <header data-site-header className="rule-bottom sticky top-0 z-40 bg-paper font-mono text-sm tracking-[0.03em]">
        <div ref={barRef} className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-5 py-1.5 sm:px-8 lg:px-16 lg:py-3">
          <a href={`/${lang}/`} className="py-3 font-medium no-underline">
            {siteConfig.authorName}
          </a>
          <nav aria-label={d.nav.main} className="hidden lg:block">
            <ul className="flex items-center gap-6 xl:gap-9">
              {anchors.map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="inline-block py-3 no-underline hover:text-wine">
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <div ref={extrasRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={extrasOpen}
                    aria-controls="menu-extras"
                    data-extras
                    onClick={() => setExtrasOpen((v) => !v)}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 py-3 hover:text-wine"
                  >
                    {d.nav.extras}
                    <svg aria-hidden="true" width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.4" className={extrasOpen ? "rotate-180" : ""}>
                      <path d="M1 1l4 4 4-4" />
                    </svg>
                  </button>
                  <ul id="menu-extras" hidden={!extrasOpen} className="absolute right-0 top-full z-50 min-w-56 border border-ink bg-paper py-1 shadow-[4px_4px_0_0_var(--color-ink)]">
                    {extras.map(([href, label]) => (
                      <li key={href}>
                        <a href={href} onClick={() => setExtrasOpen(false)} className="block px-4 py-3 no-underline hover:bg-ink hover:text-paper">
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            </ul>
          </nav>
          <div className="flex items-center gap-1">
            <div className="mr-2 hidden items-center gap-3 lg:flex">
              <SoundToggle d={d} variant="pill" />
            </div>
            {/* El idioma ya se elige solo según el navegador: en móvil su sitio en la barra es para el sonido
                y el cambio de idioma pasa al menú. */}
            <SoundToggle d={d} variant="icon" className="lg:hidden" />
            <LangLink lang={lang} className="hidden min-h-11 min-w-11 items-center justify-center border border-ink px-2 no-underline hover:bg-ink hover:text-paper lg:inline-flex">
              {d.langSwitch.short}
              <span className="sr-only"> — {d.langSwitch.label}</span>
            </LangLink>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="menu-movil"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 pl-1 lg:hidden"
            >
              <VoicesGlyph className="text-ink lg:hidden" />
              <span className="sr-only">{open ? d.nav.close : d.nav.menu}</span>
              <svg aria-hidden="true" width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                {open ? <path d="M4 0l14 14M18 0L4 14" /> : <path d="M0 1h22M0 7h22M0 13h22" />}
              </svg>
            </button>
          </div>
        </div>
        {open ? (
          <nav id="menu-movil" aria-label={d.nav.main} className="rule-top max-h-[calc(100svh-var(--header-h,4rem))] overflow-y-auto lg:hidden">
            <div className="mx-auto max-w-[90rem] px-5 pt-4 sm:px-8 lg:hidden">
              <VoiceSwitch d={d} variant="full" />
            </div>
            <ul className="mx-auto max-w-[90rem] px-5 sm:px-8">
              {links.map(([href, label]) => (
                <li key={href} className="rule-bottom last:border-b-0">
                  <a href={href} onClick={() => setOpen(false)} className="block py-4 font-serif text-2xl no-underline">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="rule-top mx-auto max-w-[90rem] px-5 py-3 sm:px-8 lg:hidden">
              <LangLink lang={lang} className="inline-flex min-h-11 items-center gap-3 font-mono text-sm no-underline hover:text-wine">
                <span aria-hidden="true" className="inline-flex min-h-8 min-w-8 items-center justify-center border border-ink px-1.5 text-xs">
                  {d.langSwitch.short}
                </span>
                {d.langSwitch.label}
              </LangLink>
            </div>
          </nav>
        ) : null}
      </header>
    </>
  );
}

/** Cambia de idioma conservando la ruta, el enfoque (?enfoque=…) y la sección. */
function LangLink({ lang, className, children }: { lang: Locale; className: string; children: React.ReactNode }) {
  const other = lang === "es" ? "en" : "es";
  return (
    <a
      href={`/${other}/`}
      onClick={(e) => {
        e.preventDefault();
        const rest = window.location.pathname.replace(/^\/(es|en)/, "");
        window.location.href = `/${other}${rest || "/"}${window.location.search}${window.location.hash}`;
      }}
      hrefLang={other}
      lang={other}
      className={className}
    >
      {children}
    </a>
  );
}
