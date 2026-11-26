# Auditorías (append-only)

## 2026-11-26 — Estado inicial
- `git status --short`: vacío; árbol limpio.
- No hay `AGENTS.md` local, directorio `docs/`, componente GradientWaves ni script test. README prescribe `npm run lint` y `npm run build`.
- Auditoría de implementación pendiente.

## 2026-11-26 — Bloque GradientWaves interrumpido
- Subagente cancelado antes del informe final. Existen cambios en Hero y dos archivos GradientWaves nuevos; no se consideran entregados ni verificados.
- El usuario sustituyó el objetivo por tipografía/movimiento inspirados en Artcraft; se retira el trabajo de ondas en el siguiente bloque.
- Captura por skill: `Error: no Chrome found (set CHROME_PATH)`; con `CHROME_PATH=/home/ubusanti/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome`: `shoot: Chrome did not start`.
- Referencia sí inspeccionada mediante screenshot y estilos computados en Browse, pestaña propia 1938608835; no se afirma inspección de escritorio GNOME.

## 2026-11-26 — Auditoría baseline independiente (antes de adaptación)
- Fuente: explore, lectura de objetos Git `HEAD 22c6f378dc8f986efed61b19cc616fc703f858ce`, sin inspeccionar archivos editados.
- `skyware-landing/src/App.jsx:18`, menor, advertencia de integración: `font-sans` puede pisar familia body; definir token Tailwind o clase deliberada. Comunicada a dev.
- `skyware-landing/src/components/ui/SectionHeader.jsx:19` y títulos locales de ProblemSolution/TrustAndAI/FinalCTA/Footer, menor, advertencia: pesos `font-black` pueden impedir el peso display acordado. No modificar todos los `font-black` indiscriminadamente: precios/FAQ también los usan. Comunicada a dev.
- `skyware-landing/src/styles/globals.css:22–24`, menor, preexistente: smooth-scroll sin excepción reduced-motion; comprobar que las animaciones nuevas sí la respeten.
- `skyware-landing/src/components/sections/ServicesSection.jsx:42–50,117–125,219–235`, sugerencia, preexistente/fuera de alcance: autoplay respeta reduced-motion/hover/foco, sin pausa persistente; flechas con smooth-scroll. No se exige refactor en este bloque.
- `skyware-landing/src/components/layout/Header.jsx:12–83`, menor, preexistente: sin Escape/restauración de foco ni compensación de anclas; revisar al integrar nuevo menú.
- `skyware-landing/src/components/sections/FAQSection.jsx:29,39–43`, sugerencia, preexistente/fuera de alcance: aria-controls apunta a respuesta desmontada al cerrar.
- `skyware-landing/src/components/sections/ProcessSection.jsx:14`, sugerencia, no verificada: posible contraste débil de números decorativos azul claro; no atribuir a adaptación.

## 2026-11-26 — Bloque nav: hook y superficie antes de integrar
- Archivos auditados reales: `src/components/layout/useScrolledHeader.js:1–44`, `src/components/layout/HeaderSurface.css:1–149` (relativos a skyware-landing).
- Sin hallazgos bloqueantes/mayores: snapshot booleano estable mediante useSyncExternalStore, listener pasivo con cleanup, umbral >24; estilos scoped con fallback sólido, transparencia solo arriba/cerrado, reduced-motion sin transiciones.
- Evidencia ejecutada por director: `npm exec eslint -- src/components/layout/useScrolledHeader.js` → salida vacía, código 0.
- `node /tmp/opencode/skyware-nav-qa/hook-check.mjs` → `HOOK OK: default function, SSR=<span data-scrolled="false" data-type="boolean">false</span>, scroll pasivo con cleanup, sin RAF ni setState.`
- `node /tmp/opencode/skyware-nav-qa/css-check.mjs` → `CSS OK: parse válido, contrato presente, 12 duraciones <= 180ms, sin !important ni globales.`
- `git diff --check -- src/components/layout/useScrolledHeader.js src/components/layout/HeaderSurface.css` → código 0.
- Estado: aprobado para integrar. Estas pruebas son parciales/estáticas y SSR, no verifican todavía scroll ni contraste real en navegador. Encargo de integración enviado al propietario de Header.

