import { useLayoutEffect, useEffect } from "react";

// En el servidor no existe layout; en el cliente el estado pendiente se aplica
// antes del primer pintado para no mostrar un parpadeo de contenido.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const REVEAL_ATTRIBUTE = "data-scroll-reveal";
const STATE_ATTRIBUTE = "data-reveal-state";
const PENDING = "pending";
const VISIBLE = "visible";

function isExcluded(element) {
  if (!element) {
    return true;
  }

  // Copias ocultas del carrusel y cualquier superficie aria-hidden.
  if (element.closest('[aria-hidden="true"]')) {
    return true;
  }

  // El carrusel de servicios conserva su propio movimiento; solo se revela su
  // encabezado, que queda fuera de este contenedor.
  return Boolean(element.closest(".carousel-scrollbar-hidden"));
}

/**
 * Grupos estáticos que pueden revelarse sin tocar la semántica ni el layout:
 * encabezados de sección, tarjetas article, tarjetas de catálogo con h3
 * directo, el bloque del enlace a proyectos y el pie. No se incluye el hero,
 * el carrusel, la cabecera, los controles flotantes ni las preguntas FAQ
 * dinámicas.
 */
function collectTargets(main, footer) {
  const targets = [];
  const seen = new Set();

  const add = (element) => {
    if (!element || seen.has(element)) {
      return;
    }

    seen.add(element);
    targets.push(element);
  };

  main.querySelectorAll("section:not(#inicio) h2").forEach((heading) => {
    if (heading.closest("article") || isExcluded(heading)) {
      return;
    }

    // SectionHeader envuelve etiqueta, título y descripción; en el CTA final
    // el padre es la tarjeta completa. Ambos son bloques sin anidar.
    add(heading.parentElement);
  });

  main
    .querySelectorAll("section:not(#inicio):not(#servicios) article")
    .forEach((article) => {
      if (!isExcluded(article)) {
        add(article);
      }
    });

  main.querySelectorAll("section:not(#inicio) li").forEach((item) => {
    if (isExcluded(item) || !item.querySelector(":scope > h3")) {
      return;
    }

    add(item);
  });

  main.querySelectorAll(".project-more-link").forEach((link) => {
    const wrapper = link.parentElement;

    if (wrapper && wrapper !== main && !isExcluded(link)) {
      add(wrapper);
    }
  });

  if (footer) {
    footer.querySelectorAll(":scope > *").forEach(add);
  }

  return targets;
}

/**
 * Revelado único por bloques al entrar en pantalla.
 *
 * - Sin JS, sin IntersectionObserver o con movimiento reducido no se aplica
 *   ningún estado pendiente: el HTML permanece visible.
 * - Solo se ocultan los bloques que ya están por debajo del viewport; lo que
 *   se ve en el primer pintado no se toca.
 * - Cada bloque se deja de observar al revelarse y no se repite.
 * - La limpieza (StrictMode incluido) retira observadores, listeners, atributos
 *   y estilos puntuales.
 *
 * @param {import("react").RefObject<HTMLElement>} mainRef Contenedor `main`.
 */
export default function useScrollReveal(mainRef) {
  useIsomorphicLayoutEffect(() => {
    const main = mainRef.current;

    if (
      !main ||
      typeof window === "undefined" ||
      typeof window.IntersectionObserver !== "function"
    ) {
      return undefined;
    }

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    if (motionQuery?.matches) {
      return undefined;
    }

    const targets = collectTargets(main, document.querySelector("footer"));

    if (!targets.length) {
      return undefined;
    }

    const touched = [];
    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight;
    const candidates = [];

    // Lecturas primero, escrituras después: una sola pasada de layout.
    targets.forEach((element) => {
      const rect = element.getBoundingClientRect();

      if (rect.height < 1 || rect.bottom <= 0 || rect.top < viewportHeight) {
        return;
      }

      candidates.push(element);
    });

    if (!candidates.length) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.setAttribute(STATE_ATTRIBUTE, VISIBLE);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );

    candidates.forEach((element) => {
      element.setAttribute(REVEAL_ATTRIBUTE, "");
      element.setAttribute(STATE_ATTRIBUTE, PENDING);
      observer.observe(element);
      touched.push(element);
    });

    const revealFocused = (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const pending = event.target.closest(
        `[${REVEAL_ATTRIBUTE}][${STATE_ATTRIBUTE}="${PENDING}"]`,
      );

      if (pending) {
        pending.setAttribute(STATE_ATTRIBUTE, VISIBLE);
        observer.unobserve(pending);
      }
    };

    // Si el movimiento reducido se activa en vivo, se cancela el observador y
    // todo queda visible sin reiniciar animaciones al desactivarlo después.
    const cancelForReducedMotion = (event) => {
      if (!event.matches) {
        return;
      }

      observer.disconnect();

      touched.forEach((element) => {
        element.setAttribute(STATE_ATTRIBUTE, VISIBLE);
        element.style.animation = "none";
      });
    };

    document.addEventListener("focusin", revealFocused, true);

    const supportsMotionChange =
      motionQuery && typeof motionQuery.addEventListener === "function";

    if (supportsMotionChange) {
      motionQuery.addEventListener("change", cancelForReducedMotion);
    } else if (motionQuery && typeof motionQuery.addListener === "function") {
      motionQuery.addListener(cancelForReducedMotion);
    }

    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", revealFocused, true);

      if (supportsMotionChange) {
        motionQuery.removeEventListener("change", cancelForReducedMotion);
      } else if (motionQuery && typeof motionQuery.removeListener === "function") {
        motionQuery.removeListener(cancelForReducedMotion);
      }

      touched.forEach((element) => {
        element.removeAttribute(REVEAL_ATTRIBUTE);
        element.removeAttribute(STATE_ATTRIBUTE);
        element.style.removeProperty("animation");
      });
    };
  }, [mainRef]);
}
