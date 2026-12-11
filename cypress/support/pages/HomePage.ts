/**
 * Page Object de la home. Toda interacción con el DOM pasa por aquí:
 * los step definitions solo hablan en lenguaje de negocio.
 */
export type Lang = "es" | "en";
export type Focus = "general" | "backend" | "qa";
export type StaffName = "build" | "verify";

/** Todo lo del gran pentagrama vive dentro del hero; nada fuera de él debe confundirse con sus notas. */
const GRAND = "[data-grand-staff]";

const focusLabel: Record<string, Focus> = { General: "general", "Back-End": "backend", QA: "qa" };

export class HomePage {
  visit(lang: Lang, focus?: Focus, hash = "") {
    const query = focus && focus !== "general" ? `?enfoque=${focus}` : "";
    cy.visit(`/${lang}/${query}${hash ? `#${hash}` : ""}`);
    cy.get("h1").should("be.visible");
    // La página está lista cuando el hero terminó su entrada (o no la tuvo: movimiento reducido).
    cy.get("html.motion-ready", { timeout: 8000 }).should("not.have.attr", "data-intro", "running");
  }

  readAs(label: string) {
    const focus = focusLabel[label];
    if (!focus) throw new Error(`Enfoque desconocido: ${label}`);
    cy.get(`[data-mode="${focus}"]`).click();
    cy.get(`[data-mode="${focus}"]`).should("have.attr", "aria-pressed", "true");
  }

  selectedFocus() {
    return cy.get('[data-mode][aria-pressed="true"]').invoke("attr", "data-mode");
  }

  notes(staff: StaffName) {
    return cy.get(`${GRAND} [data-staff="${staff}"] [data-note]`).filter(":visible");
  }

  note(name: string) {
    return cy.get(`${GRAND} [data-note="${name}"]`);
  }

  soundingNotes() {
    // Solo las notas que se muestran en este ancho (las de escritorio van con display: none en móvil).
    // No se usa :visible: Cypress considera oculta una nota en opacidad 0 a mitad de una animación.
    return cy.get(`${GRAND} [data-note][data-sounding="true"]`).filter((_, el) => (el as HTMLElement).offsetParent !== null);
  }

  focusProject(name: string) {
    cy.get("[data-project]").contains(name).closest("[data-project]").focus();
  }

  pointAtNote(name: string) {
    this.note(name).focus();
  }

  markedProjects() {
    return cy.get('[data-project][data-marked="true"]');
  }

  cvLinks() {
    return cy.get("[data-cv]");
  }

  switchLanguage() {
    cy.get("header a[hreflang]").click();
  }

  preview() {
    return cy.get('[data-preview] [data-shown="true"]');
  }

  /** Texto visible de la página entera (header, secciones y coda). */
  pageText() {
    return cy.get("body").invoke("text");
  }

  /** Enlace de la navegación principal que lleva a una ruta (p. ej. "automation"). */
  navLinkTo(path: string) {
    return cy.get(`header nav a[href$="/${path}/"]`).first();
  }

  /** Correo que ofrece la Coda (el del enlace mailto). */
  codaEmail() {
    return cy.get('#contacto a[href^="mailto:"]').first().invoke("attr", "href").then((href) => String(href).replace("mailto:", ""));
  }

  /** Pulsa "Copiar correo" con el portapapeles del navegador observado (sin pedir permisos reales). */
  copyEmailFromCoda() {
    cy.window().then((win) => {
      if (!win.navigator.clipboard) {
        Object.defineProperty(win.navigator, "clipboard", { value: { writeText: () => Promise.resolve() }, configurable: true });
      }
      cy.stub(win.navigator.clipboard, "writeText").as("clipboardWrite").resolves();
    });
    cy.get("[data-copy-email]").scrollIntoView().click();
  }

  copyStatus() {
    return cy.get("[data-copy-status]");
  }

  siteHeader() {
    return cy.get("[data-site-header]");
  }

  /** Enlaces visibles de la navegación principal en escritorio. */
  headerAnchors() {
    return cy.get("[data-site-header] nav > ul > li > a").filter(":visible");
  }

  openExtras() {
    cy.get("[data-extras]").click();
    cy.get("[data-extras]").should("have.attr", "aria-expanded", "true");
  }

  extrasLinks() {
    return cy.get("#menu-extras a").filter(":visible");
  }

  /** Selectores de enfoque («Leer como») que se ven ahora mismo, fuera del hero. */
  visibleHeaderFocusSwitches() {
    return cy.get("body").then(($b) => Cypress.$($b).find("[data-header-mode]").filter(":visible"));
  }

  workSummaries() {
    return cy.get("[data-work] [data-summary]");
  }

  stackColumn(id: string) {
    return cy.get(`[data-stack="${id}"]`);
  }

  /** Proyectos (por slug) que la columna del Stack atribuye a una tecnología. */
  stackUsage(tech: string) {
    return cy.get("[data-stack-grid] li").contains(tech).closest("li").find("[data-used-in]").invoke("attr", "data-used-in");
  }

  projectLinks() {
    return cy.get("#trabajo").then(($s) => Cypress.$($s).find("[data-project-link]"));
  }
}

export const home = new HomePage();
