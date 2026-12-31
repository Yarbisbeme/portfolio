import { Given, Then, When } from "@badeball/cypress-cucumber-preprocessor";
import { home, type Focus, type Lang, type StaffName } from "../pages/HomePage";

/**
 * Scroll de la página bajo prueba. En los pasos, `window` es la ventana de Cypress (siempre en 0),
 * no la del portfolio: se lee la del documento del propio elemento.
 */
const pageScrollY = (el: Element) => el.ownerDocument.defaultView?.scrollY ?? 0;

const list = (csv: string) => csv.split(",").map((s) => s.trim()).filter(Boolean);

// ── Navegación ────────────────────────────────────────────────
Given("I open the portfolio in {string}", (lang: Lang) => home.visit(lang));

Given("I open the portfolio in {string} with the focus {string}", (lang: Lang, focus: Focus) => home.visit(lang, focus));

Given("I open the portfolio in {string} at the section {string}", (lang: Lang, hash: string) => home.visit(lang, undefined, hash));

Given("the visitor prefers reduced motion", () => {
  cy.wrap(
    Cypress.automation("remote:debugger:protocol", {
      command: "Emulation.setEmulatedMedia",
      params: { features: [{ name: "prefers-reduced-motion", value: "reduce" }] },
    }),
  );
});

// ── Enfoque ───────────────────────────────────────────────────
When("I read the portfolio as {string}", (label: string) => home.readAs(label));

Then("the {string} staff is sounding", (staff: StaffName) => {
  home.notes(staff).each(($n) => expect($n.attr("data-sounding")).to.eq("true"));
});

Then("the {string} staff is silent", (staff: StaffName) => {
  home.notes(staff).each(($n) => expect($n.attr("data-sounding")).to.eq("false"));
});

Then("both staves are sounding", () => {
  home.notes("build").each(($n) => expect($n.attr("data-sounding")).to.eq("true"));
  home.notes("verify").each(($n) => expect($n.attr("data-sounding")).to.eq("true"));
});

Then("the address keeps the focus {string}", (focus: Focus) => {
  cy.location("search").should("eq", `?enfoque=${focus}`);
});

Then("the selected focus is {string}", (focus: Focus) => {
  home.selectedFocus().should("eq", focus);
});

Then("the CV link offers the {string} version", (version: string) => {
  home.cvLinks().should("have.length", 1).and("have.attr", "href").and("include", `yarbis-beltre-${version}.pdf`);
});

Then("the CV links offer {int} versions", (n: number) => {
  home.cvLinks().should("have.length", n);
});

// ── Gran pentagrama ───────────────────────────────────────────
When("I focus the project {string}", (name: string) => home.focusProject(name));

When("I point at the note {string}", (name: string) => home.pointAtNote(name));

Then("only these notes are sounding: {string}", (csv: string) => {
  const expected = list(csv).sort();
  home.soundingNotes().then(($els) => {
    const actual = [...$els].map((el) => el.getAttribute("data-note") ?? "").sort();
    expect(actual).to.deep.eq(expected);
  });
});

Then("these projects are marked: {string}", (csv: string) => {
  const expected = list(csv).sort();
  home.markedProjects().then(($els) => {
    const actual = [...$els].map((el) => el.getAttribute("data-project") ?? "").sort();
    expect(actual).to.deep.eq(expected);
  });
});

// ── Idioma ────────────────────────────────────────────────────
When("I switch the language", () => home.switchLanguage());

Then("I am on the {string} version with the focus {string}", (lang: Lang, focus: Focus) => {
  cy.location("pathname").should("match", new RegExp(`^/${lang}/?$`));
  cy.location("search").should("eq", `?enfoque=${focus}`);
  cy.get("html").should("have.attr", "lang", lang);
  home.selectedFocus().should("eq", focus);
});

Then("the headline reads {string}", (text: string) => {
  cy.get("h1").should("contain.text", text);
});

Then("the page does not show {string}", (text: string) => {
  home.pageText().should("not.contain", text);
});

Then("the navigation link to the {word} page reads {string}", (path: string, label: string) => {
  home.navLinkTo(path).should("have.text", label);
});

// ── Coda · contacto ───────────────────────────────────────────
When("I copy the email address from the coda", () => home.copyEmailFromCoda());

Then("the clipboard holds the email address", () => {
  home.codaEmail().then((email) => {
    cy.get("@clipboardWrite").should("have.been.calledOnceWith", email);
  });
});

Then("the page announces {string}", (text: string) => {
  home.copyStatus().should("contain.text", text);
});

