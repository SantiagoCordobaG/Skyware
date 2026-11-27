import useTheme from "../../hooks/useTheme";
import "./ThemeSwitch.css";

/**
 * Interruptor de tema claro/oscuro.
 *
 * El control es un botón nativo con `role="switch"`: Enter y Espacio lo
 * activan sin manejadores extra, `aria-checked` expone el estado real y el
 * foco usa el token del tema. La píldora es decorativa (CSS propio), sin
 * dependencias ni animación continua; el pulgar solo se desplaza al cambiar.
 */
export default function ThemeSwitch({ className = "" }) {
  const { isDark, toggle } = useTheme();
  const nextTheme = isDark ? "claro" : "oscuro";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Modo oscuro"
      title={`Cambiar a tema ${nextTheme}`}
      data-state={isDark ? "dark" : "light"}
      onClick={toggle}
      className={`theme-switch ${className}`}
    >
      <span className="theme-switch__track" aria-hidden="true">
        <span className="theme-switch__clouds" />
        <span className="theme-switch__stars" />
        <span className="theme-switch__thumb" />
      </span>
    </button>
  );
}
