import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, locales, siteConfig, type Locale } from "@/content/site";
import { wrapped, type WrappedBg } from "@/content/wrapped";
import { Wrapped } from "@/components/Wrapped";
import { loadResults } from "@/lib/automation";

const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

export async function generateMetadata({ params }: PageProps<"/[lang]/wrapped">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = wrapped[lang].meta;
  return { title: `${t.title} — ${siteConfig.authorName}`, description: t.description };
}

/** Fondos de Higgsfield que existan en public/media/wrapped; si falta alguno, se usa su respaldo en CSS. */
function loadBackgrounds(): Partial<Record<WrappedBg, string>> {
  const out: Partial<Record<WrappedBg, string>> = {};
  for (const bg of ["vino", "esmeralda", "papel", "voces"] as const) {
    if (fs.existsSync(path.join(process.cwd(), "public/media/wrapped", `${bg}.webp`))) out[bg] = `/media/wrapped/${bg}.webp`;
  }
  return out;
}

export default async function WrappedPage({ params }: PageProps<"/[lang]/wrapped">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const gh = siteConfig.contact.github;
  const handle = gh ? `@${gh.replace(/\/+$/, "").split("/").pop()}` : "";
  return (
    <main id="contenido">
      <h1 className="sr-only">{wrapped[lang].meta.title}</h1>
      <Wrapped lang={lang} d={dictionaries[lang]} author={siteConfig.authorName} handle={handle} images={loadBackgrounds()} scenarios={loadResults()?.totals.scenarios} />
    </main>
  );
}
