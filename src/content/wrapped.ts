import type { Locale } from "./site";

/**
 * Developer Wrapped 2026.
 *
 * Cifras reales, calculadas del historial de git (todas las ramas, sin merges salvo donde se indica),
 * corte: 2 de diciembre de 2026. Nada inventado: lo que no tiene dato es humor, no estadística.
 * - YBank: github.com/Yarbisbeme/ybank-v2, desde el 1 de enero de 2026.
 * - Portfolio: este repositorio.
 */
export const wrappedStats = {
  ybank: {
    commits: 331,
    merges: 256,
    activeDays: 46,
    firstCommit: "2026-01-15",
    peakDay: { date: "2026-12-01", commits: 51 },
    streak: 8,
    peakHour: 16, // 40 commits a las 4 p. m.
    lateNight: 11, // entre la medianoche y las 5 a. m.
    latest: { time: "1:53", message: "Mejoras en el Navbar" },
    november: 157,
    feat: 160,
    fix: 52,
    test: 21,
    tsFiles: 325, // .ts + .tsx
    migrations: 52,
    testFiles: 143,
  },
  portfolio: { prs: 22, peakDayCommits: 33, scenarios: 56 }, // escenarios: respaldo si no hay resultados de CI
} as const;

export type WrappedBg = "vino" | "esmeralda" | "papel" | "voces";

type Item = { title: string; body: string };
type Track = { n: string; title: string; tag: string; body: string; stack: string };

export type WrappedCopy = {
  meta: { title: string; description: string };
  ui: {
    label: string;
    slide: (i: number, n: number) => string;
    prev: string;
    next: string;
    pause: string;
    play: string;
    close: string;
    share: string;
    copied: string;
    back: string;
    hashtag: string;
  };
  intro: { kicker: string; title: string; edition: string };
  plot: { kicker: string; title: string; items: Item[] };
  commits: { kicker: string; unit: string; body: string };
  peak: { kicker: string; date: string; unit: string; facts: Item[] };
  tracks: { kicker: string; title: string; list: Track[] };
  genres: { kicker: string; title: string; list: { name: string; items: string[] }[] };
  tour: { kicker: string; title: string; list: Item[] };
  status: { kicker: string; title: string; body: string; options: string[]; chosen: string; proof: (scenarios: number) => string };
  persona: { kicker: string; title: string; body: string; items: Item[] };
  outro: {
    kicker: string;
    title: string;
    rows: { label: string; value: string }[];
  };
};