// ── Accesibilidad ─────────────────────────────────────────────
Then("the page has no serious accessibility violations", () => {
  // Se evalúa la página en reposo: la entrada animada del hero ya terminó.
  cy.get("html", { timeout: 8000 }).should("not.have.attr", "data-intro", "running");
  cy.injectAxe();
  // El fallo nombra cada regla y dónde ocurre, para que el reporte de /automation diga qué arreglar.
  const found: string[] = [];
  cy.checkA11y(
    undefined,
    { includedImpacts: ["serious", "critical"] },
    (violations) => {
      for (const v of violations) {
        const where = v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ");
        found.push(`${v.id} (${v.impact}): ${where}`);
      }
    },
    true,
  );
  cy.then(() => {
    expect(found, `Violaciones de accesibilidad:\n${found.join("\n")}`).to.have.length(0);
  });
});

When("I press Tab", () => {
  cy.press(Cypress.Keyboard.Keys.TAB);
});

Then("the skip link is focused and visible", () => {
  cy.focused().should("have.attr", "href", "#contenido").and("be.visible");
});

Then("every visible image has a text alternative", () => {
  cy.get("img:visible").each(($img) => {
    const hidden = $img.closest('[aria-hidden="true"]').length > 0;
    if (!hidden) expect($img.attr("alt"), $img.attr("src")).to.be.a("string").and.not.be.empty;
  });
});

// ── Movimiento ────────────────────────────────────────────────
Then("the preview plays a loop", () => {
  home.preview().find("video").should("exist").and(($v) => {
    const v = $v[0] as HTMLVideoElement;
    expect(v.muted, "silenciado").to.eq(true);
    expect(v.paused, "reproduciendo").to.eq(false);
  });
});

Then("the preview shows only a still image", () => {
  home.preview().find("img").should("be.visible");
  // Espera breve a propósito: el loop se montaría en este intervalo si no se respetara la preferencia.
  cy.wait(800);
  home.preview().find("video").should("not.exist");
});

// ── 06 · Gramática de partitura ─────────────────────────────────────────────
Then("the rehearsal marks read {string}", (csv: string) => {
  cy.get("main [data-rehearsal]").then(($m) => {
    expect([...$m].map((el) => el.getAttribute("data-rehearsal")).join(",")).to.eq(csv);
  });
});

Then("every rehearsal mark is announced as a section", () => {
  cy.get("main [data-rehearsal]").each(($m) => {
    cy.wrap($m).find(".sr-only").invoke("text").should("match", /^(Sección|Section) [A-Z]$/);
  });
});

Then("the contact closes with a final barline", () => {
  cy.get('#contacto [data-bar="final"]').should("exist");
});

When("I follow the da capo", () => {
  cy.get("#contacto [data-dc]").click();
});

Then("I am back at the top of the score", () => {
  cy.location("hash").should("eq", "#top");
  cy.window().its("scrollY").should("be.lt", 50);
});

When("I scroll {int} pixels down", (px: number) => {
  cy.window().then((win) => win.scrollTo({ top: win.scrollY + px, behavior: "instant" }));
  cy.window().its("scrollY").should("be.gte", px - 2);
});
Then("the work {string} is silent", (slug: string) => {
  cy.get(`[data-work="${slug}"]`).should("have.attr", "data-silent", "true");
});

Then("the work {string} is sounding", (slug: string) => {
  cy.get(`[data-work="${slug}"]`).should("have.attr", "data-silent", "false");
});

Then("silent work is announced to screen readers", () => {
  cy.get('[data-work][data-silent="true"] h3 .sr-only').should("have.length.at.least", 1);
});

Then("the work {string} is signed as {string}", (slug: string, sign: string) => {
  cy.get(`[data-work="${slug}"] [data-voices]`).invoke("text").then((t) => {
    expect(t.replace(/\s+/g, " ").trim()).to.eq(sign);
  });
});

Then("the career voice {string} is sounding", (voice: string) => {
  cy.get(`[data-polyphony] [data-voice="${voice}"]`).each(($v) => cy.wrap($v).should("have.attr", "data-sounding", "true"));
});

Then("the career voice {string} is silent", (voice: string) => {
  cy.get(`[data-polyphony] [data-voice="${voice}"]`).each(($v) => cy.wrap($v).should("have.attr", "data-sounding", "false"));
});

Then("the stack function {string} is sounding", (id: string) => {
  cy.viewport(1440, 900);
  cy.get(`[data-stack="${id}"]`).should("have.attr", "data-silent", "false");
});

Then("the stack function {string} is silent", (id: string) => {
  cy.viewport(1440, 900);
  cy.get(`[data-stack="${id}"]`).should("have.attr", "data-silent", "true");
});

