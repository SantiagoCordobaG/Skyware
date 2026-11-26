# Plan — Tipografía y movimiento de Skyware

Tipo: landing de servicios digitales, modo Persuade. Versión 2; sustituye el encargo GradientWaves por petición del usuario (ver decisions.md).

## Objetivo
Adaptar el lenguaje tipográfico y de movimiento observado en https://getartcraft.com/ a Skyware, conservando sus colores, contenido y funciones.

## Evidencia de referencia
Comprobado con OpenCode Browse el 2026-11-26, pestaña propia 1938608835:
- Títulos Archivo variable, peso 620, anchura extendida (CSS 118%), tracking -0.03 a -0.04em, interlínea 1.02–1.05.
- Texto Inter; acento puntual Instrument Serif cursiva; metadatos Geist Mono.
- Hero oscuro, marca protagonista, composición central, botones sólidos/contorno y feedback sobrio.
- Canvas orbital con iconos ajenos: no se copia. Usar una composición original de proyectos reales Skyware.
- Referencia HTML/CSS de consulta en `/tmp/opencode/artcraft-reference.{html,css}`, no distribuir.

## Alcance
- Sistema tipográfico coherente en toda la landing, con fuentes autoalojadas y licencias.
- Reformulación visual del hero y ajustes acotados de navegación, botones y cabeceras para llevar ese lenguaje a Skyware.
- Una secuencia de entrada del hero, una composición visual propia que muestre trabajo real y microinteracciones consistentes de navegación/botones/proyectos.
- Retirar los cambios incompletos de GradientWaves del intento anterior.

## Fuera de alcance
Clonar código, imágenes, logotipo o escena orbital distintiva de Artcraft; cambiar datos, textos factuales, precios, contactos, URLs o inventar proyectos; reordenar o eliminar secciones; modificar el carrusel de servicios; migrar stack, añadir librerías de animación o backend.

