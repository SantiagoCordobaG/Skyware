import { useEffect, useRef } from "react";
import useScrollReveal from "../../hooks/useScrollReveal";
import FloatingWhatsAppButton from "./FloatingWhatsAppButton";
import Footer from "./Footer";
import Header from "./Header";
import "./PageLayout.css";
import "./ScrollReveal.css";

function scrollToHashTarget() {
  const { hash } = window.location;

  if (!hash || hash.length < 2) {
    return;
  }

  let id;

  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return;
  }

  const target = document.getElementById(id);

  if (!target) {
    return;
  }

  // El hash existe antes de que React monte la sección: se resuelve una vez
  // montada, sin interceptar la navegación nativa posterior.
  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;

  root.style.scrollBehavior = "auto";

  try {
    target.scrollIntoView({ block: "start" });
  } finally {
    root.style.scrollBehavior = previousBehavior;
  }
}

/**
 * Envoltorio común de todas las páginas: cabecera fija, contenido, pie y
 * botón flotante. En las internas reserva la altura de la cabecera fija para
 * que la primera sección no quede tapada y expone un h1 solo para tecnologías
 * de asistencia, sin ocupar espacio visual.
 */
export default function PageLayout({
  currentPath = "/",
  pageTitle,
  children,
}) {
  const isHome = currentPath === "/";
  const mainRef = useRef(null);

  useScrollReveal(mainRef);

  useEffect(() => {
    const frame = window.requestAnimationFrame(scrollToHashTarget);

    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <Header currentPath={currentPath} />
      <main
        ref={mainRef}
        id="contenido"
        className={`min-h-screen bg-[var(--theme-page)] font-sans text-[var(--theme-ink)] ${
          isHome ? "" : "page-shell pt-20"
        }`}
      >
        {pageTitle ? <h1 className="sr-only">{pageTitle}</h1> : null}
        {children}
      </main>
      <Footer />
      <FloatingWhatsAppButton />
    </>
  );
}