## 2026-11-26 — Auditoría infraestructura smoke
- Harness fuera del repo: `/tmp/opencode/skyware-artcraft-qa/smoke.mjs`, README y fixtures; revisados contrato y oráculos, no UI final.
- `smoke.mjs:449–456`, mayor, pendiente de corregir: selecciona CTA por área; con previews enlazadas podría probar una imagen en vez de WhatsApp. Corrección: identificar CTA por enlace WhatsApp preservado o selector explícito, sin usar área como oráculo principal.
- `smoke.mjs:1148–1154` / README:58, menor, pendiente de corregir: exigir CTA dentro viewport a 320×568 sería más estricto que R6 (hero puede crecer). Medir fold y comprobar accesibilidad tras scroll sin clipping; no encoger/recortar contenido para satisfacer test.
- Encargo de corrección único enviado al mismo dev QA. No se ha ejecutado aceptación sobre producto.

## 2026-11-26 — Cambio trivial del titular
- `skyware-landing/src/data/landingContent.js:9`: único cambio de datos es el título `Software a otro\nnivel`, aprobado por el usuario (R10).
- Director ejecutó `npm exec eslint -- src/data/landingContent.js` y `git diff --check -- src/data/landingContent.js` → código 0, sin salida de errores.
- `git diff -- src/data/landingContent.js` confirma una única línea modificada; subtítulo y CTA intactos.
- Render de dos líneas pendiente de integración/validación visual por los bloques UI y QA.

## 2026-11-26 — Bloque DepthText independiente
- `skyware-landing/src/components/ui/DepthText.jsx:45–107,109–413,449–489`: auditado componente real, API y clamping, pausa inicial, RAF suspendido con visibilidad/reduced-motion/offscreen, cleanup y copias aria-hidden. Sin defectos bloqueantes en el caso de uso acordado.
- `npm exec eslint -- src/components/ui/DepthText.jsx` ejecutado por director → código 0 sin salida de errores.
- `node /tmp/opencode/skyware-depthtext-qa/ssr-check.mjs` ejecutado por director → 11 comprobaciones PASS, `RESULT PASS` (límite64, una cara accesible, paleta, pausa inicial y valores inválidos).
- Dev aportó salida literal de prueba browser aislada con movimiento/pausa/reduced-motion/offscreen/hidden/unmount PASS; integración del hero aún requiere aceptación final.
- `DepthText.jsx:1–7`, menor, corregido por director como documentación: encabezado enlazaba licencia pero faltaba el permiso completo. Se añadió `DepthText.LICENSE.md` con copyright y licencia íntegra obtenida del upstream; uso integrado en website, no distribución del componente como producto.
- Riesgo deliberado actual: usuario eliminó control pausa desktop; soporte reduced-motion y móvil estático se mantienen. No exigir botón eliminado intencionadamente.

## 2026-11-26 — Auditoría del diff de tipografía heredado
- Revisados cambios reales en index.html, Button/SectionHeader y 10 secciones: cambios tipográficos puntuales, sin modificaciones de lógica del carrusel, datos de negocio ni URLs. Preload de fuentes locales añadido.
- `skyware-landing/src/components/layout/FloatingWhatsAppButton.jsx:12`, mayor, corregido por director (una línea): se había añadido `max-sm:hidden` sin autorización, ocultando CTA flotante móvil. Retirado para conservar comportamiento original y alcance.
- Esta corrección no afecta al botón pausa del hero (que sí debe eliminarse por petición expresa).