Then("the tuning staff has one note per scenario in its count", () => {
  cy.viewport(1440, 900);
  cy.get("[data-tuning]").first().scrollIntoView({ offset: { top: -200, left: 0 } });
  cy.get("[data-tuning-count]").first().invoke("text").then((t) => {
    const total = Number(t.match(/\/(\d+)/)?.[1]);
    // Se cuentan las notas del sistema que se muestra en este ancho (por tamaño, no por opacidad:
    // las notas aparecen en secuencia al llegar).
    cy.get("[data-tuning] svg").should(($svgs) => {
      const shown = [...$svgs].filter((s) => s.getBoundingClientRect().width > 0);
      const notes = shown.flatMap((s) => Array.from(s.querySelectorAll("[data-tuning-note]")));
      expect(notes.length).to.eq(total);
    });
  });
});

Then("no note is out of tune unless it is marked with a cross", () => {
  // Si todo pasó no hay notas falladas: eso también cumple. Las que haya deben llevar su cruz.
  cy.get("[data-tuning]").first().then(($staff) => {
    $staff.find('[data-tuning-note="failed"]').each((_, note) => {
      expect(note.querySelector("path"), "cruz en la nota fallada").to.not.equal(null);
    });
    $staff.find('[data-tuning-note]:not([data-tuning-note="failed"])').each((_, note) => {
      expect(note.querySelector("path"), "sin cruz en una nota afinada").to.equal(null);
    });
  });
});

// ── 07 · Cómo trabajo sin secuestrar el scroll ─────────────────────────────
const pageHeight = (el: Element) => el.ownerDocument.defaultView?.innerHeight ?? Cypress.config("viewportHeight");

Given("I am on a desktop screen", () => {
  cy.viewport(1440, 900);
  cy.get('#como-trabajo[data-how-layout="pinned"]').should("exist");
});

// En móvil la sección también queda fija y pasa un compás a la vez.
Given("I am on a phone screen", () => {
  cy.viewport(375, 812);
  cy.get('#como-trabajo[data-how-layout="pinned"]').should("exist");
});

// Un móvil en horizontal es demasiado bajo para fijar un compás: ahí la sección fluye.
Given("I am on a phone held sideways", () => {
  cy.viewport(812, 375);
  cy.get('#como-trabajo[data-how-layout="flow"]').should("exist");
});

// Desplazamiento instantáneo (el html usa scroll-behavior: smooth) y comprobado: si un
// refresh de ScrollTrigger tras el cambio de viewport devuelve la página arriba, se repite.
When("I scroll to the end of {string}", () => {
  cy.get("#como-trabajo > div").first().then(($track) => {
    const el = $track[0];
    const win = el.ownerDocument.defaultView!;
    const target = () =>
      Math.round(el.getBoundingClientRect().top + pageScrollY(el) + el.offsetHeight - pageHeight(el) - 4);
    cy.wrap(null, { timeout: 4000 }).should(() => {
      if (Math.abs(win.scrollY - target()) > 2) win.scrollTo({ top: target(), behavior: "instant" });
      expect(Math.abs(win.scrollY - target()), "scroll at the end of the section").to.be.at.most(2);
    });
  });
});

When("I stop scrolling halfway through {string}", () => {
  cy.get("#como-trabajo > div").first().then(($track) => {
    const el = $track[0];
    const top = el.getBoundingClientRect().top + pageScrollY(el);
    const max = el.offsetHeight - pageHeight(el);
    // Un punto cualquiera del segundo compás, lejos de sus bordes.
    const y = Math.round(top + max * 0.47);
    cy.scrollTo(0, y, { duration: 0 });
    cy.wrap(y).as("stoppedAt");
  });
});

Then("the page stays where I left it", () => {
  cy.wait(1200);
  cy.get<number>("@stoppedAt").then((y) => {
    cy.window().its("scrollY").should("be.closeTo", y, 2);
  });
});

Then("the measure in focus is {int}", (n: number) => {
  cy.get('#como-trabajo li[data-focus="true"]').should("have.length", 1);
  cy.get("#como-trabajo li[data-focus]").eq(n - 1).should("have.attr", "data-focus", "true");
});

When("I skip {string}", () => {
  cy.get("#como-trabajo").scrollIntoView();
  cy.get("[data-skip-how]").click();
});

Then("the stack section is in view", () => {
  cy.get("#stack").should(($s) => {
    const top = $s[0].getBoundingClientRect().top;
    expect(top).to.be.within(-5, Cypress.config("viewportHeight") / 2);
  });
});

Then("no cliché is struck yet", () => {
  cy.get('#como-trabajo [data-row][data-struck="true"]').should("have.length", 0);
});

