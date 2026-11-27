/**
 * Tema claro/oscuro de Skyware.
 *
 * Reglas del sistema:
 * - Sin preferencia guardada, manda `prefers-color-scheme` (CSS), también en
 *   sus cambios en vivo y sin JavaScript. Aquí no se escribe ningún atributo.
 * - Al elegir con el interruptor se guarda un override explícito y se aplica
 *   `data-theme` en <html>. Ese override gana a la media query en CSS.
 * - Si el almacenamiento falla, el override se aplica igual en memoria y el
 *   interruptor sigue funcionando; solo se pierde al recargar.
 *
 * `public/theme-init.js` replica la lectura del almacenamiento para aplicarla
 * antes de la primera pintura (evita el destello al recargar). Mantener ambos
 * con la misma clave y colores.
 */

export const THEME_STORAGE_KEY = "skyware-theme";
export const THEME_ATTRIBUTE = "data-theme";
export const THEME_EVENT = "skyware:theme-change";
export const THEME_COLORS = {
  light: "#F5F9FF",
  dark: "#121316",
};

const DARK_QUERY = "(prefers-color-scheme: dark)";

// Override en memoria para cuando localStorage no está disponible: el cambio
// sigue funcionando durante la visita aunque no se pueda recordar.
let memoryTheme = null;

/** @param {unknown} value @returns {"light"|"dark"|null} */
export function normalizeTheme(value) {
  return value === "light" || value === "dark" ? value : null;
}

/** @returns {"light"|"dark"|null} Preferencia guardada, o null si no hay. */
export function readStoredTheme() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return null;
  }
}

/** @returns {"light"|"dark"} Tema que expone el sistema ahora mismo. */
export function getSystemTheme() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return "light";
  }

  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/** @returns {"light"|"dark"} Override explícito o, en su defecto, sistema. */
export function getResolvedTheme() {
  return memoryTheme ?? readStoredTheme() ?? getSystemTheme();
}

function syncThemeColor(theme) {
  const color = THEME_COLORS[theme];

  if (!color || typeof document === "undefined") {
    return;
  }

  // Ambas etiquetas comparten contenido mientras hay override: la que el
  // navegador elija por `media` coincide con el tema aplicado.
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute("content", color);
  });
}

/**
 * Aplica un override explícito en <html> y alinea el color de la barra del
 * navegador.
 *
 * @param {"light"|"dark"} theme
 */
export function applyTheme(theme) {
  const next = normalizeTheme(theme);

  if (!next || typeof document === "undefined") {
    return;
  }

  document.documentElement.setAttribute(THEME_ATTRIBUTE, next);
  syncThemeColor(next);
}

/**
 * Arranque temprano desde el almacenamiento. Es idempotente con el script de
 * `public/theme-init.js` y cubre el caso de que ese archivo no se ejecute.
 */
export function initTheme() {
  const stored = readStoredTheme();

  if (stored) {
    applyTheme(stored);
  }
}

/** Guarda y aplica la elección. El almacenamiento es opcional. */
export function setTheme(theme) {
  const next = normalizeTheme(theme);

  if (!next) {
    return;
  }

  memoryTheme = next;

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Sin almacenamiento el cambio sigue siendo válido en esta visita.
  }

  applyTheme(next);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: next }));
}

/** Alterna respecto al tema resuelto actualmente. */
export function toggleTheme() {
  setTheme(getResolvedTheme() === "dark" ? "light" : "dark");
}

/**
 * Suscribe a cambios propios, de otra pestaña y del sistema. Es una función
 * estable a nivel de módulo para `useSyncExternalStore`.
 */
export function subscribeTheme(onChange) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const media =
    typeof window.matchMedia === "function"
      ? window.matchMedia(DARK_QUERY)
      : null;

  const handleStorage = (event) => {
    if (event.key !== THEME_STORAGE_KEY) {
      return;
    }

    memoryTheme = null;
    const stored = readStoredTheme();

    if (stored) {
      applyTheme(stored);
    } else {
      document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    }

    onChange();
  };

  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", handleStorage);
  media?.addEventListener("change", onChange);

  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
    media?.removeEventListener("change", onChange);
  };
}

/** Snapshot estable (string) para `useSyncExternalStore`. */
export function getThemeSnapshot() {
  return getResolvedTheme();
}

/** Snapshot de servidor/prerender. */
export function getThemeServerSnapshot() {
  return "light";
}