## 2026-11-26 — Refinamiento R12/R13, nav restaurada R14 y simplificación R17
- Auditados archivos actuales Hero, useMediaQuery y CSS; Hero solo marca/h1/subtítulo/CTA, sin frase, previews ni highlights. Datos y portafolio intactos. Hook matchMedia con snapshot síncrono y cleanup; key static/live remonta DepthText con extrusión completa al entrar móvil/reduced.
- `Hero.jsx:18`: min-h-svh con altura flexible evita recortar contenido y llena primera pantalla.
- Evidencia literal revisada en `/tmp/opencode/skyware-refinement-qa/run-r17.log`: 48 PASS / `ALL PASS`, incluye header desktop y mobile, Escape/foco, top/scroll/menu superficies, dos líneas sin recorte320, ausencia de pausa/cápsula/preview/lista y conservación de 5proyectos.
- Captura `/tmp/opencode/skyware-refinement-qa/mobile-390.png` inspeccionada por director: marca limpia, titular y dos CTA legibles, sin previews/highlights; móvil estático y nav completa.
- Dev ejecutó y aportó salida literal `npm run lint` código0; `npm run build` → `✓ built in 626ms`, CSS41.97kB, JS240.47kB; `git diff --check` código0.
- Director también inspeccionó vía Browse (pestaña propia, cerrada al terminar): navegación completa y móvil estático; la captura era anterior a R17 y no se usa como evidencia del fondo CursorGrid aún pendiente.
- Menor/no cambiado: dato actual h1 es `SOFTWARE A OTRO\nNIVEL` (observado en disco y navegador), a diferencia de minúscula «nivel» introducida en el plan. Autoría del cambio de caja desconocida; no revertir ediciones ajenas durante tarea de nav/fondo. Pruebas finales deben registrar texto actual, no ocultar discrepancia.
- Sugerencia: Instrument Serif sigue preloaded y declarada, pero ya no tiene uso tras DepthText. No bloquea refinamiento; evitar cargar fuentes sin uso en cierre si se hace limpieza de este bloque.
- Estado: bloque aprobado salvo comprobación final conjunta. CursorGrid es petición posterior y aún no integrado.

## 2026-11-26 — CursorGrid independiente auditado
- Revisados `src/components/ui/CursorGrid.jsx:290–755` (settings/lifecycle/GL/draw/events/cleanup) y CSS completo, licencia adjunta. Mantiene shader real, textura R8, estados webgl/static/fallback, root decorativa sin captura de puntero; static/reduced no crea GL/RAF.
- Sin hallazgos bloqueantes/mayores para uso actual. Límites de DPR/celdas/pulsos y limpieza de fallos revisados; idle ambient0 se duerme, offscreen/hidden suspenden y desmontar desconecta recursos.
- Director ejecutó `npm exec eslint -- src/components/ui/CursorGrid.jsx` y `git diff --check` → código0, sin errores.
- Log real inspeccionado `/tmp/opencode/skyware-cursorgrid-qa/browser-check.log`: 60 PASS, `RESULT PASS`, WebGL2 real (SwiftShader), píxeles no vacíos, cursor/pulso, idle, static sinGL/RAF, reduced inicial/runtime, fallback/compilefailure/contextloss, cleanup y props sin recompilar programa.
- Limitaciones: test GPU software, no GPU física/Safari/Firefox; fallback CSS muestra cuadrícula de líneas (suficiente para integración de estilo lines); no recuperación automática tras contextloss sin remontar/cambio de preferencia.
- Integración encargada al único propietario de Hero. No se considera terminado el fondo hasta probar la integración final.

