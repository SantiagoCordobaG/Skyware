# Skyware Landing

Aplicación multipágina de Skyware creada con React, Vite y Tailwind CSS.

## Páginas y rutas

Cada destino es un documento HTML propio dentro del build (sin fallback SPA):

| Ruta | HTML fuente | Contenido |
| --- | --- | --- |
| `/` | `index.html` | Hero y confianza/IA |
| `/servicios/` | `servicios/index.html` | Servicios y planes |
| `/proyectos/` | `proyectos/index.html` | Proceso y proyectos |
| `/Nosotros/` | `Nosotros/index.html` | Preguntas frecuentes y contacto |

La ruta `/Nosotros/` conserva la caja exacta de la URL: `Nosotros`, con `N`
mayúscula, en el directorio y en los enlaces. Los fragmentos apuntan a las
secciones montadas por React: `#servicios`, `#planes`, `#proceso`,
`#proyectos`, `#faq` y `#contacto`.

## Uso local

```bash
npm install
npm run dev
```

Vite sirve cada `index.html` en la ruta de su directorio:
`http://localhost:5173/`, `http://localhost:5173/servicios/`,
`http://localhost:5173/proyectos/` y `http://localhost:5173/Nosotros/`.
Las barras finales forman parte de la ruta canónica.

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run check:seo
```

`npm run build` ejecuta el build cliente de Vite, prerenderiza las cuatro
páginas con los mismos componentes React (`renderToString`) en `dist/` y
elimina el build SSR temporal. El cliente hidrata ese HTML con `hydrateRoot`;
en desarrollo, donde el contenedor llega vacío, monta con `createRoot`.

`npm run check:seo` valida el contenido de `dist/`: cuatro documentos,
canonical/Open Graph/Twitter Card, imagen social PNG 1200×630, JSON-LD
parseable, un único `h1`, contenido y enlaces reales por ruta, `robots.txt` y
`sitemap.xml`. Debe ejecutarse después de `npm run build`.

## Dónde editar

- Configuración de marca y contacto: `src/config/site.js`
- Origen canónico, rutas, títulos, descripciones, Open Graph, JSON-LD,
  `robots.txt` y `sitemap.xml`: `src/config/seo.js`
- Contenido editable: `src/data/`
- Componentes de secciones: `src/components/sections/`
- Envoltorio común de página: `src/components/layout/PageLayout.jsx`
- Páginas internas: `src/pages/`
- Entradas de cada HTML: `src/main.jsx` y `src/main.*.jsx`
- Estilos globales: `src/styles/globals.css`

## Build multipágina

`npm run build` usa `appType: "mpa"` y declara los cuatro HTML en
`build.rolldownOptions.input`. El resultado esperado es:

```txt
dist/index.html
dist/servicios/index.html
dist/proyectos/index.html
dist/Nosotros/index.html
```

## SEO técnico y cambio de dominio

El origen canónico actual es `https://skyware-seven.vercel.app`. Las cuatro
rutas indexables y sus documentos son:

| URL canónica | Documento |
| --- | --- |
| `https://skyware-seven.vercel.app/` | `dist/index.html` |
| `https://skyware-seven.vercel.app/servicios/` | `dist/servicios/index.html` |
| `https://skyware-seven.vercel.app/proyectos/` | `dist/proyectos/index.html` |
| `https://skyware-seven.vercel.app/Nosotros/` | `dist/Nosotros/index.html` |

Para cambiar de dominio, edita únicamente `url` en `src/config/site.js`
(`src/config/seo.js` deriva de ahí el origen, canonical, Open Graph, JSON-LD,
sitemap y robots). Después ejecuta `npm run build && npm run check:seo` y
despliega el contenido de `dist/`. El sitemap se genera sin `lastmod` porque el
proyecto no guarda fechas de modificación verificables.

### Variantes de URL en Vercel

- La URL canónica definida por el sitio es siempre la forma con barra. El
  despliegue actual de Vercel también responde 200 a `/servicios`,
  `/proyectos` y `/Nosotros` sin barra, pero esa variante no es la canónica:
  canonical, Open Graph y sitemap apuntan a la forma con barra. Los motores
  deben consolidarla en esa URL.
- `/nosotros/` en minúscula responde 404 porque el sistema de archivos de
  Vercel distingue mayúsculas. La ruta correcta es `/Nosotros/`.
- En desarrollo y preview, `vite.config.js` mantiene el 308 de las tres rutas
  conocidas sin barra conservando la query; una ruta inexistente responde 404.

### Search Console

Sin cambiar DNS ni publicar en este bloque:

1. Verifica la propiedad de tipo «prefijo de URL»
   `https://skyware-seven.vercel.app/` con el método que permita el despliegue
   (archivo HTML o etiqueta meta). No se añade ningún token mientras no exista
   uno real.
2. Envía `https://skyware-seven.vercel.app/sitemap.xml`.
3. Inspecciona y solicita indexación de las cuatro URL canónicas.
4. Repite la inspección tras cambiar de dominio: actualiza `siteConfig.url`,
   reconstruye, vuelve a verificar la nueva propiedad y envía el nuevo sitemap.

No se prometen posiciones, tráfico ni resultados enriquecidos.

## Requisitos de hosting

- Publicar el contenido de `dist/` en la raíz del dominio.
- Servir `index.html` de cada directorio cuando la URL termina en `/`.
- En desarrollo y preview, `vite.config.js` redirige con 308 las rutas
  conocidas sin barra (`/servicios`, `/proyectos`, `/Nosotros`) a su forma con
  barra, conservando la query. Ese middleware no se ejecuta en un hosting
  estático.
- En producción, el hosting debe configurar el directory index y, si se desea
  una redirección propia, el 301/308 de `/servicios` → `/servicios/`, etc. Sin
  ese redirect, los servidores estáticos sin middleware devuelven 404 para la
  forma sin barra; `vite preview` sí responde 308 porque aplica el middleware
  de `vite.config.js`.
- Preservar la caja de los nombres: `/Nosotros/` no equivale a `/nosotros/` en
  sistemas de archivos sensibles a mayúsculas.
- No configurar un fallback SPA hacia `index.html`: cada ruta debe resolver su
  propio HTML y las rutas inexistentes deben responder 404.
- No se necesitan reescrituras ni plugins propios: el build ya contiene los
  documentos y los assets con sus rutas.
