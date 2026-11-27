import { StrictMode, createElement } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { siteConfig } from "./config/site";
import { initTheme } from "./theme";
import "./styles/globals.css";

function toCssVariableName(key) {
  return `--color-skyware-${key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)}`;
}

function applyBrandColors(colors) {
  Object.entries(colors).forEach(([key, value]) => {
    document.documentElement.style.setProperty(toCssVariableName(key), value);
  });
}

/**
 * Monta una página de la aplicación compartiendo estilos, colores de marca y
 * el árbol de React. Cada HTML del build multipágina importa un entry distinto
 * y llama aquí, de modo que el arranque no duplica lógica entre páginas.
 *
 * @param {import("react").ComponentType} Page Componente raíz de la página.
 */
export function startApp(Page) {
  const container = document.getElementById("root");

  if (!container) {
    throw new Error("No se encontró el contenedor #root para montar la página.");
  }

  initTheme();
  applyBrandColors(siteConfig.colors);

  const tree = createElement(StrictMode, null, createElement(Page));

  // En el build, el HTML llega prerenderizado desde el mismo árbol React: se
  // hidrata sin reemplazarlo. En dev el contenedor está vacío y se monta.
  if (container.hasChildNodes()) {
    hydrateRoot(container, tree);
  } else {
    createRoot(container).render(tree);
  }
}