## 2026-11-26 — Integración final CursorGrid y atenuación R18
- Auditados cambios reales de `Hero.jsx:26–42`: capa decorativa absoluta con CursorGrid (`opacity-75`), staticMode compartido con DepthText; contenido `relative z-10`, sin opacidad aplicada a texto/CTA. Gradiente queda debajo y no oculta grid.
- Capturas reales `/tmp/opencode/skyware-refinement-qa/{desktop-1440,mobile-390}.png` inspeccionadas por director: fondo visible y sobrio, nav completa, frente legible, marca limpia y dos CTA; no bloques retirados en hero.
- Evidencia del integrador: 59 PASS / `ALL PASS`, `npm run lint`0, `npm run build`→1777 módulos, CSS42.17kB/JS255.55kB, `✓ built in 700ms`, `git diff --check`0; detector nuevos targets0 hallazgos.
- Hallazgo menor de fuente sin uso corregido: Instrument Serif retirado de preload/fontfaces/token/clase/assets; Archivo e Inter y sus licencias se conservan.
- Director ejecutó `git status --short`, `git diff --stat`, `git diff --check`: alcance consistente, sin backup/orig/artefactos de tests versionados. Sin cambios a manifiestos, src/config ni App; lógica carrusel intacta, único cambio de datos título acordado.
- `node /home/ubusanti/.agents/skills/design-taste-frontend/scripts/gate.mjs dist/index.html` → `GATE: OFF (no build active)`; kit global no armado para el repo existente, no se presenta como PASS ni sustituye los criterios de proyecto.
- Riesgo de emulación: a320 con scrollbar clásico, body min-width320 y scrollbar15 producen scrollWidth320/clientWidth305, situación heredada de body; revisar capturas del smoke final. Móvil con scrollbars overlay debe verificarse por emulación apropiada.
- QA independiente final lanzada con `node /tmp/opencode/skyware-artcraft-qa/smoke.mjs --build --require-depth`; resultado pendiente. No dar entrega final aprobada hasta revisar su salida.

## 2026-11-26 — Validación independiente final y cierre
- Comando ejecutado por QA: `node /tmp/opencode/skyware-artcraft-qa/smoke.mjs --build --require-depth` (sin modo nav minimalista).
- Director leyó el log final y JSON reales:
  - `RESULT: PASS — 122/122 checks (1 skip)`, duración44.1s, salida0.
  - JSON summary: passed122, failed0, skipped1, total123; jsErrors0.
  - Único SKIP: `DepthText: pausa manual`, control eliminado expresamente por usuario.
  - Build final `✓ built in 702ms`, assets `index-CCKy50Zf.js` / `index-BSM0bV4x.css`.
- Evidencia reproducible: `/tmp/opencode/skyware-artcraft-qa/{smoke.mjs,report.json,final-acceptance.log,build.log,shots/}`.

### Criterios y evidencia
- Lint/build/diffcheck: salida0 del integrador; build repetido en QA; director repitió `git diff --check`0 tras QA. Sin cambios de producción durante la prueba independiente.
- Fuentes autoalojadas y cargadas, glifos/tildes, h1/CTA, anclas/WhatsApp/foco/hover, errores y overflow: comprobados por smoke. Subsets latin-ext sin uso no se exigen cargados; familias y cobertura real sí.
- Anchos1440/1024/768/390/320: PASS, h1 dos líneas sin clipping y CTA alcanzable tras scroll cuando queda bajo fold a320.
- Nav completa: enlaces/CTA desktop, hamburger/menu móvil, aria/estados, top transparente, superficie sólida con scroll/menú y restauración.
- DepthText: desktop/768 animado, mobile390/320 estático, cambios de breakpoint y reduced-motion estáticos con relieve completo; copias profundidad ocultas y nombre accesible h1 según datos.
- CursorGrid: modoGL/canvas visible desktop; static/fallback CSS móvil y reduced; opacidad raíz.75 y contenido1, CTA no interceptado. Píxeles/energía/pulso/cleanup/falloGL se cubrieron en bloque aislado60PASS, no se presentan como repetidos en E2E.
- R17: sin frase/previews/lista en hero; cinco proyectos conservados en portafolio; no control pausa ni marco de marca.
- Capturas finales1024/768/320 inspeccionadas por director, además de1440/390 del integrador (mismos hashes de build). Fondo atenuado visible y texto/CTA legibles; nav completa conservada.
- Detector nuevos targets0 hallazgos. Gate del kit global: `GATE: OFF`, no se declara aprobado ni bloquea los criterios reales del proyecto existente.

