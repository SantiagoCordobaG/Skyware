# Plan — Sitio de servicios digitales Skyware: páginas internas

## Objetivo
Conservar la portada original salvo los dos bloques señalados y mantener tres páginas internas con URL propia.

## Alcance y fuera de alcance
- Portada, páginas internas, enlaces del sitio, encabezado fijo, metadatos y entrega estática.
- Fuera: rediseño del hero o de las secciones, contenido nuevo de equipo, cambios en datos o CTA de WhatsApp y dependencias nuevas. La publicación de este lote se autoriza en R6.

## Requisitos
1. R1. Crear las páginas `/servicios/` (Servicios y Planes), `/proyectos/` (Proceso y Proyectos) y `/Nosotros/` (Preguntas frecuentes y Contacto). Reutilizar secciones, mantener sus interacciones y un título principal identificado por página.
2. R2. Inicio conserva Hero y recupera las seis secciones originales en orden: Servicios, Proceso, Proyectos, Planes, Preguntas frecuentes y CTA de Contacto. Las únicas exclusiones respecto a la composición anterior son `ProblemSolution` («El problema» y «La solución Skyware») y `TrustAndAISection` («Confianza» e «IA y automatización»). Reutilizar componentes sin alterar su contenido ni diseño.
3. R3. Header y menú móvil muestran solo los destinos Inicio, Servicios, Proyectos y Nosotros; se conserva el CTA independiente de WhatsApp. El hero vuelve a enlazar `#servicios` en Inicio; el footer y el menú conservan los destinos multipágina. Página actual marcada visualmente y con `aria-current`; la cabecera se mantiene transparente arriba solo en inicio, legible y sin tapar contenido en las internas.
4. R4. Build multipágina nativo de Vite (HTML independiente por ruta; sin fallback SPA). Navegación y Atrás/Adelante nativos, acceso directo, recarga y enlaces con fragmentos que apunten a secciones presentes. Títulos y descripciones propios en el HTML de cada página; conservar JSON-LD válido de Inicio. Documentar rutas y el servicio de `index.html` de directorio. Admitir `/Nosotros` y análogas sin barra, redirigiendo a las URL canónicas con barra, también en desarrollo/preview.
5. R5. Quitar las tres introducciones visuales de las páginas internas: ni título, ni párrafo, ni separador ni espacio del bloque. La primera sección existente comienza bajo la cabecera. Mantener un h1 accesible sin espacio visual, los metadatos y el contenido restante. Inicio y menú quedan intactos.
6. R6. Publicar mediante commit y push normal a `origin/main`, rama asociada al despliegue Vercel existente. Verificar el commit desplegado y las cuatro rutas en `https://skyware-seven.vercel.app/`. Sin forzar Git ni cambiar el proyecto de hosting.

## Aceptación
- `cd skyware-landing && npm run lint && npm run build` → salida 0, cuatro HTML en `dist` (inicio y tres internas).
- `cd skyware-landing && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` + `curl -fsS http://127.0.0.1:4173/<ruta>/` (y `/` para Inicio) → cuatro páginas con sus propios títulos antes de ejecutar JS.
- Sobre el mismo preview, prueba de navegador de las cuatro rutas → las internas conservan sus secciones; en Inicio los IDs de sección son `inicio`, `servicios`, `proceso`, `proyectos`, `planes`, `faq`, `contacto` en ese orden, sin los textos de los dos bloques excluidos. «Ver servicios» lleva a `/#servicios` y deja el destino visible. Menú conserva los cuatro destinos a 1440 y 390 px, sin overflow.
- `git diff --check` → salida 0.
- Sobre preview, a 1440 y 390 px: cada interna empieza con su sección (`servicios`, `proceso`, `faq`); no se renderiza la introducción ni queda hueco de esa sección; h1 disponible para tecnología asistiva, FAQ operable y portada sin cambios.
- `git push origin main` → salida 0; estado de Vercel `success` para el SHA del commit publicado y `curl -fsSL` al dominio de producción → cuatro rutas con HTML y títulos correctos, incluidas las variantes de acceso directo.

## Archivos previsibles y riesgos
- `skyware-landing/{index.html,vite.config.js,src/App.jsx,src/main.jsx,src/config/seo.js}`, tres entradas HTML y páginas React; `src/components/layout/{Header.jsx,HeaderSurface.css,Logo.jsx}`, `src/{config/site.js,data/navigation.js,data/landingContent.js}`, README.
- El ajuste final afecta a `src/App.jsx`, `src/data/landingContent.js` y a la compensación de anclas si es necesaria. No tocar las internas ni su navegación.
- R5 afecta solo a las tres páginas bajo `src/pages/` y a `src/components/layout/PageLayout.jsx`; no tocar las secciones compartidas con Inicio.
- Riesgos: contraste sobre fondo claro, fragmentos antes del montaje React, rutas sensibles a caja y barra final, sobrescribir SEO propio desde el arranque y pérdida de la función sticky de Inicio.
