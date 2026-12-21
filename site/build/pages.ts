// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * One static HTML page per language, plus the sitemap and robots.txt, all made from the same
 * language list (`src/i18n/index.ts`) so they cannot drift apart.
 *
 * Why static: search engines and link previews read the title, description, canonical address,
 * language alternates, Open Graph card and structured data without running the page's script, so
 * those live in the HTML of each language, not in JavaScript. The page itself (`src/main.ts`)
 * reads `<html lang>` to pick its dictionary.
 *
 * `index.html` carries `<!--lang:...-->` markers; this module replaces them. In `vite build` the
 * root page stays Brazilian Portuguese and `/en/`, `/es/`, `/it/`, `/he/` are written next to it;
 * in `vite dev` the language comes from the address. No timestamp is written anywhere, so two
 * builds of the same commit are byte-identical.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { DEFAULT_LANG, DICTIONARIES, DIRS, LANGS, OG_LOCALES, ORIGIN, PATHS, absoluteUrl, langFrom, type Lang } from "../src/i18n";

export const AUTHOR = {
  name: "Carlos Ulisses Flores",
  alternateName: "Ulisses Flores",
  url: "https://ulissesflores.com",
  orcid: "0000-0002-6034-7765",
} as const;
export const SITE_NAME = "Show Me the Primes";
export const REPOSITORY = "https://github.com/ulissesflores/show-me-the-primes";
/** Share card image of a language (1200 x 630, made by scripts/make-share-cards.mjs). */
export const cardUrl = (lang: Lang): string => `${ORIGIN}/share/${lang}.png`;

const escapeAttr = (s: string): string => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeText = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The structured data of one language's page: the site, this page of it and its author. */
export function jsonLd(lang: Lang): Record<string, unknown> {
  const d = DICTIONARIES[lang];
  const person = {
    "@type": "Person",
    "@id": `${AUTHOR.url}/#person`,
    name: AUTHOR.name,
    alternateName: AUTHOR.alternateName,
    url: AUTHOR.url,
    identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: AUTHOR.orcid },
    sameAs: [`https://orcid.org/${AUTHOR.orcid}`],
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${ORIGIN}/#website`,
        url: `${ORIGIN}/`,
        name: SITE_NAME,
        inLanguage: [...LANGS],
        author: { "@id": person["@id"] },
        publisher: { "@id": person["@id"] },
        codeRepository: REPOSITORY,
      },
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(lang)}#webpage`,
        url: absoluteUrl(lang),
        name: d["site.title"],
        description: d["site.description"],
        inLanguage: lang,
        isPartOf: { "@id": `${ORIGIN}/#website` },
        author: { "@id": person["@id"] },
        image: cardUrl(lang),
      },
      person,
    ],
  };
}

/** Everything the `<head>` carries for one language, after the fixed lines of index.html. */
export function seoBlock(lang: Lang): string {
  const d = DICTIONARIES[lang];
  const title = d["site.title"];
  const description = d["site.description"];
  const meta = (attr: "name" | "property", key: string, value: string): string => `    <meta ${attr}="${key}" content="${escapeAttr(value)}" />`;
  const lines = [
    `    <title>${escapeText(title)}</title>`,
    meta("name", "description", description),
    meta("name", "author", AUTHOR.name),
    `    <link rel="author" href="${AUTHOR.url}" />`,
    `    <link rel="canonical" href="${absoluteUrl(lang)}" />`,
    ...LANGS.map((l) => `    <link rel="alternate" hreflang="${l}" href="${absoluteUrl(l)}" />`),
    `    <link rel="alternate" hreflang="x-default" href="${absoluteUrl(DEFAULT_LANG)}" />`,
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", SITE_NAME),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:url", absoluteUrl(lang)),
    meta("property", "og:locale", OG_LOCALES[lang]),
    ...LANGS.filter((l) => l !== lang).map((l) => meta("property", "og:locale:alternate", OG_LOCALES[l])),
    meta("property", "og:image", cardUrl(lang)),
    meta("property", "og:image:type", "image/png"),
    meta("property", "og:image:width", "1200"),
    meta("property", "og:image:height", "630"),
    meta("property", "og:image:alt", d["site.cardAlt"]),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    meta("name", "twitter:image", cardUrl(lang)),
    meta("name", "twitter:image:alt", d["site.cardAlt"]),
    // Structured data is data, not script: `script-src 'self'` does not apply to it. "<" is escaped so no text can close the tag.
    `    <script type="application/ld+json">${JSON.stringify(jsonLd(lang)).replace(/</g, "\\u003c")}</script>`,
  ];
  return lines.join("\n");
}

