import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import {
  buildHeadTags,
  buildRobotsTxt,
  buildSitemapXml,
  resolveSeoRoute,
} from "./src/config/seo.js";

const CANONICAL_PATHS = new Set(["/servicios", "/proyectos", "/Nosotros"]);

function canonicalTrailingSlashMiddleware(req, res, next) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    next();
    return;
  }

  const url = new URL(req.url, "http://localhost");

  if (!CANONICAL_PATHS.has(url.pathname)) {
    next();
    return;
  }

  res.statusCode = 308;
  res.setHeader("Location", `${url.pathname}/${url.search}`);
  res.end();
}

function canonicalTrailingSlash() {
  return {
    name: "skyware-canonical-trailing-slash",
    configureServer(server) {
      server.middlewares.use(canonicalTrailingSlashMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(canonicalTrailingSlashMiddleware);
    },
  };
}

function serveGeneratedSeoFile(req, res, next) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    next();
    return;
  }

  const pathname = new URL(req.url, "http://localhost").pathname;
  const generated = {
    "/robots.txt": { body: buildRobotsTxt(), type: "text/plain; charset=utf-8" },
    "/sitemap.xml": {
      body: buildSitemapXml(),
      type: "application/xml; charset=utf-8",
    },
  }[pathname];

  if (!generated) {
    next();
    return;
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", generated.type);
  res.setHeader("Cache-Control", "no-store");
  res.end(req.method === "HEAD" ? undefined : generated.body);
}

/**
 * Genera en cada documento su título, canonical, Open Graph, Twitter Card y
 * JSON-LD desde `src/config/seo.js`; además emite `robots.txt` y `sitemap.xml`
 * en el build y los sirve en dev/preview.
 */
function skywareSeo() {
  return {
    name: "skyware-seo",
    transformIndexHtml(html, ctx) {
      const route = resolveSeoRoute(ctx.path);

      if (!route) {
        return html;
      }

      return { html, tags: buildHeadTags(route) };
    },
    configureServer(server) {
      server.middlewares.use(serveGeneratedSeoFile);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveGeneratedSeoFile);
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: buildRobotsTxt(),
      });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: buildSitemapXml(),
      });
    },
  };
}

export default defineConfig({
  appType: "mpa",
  define: {
    // El mismo valor en el HTML prerenderizado y en el bundle cliente evita
    // diferencias de hidratación en el año del pie al cambiar de ejercicio.
    __SKYWARE_BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  plugins: [
    react(),
    tailwindcss(),
    canonicalTrailingSlash(),
    skywareSeo(),
  ],
  build: {
    rolldownOptions: {
      input: {
        home: resolve(import.meta.dirname, "index.html"),
        servicios: resolve(import.meta.dirname, "servicios/index.html"),
        proyectos: resolve(import.meta.dirname, "proyectos/index.html"),
        nosotros: resolve(import.meta.dirname, "Nosotros/index.html"),
      },
    },
  },
});
