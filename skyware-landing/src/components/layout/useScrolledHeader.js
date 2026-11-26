import { useCallback, useSyncExternalStore } from "react";

const DEFAULT_THRESHOLD = 24;

function getScrollTop() {
  if (typeof window === "undefined") {
    return 0;
  }

  return window.scrollY || window.pageYOffset || 0;
}

/**
 * Indica si la cabecera fija debe mostrar su superficie sólida.
 *
 * Usa useSyncExternalStore para que el valor inicial sea correcto al montar
 * (incluida una recarga con la página ya desplazada) y para suscribirse al
 * scroll con un listener pasivo que React retira al desmontar. No programa
 * RAF ni actualiza estado cuando el booleano no cambia.
 *
 * @param {number} [threshold=24] Desplazamiento en píxeles a partir del cual
 *   se considera que la cabecera está desplazada.
 * @returns {boolean} true cuando scrollY supera el umbral.
 */
export default function useScrolledHeader(threshold = DEFAULT_THRESHOLD) {
  const limit = Number.isFinite(threshold) ? threshold : DEFAULT_THRESHOLD;

  const subscribe = useCallback((onStoreChange) => {
    if (typeof window === "undefined") {
      return () => {};
    }

    window.addEventListener("scroll", onStoreChange, { passive: true });

    return () => {
      window.removeEventListener("scroll", onStoreChange);
    };
  }, []);

  const getSnapshot = useCallback(() => getScrollTop() > limit, [limit]);
  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
