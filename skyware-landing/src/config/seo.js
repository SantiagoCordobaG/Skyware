import { siteConfig } from "./site.js";
import { services } from "../data/services.js";
import { faqs } from "../data/faqs.js";

/**
 * Fuente única de verdad del SEO técnico de Skyware.
 *
 * Para cambiar de dominio solo hay que editar `siteConfig.url`: las rutas,
 * canonical, Open Graph, JSON-LD, sitemap y robots se generan desde aquí.
 */
export const siteOrigin = siteConfig.url.replace(/\/+$/, "");
export const socialImage = {
  path: "/og-skyware.png",
  url: `${siteOrigin}/og-skyware.png`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Skyware, páginas web y soluciones digitales para negocios en Cali",
};

const ORGANIZATION_ID = `${siteOrigin}/#organization`;
const WEBSITE_ID = `${siteOrigin}/#website`;

export const seoRoutes = [
  {
    id: "home",
    path: "/",
    output: "index.html",
    title: "Skyware | Páginas web profesionales para negocios en Cali",
    description:
      "Diseñamos páginas web, landing pages, automatizaciones y soluciones con IA para emprendedores, restaurantes y pequeños negocios en Cali, Colombia.",
    webPageType: "WebPage",
  },
  {
    id: "servicios",
    path: "/servicios/",
    output: "servicios/index.html",
    title: "Servicios y planes de páginas web en Cali | Skyware",
    description:
      "Catálogo de servicios y planes web de Skyware: páginas web, landing pages, automatizaciones, IA, complementos y hosting para negocios en Cali, Colombia.",
    webPageType: "CollectionPage",
  },
  {
    id: "proyectos",
    path: "/proyectos/",
    output: "proyectos/index.html",
    title: "Proyectos web y proceso de trabajo | Skyware",
    description:
      "Portafolio de sitios web publicados por Skyware y nuestro proceso de trabajo para negocios locales en Cali, Colombia.",
    webPageType: "CollectionPage",
  },
  {
    id: "nosotros",
    path: "/Nosotros/",
    output: "Nosotros/index.html",
    title: "Preguntas frecuentes y contacto | Skyware",
    description:
      "Respuestas sobre dominio, hosting, tiempos, cambios, automatizaciones e IA, y contacto directo con Skyware en Cali, Colombia.",
    webPageType: "FAQPage",
  },
];

export function canonicalUrl(path) {
  return `${siteOrigin}${path}`;
}

/**
 * Resuelve la ruta SEO a partir de la ruta del HTML que transforma Vite
 * (`/index.html`, `/servicios/index.html`, `/servicios/` o `/servicios`).
 *
 * @param {string} pathname Ruta del documento o de la URL.
 * @returns {(typeof seoRoutes)[number] | undefined}
 */
export function resolveSeoRoute(pathname) {
  const clean = String(pathname ?? "").split(/[?#]/, 1)[0];

  if (!clean) {
    return undefined;
  }

  if (clean === "/" || clean === "/index.html") {
    return seoRoutes[0];
  }

  const withSlash = clean.replace(/\/index\.html$/, "/");
  const normalized = withSlash.endsWith("/") ? withSlash : `${withSlash}/`;

  return seoRoutes.find((route) => route.path === normalized);
}

function organizationNode() {
  return {
    "@type": "ProfessionalService",
    "@id": ORGANIZATION_ID,
    name: siteConfig.name,
    url: `${siteOrigin}/`,
    description: siteConfig.description,
    email: siteConfig.email,
    telephone: `+${siteConfig.whatsapp.number}`,
    areaServed: {
      "@type": "City",
      name: "Cali",
      containedInPlace: { "@type": "Country", name: "Colombia" },
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cali",
      addressCountry: "CO",
    },
    image: socialImage.url,
    logo: socialImage.url,
  };
}

function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${siteOrigin}/`,
    name: siteConfig.name,
    inLanguage: "es-CO",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

function servicesItemList() {
  return {
    "@type": "ItemList",
    name: "Servicios de Skyware",
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.title,
        description: service.description,
        provider: { "@id": ORGANIZATION_ID },
      },
    })),
  };
}

function faqNode() {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * Construye el grafo JSON-LD de una ruta usando solo datos públicos
 * existentes. No incluye valoraciones, precios, direcciones ni resultados no
 * verificados.
 *
 * @param {(typeof seoRoutes)[number]} route
 */
export function buildJsonLd(route) {
  const url = canonicalUrl(route.path);
  const page = {
    "@type": route.webPageType,
    "@id": `${url}#webpage`,
    url,
    name: route.title,
    description: route.description,
    inLanguage: "es-CO",
    isPartOf: { "@id": WEBSITE_ID },
  };

  if (route.id === "home") {
    page.about = { "@id": ORGANIZATION_ID };
  }

  if (route.id === "servicios") {
    page.mainEntity = servicesItemList();
  }

  if (route.id === "nosotros") {
    Object.assign(page, faqNode());
  }

  return {
    "@context": "https://schema.org",
    "@graph": [websiteNode(), organizationNode(), page],
  };
}

/**
 * Etiquetas que Vite inserta en el <head> del HTML de cada ruta.
 *
 * @param {(typeof seoRoutes)[number]} route
 */
export function buildHeadTags(route) {
  const url = canonicalUrl(route.path);
  const jsonLd = JSON.stringify(buildJsonLd(route), null, 2).replace(
    /</g,
    "\\u003c",
  );

  return [
    { tag: "title", children: route.title, injectTo: "head" },
    {
      tag: "meta",
      attrs: { name: "description", content: route.description },
      injectTo: "head",
    },
    {
      tag: "link",
      attrs: { rel: "canonical", href: url },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "robots", content: "index, follow, max-image-preview:large" },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:title", content: route.title },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:description", content: route.description },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:type", content: "website" },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:url", content: url },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:locale", content: "es_CO" },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:site_name", content: siteConfig.name },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:image", content: socialImage.url },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:image:type", content: socialImage.type },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: {
        property: "og:image:width",
        content: String(socialImage.width),
      },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: {
        property: "og:image:height",
        content: String(socialImage.height),
      },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { property: "og:image:alt", content: socialImage.alt },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "twitter:card", content: "summary_large_image" },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "twitter:title", content: route.title },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "twitter:description", content: route.description },
      injectTo: "head",
    },
    {
      tag: "meta",
      attrs: { name: "twitter:image", content: socialImage.url },
      injectTo: "head",
    },
    {
      tag: "script",
      attrs: { type: "application/ld+json" },
      children: jsonLd,
      injectTo: "head",
    },
  ];
}

export function buildRobotsTxt() {
  return [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${siteOrigin}/sitemap.xml`,
    "",
  ].join("\n");
}

export function buildSitemapXml() {
  const urls = seoRoutes
    .map(
      (route) =>
        `  <url>\n    <loc>${canonicalUrl(route.path)}</loc>\n  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
