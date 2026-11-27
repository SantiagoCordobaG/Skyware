/*
 * Arranque de tema antes de la primera pintura.
 *
 * Se carga como script clásico y bloqueante mínimo en el <head> de las cuatro
 * entradas: lee el override guardado y lo aplica en <html> antes de que se
 * pinte la página, evitando el destello del tema equivocado. Sin override no
 * toca nada: la media query de globals.css sigue al sistema (también sin JS).
 *
 * Espejo de `src/theme.js` (clave y colores). Sin módulos ni sintaxis moderna
 * para ejecutarse cuanto antes en cualquier navegador.
 */
(function () {
  var key = "skyware-theme";
  var colors = { light: "#F5F9FF", dark: "#121316" };
  var stored;

  try {
    stored = window.localStorage.getItem(key);
  } catch {
    return; // Sin almacenamiento: se mantiene el tema del sistema.
  }

  if (stored !== "light" && stored !== "dark") {
    return;
  }

  document.documentElement.setAttribute("data-theme", stored);

  var metas = document.querySelectorAll('meta[name="theme-color"]');
  for (var index = 0; index < metas.length; index += 1) {
    metas[index].setAttribute("content", colors[stored]);
  }
})();
