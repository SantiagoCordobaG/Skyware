import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import {
  canonicalUrl,
  seoRoutes,
  siteOrigin,
  socialImage,
} from "../src/config/seo.js";

const projectRoot = resolve(import.meta.dirname, "..");
const distDir = resolve(projectRoot, "dist");

const failures = [];
let checks = 0;

function check(label, condition, detail) {
  checks += 1;

  if (condition) {
    return;
  }

  const suffix = detail ? ` — ${detail}` : "";
  failures.push(`${label}${suffix}`);
  console.error(`FAIL ${label}${suffix}`);
}

function pass(label) {
  console.log(`PASS ${label}`);
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

function one(html, pattern, label, detail) {
  const matches = [...html.matchAll(pattern)];
  check(`${label} aparece una sola vez`, matches.length === 1, `${matches.length} coincidencias${detail ? `: ${detail}` : ""}`);
  return matches[0]?.[1]?.trim();
}

function attributeContent(tag) {
  const match = tag.match(/\bcontent="([^"]*)"/);
  return match?.[1];
}

function findMeta(html, key, value) {
  const tags = [...html.matchAll(/<meta\b[^>]*>/g)].map((match) => match[0]);
  return tags.filter((tag) => tag.includes(`${key}="${value}"`));
}

function findLink(html, rel) {
  return [...html.matchAll(/<link\b[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => tag.includes(`rel="${rel}"`));
}

function decodeEntities(value) {
  return String(value)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/**
 * Devuelve el contenido de <body> sin scripts. Los textos y enlaces visibles
 * deben existir en el HTML renderizado, no en metadatos del <head> ni en el
 * JSON-LD.
 *
 * @param {string} html Documento completo.
 * @returns {string} Cuerpo sin scripts.
 */
function bodyWithoutScripts(html) {
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";

  return body.replace(/<script\b[\s\S]*?<\/script>/gi, "");
}

const expectedContent = {
  home: [
    "SOFTWARE A OTRO",
    "Páginas de negocio listas para generar confianza",
    "Elige el punto de partida para tu página web",
    "Preguntas frecuentes",
    "Solicitar mi página web",
    "Alto Cali Hotel Boutique",
    "https://alto-cali-hotel.vercel.app/",
    "wa.me/573022462123",
  ],
  servicios: [
    "Desarrollo de páginas web",
    "Automatización de procesos",
    "Elige el punto de partida para tu página web",
    "Estándar",
    "$99.900",
    "SKY PLUS",
    "$44.900",
    "Complementos",
  ],
  proyectos: [
    "Proceso",
    "Alto Cali Hotel Boutique",
    "Brasa Viva",
    "Skyware Food",
    "Fort Code",
    "https://alto-cali-hotel.vercel.app/",
    "https://fort-code.vercel.app/",
  ],
  nosotros: [
    "Resolvemos tus dudas antes de empezar",
    "¿Necesito tener dominio?",
    "¿La página queda lista para Google?",
    "hola@skyware.com",
    "wa.me/573022462123",
  ],
};

const expectedTypes = {
  home: ["WebSite", "ProfessionalService", "WebPage"],
  servicios: ["WebSite", "ProfessionalService", "CollectionPage", "ItemList", "Service"],
  proyectos: ["WebSite", "ProfessionalService", "CollectionPage"],
  nosotros: ["WebSite", "ProfessionalService", "FAQPage", "Question", "Answer"],
};

function collectTypes(node, types = new Set()) {
  if (!node || typeof node !== "object") {
    return types;
  }

  if (typeof node["@type"] === "string") {
    types.add(node["@type"]);
  }

  for (const value of Object.values(node)) {
    if (Array.isArray(value)) {
      value.forEach((item) => collectTypes(item, types));
    } else if (value && typeof value === "object") {
      collectTypes(value, types);
    }
  }

  return types;
}

function existingDistTarget(href) {
  const clean = href.split(/[?#]/, 1)[0];

  if (!clean.startsWith("/") || clean.startsWith("//")) {
    return true;
  }

  const relative = decodeURIComponent(clean.replace(/^\/+/, ""));

  if (!relative) {
    return exists(resolve(distDir, "index.html"));
  }

  const direct = resolve(distDir, relative);

  if (extname(relative)) {
    return exists(direct);
  }

  return exists(resolve(direct, "index.html"));
}

async function collectHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = resolve(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectHtmlFiles(path)));
    } else if (entry.name.endsWith(".html")) {
      files.push(path);
    }
  }

  return files;
}

async function checkSocialImage() {
  const file = resolve(distDir, socialImage.path.replace(/^\/+/, ""));
  check("La imagen social se copia a dist", await exists(file), file);

  if (!(await exists(file))) {
    return;
  }

  const buffer = await readFile(file);
  const pngSignature = "89504e470d0a1a0a";
  const signature = buffer.subarray(0, 8).toString("hex");
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);

  check("La imagen social es PNG", signature === pngSignature, signature);
  check(
    "La imagen social mide 1200x630",
    width === socialImage.width && height === socialImage.height,
    `${width}x${height}`,
  );
  check("La imagen social no está vacía", buffer.length > 10_000, `${buffer.length} bytes`);
}

