import "@testing-library/cypress/add-commands";
import "cypress-axe";

// Las transiciones entre documentos (@view-transition en globals.css) las crea Chrome, no la app.
// Cuando Chrome cancela una ("Transition was aborted because of invalid state"), rechaza promesas
// propias que ninguna página puede atender antes de que se rechacen, y Cypress lo trataba como un
// error de la app. Solo se ignora ese rechazo exacto; cualquier otro error sigue fallando la prueba.
Cypress.on("uncaught:exception", (err) => {
  if (/Transition was aborted because of invalid state/.test(err.message)) return false;
  return undefined;
});
