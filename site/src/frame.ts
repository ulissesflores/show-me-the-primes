// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * The page frame: running head (brand, data date, key-size selector, seal with the chain
 * hash), the chapter track with the appendix set apart, the clause wrapper every scene uses, and the traceability footer.
 */
import { results } from "./data/sources";
import { LANGS, NATIVE_NAMES, PATHS, currentLang, t, tf } from "./i18n";
import { h, s, type Child } from "./lib/dom";
import { cite } from "./lib/trace";

export const KEY_EVENT = "smtp:key";

/** Key sizes the selector offers: every record and projection except the RSA-270 check row. */
export function keySizes(): { bits: number; name: string }[] {
  const rows = [
    ...results.scale.anchors.map((a) => ({ bits: a.bits, name: a.name })),
    ...results.scale.projections
      .filter((p) => p.status !== "near calibration anchor")
      .map((p) => ({ bits: p.bits, name: `RSA-${p.bits}` })),
  ];
  return rows.sort((a, b) => a.bits - b.bits);
}

/** Tell every scene which key size to highlight. */
export function selectKey(doc: Document, bits: number): void {
  doc.dispatchEvent(new CustomEvent<number>(KEY_EVENT, { detail: bits }));
}

/** Run `apply` now with the selector's value and again on every change. */
export function onKey(doc: Document, apply: (bits: number) => void): void {
  doc.addEventListener(KEY_EVENT, (event) => apply((event as CustomEvent<number>).detail));
}

/** The seal: the chain hash of the frozen repository; its slip opens to the provenance file. */
function seal(doc: Document): HTMLElement {
  return h(doc, "div", { class: "seal pill" }, h(doc, "span", { class: "seal-k" }, t("frame.seal")), cite(doc, "provenance", "chain_hash", "hash"));
}

/** Brand mark: two blocks, one record (blue) and one projection (amber), the bench's own unit. */
function mark(doc: Document): SVGElement {
  return s(doc, "svg", { viewBox: "0 0 32 32", width: 30, height: 30, class: "brand-mark", "aria-hidden": "true" },
    s(doc, "rect", { x: 3, y: 11, width: 15, height: 15, rx: 3, class: "bm-a" }),
    s(doc, "rect", { x: 14, y: 5, width: 15, height: 15, rx: 3, class: "bm-b" }),
  );
}

function selector(doc: Document): HTMLElement {
  const select = h(doc, "select", { id: "key-size", name: "key-size" });
  for (const k of keySizes()) select.append(h(doc, "option", { value: String(k.bits) }, tf("frame.keyOption", { name: k.name, bits: k.bits })));
  select.value = String(keySizes().at(-1)?.bits ?? "");
  select.addEventListener("change", () => selectKey(doc, Number(select.value)));
  // A scene may switch the key (the verifier's "largest factored key" button): follow it.
  onKey(doc, (bits) => {
    if (select.value !== String(bits) && keySizes().some((k) => k.bits === bits)) select.value = String(bits);
  });
  return h(doc, "div", { class: "key pill" }, h(doc, "label", { for: "key-size" }, t("frame.keyLabel")), select);
}

/**
 * The language switch: one plain link per language, each named in its own language and its own
 * script, pointing at that language's page (a different address, so it needs no script and a
 * search engine can follow it). The current page is marked `aria-current`.
 */
function languages(doc: Document): HTMLElement {
  const here = currentLang();
  return h(doc, "nav", { class: "langs", "aria-label": t("site.langLabel") },
    h(doc, "ul", {}, ...LANGS.map((l) => h(doc, "li", {},
      h(doc, "a", { href: PATHS[l], hreflang: l, lang: l, ...(l === here ? { "aria-current": "page" } : {}) }, NATIVE_NAMES[l])))));
}

export interface Clause {
  readonly id: string;
  readonly short: string;
}

/**
 * Running head and chapter navigation, as siblings: the navigation must be a child of the
 * sheet (not of the header) for `position: sticky` to hold it while the chapters scroll. The
 * navigation is a track of the story's chapters, then, set apart, the appendix ("Para conferir").
 */
