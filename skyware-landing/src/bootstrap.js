import { StrictMode, createElement } from "react";
import { createRoot } from "react-dom/client";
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

  createRoot(container).render(
    createElement(StrictMode, null, createElement(Page)),
  );
}
