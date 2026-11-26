# Decisiones

## 2026-11-26 — Integración localizada
- «Header» se interpreta como la cabecera visual principal (`Hero`, `#inicio`), no convertir la barra de navegación fija en un bloque de 600px. Se comunicó al usuario antes de implementar.
- Se preservan parámetros explícitos y contenido existente; altura mínima adaptable en lugar de altura fija.
- Fuente oficial comprobada mediante el registro React Bits y documentación Context7 `/davidhdev/react-bits`: variante `GradientWaves-JS-CSS`, sin dependencias de producción.
- Se permite control de pausa y fallback estático como requisitos de accesibilidad, sin rediseñar otras secciones.

## 2026-11-26 — Cambio de alcance aprobado por el usuario
- Petición: «Quiero que mejor Repliquemos las animaciones y la tipografia de https://getartcraft.com/ con nuestros colores y lo que tiene que ver con nostros».
- Sustituye el fondo GradientWaves por adaptación tipográfica/de movimiento de la landing. Retirar implementación incompleta anterior (subagente cancelado, sin validación final).
- Mantener contenido y funciones Skyware, usar la referencia como dirección visual, no copiar código/arte ni escena orbital distintiva.
- Fuentes comprobadas por estilos computados en Browse y CSS: Archivo, Inter, Instrument Serif; Geist Mono en metadatos. Cargar desde fuente oficial con licencia, no desde Artcraft.
- Usuario habilitó OpenCode Browse y autorizó su ayuda. Conexión Brave comprobada; usar pestañas propias y cerrarlas al terminar.

## 2026-11-26 — Paralelismo por bloques
- El usuario prioriza velocidad y autoriza más subagentes; no se cambia de modelo ni de alcance.
- Implementación UI/fuentes: un dev con propiedad exclusiva de producción.
- Auditoría tipográfica baseline: explore de solo lectura, finalizada contra HEAD `22c6f378dc8f986efed61b19cc616fc703f858ce`.
- Preparación/ejecución smoke: segundo dev, exclusivamente `/tmp/opencode/skyware-artcraft-qa/`; aceptación final solo tras build del implementador.
- Director mantiene plan y auditoría final. No se reparten microediciones de archivos compartidos.

## 2026-11-26 — Navegación transparente y tercer dev
- El usuario pide agente específico para nav transparente, visible al hacer scroll.
- Se interpreta que cambia el fondo/superficie, no la presencia de los enlaces ni del logo: controles siempre disponibles.
- Se añade R9 y prueba de ambos estados. Dev independiente crea hook/estilos aislados; dev UI integra Header, que mantiene un solo propietario.

## 2026-11-26 — Titular en dos líneas
- Texto aprobado por el usuario: «Software a otro» / «nivel», sustituyendo el anterior h1.
- Se registra R10. Cambio trivial de una línea en datos realizado por director; agente UI integra el salto en el hero que ya tiene a su cargo.
- No se altera subtítulo, CTA ni otros textos.

## 2026-11-26 — Mayúsculas y DepthText solicitado
- El usuario pide «software a otro» en MAYÚSCULAS y animación DepthText suministrada para «nivel», además de otro agente específico.
- R10 actualizado a `SOFTWARE A OTRO\nnivel`; R11 incorpora componente real (adaptación JS de API proporcionada), conserva paleta Skyware y añade pausa/reduced-motion/limpieza.
- El loop y tilt de esta palabra son una excepción explícita al presupuesto de movimiento anterior; no se extiende al resto de elementos.
- Dev DepthText posee únicamente archivo nuevo de componente; dev UI mantiene Hero y añade integración. El acento serif de «nivel» se sustituye por el efecto pedido; no cargar fuentes sin uso.

## 2026-11-26 — Simplificación de marca/nav y movimiento móvil
- Usuario: quitar botón pausa, «skyware» sin recuadro, nav solo logo, efecto móvil pausado. Pregunta agrupada aclaró «Sí, quitar el recuadro», preservando título SOFTWARE A OTRO / nivel.
- R12/R13 sustituyen el menú y control pausa antes previstos. Se conserva efecto aprobado desktop; móvil <=767px estático con relieve completo.
- Se registra el riesgo de accesibilidad de animación automática persistente desktop sin control manual, solicitado expresamente; reduced-motion continúa soportado.
- Nuevo bloque de refinamiento se asigna a dev distinto solo tras transferencia explícita del propietario de Hero/Header. QA debe probar el alcance actual y no exigir controles eliminados intencionadamente.

