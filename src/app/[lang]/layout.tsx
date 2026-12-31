import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { dictionaries, locales, siteConfig, type Locale } from "@/content/site";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

const siteUrl = siteConfig.siteUrl;

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = dictionaries[lang];
  return {
    metadataBase: new URL(siteUrl),
    title: d.meta.title,
    description: d.meta.description,
    alternates: { languages: { es: "/es/", en: "/en/" } },
    openGraph: {
      title: d.meta.title,
      description: d.meta.description,
      locale: lang === "es" ? "es_DO" : "en_US",
      type: "website",
      images: [{ url: "/media/og.jpg", width: 1200, height: 630 }],
    },
    icons: { icon: "/favicon.svg" },
  };
}

export const viewport: Viewport = { themeColor: "#f3eee4" };

/**
 * Las transiciones entre documentos (@view-transition en globals.css) las crea el navegador.
 * Si las cancela (por ejemplo, cuando la página nueva aún no se ha suscrito a la transición),
 * sus promesas se rechazan sin que nadie las espere y aparecen como errores sin manejar.
 * Se atienden aquí, en <head>, porque `pagereveal` llega antes de que cargue el JS de la app.
 */
const viewTransitionGuard = `(function(){function q(t){if(!t)return;["ready","finished","updateCallbackDone"].forEach(function(k){var p=t[k];if(p&&p.catch)p.catch(function(){});});}addEventListener("pageswap",function(e){q(e.viewTransition);});addEventListener("pagereveal",function(e){q(e.viewTransition);});})();`;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: viewTransitionGuard }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
