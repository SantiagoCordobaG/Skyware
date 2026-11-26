import { useCallback, useSyncExternalStore } from "react";

function getMediaQueryList(query) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }

  return window.matchMedia(query);
}

/**
 * Suscripción reactiva a una media query CSS.
 *
 * Usa useSyncExternalStore para leer el valor real en el primer render (sin
 * esperar a un efecto posterior) y para suscribirse a los cambios del
 * breakpoint con limpieza automática. En un entorno sin `window` devuelve
 * `false`, de modo que el render en servidor no falla.
 *
 * @param {string} query Media query válida, por ejemplo "(max-width: 767px)".
 * @returns {boolean} true mientras la media query coincida.
 */
export default function useMediaQuery(query) {
  const subscribe = useCallback(
    (onStoreChange) => {
      const mediaQueryList = getMediaQueryList(query);

      if (!mediaQueryList) {
        return () => {};
      }

      if (typeof mediaQueryList.addEventListener === "function") {
        mediaQueryList.addEventListener("change", onStoreChange);
        return () => mediaQueryList.removeEventListener("change", onStoreChange);
      }

      mediaQueryList.addListener(onStoreChange);
      return () => mediaQueryList.removeListener(onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(
    () => getMediaQueryList(query)?.matches ?? false,
    [query],
  );

  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