## 2026-11-26 — Restaurar navegación por corrección del usuario
- Usuario: «la nav dejala como estaba, no me referia a eso».
- R14 restaura nav completa previa a simplificación (enlaces, CTA y menú móvil), no se revierte el sistema de tipografía ni transparencia por scroll.
- Se conservan SKYWARE sin recuadro, botón pausa eliminado y DepthText estático móvil.
- Sesión dev de refinamiento cancelada automáticamente al cambiar instrucciones; continuar la misma para restauración y validación final. No abrir otro bloque paralelo sobre Header.

## 2026-11-26 — CursorGrid en fondo de cabecera visual
- Usuario facilita código completo CursorGrid y pide una sesión para ponerlo en fondo del header.
- Se interpreta cabecera visual/hero, coherente con primer encargo de background y sin revertir navegación R14; comunicado expresamente.
- Se añaden R15/R16. Dev independiente posee solo nuevo componente CursorGrid; propietario Hero integra tras entrega. No dos agentes editando Hero.
- Componente interactivo a demanda desktop (ambient0); cuadrícula estática móvil/reduced-motion/fallo WebGL. Preservar paleta y todos los controles.

## 2026-11-26 — Retirar bloques secundarios del hero
- Usuario pide eliminar frase, previews Food/Manjares y cuatro destacados del header; se registra R17.
- Cambio limitado a hero: portafolio/proyectos y datos no se borran.
- Un agente propietario de Hero ejecuta la simplificación, porque varios escritores sobre el mismo componente producirían conflictos sin paralelismo útil. CursorGrid sigue desarrollándose en otro bloque independiente.
- La composición de previews del encargo anterior queda expresamente fuera del hero por esta decisión del usuario; no se recreará para cumplir una referencia visual anterior.

## 2026-11-26 — Corregir supuesto documental sobre caja de «nivel»
- El usuario pidió expresamente mayúsculas para «software a otro», pero no impuso minúsculas para la segunda palabra; esa restricción fue añadida por el director al redactar R10.
- Disco y visual actual contienen `SOFTWARE A OTRO\nNIVEL`, observado por director y dev, con autoría del cambio de caja no determinada. Se conserva contenido vigente; no se revierte una edición ajena para satisfacer el supuesto documental.
- Se corrige R10 y oráculo de aceptación para leer el dato real. No se modifica código ni se atribuye al usuario una petición literal de caja para la segunda palabra.

## 2026-11-26 — Atenuar fondo
- Usuario pide un poco de opacidad al fondo para destacar primer plano.
- R18 afecta solo capa CursorGrid; se reduce intensidad del efecto aproximadamente20–30%, manteniendo texto/botones/nav con opacidad normal.
- Se incorpora a integración en curso, sin agente adicional ni edición concurrente.

## 2026-11-26 — Fondo negro solicitado
- Usuario solicita «background del header» negro; se aplica al hero/cabecera visual, no al comportamiento de la barra de navegación conservada.
- R19 sustituye el gradiente navy visible por negro puro, manteniendo CursorGrid azul/opacity75 y primer plano sin cambios.
- Cambio CSS trivial de una línea realizado por director, sin subagente ni ampliación de alcance.

## 2026-11-26 — Negro suave #121316
- Usuario concreta «un negro no tan negro, algo como hex #121316».
- R19 actualizado al valor exacto #121316, sustituyendo #000. Solo se cambia la declaración del fondo; cuadrícula/opacity75 y resto del diseño intactos.

## 2026-11-26 — Repetición del pulso de fondo
- Usuario pide repetir «cada tanto tiempo» la animación del fondo al entrar/recargar.
- Se fija intervalo inicial8s con criterio profesional, comunicado al usuario; se repite el pulso central sin volver a ocultar la cuadrícula ni el contenido.
- R20 incorpora temporizador configurable en CursorGrid; se suspende con modo estático/móvil, reduced-motion, hidden/offscreen y se limpia al desmontar. No cambia DepthText.