async function checkRobotsAndSitemap() {
  const robotsPath = resolve(distDir, "robots.txt");
  const sitemapPath = resolve(distDir, "sitemap.xml");

  check("El build contiene robots.txt", await exists(robotsPath));
  check("El build contiene sitemap.xml", await exists(sitemapPath));

  if (!(await exists(robotsPath)) || !(await exists(sitemapPath))) {
    return;
  }

  const robots = await readFile(robotsPath, "utf8");
  const sitemap = await readFile(sitemapPath, "utf8");
  const canonicalUrls = new Set(seoRoutes.map((route) => canonicalUrl(route.path)));
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

  check("robots.txt permite el rastreo", /^User-agent: \*\nAllow: \/\n/m.test(robots));
  check(
    "robots.txt enlaza al sitemap canónico",
    robots.includes(`Sitemap: ${siteOrigin}/sitemap.xml`),
  );
  const uniqueLocs = new Set(locs);
  check(
    "sitemap.xml declara exactamente el conjunto de URL canónicas",
    uniqueLocs.size === canonicalUrls.size &&
      locs.length === uniqueLocs.size &&
      [...canonicalUrls].every((url) => uniqueLocs.has(url)),
    locs.join(", "),
  );
  check(
    "sitemap.xml no duplica URL",
    locs.length === uniqueLocs.size,
    `${locs.length} loc, ${uniqueLocs.size} únicas`,
  );
  check("sitemap.xml no inventa lastmod", !sitemap.includes("<lastmod>"));
  check(
    "sitemap.xml es XML con urlset",
    sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>') &&
      sitemap.includes("<urlset "),
  );
}