Then("every cliché I passed is struck through", () => {
  cy.wait(1500);
  cy.window().then((win) => {
    const sec = win.document.querySelector("#como-trabajo")!;
    const track = sec.querySelector(":scope > div")!;
    const tr = track.getBoundingClientRect();
    const rows = [...sec.querySelectorAll("[data-row]")].map((li) => {
      const r = li.getBoundingClientRect();
      const cs = win.getComputedStyle(li);
      return `#${(li as HTMLElement).dataset.row} struck=${(li as HTMLElement).dataset.struck} prog=${(li as HTMLElement).dataset.progress} top=${r.top.toFixed(0)} h=${r.height.toFixed(0)} tf=${cs.transform} op=${cs.opacity} vis=${cs.visibility}`;
    });
    const st = (win as unknown as { ScrollTrigger?: { getAll(): { start: number; end: number; progress: number; trigger?: Element }[] } }).ScrollTrigger;
    const sts = st ? st.getAll().filter((t) => t.trigger && sec.contains(t.trigger)).map((t) => `${t.start.toFixed(0)}-${t.end.toFixed(0)}@${t.progress.toFixed(2)}`) : ["no global ST"];
    const msg = `DIAG layout=${sec.getAttribute("data-how-layout")} scrollY=${win.scrollY} ih=${win.innerHeight} docH=${win.document.documentElement.scrollHeight} trackTop=${tr.top.toFixed(0)} trackH=${tr.height.toFixed(0)} | ${rows.join(" | ")} | ST: ${sts.join(", ")}`;
    expect(rows.every((r) => r.includes("struck=true")), msg).to.eq(true);
  });
});

// ── 08 · /automation y /dev ───────────────────────────────────────────────
const pagePath: Record<string, string> = { suite: "automation", code: "dev", ybank: "ybank" };

Given("I open the {word} page in {string}", (page: string, lang: string) => {
  cy.visit(`/${lang}/${pagePath[page]}/`);
  cy.get("h1").should("be.visible");
});

Then("the playhead is on step {int}", (n: number) => {
  cy.get("[data-playhead]").should("have.attr", "data-playhead", String(n - 1));
});

When("I choose the scenario {string}", (name: string) => {
  cy.contains("[data-scenario-list] button", name).click();
});

Then("the player opens on the failing step of the first red scenario, if there is one", () => {
  // Con una ejecución toda en verde no hay nada que abrir: el reproductor empieza en el paso 1.
  cy.get("[data-scenario-list] button").then(($b) => {
    const red = [...$b].find((b) => b.getAttribute("data-status") === "failed");
    if (!red) {
      cy.get("[data-playhead]").should("have.attr", "data-playhead", "0");
      return;
    }
    cy.wrap(red).should("have.attr", "aria-current", "true");
    cy.get('[data-step-staff] [data-step-note="failed"]').should("have.length", 1);
  });
});

When("I go to the next step", () => {
  cy.get('[data-control="next"]').click();
});

Then("the first {int} notes have sounded", (n: number) => {
  cy.get("[data-step-staff] [data-step-note]").each(($note, i) => {
    if (i < n) expect($note.attr("data-step-note")).to.not.eq("waiting");
    else expect($note.attr("data-step-note")).to.eq("waiting");
  });
});

// ── 09 · Sonido opcional ──────────────────────────────────────────────────
type AudioWin = Window & { __audio: number; AudioContext: typeof AudioContext };

const countAudio = (win: Window) => {
  const w = win as AudioWin;
  w.__audio = 0;
  const Real = w.AudioContext;
  w.AudioContext = class extends Real {
    constructor(...args: ConstructorParameters<typeof AudioContext>) {
      super(...args);
      w.__audio += 1;
    }
  };
};

Given("I open the portfolio in {string} listening for audio", (lang: string) => {
  cy.clearLocalStorage();
  cy.visit(`/${lang}/`, { onBeforeLoad: countAudio });
  cy.get("h1").should("be.visible");
});

When("I touch the note {string}", (name: string) => {
  home.note(name).filter(":visible").first().click();
});

When("I turn sound on", () => {
  cy.get("[data-sound-toggle]").filter(":visible").first().click();
});

When("I reload the page", () => {
  cy.reload();
  cy.get("h1").should("be.visible");
});

When("I listen to the latest run", () => {
  cy.get("[data-listen]").scrollIntoView().click();
});

Then("no audio has been started", () => {
  cy.window().its("__audio").should("eq", 0);
});

Then("audio has been started", () => {
  cy.window().its("__audio").should("be.gte", 1);
});