## Requisitos
- R1: Archivo variable para display (peso aproximado 620, anchura 110–118% cuando sea apropiado), Inter para lectura y controles, Instrument Serif cursiva solo para un acento con sentido en copy existente. Geist Mono solo si hay datos/metadatos que lo justifiquen; evitar una familia adicional innecesaria. Fuentes desde distribución oficial con licencias, no descargar assets privados de Artcraft. `font-display: swap`, fallbacks y soporte de tildes/ñ.
- R2: Preservar paleta Skyware (`src/styles/globals.css`: azul #1976ff, navy #0a1d3d, celeste #60b6ff, blanco). Hero navy, secciones claras conservadas; sin trasladar violeta/verde/rojo de referencia.
- R3: Mostrar la marca y una composición original con previews de proyectos reales ya disponibles. Mantener h1 descriptivo, copy, WhatsApp y enlaces a servicios; enlaces de previews solo a URLs existentes. No pantallas/productos inventados.
- R4: Entrada hero breve (~0.8–1.2s), escalonada por grupos con máscaras suaves, sin loader. La escena visual se ensambla una vez y queda quieta; microinteracciones 120–200ms en botones/nav, 400–600ms imágenes. Sin copiar escena orbital, sin parallax en texto, scroll-jacking ni animaciones repetidas en cada sección.
- R5: Movimiento progresivo y accesible: contenido visible sin que un observador/JS revele cada sección, reduced-motion desactiva movimientos nuevos, foco visible, menú móvil operable y animación discreta; no loops decorativos permanentes nuevos.
- R6: Responsive 1440, 1024, 768, 390 y 320, sin overflow horizontal ni contenido cortado; fuentes no romperán tarjetas, encabezados, menú o precios. En móvil priorizar h1/CTA; imagen puede ir debajo y hero crecer sin recortar.
- R7: Mantener React/Vite/JS y datos existentes; no dependencias nuevas ni supresión global de lint. Retirar los dos archivos nuevos GradientWaves y su uso no terminado. No introducir canvas/WebGL nuevo.
- R8: Documentar sistema y diferencias intencionadas con referencia en `.ai/`, sin afirmar una réplica literal.
- R9: Petición adicional explícita: navegación con fondo transparente al inicio y superficie visible al desplazarse (umbral orientativo 24px). Logo, enlaces y controles siempre visibles/legibles. Menú móvil abierto debe tener superficie legible incluso arriba; cambio suave de fondo/borde, sin ocultar controles ni animar la geometría. Estado inicial correcto al recargar con scroll y listener pasivo con limpieza.
- R10: El usuario sustituye expresamente el título del hero por «SOFTWARE A OTRO» en mayúsculas y la palabra «nivel», en dos líneas deliberadas. La caja de la segunda palabra no fue impuesta explícitamente por el usuario; se conserva el dato vigente `SOFTWARE A OTRO\nNIVEL` observado en disco/visual aprobado, sin sobrescribir modificaciones de autoría desconocida. El hero respeta el salto sin imprimir `\n` ni modificar subtítulo/CTA. Esta es la única excepción autorizada a conservar copy factual.
- R11: «nivel» usa el DepthText proporcionado por el usuario, adaptado de TypeScript a JavaScript y a colores Skyware. Basado en componente real React Bits `DepthText-JS-TW` (documentación comprobada): 34 capas, profundidad 2.4, tilt 7.5, tracking de puntero fino, smoothing .14, perspective 900, autoOrbit activo, orbitSpeed .35, shadow e intro; colores claros/azul, no violeta. Debe ofrecer `paused` externo, sin movimiento en reduced-motion y detener RAF al ocultar pestaña/fuera de pantalla/desmontar. Ninguna copia de profundidad participa en lectura accesible; se lee «nivel» una vez. R11 sustituye el acento serif en esa palabra y permite exclusivamente su loop/tilt expresamente pedido, sin reintroducir otros efectos.
- R12 (última instrucción del usuario, prevalece sobre requisitos anteriores incompatibles): eliminar control visible de pausa; dejar la etiqueta «SKYWARE» sobre el título como texto limpio sin recuadro, sin icono adicional ni cápsula. Conservar título SOFTWARE A OTRO / nivel (confirmado en pregunta). En la navegación queda solo el enlace del logo de marca: sin menú, hamburguesa, links de sección ni CTA superior; los CTA del hero/footer y las secciones permanecen. Mantener superficie transparente arriba/sólida al scroll (R9), pero ya no hay menú móvil que desplegar.
- R13: DepthText en móvil (viewport <=767px) arranca pausado, con extrusión completa visible, sin intro, órbita, tracking ni RAF activo del efecto. Responder al cambio de viewport y reduced-motion. Desktop conserva la animación aprobada, sin botón de pausa por petición expresa. No cambiar el componente independiente si `paused` ya permite esta integración.
- R14 (corrección posterior del usuario, prevalece sobre la parte nav de R12): restaurar navegación COMPLETA como antes de simplificar: logo con marca, enlaces desktop, CTA WhatsApp y menú móvil. Mantener estilo/tipografía y fondo transparente top/sólido scroll; abrir menú arriba vuelve sólida la superficie. Conservar todos los demás cambios de R12/R13: SKYWARE limpio, sin control de pausa y DepthText móvil estático.
- R15: Nueva petición explícita: CursorGrid proporcionado por el usuario como fondo del hero/cabecera visual, no de la barra de navegación. Componente real, adaptación TS→JS con misma API/estilos de cuadrícula/puntero/pulso; tinta celeste/azul sobre navy. Ambient=0, sin loop aleatorio permanente. Capas decorativas sin bloquear CTA; fallback CSS cuadrícula si no WebGL; reduced-motion y móvil estáticos. Preservar navegación completa de R14 y todo el contenido actual.
- R16: CursorGrid libera GL/listeners/RAF/observers al desmontar y detiene trabajo offscreen/hidden; cambiar props y reduced-motion no provoca reconstrucciones GL innecesarias ni errores ESLint. DPR máximo2, sin dependencias nuevas. Probar al menos render WebGL real, respuesta de puntero/pulso, fallback, static mobile y reduced-motion.
- R17: Simplificar SOLO hero por petición explícita: quitar frase «Diseño web para negocios que quieren crecer», previews Skyware Food y Manjares Inventario y lista de cuatro destacados (Diseño moderno, Web responsive, Acompañamiento desde cero, Ideal para negocios locales). Conservar datos/proyectos en portafolio y otras secciones. Hero conserva SKYWARE limpio, título DepthText, subtítulo y CTA; sin código/imports/estilos huérfanos de bloques eliminados. Mantener hero al menos una pantalla sin recortar móvil.
- R18: Atenuar ligeramente la capa del fondo CursorGrid para priorizar contenido frontal (opacidad orientativa .7–.8 solo en el efecto). Texto, DepthText, CTA y nav conservan opacidad normal. No aplicar opacity al section ni a un ancestro del contenido.
- R19: Cambiar el fondo visible del hero/cabecera principal a #121316, negro suave solicitado en sustitución posterior de #000; conservar cuadrícula azul al75%, tipografía, animaciones, controles y comportamiento de navegación sin cambios.
- R20: Repetir periódicamente el pulso central de CursorGrid que acompaña la entrada, aproximadamente cada8segundos desktop. No ocultar/reiniciar contenido ni recargar/remontar página para repetirlo. Intervalo configurable (0 desactiva para otros usos); sin reproducción/timers activos en móvil estático, reduced-motion, pestaña oculta o fuera de pantalla. Al volver visible no recuperar pulsos acumulados. Preservar intro inicial, interacción de puntero, negro #121316 y opacity75.
- R21: Añadir sticky hero desktop: la cabecera visual permanece fija mientras la siguiente sección sube y la cubre. Navegación fija existente independiente y siempre operable. Scroll nativo, sin scroll-jacking, librerías ni loader. El resto de contenido forma superficie opaca por encima, sin transparentar el hero en secciones posteriores ni alterar orden/anclas. Móvil, reduced-motion y ventanas demasiado bajas conservan flujo normal; sin contenido recortado.
- R22: Con el hero totalmente cubierto, no mantener sus RAF/GL/pulsos trabajando porque su caja sticky aún interseca viewport: suspenderlos efectivamente o desactivar sticky de forma imperceptible al cubrirse para que sus observadores existentes los detengan. Al volver arriba recuperar escena sin replay de la entrada del texto, saltos de layout, timers duplicados ni ráfagas; cleanup de observadores/listeners añadidos. No animaciones de entrada repetidas en otras secciones.
- R23: A petición del usuario, crear commit y publicar los cambios validados en la rama actual main a origin/main (GitHub SantiagoCordobaG/Skyware), sin force ni reescribir historia. Incluir implementación, fuentes/licencias y documentación de trabajo del encargo; excluir dist/node_modules/tmp/logs/secretos. Cerrar validación sticky pendiente antes de staging/commit.

## Tesis de movimiento
- Foco: el nombre y propuesta de Skyware aparecen primero; después se ensambla una ventana con proyectos reales, mostrando qué se entrega.
- Continuidad: menú abre/cierra como una única superficie.
- Feedback: enlaces subrayan, CTA responde al hover/press, proyectos acercan ligeramente su preview dentro del marco.
- Presupuesto: CSS/WAAPI nativo, transforms/opacity, sin RAF permanente ni dependencias nuevas.

## Criterios de aceptación ejecutables
Desde `skyware-landing/`:
1. `npm run lint` → código 0.
2. `npm run build` → código 0 y `dist/` generado.
3. `git diff --check` → código 0.
4. Smoke reproducible guardado en `/tmp/opencode/skyware-artcraft-smoke.*` y ejecutado con comando consignado en review.md → PASS en fuentes realmente cargadas, ausencia de nuevos errores JS, overflow a 1440/1024/768/390/320, enlaces, menú, reduced-motion y estados hover/focus. Sin añadir framework de pruebas al repo.
5. Capturas desktop/tablet/mobile existentes e inspeccionadas. Preferir OpenCode Browse expresamente habilitado por el usuario; se permite headless con herramientas ya existentes. Registrar rutas/resultados y toda limitación.
6. `/home/ubusanti/.config/opencode/skills/impeccable/scripts/impeccable detect --json <archivos modificados>` → auditar hallazgos, justificar falsos positivos/preexistentes, corregir regresiones. No se usa como excusa para rediseñar lo ajeno al encargo.
7. Smoke de navegación: a scrollY=0 fondo transparente y controles visibles, tras scroll >24 superficie sólida y estado accesible; al volver arriba transparencia recuperada; menú móvil legible en ambos estados, reduced-motion sin transición espacial.
8. Título: en navegador, h1 con texto «Software a otro nivel», primera línea «Software a otro» y segunda «nivel» a desktop y móvil, sin clipping ni tercer renglón no deseado en 390/320.
9. R10/R11 actualizan el punto 8: nombre accesible corresponde al título vigente de datos (actualmente «SOFTWARE A OTRO NIVEL»), dos líneas lógicas con copias de profundidad ocultas a accesibilidad; DepthText se mueve normalmente, y reduced-motion queda estático; sin clipping de la extrusión ni overflow a320/390. Las pruebas de pausa manual quedan sustituidas por R12/R13.
10. R12/R13 sustituyen pruebas de menú/pausa incompatibles: no existe control de pausa, menú, hamburguesa ni CTA en header; header contiene solo logo, top transparente/scroll sólido. Etiqueta SKYWARE sin marco. A390/320, dos muestras de transform/extrusión separadas en tiempo son iguales, texto visible completo; a1440 movimiento normal, reduced-motion estático. Probar transición de breakpoint con pausa apropiada.
11. R14 sustituye únicamente aceptación «nav minimalista» del punto10: comprobar enlaces/CTA desktop, menú móvil abre/cierra con aria-expanded/Escape/enlace; top transparente al cerrar, sólido al abrir o scroll. Restantes pruebas (sin pausa, marca limpia, movimiento mobile static) siguen vigentes.
12. R15/R16: cuadrícula visible real detrás del hero, CTA y nav operables; screenshot y prueba WebGL2 sin error, puntero activa celdas/pulso y luego descansa; móvil/reduced-motion sin actividad; simular WebGL ausente muestra fallback sin contenido oculto. Registrar comandos/capturas y toda limitación.
13. R17: inspeccionar `#inicio`: ausentes frase, previews y cuatro destacados solicitados; presentes título/subtítulo/CTA y marca. `#proyectos` conserva los cinco proyectos y sus enlaces; sin cambios a datos de negocio ni nav. Lint/build sin imports/código muerto.
14. R18: capa de cuadrícula atenuada y still visible; contenido/CTA opacidad efectiva1 tras entrada. Verificar captura real desktop/mobile sin oscurecer ni desactivar controles.
15. R19: `npm run lint && npm run build && git diff --check` → código0; `.hero-backdrop` tiene background-color #121316 (rgb18,19,22) y sin gradiente, cuadrícula y contenido conservados. Registrar salida/captura.
16. R20: lint/build/diffcheck0; prueba reproducible observa pulso automático sin puntero tras intervalo y segundo pulso, no remontaje de canvas/contenido, y ningún pulso periódico con static/reduced/hidden/offscreen ni después de desmontar. Registrar temporizadores/frames del componente aislado, no atribuir RAF del carrusel al fondo.
17. R21/R22: lint/build/diffcheck0; navegador1440×900 prueba scroll0/mitad/hero totalmente cubierto/vuelta: hero top estable durante solapamiento, siguiente superficie gana hit-test, CTA/nav operables y geometría de documento sin saltos. Probar390/320 y reduced-motion con flujo normal, viewport desktop bajo sin recortes, redimensionar y suspender actividad específica del hero cubierto. Capturas de estados y log del comando reproducible en `/tmp/opencode/skyware-sticky-qa/`.
18. R23: `git diff --cached --check`0 y staging limitado al alcance; `git commit`0, `git push origin main`0; `git rev-parse HEAD` coincide con `git ls-remote origin refs/heads/main`, árbol limpio. Si no fast-forward o falta autenticación, detener sin force y comunicar error literal.

## Archivos previsibles
`src/styles/globals.css`, `src/components/sections/Hero.jsx`, nuevo visual de hero/estilo/hook acotado si necesario, `src/components/layout/Header.jsx`, `src/components/ui/{Button,SectionHeader,SectionBadge}.jsx`, ajustes tipográficos puntuales en secciones si sus clases pisan tokens; `public/fonts/` y licencias; `index.html` solo preload de fuentes; `.ai/`. Rutas relativas a `skyware-landing/` salvo `.ai/`.
Para R9: hook `src/components/layout/useScrolledHeader.js` y estilos aislados `src/components/layout/HeaderSurface.css`; integración de atributos en Header por el implementador principal, sin ediciones concurrentes del mismo archivo.
Para R10: cambio de una línea en `src/data/landingContent.js` por director; render del salto a cargo del propietario del hero.
Para R11: `src/components/ui/DepthText.jsx` (y CSS propio solo si necesario), implementado por dev independiente, integración del hero y control de pausa por propietario UI.
Para R12/R13: bloque de simplificación sobre `Header.jsx`, `Hero.jsx`, `Logo.jsx` si precisa, hook responsive aislado si necesario. Transferencia explícita desde dev UI antes de editar; no ediciones concurrentes.
Para R15/R16: nuevo `src/components/ui/CursorGrid.jsx` (+CSS local si necesario) por dev independiente; integración en Hero por su único propietario, sin cambiar Header.
Para R17: Hero y CSS específico de sus bloques eliminados por su propietario; se retira requisito anterior de previews en hero, no en portafolio.
Para R21/R22: `src/App.jsx`, Hero y estilos específicos; hook nuevo solo si necesario. Se permite envolver secciones posteriores en superficie opaca conservando IDs/orden/contenido; no cambiar Header, componentes de efectos aprobados, datos ni lógica de carrusel.

## Riesgos
- Familias de fuente incrementan peso: cargar solo variantes utilizadas; asegurar anchura variable real.
- H1 español largo y fuentes extendidas: ajustar escala/medida sin cambiar su significado ni recortar.
- El carrusel de servicios previo tiene movimiento propio; no se refactoriza por este encargo.
- Herramienta shoot falló con `Error: no Chrome found (set CHROME_PATH)`; con Chrome cacheado, `shoot: Chrome did not start`. El usuario habilitó Browse, conexión a Brave comprobada.
- No hay script test; evidencia mediante lint, build y smoke real.
