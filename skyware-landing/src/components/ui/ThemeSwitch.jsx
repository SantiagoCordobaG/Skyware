import { useRef } from "react";
import { getResolvedTheme, setTheme } from "../../theme";
import useTheme from "../../hooks/useTheme";
import "./ThemeSwitch.css";

// Deslizamiento horizontal mínimo (px) para confirmar el cambio de tema.
const SWIPE_THRESHOLD = 24;
// Movimiento vertical (px) que descarta el gesto como scroll de la página.
const VERTICAL_SLOP = 10;

/**
 * Interruptor de tema claro/oscuro.
 *
 * El control es un botón nativo con `role="switch"`: Enter y Espacio lo
 * activan sin manejadores extra, `aria-checked` expone el estado real y el
 * foco usa el token del tema. La píldora es decorativa (CSS propio), sin
 * dependencias ni animación continua; el pulgar solo se desplaza al cambiar.
 *
 * Además del clic/toque, un deslizamiento horizontal confirma el tema: hacia
 * la derecha oscuro y hacia la izquierda claro, según la posición del pulgar.
 * El gesto usa Pointer Events (ratón, tacto y lápiz) y solo se confirma al
 * soltar el puntero; cancelar o perder la captura lo descarta. El clic que el
 * navegador sintetiza después del arrastre se ignora para no repetir el
 * cambio, y `touch-action: pan-y` deja el scroll vertical en manos del
 * navegador.
 */
export default function ThemeSwitch({ className = "" }) {
  const { isDark, toggle } = useTheme();
  const nextTheme = isDark ? "claro" : "oscuro";
  const gestureRef = useRef(null);
  const suppressClickRef = useRef(false);

  const releaseCapture = (element, pointerId) => {
    if (element?.hasPointerCapture?.(pointerId)) {
      element.releasePointerCapture(pointerId);
    }
  };

  const handlePointerDown = (event) => {
    // Solo el botón principal. Un segundo dedo o puntero no reinicia el gesto.
    if (event.button !== 0) {
      return;
    }

    const gesture = gestureRef.current;

    if (gesture && gesture.pointerId !== event.pointerId) {
      // Un puntero extra se ignora; un nuevo puntero principal reinicia el
      // estado que hubiera quedado de un gesto anterior.
      if (!event.isPrimary) {
        return;
      }

      gestureRef.current = null;
    }

    suppressClickRef.current = false;
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Sin captura el gesto sigue valiendo mientras el puntero no salga.
    }
  };

  const handlePointerMove = (event) => {
    const gesture = gestureRef.current;

    if (!gesture || gesture.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;

    // Gesto vertical: se abandona para no competir con el scroll natural.
    if (Math.abs(dy) > VERTICAL_SLOP && Math.abs(dy) >= Math.abs(dx)) {
      gestureRef.current = null;
      releaseCapture(event.currentTarget, event.pointerId);
    }
  };

  const finishGesture = (event, commit) => {
    const gesture = gestureRef.current;

    if (!gesture || gesture.pointerId !== event.pointerId) {
      return;
    }

    gestureRef.current = null;
    releaseCapture(event.currentTarget, event.pointerId);

    if (!commit) {
      return;
    }

    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;

    // Un movimiento corto o más vertical es un toque: lo resuelve el clic.
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) {
      return;
    }

    // Hubo deslizamiento: el clic posterior del navegador no debe aplicarlo.
    suppressClickRef.current = true;

    const target = dx > 0 ? "dark" : "light";

    // Elegir la dirección que ya está activa no invierte el tema.
    if (target !== getResolvedTheme()) {
      setTheme(target);
    }
  };

  const handleClick = (event) => {
    const swiped = suppressClickRef.current;
    suppressClickRef.current = false;

    // `detail > 0` distingue el clic del puntero del de teclado o tecnología
    // asistiva, que siempre debe alternar.
    if (swiped && event.detail > 0) {
      event.preventDefault();
      return;
    }

    toggle();
  };

  const handleLostCapture = (event) => {
    const gesture = gestureRef.current;

    if (gesture && gesture.pointerId === event.pointerId) {
      gestureRef.current = null;
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Modo oscuro"
      title={`Cambiar a tema ${nextTheme}`}
      data-state={isDark ? "dark" : "light"}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishGesture(event, true)}
      onPointerCancel={(event) => finishGesture(event, false)}
      onLostPointerCapture={handleLostCapture}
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
