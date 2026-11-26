import { useLayoutEffect, useState } from "react";

const MIN_VIEWPORT_WIDTH = 1024;
const MIN_VIEWPORT_HEIGHT = 700;

const INITIAL_STATE = { isSticky: false, isCovered: false };

/**
 * Fija el hero al scroll solo cuando la composición lo admite y lo libera
 * cuando la siguiente superficie ya lo cubre por completo.
 *
 * - Solo se activa en desktop (>=1024px), con viewport alto (>=700px) y si el
 *   hero cabe en pantalla; en móvil, reduced-motion, ventanas bajas o heroes
 *   más altos que el viewport se deja el flujo normal.
 * - La posición se mide con ResizeObserver (altura real del hero) y el scroll
 *   se escucha de forma pasiva con, como máximo, un requestAnimationFrame
 *   pendiente. El estado de React solo cambia al cruzar los umbrales.
 * - Al cubrirse por completo se retira sticky: el hero vuelve a su posición
 *   natural, queda fuera de pantalla y sus IntersectionObserver detienen los
 *   efectos. Al volver arriba se reactiva sin remontar ni reiniciar la intro.
 *
 * @param {import("react").RefObject<HTMLElement>} ref Elemento del hero.
 * @param {{ enabled?: boolean }} [options]
 * @returns {{ isSticky: boolean, isCovered: boolean }}
 */
export default function useStickyHero(ref, { enabled = true } = {}) {
  const [state, setState] = useState(INITIAL_STATE);

  useLayoutEffect(() => {
    const node = ref.current;

    if (!node || !enabled) {
      setState((previous) =>
        previous.isSticky || previous.isCovered ? INITIAL_STATE : previous,
      );
      return undefined;
    }

    let frameId = 0;
    let heroHeight = node.offsetHeight;

    const commit = () => {
      frameId = 0;

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const scrollTop = window.scrollY || window.pageYOffset || 0;
      const eligible =
        viewportWidth >= MIN_VIEWPORT_WIDTH &&
        viewportHeight >= MIN_VIEWPORT_HEIGHT &&
        heroHeight > 0 &&
        heroHeight <= viewportHeight + 1;
      const nextCovered = eligible && scrollTop >= heroHeight - 1;
      const nextSticky = eligible && !nextCovered;

      setState((previous) =>
        previous.isSticky === nextSticky && previous.isCovered === nextCovered
          ? previous
          : { isSticky: nextSticky, isCovered: nextCovered },
      );
    };

    const schedule = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(commit);
      }
    };

    const measure = () => {
      heroHeight = node.offsetHeight;
      schedule();
    };

    // Primera decisión antes del pintado (incluye recargas con scroll restaurado).
    commit();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);

    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resizeObserver?.observe(node);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      resizeObserver?.disconnect();
    };
  }, [enabled, ref]);

  return state;
}
