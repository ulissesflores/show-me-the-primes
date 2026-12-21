// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// The static page of each language (title, canonical, alternates, share card, structured data),
// the sitemap and robots.txt: what a search engine or a link preview reads without running a script.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ROBOTS, applyLanguage, langOfPath, sitemap } from "../build/pages";
import { DICTIONARIES, DIRS, LANGS, OG_LOCALES, ORIGIN, PATHS, absoluteUrl } from "../src/i18n";

const ROOT = join(import.meta.dirname, "..");
const TEMPLATE = readFileSync(join(ROOT, "index.html"), "utf8");
const page = (lang: (typeof LANGS)[number]): string => applyLanguage(TEMPLATE, lang);
const meta = (html: string, key: string): string[] =>
  [...html.matchAll(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`, "g"))].map((m) => (m[1] ?? "").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));

describe("one static page per language", () => {
  for (const lang of LANGS) {
    describe(lang, () => {
      const html = page(lang);
      const d = DICTIONARIES[lang];

      it("sets lang and dir on <html>, and leaves no marker behind", () => {
        expect(html).toContain(`<html lang="${lang}" dir="${DIRS[lang]}">`);
        expect(html).not.toMatch(/<!--lang:/);
      });

      it("has its own title and description, canonical address and all alternates", () => {
        expect(html).toContain(`<title>${d["site.title"]}</title>`);
        expect(meta(html, "description")).toEqual([d["site.description"]]);
        expect(html).toContain(`<link rel="canonical" href="${absoluteUrl(lang)}" />`);
        const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g)].map((m) => [m[1], m[2]]);
        expect(alternates).toEqual([...LANGS.map((l) => [l, absoluteUrl(l)]), ["x-default", `${ORIGIN}/`]]);
      });

      it("has the Open Graph and Twitter card, with the language's own text and image", () => {
        expect(meta(html, "og:title")).toEqual([d["site.title"]]);
        expect(meta(html, "og:description")).toEqual([d["site.description"]]);
        expect(meta(html, "og:url")).toEqual([absoluteUrl(lang)]);
        expect(meta(html, "og:locale")).toEqual([OG_LOCALES[lang]]);
        expect(meta(html, "og:locale:alternate").sort()).toEqual(LANGS.filter((l) => l !== lang).map((l) => OG_LOCALES[l]).sort());
        expect(meta(html, "og:image")).toEqual([`${ORIGIN}/share/${lang}.png`]);
        expect(existsSync(join(ROOT, "public", "share", `${lang}.png`))).toBe(true);
        expect(meta(html, "twitter:card")).toEqual(["summary_large_image"]);
        expect(meta(html, "twitter:title")).toEqual([d["site.title"]]);
        expect(meta(html, "twitter:image")).toEqual([`${ORIGIN}/share/${lang}.png`]);
      });

      it("loads the visit counter from its own origin and nothing else (strict CSP stays)", () => {
        expect(html).toContain('<script defer src="/_vercel/insights/script.js"></script>');
        const csp = /Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1] ?? "";
        expect(csp).toContain("script-src 'self';");
        expect(csp).toContain("connect-src 'self';");
        expect(csp).not.toMatch(/https?:|unsafe-inline|\*/);
        // The counter is a script with a src: no inline script, only the JSON-LD data block.
        const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)].map((m) => m[1]?.trim());
        expect(inline).toEqual(['type="application/ld+json"']);
      });

      it("leaves the counter out of the dev server page", () => {
        expect(applyLanguage(TEMPLATE, lang, { counter: false })).not.toContain("/_vercel/");
      });

      it("carries structured data: the site, this page and its author with ORCID", () => {
        const raw = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)?.[1] ?? "";
        const graph = (JSON.parse(raw) as { "@graph": Record<string, unknown>[] })["@graph"];
        const type = (t: string): Record<string, any> => graph.find((n) => n["@type"] === t) as Record<string, any>;
        expect(type("WebSite")["url"]).toBe(`${ORIGIN}/`);
        expect(type("WebPage")["url"]).toBe(absoluteUrl(lang));
        expect(type("WebPage")["inLanguage"]).toBe(lang);
        expect(type("WebPage")["name"]).toBe(d["site.title"]);
        const person = type("Person");
        expect(person["url"]).toBe("https://ulissesflores.com");
        expect(person["identifier"].value).toBe("0000-0002-6034-7765");
        expect(person["sameAs"]).toContain("https://orcid.org/0000-0002-6034-7765");
        expect(type("WebSite")["author"]).toEqual({ "@id": person["@id"] });
      });

      it("keeps the strict CSP, loads nothing external and has no analytics", () => {
        expect(html).toContain("default-src 'none'; script-src 'self'");
        // Only link elements (canonical, alternates, author) and meta content may name another address.
        const stripped = html.replace(/<link rel="(canonical|alternate|author)"[^>]*>/g, "").replace(/<script type="application\/ld\+json">.*?<\/script>/s, "").replace(/<meta [^>]*>/g, "");
        expect(stripped).not.toMatch(/(src|href)="https?:/);
        expect(stripped).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
        expect(html).not.toMatch(/gtag|googletagmanager|google-analytics|plausible|matomo|umami|fathom/i);
        expect(html).toContain('<script type="module" src="/src/main.ts"></script>');
      });
    });
  }

  it("titles differ between languages, and the alternates are the same set on every page", () => {
    expect(new Set(LANGS.map((l) => DICTIONARIES[l]["site.title"])).size).toBe(LANGS.length);
    const sets = LANGS.map((l) => [...page(l).matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`).join("|"));
    expect(new Set(sets).size).toBe(1);
  });

  it("serves the default language at the root and the others in their own folder", () => {
    expect(PATHS).toEqual({ "pt-BR": "/", en: "/en/", es: "/es/", it: "/it/", he: "/he/" });
    expect(langOfPath("/he/")).toBe("he");
    expect(langOfPath("/es/index.html?x=1")).toBe("es");
    expect(langOfPath("/")).toBe("pt-BR");
    expect(langOfPath("/unknown/")).toBe("pt-BR");
  });
});

describe("sitemap.xml and robots.txt", () => {
  const xml = sitemap();
  it("lists the five pages, each with every alternate and the default", () => {
    expect([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])).toEqual(LANGS.map(absoluteUrl));
    const blocks = xml.split("<url>").slice(1);
    expect(blocks).toHaveLength(5);
    for (const b of blocks) {
      expect([...b.matchAll(/hreflang="([^"]+)"/g)].map((m) => m[1])).toEqual([...LANGS, "x-default"]);
      expect(b).toContain(`hreflang="x-default" href="${ORIGIN}/"`);
    }
    expect(xml).not.toMatch(/lastmod/); // no build time inside the build: two builds stay identical
  });
  it("robots.txt allows everything and points at the sitemap", () => {
    expect(ROBOTS).toContain("User-agent: *\nAllow: /");
    expect(ROBOTS).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
    expect(ROBOTS).not.toMatch(/Disallow:\s*\//);
  });
});
