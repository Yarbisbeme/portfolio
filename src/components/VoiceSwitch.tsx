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

/**
 * El estado del sonido escrito como en la partitura: un silencio de negra cuando calla
 * y una nota (la misma cabeza inclinada del pentagrama, en vino) cuando suena.
 */
export function SoundGlyph({ on, className = "" }: { on: boolean; className?: string }) {
  return on ? (
    <span aria-hidden="true" className={`inline-block h-[0.62em] w-[0.88em] -rotate-[20deg] rounded-[50%] bg-wine ${className}`} />
  ) : (
    <svg aria-hidden="true" viewBox="0 0 10 22" width="9" height="20" className={className} fill="currentColor">
      <path d="M2.6 1 7.4 6.6Q5.6 8.3 5.4 10.2 5.3 11.6 7.6 14.2L6.9 14.6Q3.6 13.2 3.4 15.3 3.3 17.4 6.2 20.6L5.5 21Q.7 17.6 1.8 14.8 2.8 12.4 5.4 13.2L2.3 9.7Q4.4 7.9 4.4 6 4.4 4.4 2 1.6Z" />
    </svg>
  );
}

/**
 * Interruptor de sonido. Apagado por defecto; se recuerda en este navegador.
 * - text: «Sonido: no», en el Wrapped.
 * - icon: el signo solo, en el cuadro de la barra del móvil.
 * - bar: signo y «Sonido», en la barra de escritorio; el signo dice el estado.
 */
export function SoundToggle({ d, className = "", variant = "text" }: { d: Dictionary; className?: string; variant?: "text" | "icon" | "bar" }) {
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
        className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center border border-ink px-2 pointer-fine:hover:bg-ink pointer-fine:hover:text-paper ${className}`}
      >
        <SoundGlyph on={on} />
      </button>
    );
  }
  if (variant === "bar") {
    return (
      <button
        type="button"
        data-sound-toggle
        aria-pressed={on}
        aria-label={label}
        title={label}
        onClick={toggle}
        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 px-1.5 font-mono text-xs tracking-[0.04em] hover:text-wine ${on ? "text-wine" : ""} ${className}`}
      >
        <SoundGlyph on={on} />
        <span>{d.nav.sound}</span>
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
