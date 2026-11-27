# Skyware

Landing page profesional para Skyware, enfocada en presentar servicios de paginas web, landing pages, automatizaciones e inteligencia artificial para emprendedores y negocios locales.

Repositorio: [SantiagoCordobaG/Skyware](https://github.com/SantiagoCordobaG/Skyware)

## Tecnologias

- React
- Vite
- Tailwind CSS
- Lucide React

## Caracteristicas

- Diseno responsive para desktop y mobile.
- Hero con llamadas a la accion hacia WhatsApp.
- Sitio multipagina: Inicio, Servicios, Proyectos y Nosotros, cada uno con su propio HTML.
- Secciones de servicios, proceso, planes, prueba social, preguntas frecuentes y CTA final.
- Contenido centralizado en archivos de `src/data`.
- Configuracion de marca y datos de contacto en `src/config`; origen, titulos, metadatos, JSON-LD, robots y sitemap en `src/config/seo.js`.
- Logo SVG personalizado de Skyware.
- Efecto spotlight en las cards destacadas del hero.

## Estructura

```txt
Skyware/
  skyware-landing/
    src/
      components/
      config/
      data/
      styles/
    public/
    package.json
```

## Instalacion

```bash
cd skyware-landing
npm install
```

## Desarrollo

```bash
npm run dev
```

La aplicacion se abre normalmente en `http://localhost:5173/`. Si ese puerto esta ocupado, Vite usara el siguiente disponible.

Rutas canonicas: `/`, `/servicios/`, `/proyectos/` y `/Nosotros/` (con `N` mayuscula). Cada una se sirve desde su propio `index.html`; no hay fallback SPA. En produccion, el hosting debe servir el `index.html` de cada directorio, conservar mayusculas y redirigir la ruta sin barra final a la forma con barra.

## Scripts

```bash
npm run dev        # Levanta el servidor local
npm run build      # Genera la version de produccion y prerenderiza las rutas
npm run preview    # Previsualiza el build
npm run lint       # Revisa errores de lint
npm run check:seo  # Valida metadatos, contenido y archivos SEO de dist/
```

## Personalizacion

- Marca, colores, contacto y WhatsApp: `skyware-landing/src/config/site.js`
- Metadatos y JSON-LD inicial: `skyware-landing/index.html` y los `index.html` de cada ruta.
- Textos principales de la landing: `skyware-landing/src/data/`
- Secciones visuales: `skyware-landing/src/components/sections/`
- Estilos globales: `skyware-landing/src/styles/globals.css`

## Deploy

El proyecto puede desplegarse en Vercel, Netlify o cualquier hosting compatible con aplicaciones Vite.

Para generar los archivos finales:

```bash
cd skyware-landing
npm run build
```

El resultado queda en `skyware-landing/dist/`.
