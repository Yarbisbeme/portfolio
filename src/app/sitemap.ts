import type { MetadataRoute } from "next";
import { locales, siteConfig } from "@/content/site";

export const dynamic = "force-static";

/** Páginas públicas en los dos idiomas, cada una con su alternativa. */
const pages = ["", "ybank/", "automation/", "dev/", "wrapped/"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.siteUrl.replace(/\/$/, "");
  return pages.flatMap((page) =>
    locales.map((lang) => ({
      url: `${base}/${lang}/${page}`,
      changeFrequency: "monthly" as const,
      priority: page === "" ? 1 : 0.7,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}/${page}`])) },
    })),
  );
}
