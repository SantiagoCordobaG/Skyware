import { readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";
import { seoRoutes } from "../src/config/seo.js";

const root = resolve(import.meta.dirname, "..");
const ssrDir = resolve(root, "dist-ssr");
const distDir = resolve(root, "dist");
const rootMarker = '<div id="root"></div>';

async function main() {
  await build({
    root,
    configFile: resolve(root, "vite.ssr.config.js"),
    logLevel: "warn",
  });

  const serverEntry = pathToFileURL(
    resolve(ssrDir, "entry-server.js"),
  ).href;
  const { render } = await import(serverEntry);

  for (const route of seoRoutes) {
    const markup = render(route.path);
    const htmlPath = resolve(distDir, route.output);
    const html = await readFile(htmlPath, "utf8");

    if (!html.includes(rootMarker)) {
      throw new Error(
        `No se encontró el contenedor vacío de React en ${route.output}.`,
      );
    }

    // Función de reemplazo: el markup de React puede contener `$&`, `$$` u
    // otras secuencias que String.replace interpretaría si se pasara una
    // cadena como reemplazo.
    const rendered = html.replace(
      rootMarker,
      () => `<div id="root">${markup}</div>`,
    );
    await writeFile(htmlPath, rendered, "utf8");
    console.log(
      `prerender ${route.path} → dist/${route.output} (${markup.length} bytes)`,
    );
  }
}

try {
  await main();
} finally {
  await rm(ssrDir, { recursive: true, force: true });
}