const es: WrappedCopy = {
  meta: {
    title: "Developer Wrapped 2026",
    description: "Mi 2026 como developer, contado como un Wrapped: a dos voces, Build y Verify.",
  },
  ui: {
    label: "Developer Wrapped 2026",
    slide: (i, n) => `Pantalla ${i} de ${n}`,
    prev: "Anterior",
    next: "Siguiente",
    pause: "Pausar",
    play: "Reproducir",
    close: "Volver al portafolio",
    share: "Compartir",
    copied: "Enlace copiado",
    back: "Ver el portafolio",
    hashtag: "#DevWrapped2026",
  },
  intro: { kicker: "2026 Wrapped", title: "Este fue tu año a dos voces", edition: "Build & Verify Edition" },
  plot: {
    kicker: "El plot twist",
    title: "No fue un año de mantenimiento. Fue un refactor de carrera.",
    items: [
      { title: "Ascenso desbloqueado", body: "En Eikôn pasaste de soporte e implementación de ERP a Web & Back-End .NET Developer." },
      { title: "Modo doble hilo", body: "En paralelo, QA en TMM: automatización con WebdriverIO, Appium y Cucumber, y servicios vigilados con SigNoz." },
      { title: "Misión académica cumplida", body: "Pensum de Desarrollo de Software completo en el ITLA, con la mira puesta en ingeniería." },
    ],
  },
  commits: {
    kicker: "Minutos escuchados",
    unit: "commits en YBank",
    body: "Más 256 merges, en 46 días de ensayo. Casi la mitad llegaron en noviembre: tu álbum del año.",
  },
  peak: {
    kicker: "Tu compás más intenso",
    date: "1 de diciembre",
    unit: "commits en un día",
    facts: [
      { title: "8 días", body: "tu racha más larga, sin soltar el teclado" },
      { title: "4 p. m.", body: "tu hora pico de commits" },
      { title: "1:53 a. m.", body: "«Mejoras en el Navbar». Uno de tus 11 commits de madrugada." },
    ],
  },
  tracks: {
    kicker: "Tus canciones más repetidas",
    title: "Top 5 proyectos",
    list: [
      { n: "01", title: "YBank", tag: "Tu hit #1", body: "Finanzas en pesos y dólares, con las alertas del banco convertidas en transacciones solas. También fue tu proyecto final en el ITLA.", stack: "Next.js · TypeScript · Supabase · Cloudflare" },
      { n: "02", title: "Modernización de un ERP legacy", tag: "El tema más pesado", body: "De Visual FoxPro a aplicaciones web modernas. Pocos devs domaron FoxPro en 2026.", stack: "C# · .NET · Blazor · SQL Server" },
      { n: "03", title: "Portfolio «Partitura»", tag: "Tu pista más creativa", body: "Donde el código y la música se cruzan, con una suite que se prueba a sí misma.", stack: "Next.js · GSAP · Cypress + Cucumber" },
      { n: "04", title: "Microservicio de NLP", tag: "El remix de IA", body: "Emparejamiento de texto con TF-IDF dentro de un ERP.", stack: "Python · FastAPI · Pandas · Scikit-Learn" },
      { n: "05", title: "AutoGest RD + pipelines de soporte", tag: "Bonus tracks", body: "App de gestión vehicular junto a Sebastian Escaño, y tickets que se clasifican solos con IA.", stack: "Flutter · Dart · n8n · Vtiger CRM" },
    ],
  },
  genres: {
    kicker: "Tus géneros del año",
    title: "Lo que sonó en rotación",
    list: [
      { name: "Back-End & Legacy", items: ["C#", ".NET", "Blazor", "ASP.NET", "SQL Server", "Python · FastAPI", "Visual FoxPro"] },
      { name: "Front-End & Mobile", items: ["TypeScript", "Next.js", "Tailwind CSS", "Flutter · Dart"] },
      { name: "QA & Observabilidad", items: ["Cypress", "WebdriverIO", "Appium", "Cucumber", "Playwright", "Postman", "SigNoz", "GitHub Actions"] },
      { name: "IA & Automatización", items: ["n8n", "Supabase", "Scikit-Learn", "Coding Agents", "MCP"] },
    ],
  },
  tour: {
    kicker: "Tu gira 2026",
    title: "En vivo",
    list: [
      { title: "DevFest Santo Domingo", body: "Dos días de comunidad en la Biblioteca Nacional." },
      { title: "Coding Agents 101", body: "Cuatro sesiones afinando flujos con agentes y tus propios AGENTS.md." },
      { title: "Raycasters Academy", body: "Programación de bajo nivel, para no perder el contacto con el metal." },
      { title: "Formación continua", body: "Técnico en Inteligencia Artificial (Teorema) y certificaciones CertiProf." },
    ],
  },
  status: {
    kicker: "Tu Sound Status 2026",
    title: "En una relación estable con tu pipeline",
    body: "Lo escuchas todos los días y, por fin, confías en lo que te dice.",
    options: ["Soltero, sin pruebas", "Es complicado"],
    chosen: "Relación estable",
    proof: (n) => `${n} escenarios en Cypress + Cucumber vigilan este portafolio en cada push.`,
  },
  persona: {
    kicker: "Tu personalidad dev 2026",
    title: "El Arquitecto Polifónico",
    body: "Escribes código como quien programa un split en un Korg Triton: cada capa en su zona, cero ruido y ritmo propio.",
    items: [
      { title: "Higiene de entorno quirúrgica", body: "Tu cuenta personal y la de trabajo conviven sin un solo commit cruzado: llaves Ed25519 separadas y includeIf en .gitconfig." },
      { title: "Alergia certificada al AI slop", body: "No a las plantillas genéricas ni al modo oscuro por defecto: mobile-first y una paleta con carácter, en vino y esmeralda." },
    ],
  },
  outro: {
    kicker: "Tu 2026 en una página",
    title: "Gracias por escuchar",
    rows: [
      { label: "Canción #1", value: "YBank" },
      { label: "Commits", value: "331" },
      { label: "Días de ensayo", value: "46" },
      { label: "Género", value: "Build & Verify" },
      { label: "Personalidad", value: "Arquitecto Polifónico" },
    ],
  },
};