// En móvil el idioma ya se toma del navegador: la barra se queda con el sonido.
Then("the sound switch is in the top bar", () => {
  cy.get("header > div [data-sound-toggle]").filter(":visible").should("have.length", 1).and("have.attr", "aria-pressed", "false");
});

Then("the language switch is not in the top bar", () => {
  cy.get("header > div a[hreflang]").should("not.be.visible");
});

When("I open the menu", () => {
  cy.get('[aria-controls="menu-movil"]').click();
});

Then("I can switch the language from the menu", () => {
  cy.get("#menu-movil a[hreflang]").should("be.visible").click();
  cy.location("pathname").should("eq", "/en/");
  cy.get("html").should("have.attr", "lang", "en");
});

Then("sound is off", () => {
  cy.get("[data-sound-toggle]").first().should("have.attr", "aria-pressed", "false");
});

Then("sound is on", () => {
  cy.get("[data-sound-toggle]").first().should("have.attr", "aria-pressed", "true");
});

// ── Hotfix: el gran pentagrama no desborda en móvil ───────────────────────
Given("I am on a {int} pixels wide screen", (width: number) => {
  cy.viewport(width, 800);
});

Then("the grand staff fits inside the page", () => {
  cy.document().its("documentElement.scrollWidth").then((sw) => {
    cy.window().its("innerWidth").should("be.gte", sw);
  });
  cy.get("[data-grand-staff]").then(($fig) => {
    const right = $fig[0].getBoundingClientRect().right;
    cy.get("[data-grand-staff] [data-note]").filter(":visible").each(($n) => {
      expect($n[0].getBoundingClientRect().right).to.be.at.most(right + 1);
      // Cada etiqueta en una sola línea: ".NET Core" no se parte en dos.
      expect($n[0].getBoundingClientRect().height, $n.attr("data-note")).to.be.lessThan(40);
    });
  });
});

// ── 07 · Coreografía lineal: el scroll es la línea de tiempo ──────────────
const progressOf = () =>
  cy.get("#como-trabajo li[data-row]").then(($rows) => [...$rows].map((r) => Number(r.getAttribute("data-progress") ?? 0)));

const walkHowIWork = (fractions: number[]) => {
  const seen: number[][] = [];
  cy.get("#como-trabajo > div").first().then(($track) => {
    const el = $track[0];
    const top = el.getBoundingClientRect().top + pageScrollY(el);
    const max = el.offsetHeight - Cypress.config("viewportHeight");
    fractions.forEach((f) => {
      cy.scrollTo(0, Math.round(top + max * f), { duration: 0 });
      cy.wait(350);
      progressOf().then((p) => seen.push(p));
    });
  });
  return cy.wrap(seen).as("seen");
};

When("I scroll down through {string} in small steps", () => {
  walkHowIWork([0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95]);
});

When("I scroll back up through {string} in small steps", () => {
  walkHowIWork([0.95, 0.85, 0.75, 0.65, 0.55, 0.45, 0.35, 0.25, 0.15, 0.05]);
});

Then("the progress of every measure only grew", () => {
  cy.get<number[][]>("@seen").then((seen) => {
    for (let k = 1; k < seen.length; k += 1) seen[k].forEach((v, i) => expect(v, `compás ${i + 1}`).to.be.at.least(seen[k - 1][i] - 0.001));
    expect(seen[seen.length - 1].some((v, i) => v > seen[0][i])).to.eq(true);
  });
});

Then("the progress of every measure only shrank", () => {
  cy.get<number[][]>("@seen").then((seen) => {
    for (let k = 1; k < seen.length; k += 1) seen[k].forEach((v, i) => expect(v, `compás ${i + 1}`).to.be.at.most(seen[k - 1][i] + 0.001));
  });
});

// ── 05 · Movimiento con GSAP ──────────────────────────────────────────────
Then("the entrance of the score finishes", () => {
  cy.get("html", { timeout: 8000 }).should("have.attr", "data-intro", "done");
});