### Ajustes del arnés auditados
Primer intento detectó11 supuestos incorrectos, corregidos solo en harness y documentados por QA: lectura del h1 con aria-label y capas decorativas, subsets de fuentes opcionales, movimiento real por RAF (no Web Animations), variable `--depth-text-grow` en lugar de flex-grow, estabilización de transición header180ms y emulación de puntero/hover. Mantiene assertions positivas y fixtures negativos; no cambios de UI para engañar la prueba.

### Límites y riesgos restantes
- Sin dispositivo físico, Firefox o Safari; GL probado con Chromium/SwiftShader, no rendimiento de GPU física.
- Consola sin errores JS/red local; avisos de software WebGL/ReadPixels del entorno headless registrados por QA.
- Animación desktop sin pausa manual por petición explícita; reduced-motion y móvil estático implementados. No se declara conformidad WCAG global.
- Botón WhatsApp flotante preexistente puede solaparse con el extremo de un CTA a320×568; textos y centros de acción permanecen visibles/alcanzables. No se ocultó el contacto móvil para satisfacer capturas.
- No se ha realizado commit ni despliegue.

**Estado: APROBADO.** Sin hallazgos bloqueantes/mayores abiertos del alcance final. No más rondas de corrección.

## 2026-11-26 — R19: fondo negro suave #121316
- Cambio trivial de director en `skyware-landing/src/styles/globals.css:133`: gradiente navy → #000 y, tras precisión inmediata del usuario, → #121316. Solo cambia fondo visible; CursorGrid/opacity75, contenido y navegación intactos.
- Para versión intermedia #000: lint/build/diffcheck0; smoke repetido `node /tmp/opencode/skyware-artcraft-qa/smoke.mjs --require-depth --out /tmp/opencode/skyware-black-qa` → `RESULT: PASS — 122/122 checks (1 skip)`, duración43.6s.
- Para versión final #121316, director ejecutó `npm run lint && npm run build && git diff --check` → código0, `✓ built in 483ms`; assets CSS `index-B_VsOjbT.css`, JS `index-CHJoB1hI.js`.
- Captura real del build final mediante servidor HTTP temporal propio y Chrome headless perfil aislado: `/tmp/opencode/skyware-soft-black-qa/hero-1440.png`, inspeccionada; frente y cuadrícula conservados, fondo negro suave. Servidor/perfil propios retirados al terminar.
- Verificación de píxel de fondo: `ffmpeg -v error -i /tmp/opencode/skyware-soft-black-qa/hero-1440.png -vf 'crop=1:1:20:200' -frames:v 1 -f rawvideo -pix_fmt rgb24 - | od -An -tu1` → `18 19 22` (exactamente #121316).
- Limitación operativa: Browse sobre devserver devolvió dos veces `The page navigated ... while eval ran` y screenshot `timed out after 60000 ms`; pestaña propia cerrada y verificación sustituida por headless del build, no se presenta el intento fallido como evidencia.
- No se repitieron122checks tras el último ajuste cromático, solo lint/build/diffcheck y captura/píxel dirigidos. Sin cambios de lógica ni riesgos nuevos detectados.
- Estado R19: **APROBADO**.

## 2026-11-26 — R20: pulso automático cada8s
- Auditoría real de `CursorGrid.jsx:600–633,674–710,747–756`: timer único configurable, clear al ocultar/offscreen/destroy, reprogramación con intervalo completo al volver, sin catch-up, sin reset de intro/contenido/programaGL. Default0 y normalización finita/mínimo1000ms revisados.
- `Hero.jsx:38`: director añadió una sola línea `pulseInterval={8000}` tras entrega del componente. Móvil/reduced siguen staticMode y no montan timerGL.
- Evidencia literal leída del test aislado `/tmp/opencode/skyware-cursorgrid-qa/browser-check.log`: 96 PASS / `RESULT PASS`; dos pulsos autónomos con píxeles/energía, identidad canvas/programa, intervalos8000/0/min1000, suspensión hidden/offscreen/static/reduced y cleanup sin timer pendiente.
- Director ejecutó `npm run lint && npm run build && git diff --check` → código0; `✓ built in 594ms`, assets `index-BSzBbFUg.js` y `index-ChGqCowS.css`.
- Regresión integrada repetida por director: `node /tmp/opencode/skyware-artcraft-qa/smoke.mjs --require-depth --out /tmp/opencode/skyware-periodic-qa` → `RESULT: PASS — 122/122 checks (1 skip)`, duración43.3s. JSON real confirma0failed/0JSerrors; único SKIP pausa manual eliminada intencionalmente.
- Director revisó diff/stat: cambios del subbloque limitados a prop en Hero y timer/API CursorGrid; sin dependencias/datos/nav/estilos nuevos ajenos. Fondo #121316 y grid.opacity75 preservados.
- Limitación: dos pulsos autónomos probados con intervalo1000 en componente aislado; integración usa8000, cuyo timer exacto también fue observado en prueba. No se afirma vídeo/observación continua de dos ciclos de8s en dispositivo físico.
- Riesgo accesibilidad ya registrado: repetición desktop sin botón pausa por decisión explícita del usuario, reducido/móvil quedan quietos.
- Estado R20: **APROBADO**, sin hallazgos bloqueantes/mayores abiertos.

## 2026-11-26 — Sticky hero, auditoría ronda1
- Auditados cambios reales App (wrapper opaco sin reordenar secciones), Hero y hook nuevo useStickyHero. Captura `desktop-half.png` confirma cobertura nativa; sin librerías/dependencias ni cambios nav.
- Hook revisado: media/altura apta, scroll pasivo/RAF único, medición ResizeObserver, cleanup y liberación fuera de viewport al cubrir; no remount de escenas al volver.
- `Hero.jsx:28` y `useStickyHero.js:53–60`, mayor pendiente de reproducción: durante cobertura parcial (scroll≈450 a1440×900), CTA del hero sigue dentro del viewport y del orden Tab, pero la superficie siguiente lo tapa. La liberación total solo ocurre al cubrir≈900; no hay manejo de foco para el intervalo parcial. Propuesta: si foco de teclado llega al hero parcial/totalmente tapado, revelar el hero sin trap ni scroll secuestrado; validar ambos CTA y conservación del scrollHeight.
- No se considera corregido ni demostrado el fallo hasta ver prueba real. Encargo de reproducción/corrección agrupado enviado al mismo dev; límite ronda1.

## 2026-11-26 — Sticky foco: ronda1 corregida, límite parcial detectado
- Dev reprodujo foco activo no hittable a scroll450/900 y corrigió con onFocusCapture que revela el hero. Log real `run-final-focus.log`:32PASS; smoke real `smoke-focus2.log`:122PASS/1SKIP. Director repitió lint/diffcheck0.
- `Hero.jsx:31–34`, mayor, ronda2: se compara el borde superior del control con la superficie opaca. Con CTA real top581/bottom627 y scroll300, contentTop600: el centro604 ya queda tapado pero581<599 no activa revelado. Corrección: comprobar borde inferior/intersección del control, no solo superior; añadir prueba de este límite y caso plenamente visible sin salto.
- Encargo final acotado enviado al mismo dev. Máximo2rondas; no refactor ni ampliación antes de push.
- Error operativo de director sin defecto en producto: `npm exec eslint -- src/components/hooks/useStickyHero.js` → `No files matching the pattern "src/components/hooks/useStickyHero.js" were found.` Ruta real `src/hooks/useStickyHero.js`; sustituido por `npm run lint` completo, salida0.

## 2026-11-26 — Sticky ronda2 aprobada y autorización de publicación
- Auditoría real `Hero.jsx:22–36`: handler mide un solo rect y revela el control cuando su borde inferior se solapa con la cobertura; conserva foco y no mueve scroll si está plenamente visible. Hallazgos de rondas1/2 cerrados.
- Log real `/tmp/opencode/skyware-sticky-qa/run-r2b.log`:36PASS/`ALL PASS`, incluye scroll300 (control parcialmente tapado) → scroll0/hit-test/focus-visible correctos para ambos CTA; scroll200 (control completo) → permanece200. Casos450/900, geometría estable, suspensión efectos cubiertos, vuelta sin remount, mobile/reduced/viewport bajo y anclaInicio pasan.
- Regresión real `/tmp/opencode/skyware-refinement-qa/run-r2-regression.log`:59PASS/`ALL PASS`. Ruta comprobada por director; no está en directorio sticky, pese a referencia abreviada del informe.
- Lint/diffcheck0 del dev; director repitió diffcheck0. Build real `build-r2.log` → `✓ built in 643ms`, CSS `index-D38M0DnN.css`, JS `index-DFswtdK4.js`.
- Último smoke general real `/tmp/opencode/skyware-sticky-qa/smoke-focus2.log`:122PASS/1SKIP antes de la última corrección acotada del borde; no se afirma repetido tras ella. Se repitieron36pruebas sticky/foco y59UI en build final. Primer intento de smoke tuvo `Runtime.evaluate: timeout CDP`; reintento limpio pasó.
- Captura desktop-half inspeccionada: superficie opaca sube sobre hero fijo, nav intacta. Sin pruebas Safari/Firefox ni dispositivo físico; restauración Page.reload no reproducible en headless, sí carga inicial profunda (#proyectos).
- Sin hallazgos bloqueantes/mayores abiertos. Límite de2rondas respetado; código congelado por dev.
- Preflight publicación: rama main/upstreamorigin/main y destino GitHub comprobados; fetch mostró0adelante/0atrás. Escaneo de patrones de claves privadas/tokens conocidos en fuentes/docs/fuentes tipográficas no halló coincidencias; no sustituye auditoría universal de secretos.
- **APROBADO para commit y push normal del alcance R23.** Se verificará staging real y coincidencia de HEAD con remoto; el resultado se comunica al usuario con SHA, sin force.
- Último preflight de director: `npm run lint` ejecutado por error en raíz → `ENOENT: no such file or directory, open '/home/ubusanti/Skyware/package.json'`; no se llegó a staging. Corregido con `npm --prefix skyware-landing run lint && git diff --check` → salida0, sin errores.
- Staging reveló whitespace heredado en archivos nuevos antes no cubiertos por diff de tracked: `OFL-Archivo.txt:21: trailing whitespace.` / `OFL-Inter.txt:21: trailing whitespace.` Director retiró solo el espacio final de ambas líneas; licencia/copyright íntegros, sin cambios de texto sustantivo. Revalidar cachedcheck antes de commit.
- Staging real auditado tras corrección:37archivos, solo `.ai/` y rutas previstas de la app (incluye fuentes/licencias, sin build/node_modules/tmp/logs). `git diff --cached --check` → código0. Aprobado para publicación normal a origin/main.

## 2026-11-26 — Páginas internas, auditoría de composición (ronda 1)
- `skyware-landing/vite.config.js:7`, mayor: preview MPA confirma `/Nosotros` → HTTP 404 mientras `/Nosotros/` → 200. Admitir rutas sin barra (en particular la que pidió el usuario) con redirección de las tres rutas conocidas en dev/preview, preservando query; no capturar destinos desconocidos.
- `skyware-landing/index.html:41` y `skyware-landing/src/main.jsx:1`, mayor: al retirar `applySeo`, el JSON-LD de Inicio ya no se corrige al montar; aparece el teléfono placeholder heredado `+57XXXXXXXXXX`. Mantener el schema efectivo anterior como HTML estático con teléfono válido; resolver configuración SEO muerta y referencia incorrecta `README.md:68`. Pendientes de corrección.

## 2026-11-26 — Páginas internas, validación final
- Ambos hallazgos mayores cerrados en ronda 1: `vite.config.js` registra una redirección local 308 para GET/HEAD de las tres rutas conocidas. `curl -sSI .../Nosotros?x=1` → `308 Permanent Redirect`, `Location: /Nosotros/?x=1`; ruta desconocida → 404. JSON-LD estático de Inicio parseado con teléfono válido, sin placeholder. README actualizado y configuración huérfana retirada.
- `npm --prefix skyware-landing run lint` y `npm --prefix skyware-landing run build` → 0, Vite 8.0.13, cuatro HTML emitidos. Preview devolvió los cuatro títulos iniciales propios. Servidor estático local `python3 -m http.server` → tres rutas sin barra 200 con un redirect cada una.
- `node /tmp/opencode/skyware-pages-audit.mjs` sobre el preview final → `Playwright Chromium: PASS (0 errores JS)` a 1440 y 390 px. R1/R2: seis secciones en sus destinos, sin duplicación, y sin «El problema» ni «La solución Skyware» en Inicio. R3/R4: cuatro destinos, estado activo, Escape con foco devuelto, cierre móvil, logo, CTA Servicios, footer, fragmentos, FAQ, Atrás/Adelante y recarga.
- Capturas Chromium finales de los encabezados internos, desktop y móvil: no se superponen con el h1 y mantienen el lenguaje existente. `impeccable detect --json …` → `[]`. Las capturas de la herramienta `shoot.mjs` que devolvieron `ERR_CONNECTION_REFUSED` se descartaron y se sustituyeron por las del mismo navegador que superó la prueba funcional.
- `git diff --check` → 0. Sin dependencias nuevas ni hallazgos bloqueantes/mayores abiertos. No desplegado ni verificado en hosting real, Safari/Firefox o dispositivo físico.

## 2026-11-26 — Portada restaurada, validación final
- `skyware-landing/src/App.jsx:12–20`: comparado con `git show HEAD:skyware-landing/src/App.jsx`, mantiene Hero, Servicios, Proceso, Proyectos, Planes, Preguntas y Contacto en su orden original. Los únicos bloques omitidos son `ProblemSolution` y `TrustAndAISection`. Los componentes de sección no cambiaron. `landingContent.js` vuelve a coincidir con HEAD; `PageLayout.css` aplica 6rem de margen a anclas de Inicio sin alterar el layout.
- `npm run lint`, `npm run build` (`✓ built in 544ms`, cuatro HTML) y `git diff --check` → 0. `impeccable detect --json …` → `[]`.
- Chromium en preview final a 1440 y 390 px: `Playwright Chromium: PASS (0 errores JS)`. Probados orden y ausencia de bloques, «Ver servicios» y recarga en `/#servicios` con título visible bajo la cabecera, navegación y contenido de las tres internas. Capturas del hero revisadas en ambos anchos. No desplegado.

## 2026-11-26 — R5, introducciones internas retiradas
- Revisados `PageLayout.jsx` y las tres páginas. Ya no existe `PageIntro`; cada interna conserva un h1 `sr-only` de 1×1 px y los dos componentes originales, sin párrafo, contenedor ni separador de introducción. Inicio no recibe `pageTitle`; sin cambios en metadatos, menú ni secciones compartidas.
- `npm run lint`, `npm run build` (`✓ built in 615ms`) y `git diff --check` → 0; detector Impeccable → `[]`.
- Chromium a 1440 y 390 px → `Playwright Chromium: PASS (0 errores JS)`: primeras secciones correctas, títulos accesibles, párrafos retirados, sin solapamiento de contenido, FAQ y anclas operables. Capturas de las tres internas inspeccionadas. No desplegado.
