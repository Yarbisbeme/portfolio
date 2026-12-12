"use client";

import { useRef } from "react";
import { MOTION_OK, SplitText, afterFonts, gsap, useGSAP } from "@/lib/motion";

/**
 * Transiciones entre secciones, con gramática de partitura:
 * - la doble barra se traza de lado a lado al llegar a la sección,
 * - la letra de ensayo se marca como un sello,
 * - el título entra por palabras y su párrafo de entrada, línea a línea.
 * Todo se dispara una vez al entrar en pantalla; con "reducir movimiento" no hay nada.
 * Lo que ya está a la vista al cargar (por un #ancla o por volver a una página a medio leer)
 * se queda dibujado: no se borra para volver a trazarse.
 */
function alreadySeen(): (el: Element) => boolean {
  const id = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : "";
  const target = id ? document.getElementById(id) : null;
  const viewTop = target ? target.getBoundingClientRect().top + window.scrollY : window.scrollY;
  const viewBottom = Math.max(viewTop, window.scrollY) + window.innerHeight;
  return (el) => el.getBoundingClientRect().top + window.scrollY < viewBottom && Boolean(target || window.scrollY > 0);
}

export function ScoreMotion() {
  const anchor = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, (ctx) => {
      const seen = alreadySeen();
      const bars = gsap.utils.toArray<HTMLElement>(".bar-double").filter((el) => !seen(el));
      bars.forEach((el) => {
        gsap.fromTo(
          el,
          { "--bar": "0%" },
          { "--bar": "100%", duration: 1, ease: "power2.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("main [data-rehearsal] > span[aria-hidden]").filter((el) => !seen(el)).forEach((mark) => {
        gsap.from(mark, {
          scale: 1.9,
          rotate: -12,
          autoAlpha: 0,
          duration: 0.55,
          ease: "back.out(2.6)",
          scrollTrigger: { trigger: mark, start: "top 88%", once: true },
        });
      });

      afterFonts(() =>
        ctx.add(() => {
          gsap.utils.toArray<HTMLElement>("main section h2, footer h2").forEach((h) => {
            if (h.closest("[data-hero]") || seen(h)) return;
            const split = SplitText.create(h, { type: "words" });
            gsap.from(split.words, {
              yPercent: 60,
              autoAlpha: 0,
              duration: 0.6,
              stagger: 0.06,
              ease: "power3.out",
              scrollTrigger: { trigger: h, start: "top 88%", once: true },
            });
          });

          // Los párrafos de entrada de cada sección suben línea a línea tras el título, cada una
          // saliendo de su propia máscara. autoSplit vuelve a partir si cambia el ancho.
          gsap.utils.toArray<HTMLElement>("main [data-lines], footer [data-lines]").forEach((p) => {
            if (seen(p)) return;
            SplitText.create(p, {
              type: "lines",
              mask: "lines",
              // Partir en líneas no cambia el texto que se lee: sin aria-label en el <p>, que está
              // prohibido en un párrafo, y sin ocultar las líneas a los lectores de pantalla.
              aria: "none",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 100,
                  duration: 0.7,
                  stagger: 0.08,
                  delay: 0.15,
                  ease: "power3.out",
                  scrollTrigger: { trigger: p, start: "top 90%", once: true },
                }),
            });
          });
        }),
      );
    });
  });

  return <span ref={anchor} hidden />;
}
