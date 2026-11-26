import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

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

export default defineConfig({
  appType: "mpa",
  plugins: [react(), tailwindcss(), canonicalTrailingSlash()],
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
