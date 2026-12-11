import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, locales, siteConfig, type Locale } from "@/content/site";
import { Header } from "@/components/Header";
import { ModeProvider } from "@/components/mode";

const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

const REPORT_URL = "https://yarbisbeme.github.io/ybank-v2/";
const WIDTHS = [640, 1024, 1600];

export async function generateMetadata({ params }: PageProps<"/[lang]/ybank">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = dictionaries[lang].caseYbank;
  return {
    title: `${t.title} — ${siteConfig.authorName}`,
    description: t.lead,
    alternates: { languages: { es: "/es/ybank/", en: "/en/ybank/" } },
    openGraph: { images: [{ url: "/media/ybank-case-hero-1600.webp", width: 1600, height: 633 }] },
  };
}

/** Captura real de la app, en su proporción, con marco fino sobre el papel. */
function Screen({ name, w, h, alt, caption, priority, shared, small, sizes = "(min-width: 1440px) 1300px, 100vw" }: { name: string; w: number; h: number; alt: string; caption: string; priority?: boolean; shared?: string; small?: string; sizes?: string }) {
  const srcset = (ext: string) => WIDTHS.map((x) => `/media/${name}-${x}.${ext} ${x}w`).join(", ");
  // En móvil, una captura muy apaisada queda ilegible: `small` es un recorte 4:3 de la misma pantalla.
  const smallSet = (ext: string) => [640, 1024].map((x) => `/media/${small}-${x}.${ext} ${x}w`).join(", ");
  return (
    <figure className="m-0 flex flex-col gap-2" data-case-screen>
      <div className="overflow-hidden border border-ink/15 bg-panel" style={shared ? { viewTransitionName: shared } : undefined}>
        <picture>
          {small ? <source media="(max-width: 767px)" type="image/avif" srcSet={smallSet("avif")} sizes="100vw" /> : null}
          {small ? <source media="(max-width: 767px)" type="image/webp" srcSet={smallSet("webp")} sizes="100vw" /> : null}
          <source type="image/avif" srcSet={srcset("avif")} sizes={sizes} />
          <source type="image/webp" srcSet={srcset("webp")} sizes={sizes} />
          <img
            src={`/media/${name}-1024.webp`}
            alt={alt}
            width={w}
            height={h}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : "auto"}
            className="block h-auto w-full"
          />
        </picture>
      </div>
      <figcaption className="font-mono text-xs text-muted">{caption}</figcaption>
    </figure>
  );
}

function ExternalLink({ href, label, external }: { href: string; label: string; external: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-case-link
      className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-wine underline underline-offset-4 hover:text-ink"
    >
      {label}
      <span aria-hidden="true">↗</span>
      <span className="sr-only"> ({external})</span>
    </a>
  );
}

