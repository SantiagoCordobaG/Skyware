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
```

## Dónde editar

- Configuración de marca y contacto: `src/config/site.js`
- Metadatos, Open Graph y JSON-LD inicial: cada `index.html`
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

## Requisitos de hosting

- Publicar el contenido de `dist/` en la raíz del dominio.
- Servir `index.html` de cada directorio cuando la URL termina en `/`.
- En desarrollo y preview, `vite.config.js` redirige con 308 las rutas
  conocidas sin barra (`/servicios`, `/proyectos`, `/Nosotros`) a su forma con
  barra, conservando la query. Ese middleware no se ejecuta en un hosting
  estático.
- En producción, el hosting debe configurar el directory index y su propio
  redirect 301/308 de `/servicios` → `/servicios/`, etc. Sin esa configuración,
  `vite preview` y los servidores estáticos devuelven 404 para la forma sin
  barra.
- Preservar la caja de los nombres: `/Nosotros/` no equivale a `/nosotros/` en
  sistemas de archivos sensibles a mayúsculas.
- No configurar un fallback SPA hacia `index.html`: cada ruta debe resolver su
  propio HTML y las rutas inexistentes deben responder 404.
- No se necesitan reescrituras ni plugins propios: el build ya contiene los
  documentos y los assets con sus rutas.