Then("the whole grand staff is visible", () => {
  cy.get("[data-grand-staff] [data-note]")
    .filter(":visible")
    .each(($n) => expect(Number(getComputedStyle($n[0]).opacity)).to.eq(1));
  cy.get("[data-grand-staff] [data-staff-line]").each(($l) => expect(getComputedStyle($l[0]).transform).to.match(/none|matrix\(1, 0, 0, 1/));
});

When("I sweep the pointer across the grand staff", () => {
  cy.get("[data-staff-cursor]").parent().then(($box) => {
    const r = $box[0].getBoundingClientRect();
    const y = r.top + r.height * 0.75;
    cy.wrap($box).trigger("pointerover", { clientX: r.left + 2, clientY: y, pointerType: "mouse" });
    for (let k = 1; k <= 20; k += 1) cy.wrap($box).trigger("pointermove", { clientX: r.left + (r.width * k) / 20, clientY: y, pointerType: "mouse" });
  });
});

Then("the playback cursor is shown", () => {
  cy.get("[data-staff-cursor]").should(($c) => expect(Number(getComputedStyle($c[0]).opacity)).to.be.greaterThan(0.5));
});

Then("the notes it crossed were struck", () => {
  // Una nota golpeada recibe una escala animada (GSAP deja el estilo en línea).
  cy.get("[data-grand-staff] [data-note] > span:first-child").should(($heads) => {
    const struck = [...$heads].filter((h) => (h as HTMLElement).style.transform !== "");
    expect(struck.length).to.be.greaterThan(3);
  });
});

Then("the score was never hidden", () => {
  cy.get("[data-hero]").should("have.css", "visibility", "visible");
  cy.get("html").should("not.have.attr", "data-intro");
  cy.get("h1").should("have.css", "opacity", "1");
});

Then("every section closes with a full double barline", () => {
  cy.get(".bar-double").each(($s) => expect(getComputedStyle($s[0]).getPropertyValue("--bar").trim()).to.eq("100%"));
});

// ── 05 · Movimiento fase 2 ────────────────────────────────────────────────
Then("the projects are sliding to their new order", () => {
  cy.get("[data-work]").should(($items) => {
    expect([...$items].some((el) => /translate/.test((el as HTMLElement).style.transform))).to.eq(true);
  });
});

Then("the projects end at rest in the order {string}", (csv: string) => {
  cy.get("[data-work]", { timeout: 6000 }).should(($items) => {
    expect([...$items].map((el) => el.getAttribute("data-work")).join(",")).to.eq(csv);
    expect([...$items].every((el) => !(el as HTMLElement).style.transform || /0px, 0px/.test((el as HTMLElement).style.transform))).to.eq(true);
  });
});

When("I scroll to the stack", () => {
  cy.get("[data-stack-grid]").scrollIntoView({ offset: { top: -200, left: 0 } });
});

Then("the stack playback cursor passes", () => {
  cy.get("[data-stack-head]", { timeout: 4000 }).should(($h) => expect(Number(getComputedStyle($h[0]).opacity)).to.be.greaterThan(0.3));
});

Then("every function of the stack ends visible", () => {
  cy.get("[data-stack-grid] li", { timeout: 6000 }).should(($li) => {
    expect([...$li].every((l) => getComputedStyle(l).opacity === "1")).to.eq(true);
  });
  cy.get("[data-stack-head]", { timeout: 6000 }).should(($h) => expect(Number(getComputedStyle($h[0]).opacity)).to.eq(0));
});

const scaleXOf = (el: Element) => {
  const t = getComputedStyle(el).transform;
  return t === "none" ? 1 : Number(t.match(/matrix\(([^,]+)/)?.[1] ?? 1);
};

When("I bring the career timeline into view", () => {
  cy.get("[data-polyphony]").then(($f) => {
    const top = $f[0].getBoundingClientRect().top + pageScrollY($f[0]);
    cy.scrollTo(0, top - Cypress.config("viewportHeight") * 0.7, { duration: 0 });
  });
  cy.wait(900);
});

When("I scroll past the career timeline", () => {
  cy.get("[data-polyphony]").then(($f) => {
    const top = $f[0].getBoundingClientRect().top + pageScrollY($f[0]);
    cy.scrollTo(0, top - Cypress.config("viewportHeight") * 0.2, { duration: 0 });
  });
  cy.wait(1200);
});

Then("the career timeline is partly written", () => {
  cy.get("[data-pbar]").then(($b) => {
    const s = [...$b].map(scaleXOf);
    expect(s.some((v) => v < 0.99), "alguna barra a medias o sin escribir").to.eq(true);
    expect(s.some((v) => v > 0.01), "alguna barra ya escrita").to.eq(true);
  });
});

Then("the career timeline is fully written", () => {
  cy.get("[data-pbar]").should(($b) => expect([...$b].every((b) => scaleXOf(b) > 0.99)).to.eq(true));
});

// ── 05 · Movimiento fase 3 ────────────────────────────────────────────────
When("I scroll to the tuning staff", () => {
  cy.get("[data-tuning]").first().scrollIntoView({ offset: { top: -200, left: 0 } });
});

Then("every note of the tuning staff ends visible", () => {
  cy.get("[data-tuning] svg", { timeout: 6000 }).should(($svgs) => {
    const shown = [...$svgs].filter((s) => s.getBoundingClientRect().width > 0);
    const notes = shown.flatMap((s) => Array.from(s.querySelectorAll("[data-tuning-note]")));
    expect(notes.length).to.be.greaterThan(0);
    expect(notes.every((n) => getComputedStyle(n).opacity === "1")).to.eq(true);
  });
});

When("I scroll to the coda", () => {
  cy.get("#contacto").scrollIntoView();
});

Then("the final barline is fully drawn", () => {
  cy.get('[data-bar="final"]', { timeout: 6000 }).should(($b) => {
    const t = getComputedStyle($b[0]).transform;
    expect(t === "none" || /^matrix\(1, 0, 0, 1/.test(t), t).to.eq(true);
  });
});

Then("the playback cursor rewinds across the grand staff", () => {
  cy.get("[data-staff-cursor]", { timeout: 6000 }).should(($c) => expect(Number(getComputedStyle($c[0]).opacity)).to.be.greaterThan(0.5));
});

// ── 10 · Developer Wrapped ────────────────────────────────────────────────
Given("I open the wrapped in {string}", (lang: string) => {
  cy.visit(`/${lang}/wrapped/`);
  cy.get("[data-wrapped]").should("be.visible");
});

Then("I see screen {int} of {int}", (i: number, n: number) => {
  cy.get("[data-wrapped]").should("have.attr", "data-index", String(i - 1));
  cy.get("[data-slide]").should("have.length", n);
  cy.get(`[data-slide="${i - 1}"]`).should("not.have.attr", "aria-hidden", "true");
});

Then("the story controls are labelled", () => {
  ["[data-wrapped-prev]", "[data-wrapped-next]", "[data-wrapped-pause]", "[data-wrapped-close]"].forEach((sel) => {
    cy.get(sel).should("have.attr", "aria-label");
  });
});

When("I pause the story", () => {
  cy.get("[data-wrapped-pause]").then(($b) => {
    if ($b.attr("aria-pressed") !== "true") cy.wrap($b).click();
  });
  cy.get("[data-wrapped-pause]").should("have.attr", "aria-pressed", "true");
});

When("I go to the next screen of the story", () => {
  cy.get("[data-wrapped-next]").click();
});

When("I press the {string} key", (key: string) => {
  cy.get("body").trigger("keydown", { key });
});

When("I wait {int} seconds", (s: number) => {
  cy.wait(s * 1000);
});

When("I go to the last screen of the story", () => {
  cy.get("[data-slide]").its("length").then((n) => {
    for (let k = 1; k < n; k += 1) cy.get("[data-wrapped-next]").click();
  });
});

Then("the story offers a way back to the portfolio", () => {
  cy.get('[data-slide="9"] [data-wrapped-back]').should("be.visible").and("have.attr", "href").and("match", /^\/(es|en)\/$/);
});

// ── 12 · Navegación y proyectos ───────────────────────────────────────────
Then("the header is still at the top of the screen", () => {
  home.siteHeader().should("be.visible").then(($h) => {
    expect($h[0].getBoundingClientRect().top).to.be.within(-1, 1);
  });
});

Then("the header offers the sections {string}", (list: string) => {
  home.headerAnchors().then(($a) => {
    expect([...$a].map((a) => a.textContent?.trim())).to.deep.eq(list.split(","));
  });
});

When("I open the extras", () => home.openExtras());

Then("the extras lead to the pages {string}", (list: string) => {
  home.extrasLinks().then(($a) => {
    const paths = [...$a].map((a) => a.getAttribute("href")?.replace(/^\/(es|en)\//, "").replace(/\/$/, ""));
    expect(paths).to.deep.eq(list.split(","));
  });
});

Then("the header has no focus selector of its own", () => {
  home.visibleHeaderFocusSwitches().should("have.length", 0);
});

Then("every project summary reads in full", () => {
  home.workSummaries().each(($p) => {
    const style = $p[0].ownerDocument.defaultView!.getComputedStyle($p[0]);
    expect(style.webkitLineClamp === "" || style.webkitLineClamp === "none", "no line clamp").to.eq(true);
    expect($p[0].scrollHeight, "nothing hidden").to.be.at.most($p[0].clientHeight + 1);
  });
});

Then("every project link that leaves the site opens safely", () => {
  home.projectLinks().each(($a) => {
    const href = $a.attr("href") ?? "";
    if (/^https?:\/\//.test(href)) {
      expect($a.attr("target")).to.eq("_blank");
      expect($a.attr("rel") ?? "").to.contain("noopener");
    }
  });
});

// ── 13 · Sistema de voces ─────────────────────────────────────────────────
Then("the stack column {string} sounds in the {string} voice", (id: string, voice: string) => {
  home.stackColumn(id).should("have.attr", "data-voice", voice);
});

Then("the stack says {string} was used in {string}", (tech: string, slugs: string) => {
  cy.viewport(1440, 900);
  home.stackUsage(tech).should("eq", slugs);
});

Then("every note head of the tuning staff is at least {int} pixels tall", (px: number) => {
  cy.viewport(1440, 900);
  cy.get("[data-tuning]").first().scrollIntoView({ offset: { top: -200, left: 0 } });
  cy.get("[data-tuning] svg").should(($svgs) => {
    const heads = [...$svgs]
      .filter((s) => s.getBoundingClientRect().width > 0)
      .flatMap((s) => Array.from(s.querySelectorAll("[data-tuning-note] ellipse")));
    expect(heads.length).to.be.greaterThan(0);
    heads.forEach((h) => expect(h.getBoundingClientRect().height).to.be.at.least(px));
  });
});

Then("the double bar of {string} is fully drawn", (id: string) => {
  cy.get(`#${id}.bar-double`).should(($s) => {
    const win = $s[0].ownerDocument.defaultView!;
    expect(win.getComputedStyle($s[0]).getPropertyValue("--bar").trim()).to.eq("100%");
  });
});

When("I follow the case study link of {string}", (slug: string) => {
  cy.get(`#trabajo-${slug} [data-project-link="case"]`).click();
});

Then("I am on the {string} case study", (slug: string) => {
  cy.location("pathname").should("match", new RegExp(`/${slug}/$`));
  cy.get(`main[data-case="${slug}"] h1`).should("be.visible");
});

Then("every screenshot of the case has a description", () => {
  cy.get("[data-case-screen] img").should("have.length.at.least", 4).each(($img) => {
    expect(($img.attr("alt") ?? "").trim().length, "alt").to.be.greaterThan(20);
  });
});

Then("every link that leaves the case opens safely", () => {
  cy.get("[data-case-link]").should("have.length.at.least", 2).each(($a) => {
    expect($a.attr("target")).to.eq("_blank");
    expect($a.attr("rel") ?? "").to.contain("noopener");
  });
});

Then("the case explains how it is tested with {string}", (csv: string) => {
  const tools = csv.split(",").map((s) => s.trim());
  cy.get("[data-case-tests]").within(() => tools.forEach((t) => cy.contains("dt", t)));
});

Then("the work image of {string} is a real screenshot", (slug: string) => {
  cy.get(`#trabajo-${slug} img`).first().should("have.attr", "alt").and("not.match", /^(Bodegón|Still life)/);
});

Then("each role in the career appears once on screen", () => {
  cy.get("[data-timeline]").should(($ol) => {
    const win = $ol[0].ownerDocument.defaultView!;
    // La lista queda para lectores de pantalla: su caja es de 1 px y recorta lo que tiene dentro.
    const wrap = $ol.parent()[0];
    const box = wrap.getBoundingClientRect();
    expect(box.width * box.height, "visible area of the list").to.be.lessThan(4);
    expect(win.getComputedStyle(wrap).overflow).to.eq("hidden");
  });
  cy.get("[data-polyphony] figcaption").should("be.visible");
  cy.get("[data-polyphony-hint]").should("be.visible");
});

// ── Primera pantalla, CV y nombre del menú ────────────────────
When("I follow {string} from the opening", (label: string) => {
  cy.get("[data-see-work]").should("be.visible").and("contain.text", label).click();
});

Then("the work section is in view", () => {
  cy.get("#trabajo").should(($s) => {
    const top = $s[0].getBoundingClientRect().top;
    expect(top).to.be.lessThan(Cypress.config("viewportHeight") / 2);
  });
});

Then("every CV link is a solid wine button", () => {
  cy.get("[data-hero] [data-cv]").each(($a) => {
    const bg = getComputedStyle($a[0]).backgroundColor;
    expect(bg, "fondo del CV").not.to.match(/rgba\(0, 0, 0, 0\)|transparent/);
  });
});

Then("the main navigation is named {string}", (name: string) => {
  cy.get("header nav").first().should("have.attr", "aria-label", name);
});

// ── Sitemap ───────────────────────────────────────────────────
When("I request {string}", (path: string) => {
  cy.request(path).as("response");
});

Then("the response lists {string} and {string}", (a: string, b: string) => {
  cy.get<Cypress.Response<string>>("@response").then((r) => {
    expect(r.status).to.eq(200);
    expect(r.body).to.include(`${a}</loc>`);
    expect(r.body).to.include(`${b}</loc>`);
  });
});