export function head(doc: Document, story: readonly Clause[], appendix: readonly Clause[]): DocumentFragment {
  const link = (c: Clause): HTMLElement => h(doc, "li", {}, h(doc, "a", { href: `#${c.id}`, "data-clause": c.id }, c.short));
  const nav = h(doc, "nav", { class: "clauses", "aria-label": t("nav.sections") },
    h(doc, "ol", { class: "track", "aria-label": t("nav.story") }, ...story.map(link)),
    h(doc, "div", { class: "apx-nav" },
      h(doc, "p", { class: "apx-k", id: "apx-k" }, t("nav.appendix")),
      h(doc, "ol", { "aria-labelledby": "apx-k" }, ...appendix.map(link))),
  );
  const header = h(doc, "header", { class: "head" },
    h(doc, "div", { class: "running" },
      h(doc, "p", { class: "brand" }, mark(doc), h(doc, "span", {}, "Show Me the Primes")),
      h(doc, "p", { class: "asof pill" }, h(doc, "span", { class: "asof-k" }, t("frame.asof")), " ", cite(doc, "results", "claims.as_of", "text")),
      selector(doc),
      seal(doc),
      languages(doc),
    ),
  );
  const parts = doc.createDocumentFragment();
  parts.append(header, nav);
  return parts;
}

/** Mark the clause in view as current (`aria-current`), once the page is mounted. */
export function trackClauses(doc: Document, win: Window): void {
  const links = [...doc.querySelectorAll<HTMLAnchorElement>("a[data-clause]")];
  const mark = (id: string): void => {
    // Chapters before the one in view are marked as read: the track shows how far the story has gone.
    const at = links.findIndex((l) => l.dataset["clause"] === id);
    links.forEach((a, i) => a.toggleAttribute("data-read", i < at));
    links.forEach((a) => {
      if (a.dataset["clause"] !== id) return a.removeAttribute("aria-current");
      a.setAttribute("aria-current", "location");
      // On a phone the strip scrolls sideways: bring the current chapter into it (sideways only,
      // never moving the page).
      const strip = a.closest("nav");
      if (!strip || strip.scrollWidth <= strip.clientWidth) return;
      const [s, r] = [strip.getBoundingClientRect(), a.getBoundingClientRect()];
      if (r.left < s.left || r.right > s.right) strip.scrollLeft += r.left - s.left - (s.width - r.width) / 2;
    });
  };
  if (links[0]) mark(links[0].dataset["clause"] ?? "");
  const IO = (win as Window & typeof globalThis).IntersectionObserver as typeof IntersectionObserver | undefined;
  if (!IO) return;
  const observer = new IO((entries) => {
    for (const e of entries) if (e.isIntersecting) mark(e.target.id);
  }, { rootMargin: "-40% 0px -55% 0px" });
  for (const a of links) {
    const target = doc.getElementById(a.dataset["clause"] ?? "");
    if (target) observer.observe(target);
  }
}

/**
 * One chapter of the page: title, the Statement of Result (the sentence to cite), then the
 * scene body. `statement` is built from bound numbers and plain words only. The page's h1 is
 * the opening's (scenes/calm.ts); chapters are h2 and carry no number.
 */
export function clause(
  doc: Document,
  c: Clause,
  title: string,
  statement: readonly Child[],
  ...body: (Node | null)[]
): HTMLElement {
  const box = h(doc, "div", { class: "stmt" },
    h(doc, "div", {}, h(doc, "span", { class: "lab" }, t("frame.statementLabel")), h(doc, "p", { class: "prose" }, ...statement)),
  );
  return h(doc, "section", { id: c.id, class: "clause", "aria-labelledby": `${c.id}-title` },
    h(doc, "h2", { id: `${c.id}-title` }, title),
    box,
    ...body,
  );
}

/** Technical layer of a scene: one step away from the plain reading. */
export function layer(doc: Document, summary: string, ...children: Child[]): HTMLDetailsElement {
  const chevron = s(doc, "svg", { viewBox: "0 0 12 12", width: 12, height: 12, class: "chev", "aria-hidden": "true" },
    s(doc, "path", { d: "M4 2.5 L7.5 6 L4 9.5" }));
  return h(doc, "details", { class: "layer" }, h(doc, "summary", {}, chevron, summary), h(doc, "div", { class: "layer-body" }, ...children));
}

export function foot(doc: Document): HTMLElement {
  return h(doc, "footer", { class: "foot" },
    h(doc, "p", { class: "mono" }, tf("frame.foot.trace", { files: "output/results.json · data/sources.lock.json · data/challenge-ladder.json · output/provenance.json" })),
    h(doc, "p", { class: "lab" }, t("frame.foot.privacy")),
    h(doc, "p", { class: "lab author" }, "Carlos ", h(doc, "a", { href: "https://ulissesflores.com", rel: "author" }, "Ulisses Flores"), " · Codex Hash Research"),
  );
}
