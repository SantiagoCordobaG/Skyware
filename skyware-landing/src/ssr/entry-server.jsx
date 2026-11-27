import { StrictMode, createElement } from "react";
import { renderToString } from "react-dom/server";
import SkywareLandingPage from "../App.jsx";
import NosotrosPage from "../pages/NosotrosPage.jsx";
import ProyectosPage from "../pages/ProyectosPage.jsx";
import ServiciosPage from "../pages/ServiciosPage.jsx";
import { seoRoutes } from "../config/seo.js";

const pages = {
  "/": SkywareLandingPage,
  "/servicios/": ServiciosPage,
  "/proyectos/": ProyectosPage,
  "/Nosotros/": NosotrosPage,
};

export const prerenderPaths = seoRoutes.map((route) => route.path);

/**
 * Renderiza una página a HTML para el prerender del build. Usa exactamente
 * los mismos componentes que hidrata el cliente.
 *
 * @param {string} pathname Ruta canónica que se va a prerenderizar.
 * @returns {string} Markup de React.
 */
export function render(pathname) {
  const Page = pages[pathname];

  if (!Page) {
    throw new Error(`No hay un componente para prerenderizar ${pathname}.`);
  }

  return renderToString(
    createElement(StrictMode, null, createElement(Page)),
  );
}