async function checkDocument(route) {
  const file = resolve(distDir, route.output);
  check(`Existe ${route.output}`, await exists(file));

  if (!(await exists(file))) {
    return;
  }

  const html = await readFile(file, "utf8");
  const body = bodyWithoutScripts(html);
  const canonical = canonicalUrl(route.path);
  const title = one(
    html,
    /<title[^>]*>([\s\S]*?)<\/title>/g,
    `${route.path} title`,
  );

  check(`${route.path} declara lang="es"`, /<html[^>]*\blang="es"/.test(html));
  check(`${route.path} tiene título propio`, decodeEntities(title) === route.title, title);

  const descriptions = findMeta(html, "name", "description");
  check(
    `${route.path} tiene una descripción`,
    descriptions.length === 1 &&
      attributeContent(descriptions[0]) === route.description,
    descriptions.map(attributeContent).join(" | "),
  );

  const canonicals = findLink(html, "canonical");
  check(
    `${route.path} tiene canonical exacto`,
    canonicals.length === 1 &&
      canonicals[0].includes(`href="${canonical}"`),
    canonicals.join(" | "),
  );

  const requiredMeta = [
    ["property", "og:title", route.title],
    ["property", "og:description", route.description],
    ["property", "og:url", canonical],
    ["property", "og:image", socialImage.url],
    ["property", "og:image:width", String(socialImage.width)],
    ["property", "og:image:height", String(socialImage.height)],
    ["property", "og:image:type", socialImage.type],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", route.title],
    ["name", "twitter:description", route.description],
    ["name", "twitter:image", socialImage.url],
    ["name", "robots", "index, follow, max-image-preview:large"],
  ];

  for (const [key, value, expected] of requiredMeta) {
    const tags = findMeta(html, key, value);
    check(`${route.path} ${value} correcto`, tags.length === 1 && attributeContent(tags[0]) === expected);
  }

  const h1s = [...html.matchAll(/<h1\b[^>]*>/g)];
  check(`${route.path} tiene un único h1`, h1s.length === 1, `${h1s.length} h1`);

  check(
    `${route.path} tiene HTML prerenderizado en #root`,
    !html.includes('<div id="root"></div>') && html.includes('<div id="root">'),
  );
  check(
    `${route.path} conserva el entry cliente`,
    /<script[^>]+type="module"[^>]+src="\/assets\/[^"]+\.js"/.test(html),
  );
  check(
    `${route.path} no contiene restos de dev`,
    !html.includes("/src/main") && !html.includes("localhost") && !html.includes("127.0.0.1"),
  );
  check(
    `${route.path} no conserva el origen antiguo`,
    !html.includes("https://skyware.com"),
  );

  for (const link of ["/", "/servicios/", "/proyectos/", "/Nosotros/"]) {
    check(
      `${route.path} enlaza ${link} en el cuerpo`,
      body.includes(`href="${link}"`),
    );
  }

  for (const text of expectedContent[route.id]) {
    check(`${route.path} contiene "${text}" en el cuerpo`, body.includes(text));
  }

  const jsonLdBlocks = [
    ...html.matchAll(
      /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ];
  check(`${route.path} tiene un JSON-LD`, jsonLdBlocks.length === 1, `${jsonLdBlocks.length} bloques`);

  if (jsonLdBlocks.length === 1) {
    let jsonLd;

    try {
      jsonLd = JSON.parse(jsonLdBlocks[0][1]);
    } catch (error) {
      check(`${route.path} JSON-LD parseable`, false, error.message);
    }

    if (jsonLd) {
      const types = collectTypes(jsonLd);
      check(
        `${route.path} JSON-LD usa schema.org`,
        jsonLd["@context"] === "https://schema.org",
      );
      check(
        `${route.path} JSON-LD tiene los tipos de la ruta`,
        expectedTypes[route.id].every((type) => types.has(type)),
        [...types].join(", "),
      );
      check(
        `${route.path} JSON-LD apunta a la URL canónica`,
        JSON.stringify(jsonLd).includes(canonical),
      );
    }
  }

  const duplicateIds = [...html.matchAll(/\bid="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((id, index, ids) => ids.indexOf(id) !== index);
  check(
    `${route.path} no duplica IDs`,
    duplicateIds.length === 0,
    [...new Set(duplicateIds)].join(", "),
  );

  const localTargets = [
    ...html.matchAll(/(?:href|src)="(\/[^"]*)"/g),
  ].map((match) => match[1]);
  const missingTargets = [];

  for (const target of new Set(localTargets)) {
    if (!(await existingDistTarget(target))) {
      missingTargets.push(target);
    }
  }

  check(
    `${route.path} no enlaza archivos locales inexistentes`,
    missingTargets.length === 0,
    missingTargets.join(", "),
  );

  pass(`${route.path} (${file})`);
}

async function main() {
  check("Existe dist/", await exists(distDir));

  if (!(await exists(distDir))) {
    console.error("Ejecuta `npm run build` antes de `npm run check:seo`.");
    process.exitCode = 1;
    return;
  }

  const htmlFiles = await collectHtmlFiles(distDir);
  check(
    "El build tiene exactamente cuatro documentos HTML",
    htmlFiles.length === 4,
    htmlFiles.map((file) => file.replace(`${distDir}/`, "")).join(", "),
  );
  check(
    "El build no contiene restos del build SSR",
    !(await exists(resolve(projectRoot, "dist-ssr"))) &&
      !htmlFiles.some((file) => file.includes("entry-server")),
  );

  for (const route of seoRoutes) {
    await checkDocument(route);
  }

  const titles = [];
  const descriptions = [];

  for (const route of seoRoutes) {
    const file = resolve(distDir, route.output);

    if (!(await exists(file))) {
      continue;
    }

    const html = await readFile(file, "utf8");
    titles.push(decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? ""));
    descriptions.push(attributeContent(findMeta(html, "name", "description")[0] ?? "") ?? "");
  }

  check("Los títulos son únicos por ruta", new Set(titles).size === titles.length, titles.join(" | "));
  check(
    "Las descripciones son únicas por ruta",
    new Set(descriptions).size === descriptions.length,
    `${descriptions.length} descripciones`,
  );

  await checkRobotsAndSitemap();
  await checkSocialImage();

  if (failures.length) {
    console.error(`\nSEO FAIL: ${failures.length} de ${checks} comprobaciones fallaron.`);
    process.exitCode = 1;
    return;
  }

  console.log(`\nSEO PASS: ${checks} comprobaciones en 4 rutas.`);
}

await main();