export default async function YBankCasePage({ params }: PageProps<"/[lang]/ybank">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = dictionaries[lang];
  const t = d.caseYbank;
  const { repo, demo } = siteConfig.projectLinks.ybank;
  const [first, ...rest] = t.screens;
  const h2 = "text-2xl font-normal leading-tight tracking-[-0.01em] sm:text-4xl";

  return (
    <ModeProvider>
      <Header d={d} lang={lang} />
      <main id="contenido" data-case="ybank" className="mx-auto max-w-[90rem] px-5 pb-14 pt-6 sm:px-8 sm:pb-20 sm:pt-10 lg:px-16 lg:pt-14">
        <p className="font-mono text-sm">
          <a href={`/${lang}/#trabajo-ybank`} className="inline-block py-3 underline underline-offset-4 hover:text-wine">
            ← {t.back}
          </a>
        </p>
        {/* En escritorio, el texto y la portada de la app comparten la primera pantalla. */}
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <p className="kicker mt-2">{t.kicker}</p>
            <h1 className="mt-3 text-4xl font-normal leading-[1.04] tracking-[-0.015em] sm:mt-4 sm:text-6xl lg:text-[5rem]">{t.title}</h1>
            <p className="mt-4 max-w-[52ch] text-lg leading-relaxed sm:mt-6 sm:text-2xl lg:text-xl">{t.lead}</p>

            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
              {demo ? (
                <li>
                  <ExternalLink href={demo} label={t.links.demo} external={d.work.external} />
                </li>
              ) : null}
              {repo ? (
                <li>
                  <ExternalLink href={repo} label={t.links.repo} external={d.work.external} />
                </li>
              ) : null}
              <li>
                <ExternalLink href={REPORT_URL} label={t.links.report} external={d.work.external} />
              </li>
            </ul>
          </div>
          <div className="lg:pt-6">
            <Screen {...first} priority shared="case-ybank" small="ybank-case-hero-sm" sizes="(min-width: 1440px) 760px, (min-width: 1024px) 56vw, 100vw" />
          </div>
        </div>

        <dl className="rule-top rule-bottom mt-6 grid grid-cols-1 gap-x-8 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4" data-case-facts>
          {t.facts.map(([k, v]) => (
            <div key={k} className="py-3 sm:py-4">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-muted sm:text-xs sm:tracking-[0.12em]">{k}</dt>
              <dd className="mt-1 text-base leading-snug sm:text-lg">{v}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="caso-problema" className="mt-14 grid gap-6 sm:mt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <h2 id="caso-problema" className={h2}>
            {t.problemTitle}
          </h2>
          <div className="flex max-w-[62ch] flex-col gap-4 text-base leading-relaxed sm:text-xl">
            {t.problem.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <section aria-labelledby="caso-decisiones" className="mt-14 sm:mt-24">
          <h2 id="caso-decisiones" className={h2}>
            {t.decisionsTitle}
          </h2>
          <ol className="rule-top mt-6 grid sm:mt-10 md:grid-cols-2 md:gap-x-12" data-case-decisions>
            {t.decisions.map((x, i) => (
              <li key={x.title} className="rule-bottom grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 py-5 sm:py-7">
                <span className="font-mono text-sm text-wine" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg font-medium leading-snug sm:text-xl">{x.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink/85">{x.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="caso-dentro" className="mt-14 sm:mt-24" data-case-inside>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
            <h2 id="caso-dentro" className={h2}>
              {t.insideTitle}
            </h2>
            <p data-lines className="max-w-[62ch] text-base leading-relaxed sm:text-xl">
              {t.insideBody}
            </p>
          </div>
          <div className="mt-6 sm:mt-10">
            <Screen {...t.panel} />
          </div>
        </section>

        <div className="mt-10 grid gap-10 sm:mt-16 lg:grid-cols-2 lg:gap-8">
          {rest.slice(0, 2).map((s) => (
            <Screen key={s.name} {...s} />
          ))}
        </div>

        <section aria-labelledby="caso-pruebas" className="mt-14 border-l-[6px] border-verify bg-verify-soft px-5 py-8 sm:mt-24 sm:px-10 sm:py-12" data-voice="verify">
          <h2 id="caso-pruebas" className={h2}>
            {t.testTitle}
          </h2>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed sm:text-xl">{t.testIntro}</p>
          <dl className="rule-top mt-6 grid sm:mt-10 md:grid-cols-2 md:gap-x-12 lg:grid-cols-4" data-case-tests>
            {t.tests.map((x) => (
              <div key={x.name} className="rule-bottom py-5">
                <dt>
                  <span className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-muted sm:text-xs">{x.name}</span>
                  <span className="mt-1 block text-lg text-verify sm:text-xl">{x.tool}</span>
                </dt>
                <dd className="mt-2 leading-relaxed">{x.body}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6">
            <ExternalLink href={REPORT_URL} label={t.links.report} external={d.work.external} />
          </p>
        </section>

        <section aria-labelledby="caso-pantallas" className="mt-14 sm:mt-24">
          <h2 id="caso-pantallas" className={`${h2} mb-6 sm:mb-10`}>
            {t.screensTitle}
          </h2>
          {rest.slice(2).map((s) => (
            <Screen key={s.name} {...s} />
          ))}
          <p className="mt-6 max-w-[62ch] text-sm text-muted">{t.note}</p>
        </section>

        <p className="mt-12 font-mono text-sm sm:mt-20">
          <a href={`/${lang}/#trabajo-ybank`} className="inline-block py-3 underline underline-offset-4 hover:text-wine">
            ← {t.back}
          </a>
        </p>
      </main>
    </ModeProvider>
  );
}