## 2026-11-26 — Sticky hero solicitado
- Usuario pide animación «sticky hero»; se implementa fijación de cabecera visual mientras la siguiente sección sube y la cubre, no una nueva modificación de nav. Interpretación comunicada.
- R21/R22 permiten ajuste de composición App/Hero y superficie opaca para el resto; scroll nativo, sin dependencias ni efectos repetidos en secciones.
- Progressive enhancement desktop con espacio vertical suficiente; móvil/reduced-motion siguen flujo normal.
- Suspender trabajo del hero al quedar tapado es requisito: IntersectionObserver normal no detecta oclusión de una caja sticky. Preservar relojes/intro al volver.

## 2026-11-26 — Publicación solicitada
- Usuario pide hacer push. Destino comprobado: rama main con upstream origin/main, remoto GitHub SantiagoCordobaG/Skyware.
- `git fetch origin`0 y `git rev-list --left-right --count HEAD...origin/main` → `0 0` antes del commit; no cambios remotos por integrar en ese momento.
- R23 autoriza commit+push normal del alcance del encargo, incluyendo licencias y notas .ai; no subir builds/dependencias/logs ni usar force.
- Publicar solo tras cerrar la auditoría sticky/foco pendiente y revisar staging real. Director ejecuta publicación, dev no hace commit/push.

## 2026-11-26 — Páginas internas solicitadas
- La petición del usuario sustituye el alcance anterior del plan: mover Servicios y Planes, Proceso y Proyectos, y Preguntas y Contacto a páginas independientes. No se agregará todavía información de equipo.
- Se mantienen Inicio y el CTA de WhatsApp en su función actual, aparte de los tres destinos. Se adopta Vite multipágina sin dependencias nuevas, con rutas de directorio `/servicios/`, `/proyectos/` y `/Nosotros/`; la caja de la última conserva la URL indicada.
- No hay autorización nueva de publicación; la autorización de la entrada anterior correspondió al encargo previo.

## 2026-11-26 — Retirar el bloque de problema y solución de Inicio
- El usuario pide quitar los dos bloques de `ProblemSolution` («El problema» y «La solución Skyware») íntegros de la portada. Se actualiza R2: no trasladarlos a otra página ni alterar por ese motivo secciones restantes; basta dejar de montar el componente.

## 2026-11-26 — Acceso directo sin barra
- La URL solicitada literalmente fue `/Nosotros`. El preview nativo de Vite MPA responde 404 sin barra final; se admite la variante sin barra en Vite dev y preview, mediante redirección a la canónica con barra. En un hosting estático, la redirección la proporciona el servidor.

## 2026-11-26 — Restaurar la portada salvo los dos bloques señalados
- Las capturas del usuario precisan que Inicio debe volver a tener las secciones de la portada anterior, excepto `ProblemSolution` y `TrustAndAISection`. Se restaura también el enlace local «Ver servicios». Esta corrección reemplaza la decisión de no repetir las secciones en Inicio.
- El cambio afecta solo a Inicio; se conservan páginas internas y navegación multipágina.

## 2026-11-26 — Retirar introducciones de páginas internas
- El usuario pide quitar los bloques visibles de introducción de Servicios, Proyectos y Nosotros. No se sustituyen por otros bloques: la primera sección existente pasa arriba. Se conservan títulos de pestaña y una cabecera semántica sin impacto visual; no cambia Inicio.

## 2026-11-26 — Despliegue del lote multipágina
- El usuario solicita desplegar. Se autoriza commit y push normal de este lote a `origin/main`; GitHub registra despliegue Vercel exitoso del actual HEAD y el dominio aportado sirve sus mismos assets. No se cambia configuración de hosting sin evidencia de que sea necesario.
- Antes de publicar: `git fetch origin` y divergencia `0 0`; en producción Inicio responde 200 y las internas todavía 404. Verificar el SHA y el dominio tras el push.
