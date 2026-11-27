import { useCallback, useSyncExternalStore } from "react";
import {
  getThemeServerSnapshot,
  getThemeSnapshot,
  subscribeTheme,
  toggleTheme,
} from "../theme";

/**
 * Tema resuelto (override guardado o preferencia del sistema) y la acción para
 * alternarlo. El valor inicial ya es correcto al montar y sigue los cambios
 * del sistema mientras no haya override.
 *
 * @returns {{ theme: "light"|"dark", isDark: boolean, toggle: () => void }}
 */
export default function useTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );
  const toggle = useCallback(() => toggleTheme(), []);

  return { theme, isDark: theme === "dark", toggle };
}