/**
 * The visit counter: Vercel Web Analytics, served by the host from this same origin
 * (`/_vercel/insights/*`), so `script-src 'self'` and `connect-src 'self'` stay as they are. It sets
 * no cookie. Where the host does not serve the path (a local preview, the audit) the request is a
 * plain 404 and nothing is counted. The queue stub of the documented snippet is an inline script
 * and is left out: page views need no queue (custom events are not used).
 */
export const COUNTER = `    <script defer src="/_vercel/insights/script.js"></script>`;

/**
 * `index.html` for one language: the markers filled and `<html lang dir>` set. The counter is left
 * out of the dev server (`counter: false`), which would only ask the host for a script it lacks.
 */
export function applyLanguage(html: string, lang: Lang, { counter = true }: { counter?: boolean } = {}): string {
  const d = DICTIONARIES[lang];
  const parts: Record<string, string> = {
    seo: seoBlock(lang),
    counter: counter ? COUNTER : "",
    skip: escapeText(d["site.skip"]),
    boot: escapeText(d["site.boot"]),
    noscript: escapeText(d["site.noscript"]),
  };
  return html
    .replace(/<html lang="[^"]*" dir="[^"]*">/, `<html lang="${lang}" dir="${DIRS[lang]}">`)
    .replace(/<!--lang:(\w+)-->/g, (_, name: string) => {
      const part = parts[name];
      if (part === undefined) throw new Error(`index.html: unknown language marker ${name}`);
      return part;
    });
}

/** The sitemap: every language's page, each listing all the alternates (and the default one). */
export function sitemap(): string {
  const links = [
    ...LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absoluteUrl(l)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(DEFAULT_LANG)}"/>`,
  ].join("\n");
  const urls = LANGS.map((l) => `  <url>\n    <loc>${absoluteUrl(l)}</loc>\n${links}\n  </url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

export const ROBOTS = `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`;

/** The language a dev-server address belongs to (`/es/` -> es; anything else is the default). */
export function langOfPath(url: string): Lang {
  const first = url.split(/[?#]/)[0]?.split("/")[1] ?? "";
  return langFrom(Object.entries(PATHS).find(([, p]) => p === `/${first}/`)?.[0]);
}

export function languagePages(): Plugin {
  let outDir = "dist";
  return {
    name: "language-pages",
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    // Dev server: the language comes from the address; the markers are filled on the fly.
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        return ctx.server ? applyLanguage(html, langOfPath(ctx.originalUrl ?? ctx.path), { counter: false }) : html;
      },
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap() });
      this.emitFile({ type: "asset", fileName: "robots.txt", source: ROBOTS });
    },
    // Build: Vite wrote the page with its markers; write one finished copy per language.
    writeBundle() {
      const built = readFileSync(join(outDir, "index.html"), "utf8");
      for (const lang of LANGS) {
        const file = lang === DEFAULT_LANG ? join(outDir, "index.html") : join(outDir, PATHS[lang].replaceAll("/", ""), "index.html");
        if (lang !== DEFAULT_LANG) mkdirSync(join(outDir, PATHS[lang].replaceAll("/", "")), { recursive: true });
        writeFileSync(file, applyLanguage(built, lang));
      }
    },
  };
}