const en: WrappedCopy = {
  meta: {
    title: "Developer Wrapped 2026",
    description: "My 2026 as a developer, told as a Wrapped: in two voices, Build and Verify.",
  },
  ui: {
    label: "Developer Wrapped 2026",
    slide: (i, n) => `Screen ${i} of ${n}`,
    prev: "Previous",
    next: "Next",
    pause: "Pause",
    play: "Play",
    close: "Back to the portfolio",
    share: "Share",
    copied: "Link copied",
    back: "See the portfolio",
    hashtag: "#DevWrapped2026",
  },
  intro: { kicker: "2026 Wrapped", title: "This was your year in two voices", edition: "Build & Verify Edition" },
  plot: {
    kicker: "The plot twist",
    title: "Not a maintenance year. A full career refactor.",
    items: [
      { title: "Promotion unlocked", body: "At Eikôn you went from ERP support and rollout to Web & Back-End .NET Developer." },
      { title: "Dual-thread mode", body: "In parallel, QA at TMM: automation with WebdriverIO, Appium and Cucumber, and services watched with SigNoz." },
      { title: "Academic quest complete", body: "Finished the Software Development curriculum at ITLA, with engineering as the next target." },
    ],
  },
  commits: {
    kicker: "Minutes listened",
    unit: "commits to YBank",
    body: "Plus 256 merges, over 46 days of rehearsal. Almost half landed in November: your album of the year.",
  },
  peak: {
    kicker: "Your most intense bar",
    date: "December 1",
    unit: "commits in a day",
    facts: [
      { title: "8 days", body: "your longest streak at the keyboard" },
      { title: "4 p.m.", body: "your peak commit hour" },
      { title: "1:53 a.m.", body: "“Mejoras en el Navbar”. One of your 11 late-night commits." },
    ],
  },
  tracks: {
    kicker: "Your most replayed tracks",
    title: "Top 5 projects",
    list: [
      { n: "01", title: "YBank", tag: "Your #1 hit", body: "Personal finance in pesos and dollars, with bank alerts turned into transactions on their own. It was also your final project at ITLA.", stack: "Next.js · TypeScript · Supabase · Cloudflare" },
      { n: "02", title: "Modernizing a legacy ERP", tag: "The heaviest track", body: "From Visual FoxPro to modern web apps. Few devs tamed FoxPro in 2026.", stack: "C# · .NET · Blazor · SQL Server" },
      { n: "03", title: "“Partitura” portfolio", tag: "Your most creative track", body: "Where code and music meet, with a suite that tests itself.", stack: "Next.js · GSAP · Cypress + Cucumber" },
      { n: "04", title: "NLP microservice", tag: "The AI remix", body: "TF-IDF text matching inside an ERP.", stack: "Python · FastAPI · Pandas · Scikit-Learn" },
      { n: "05", title: "AutoGest RD + support pipelines", tag: "Bonus tracks", body: "A fleet-management app with Sebastian Escaño, and tickets that triage themselves with AI.", stack: "Flutter · Dart · n8n · Vtiger CRM" },
    ],
  },
  genres: {
    kicker: "Your genres of the year",
    title: "On heavy rotation",
    list: [
      { name: "Back-End & Legacy", items: ["C#", ".NET", "Blazor", "ASP.NET", "SQL Server", "Python · FastAPI", "Visual FoxPro"] },
      { name: "Front-End & Mobile", items: ["TypeScript", "Next.js", "Tailwind CSS", "Flutter · Dart"] },
      { name: "QA & Observability", items: ["Cypress", "WebdriverIO", "Appium", "Cucumber", "Playwright", "Postman", "SigNoz", "GitHub Actions"] },
      { name: "AI & Automation", items: ["n8n", "Supabase", "Scikit-Learn", "Coding Agents", "MCP"] },
    ],
  },
  tour: {
    kicker: "Your 2026 tour",
    title: "Live",
    list: [
      { title: "DevFest Santo Domingo", body: "Two days of community at the National Library." },
      { title: "Coding Agents 101", body: "Four sessions tuning agent workflows and your own AGENTS.md." },
      { title: "Raycasters Academy", body: "Low-level programming, to stay close to the metal." },
      { title: "Always learning", body: "AI Technician program (Teorema) and CertiProf certifications." },
    ],
  },
  status: {
    kicker: "Your Sound Status 2026",
    title: "In a stable relationship with your pipeline",
    body: "You listen to it every day and, finally, you trust what it tells you.",
    options: ["Single, no tests", "It's complicated"],
    chosen: "Stable relationship",
    proof: (n) => `${n} Cypress + Cucumber scenarios guard this portfolio on every push.`,
  },
  persona: {
    kicker: "Your 2026 dev personality",
    title: "The Polyphonic Architect",
    body: "You write code like programming a split on a Korg Triton: every layer in its zone, zero noise, its own rhythm.",
    items: [
      { title: "Surgical environment hygiene", body: "Your personal and work accounts coexist without a single crossed commit: separate Ed25519 keys and includeIf in .gitconfig." },
      { title: "Certified AI-slop allergy", body: "No to generic templates or dark-mode-by-default: mobile-first and a palette with character, in wine and emerald." },
    ],
  },
  outro: {
    kicker: "Your 2026 on one page",
    title: "Thanks for listening",
    rows: [
      { label: "#1 track", value: "YBank" },
      { label: "Commits", value: "331" },
      { label: "Days of rehearsal", value: "46" },
      { label: "Genre", value: "Build & Verify" },
      { label: "Personality", value: "Polyphonic Architect" },
    ],
  },
};

export const wrapped: Record<Locale, WrappedCopy> = { es, en };
