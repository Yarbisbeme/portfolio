"use client";

import type { Dictionary } from "@/content/site";
import { modes, useMode } from "./mode";
import { playPhrase, setSoundEnabled, soundEnabled, useSoundEnabled } from "@/lib/sound";
import { HELLO, MODE_PHRASE } from "@/lib/music";

/**
 * Las dos voces en miniatura (Build arriba, Verify abajo), con la misma regla del hero:
 * vino = suena, gris = silencio. Decorativo: el estado real lo anuncian los botones.
 */
export function VoicesGlyph({ className = "" }: { className?: string }) {
  const { mode } = useMode();
  const build = mode !== "qa";
  const verify = mode !== "backend";
  return (
    <svg aria-hidden="true" viewBox="0 0 24 16" width="24" height="16" className={className} data-voices-glyph={mode}>
      <path d="M1 4.5h22M1 11.5h22" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="12" cy="4.5" rx="3.4" ry="2.4" transform="rotate(-20 12 4.5)" className={`transition-colors duration-300 ${build ? "fill-wine" : "fill-rest"}`} />
      <ellipse cx="12" cy="11.5" rx="3.4" ry="2.4" transform="rotate(-20 12 11.5)" className={`transition-colors duration-300 ${verify ? "fill-verify" : "fill-rest"}`} />
    </svg>
  );
}

/**
 * Selector de enfoque que acompaña todo el recorrido (header). Comparte estado con el del hero.
 * Usa data-header-mode, nunca data-mode: ese atributo es del selector del hero en la suite.
 */
export function VoiceSwitch({ d, variant }: { d: Dictionary; variant: "compact" | "full" }) {
  const { mode, setMode } = useMode();
  const compact = variant === "compact";
  return (
    <div className={`flex items-center ${compact ? "gap-2" : "flex-col items-stretch gap-3"}`}>
      <span id={`voices-${variant}`} className={compact ? "sr-only" : "kicker flex items-center gap-2"}>
        {!compact ? <VoicesGlyph className="text-ink" /> : null}
        {d.nav.voices}
      </span>
      {compact ? <VoicesGlyph className="text-ink" /> : null}
      <div role="group" aria-labelledby={`voices-${variant}`} className={`flex ${compact ? "" : "rule-top rule-bottom"}`}>
        {modes.map((m, i) => {
          const on = mode === m;
          return (
            <button
              key={m}
              type="button"
              data-header-mode={m}
              aria-pressed={on}
              onClick={() => {
                setMode(m);
                if (soundEnabled()) playPhrase(MODE_PHRASE[m]);
              }}
              className={
                compact
                  ? `min-h-11 min-w-11 cursor-pointer px-1.5 font-mono text-xs tracking-[0.04em] ${on ? `${m === "qa" ? "text-verify" : "text-wine"} underline decoration-1 underline-offset-4` : "text-ink hover:text-wine"}`
                  : `min-h-12 flex-1 cursor-pointer font-serif text-lg ${i < 2 ? "border-r border-ink" : ""} ${on ? `italic ${m === "qa" ? "text-verify" : "text-wine"} underline decoration-1 underline-offset-[5px]` : "text-ink"}`
              }
            >
              {d.hero.modes[m]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Altavoz: con ondas cuando suena, con una cruz cuando está en silencio. */
export function SpeakerGlyph({ on, className = "" }: { on: boolean; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2 5.5h3l4-3.5v12l-4-3.5H2z" fill="currentColor" fillOpacity={on ? 1 : 0} />
      {on ? (
        <>
          <path d="M12 5.5c1 .8 1.5 1.6 1.5 2.5s-.5 1.7-1.5 2.5" className="sound-wave" />
          <path d="M14.5 3c1.8 1.4 2.8 3.1 2.8 5s-1 3.6-2.8 5" className="sound-wave [animation-delay:150ms]" />
        </>
      ) : (
        <path d="M12.5 5.5l5 5M17.5 5.5l-5 5" />
      )}
    </svg>
  );
}

/**
 * Interruptor de sonido. Apagado por defecto; se recuerda en este navegador.
 * - text: «Sonido: no», discreto (Wrapped).
 * - icon: solo el altavoz, en un cuadrado del tamaño de un dedo (barra del móvil).
 * - pill: altavoz y texto con borde; en vino cuando suena (barra de escritorio).
 */
export function SoundToggle({ d, className = "", variant = "text" }: { d: Dictionary; className?: string; variant?: "text" | "icon" | "pill" }) {
  const on = useSoundEnabled();
  const toggle = () => {
    setSoundEnabled(!on);
    if (!on) playPhrase(HELLO);
  };
  const label = `${d.nav.sound}: ${on ? d.nav.soundOn : d.nav.soundOff}`;
  if (variant === "icon") {
    return (
      <button
        type="button"
        data-sound-toggle
        aria-pressed={on}
        aria-label={label}
        title={label}
        onClick={toggle}
        className={`relative inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center border px-2 transition-colors ${on ? "border-wine bg-wine text-paper" : "border-ink hover:bg-ink hover:text-paper"} ${className}`}
      >
        <SpeakerGlyph on={on} />
        {on ? null : <span aria-hidden="true" data-sound-invite className="sound-invite" />}
      </button>
    );
  }
  if (variant === "pill") {
    return (
      <button
        type="button"
        data-sound-toggle
        aria-pressed={on}
        onClick={toggle}
        className={`relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 font-mono text-xs tracking-[0.04em] transition-colors ${on ? "border-wine bg-wine text-paper" : "border-ink hover:bg-ink hover:text-paper"} ${className}`}
      >
        <SpeakerGlyph on={on} />
        <span>{on ? `${d.nav.sound}: ${d.nav.soundOn}` : d.nav.soundCta}</span>
        {on ? null : <span aria-hidden="true" data-sound-invite className="sound-invite" />}
      </button>
    );
  }
  return (
    <button
      type="button"
      data-sound-toggle
      aria-pressed={on}
      onClick={toggle}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-1.5 font-mono text-xs tracking-[0.04em] hover:text-wine ${className}`}
    >
      {d.nav.sound}: <span className={on ? "text-wine underline decoration-1 underline-offset-4" : "text-muted"}>{on ? d.nav.soundOn : d.nav.soundOff}</span>
    </button>
  );
}
