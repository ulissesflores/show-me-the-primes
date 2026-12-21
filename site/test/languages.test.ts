// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// @vitest-environment happy-dom
// The page built in each language: same story in the same order, the very same bound numbers (value and
// source path), nothing left in Portuguese, and the language switch that leads to the five pages.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LANGS, NATIVE_NAMES, PATHS, setLang, type Lang } from "../src/i18n";
import { parityErrors } from "../src/lib/num";
import { buildPage } from "../src/page";

const roots = new Map<Lang, HTMLElement>();

beforeAll(async () => {
  for (const lang of LANGS) {
    setLang(lang);
    const root = buildPage(document, window);
    document.body.replaceChildren(root);
    await Promise.resolve();
    roots.set(lang, root);
  }
  setLang("pt-BR");
});
afterAll(() => setLang("pt-BR"));

const pt = (): HTMLElement => roots.get("pt-BR")!;
/** Bound numbers per chapter, sorted: grammar may move a number inside its sentence, never to another chapter or out of the page. */
const nums = (root: HTMLElement): string[][] =>
  [...root.querySelectorAll(".sheet > section, header, footer")].map((section) =>
    [...section.querySelectorAll<HTMLDataElement>("data.num")].map((d) => `${d.dataset["src"]}|${d.value}`).sort());
const ids = (root: HTMLElement): string[] => [...root.querySelectorAll(".sheet > section")].map((s) => s.id);

/** Text nodes a reader sees in Portuguese words, outside the places that are English, names or numbers on purpose. */
function prose(root: HTMLElement): Set<string> {
  const out = new Set<string>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || el.closest('[lang="en"], data, code, .langs, .brand, .author, .mono, kbd, output, .eq, svg, textarea, script, style')) continue;
    const text = (n.textContent ?? "").trim();
    // A sentence or a phrase (three words or more, no digit): labels like "RSA-768 · 768 bits" and
    // single words that two languages share ("Registro", "Calma") are not what this looks for.
    if (/\p{Ll}{4,}/u.test(text) && !/\d/.test(text) && text.split(/\s+/).length > 2) out.add(text);
  }
  return out;
}

describe("the page in every language", () => {
  for (const lang of LANGS) {
    describe(lang, () => {
      it("tells the same story in the same order", () => {
        expect(ids(roots.get(lang)!)).toEqual(ids(pt()));
      });

      it("shows the very same numbers from the very same sources in each chapter (value and path), and each matches its source", () => {
        expect(nums(roots.get(lang)!)).toEqual(nums(pt()));
        setLang(lang); // the formatted text is compared with what the source gives in this language
        try {
          expect(parityErrors(roots.get(lang)!)).toEqual([]);
        } finally {
          setLang("pt-BR");
        }
      });

      it("has one h1 and every bound number inside its traceability button", () => {
        const root = roots.get(lang)!;
        expect(root.querySelectorAll("h1")).toHaveLength(1);
        expect([...root.querySelectorAll("data.num")].filter((el) => !el.closest("button.trace"))).toEqual([]);
      });

      it("writes no inline style and no digit in the prose outside bound numbers", () => {
        const root = roots.get(lang)!;
        expect(root.querySelectorAll("[style]")).toHaveLength(0);
        const offenders: string[] = [];
        for (const el of root.querySelectorAll(".prose, .stmt")) {
          const copy = el.cloneNode(true) as HTMLElement;
          copy.querySelectorAll("data, .slip").forEach((d) => d.remove());
          if (/\d/.test(copy.textContent ?? "")) offenders.push((copy.textContent ?? "").slice(0, 80));
        }
        expect(offenders).toEqual([]);
      });

      it("has the language switch: one link per language, its own name, the current one marked", () => {
        const links = [...roots.get(lang)!.querySelectorAll<HTMLAnchorElement>("nav.langs a")];
        expect(links.map((a) => a.getAttribute("href"))).toEqual(LANGS.map((l) => PATHS[l]));
        expect(links.map((a) => a.textContent)).toEqual(LANGS.map((l) => NATIVE_NAMES[l]));
        expect(links.map((a) => a.getAttribute("hreflang"))).toEqual([...LANGS]);
        expect(links.map((a) => a.getAttribute("lang"))).toEqual([...LANGS]);
        expect(links.filter((a) => a.hasAttribute("aria-current")).map((a) => a.getAttribute("hreflang"))).toEqual([lang]);
      });

      it("links the author in the footer", () => {
        const a = roots.get(lang)!.querySelector<HTMLAnchorElement>("footer a[rel=author]")!;
        expect(a.getAttribute("href")).toBe("https://ulissesflores.com");
        expect(a.textContent).toBe("Ulisses Flores");
      });
    });
  }

  for (const lang of LANGS.filter((l) => l !== "pt-BR")) {
    it(`${lang}: no sentence is left in Portuguese`, () => {
      const portuguese = prose(pt());
      const left = [...prose(roots.get(lang)!)].filter((t) => portuguese.has(t));
      expect(left).toEqual([]);
    });
  }

  it("the right-to-left language is the only one marked so", async () => {
    const { DIRS } = await import("../src/i18n");
    expect(LANGS.filter((l) => DIRS[l] === "rtl")).toEqual(["he"]);
  });
});
