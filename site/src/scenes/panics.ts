// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Panics (Pânicos): the claims of output/results.json (key claims), grouped by verdict in the main
 * thread and listed in full in the appendix (Registro). Each verdict has its own printed mark, a
 * distinct shape, so an attack that works and a rumor never share a mark and colour carries no
 * meaning on its own.
 */
import { results } from "../data/sources";
import { clause, layer, type Clause } from "../frame";
import { h, s } from "../lib/dom";
import { cite } from "../lib/trace";

export const PANICS: Clause = { id: "panics", short: "Pânicos" };

type Verdict = (typeof results.claims.verdicts)[number];

const SHAPES: Record<string, (doc: Document) => SVGElement> = {
  verified: (doc) => s(doc, "circle", { cx: 8, cy: 8, r: 6, class: "fill" }),
  "real, not factoring": (doc) => s(doc, "rect", { x: 2.5, y: 2.5, width: 11, height: 11, class: "fill" }),
  "credible, unverified": (doc) => s(doc, "circle", { cx: 8, cy: 8, r: 5.5, class: "open" }),
  "asymptotic only": (doc) => s(doc, "path", { d: "M8 2 L14 13.5 H2 Z", class: "open" }),
  rumor: (doc) => s(doc, "path", { d: "M8 1.5 L14.5 8 L8 14.5 L1.5 8 Z", class: "open dashed" }),
};

/** Portuguese names of the verdicts; the data keys stay in English (SHAPES and counts are indexed by them). */
const NAMES_PT: Record<string, string> = {
  verified: "verificado",
  "real, not factoring": "real, mas não é fatoração",
  "credible, unverified": "crível, não verificado",
  "asymptotic only": "só assintótico",
  rumor: "boato",
};

/** The name shown for a verdict; an unknown verdict is a data error and throws. */
export function verdictName(verdict: string): string {
  const name = NAMES_PT[verdict];
  if (!name) throw new Error(`no name for verdict: ${verdict}`);
  return name;
}

/** The printed mark of a verdict; an unknown verdict is a data error and throws. */
export function verdictMark(doc: Document, verdict: string): SVGElement {
  const shape = SHAPES[verdict];
  if (!shape) throw new Error(`no mark for verdict: ${verdict}`);
  return s(doc, "svg", { viewBox: "0 0 16 16", width: 16, height: 16, class: "vmark", "aria-hidden": "true" }, shape(doc));
}

/** What each verdict means, in plain Portuguese, for the main thread (no digit: counts are bound). */
const GISTS_PT: Record<string, string> = {
  verified: "Quebras reais. Os dois primos foram publicados e qualquer pessoa confere multiplicando um pelo outro.",
  "real, not factoring": "Um ataque que funciona, mas contra outra coisa: não fatora a chave.",
  "credible, unverified": "Fontes sérias, ainda sem nada que se possa conferir: estimativas para computadores quânticos que não existem e resultados sem o método publicado.",
  "asymptotic only": "Dizem como o custo cresce quando a chave tende ao infinito, mas não dão o custo de nenhuma chave de tamanho real.",
  rumor: "Nada foi publicado. Só a afirmação, repetida.",
};

/** The plain gist of a verdict; an unknown verdict is a data error and throws. */
export function verdictGist(verdict: string): string {
  const gist = GISTS_PT[verdict];
  if (!gist) throw new Error(`no gist for verdict: ${verdict}`);
  return gist;
}

/** Where a claim's full entry lives in the appendix. */
const entryId = (id: string): string => `claim-${id}`;

/**
 * The main thread's view of the register: one row per verdict, real attacks first and rumors
 * last, each with its plain meaning, its count and one mark per claim. A mark opens that claim
 * in place (date, who, the source's own words) and links to its full entry in the appendix.
 */
function groups(doc: Document): HTMLElement {
  const list = h(doc, "ol", { class: "vgroups" });
  (results.claims.verdicts as Verdict[]).forEach((v, g) => {
    const panelId = `vpick-${g}`;
    const panel = h(doc, "div", { class: "vpick", id: panelId, hidden: "" });
    const marks = h(doc, "div", { class: "vmarks", role: "group", "aria-label": `Afirmações: ${verdictName(v)}` });
    results.claims.claims.forEach((c, i) => {
      if (c.verdict !== v) return;
      const button = h(doc, "button", {
        type: "button", class: "vdot", "aria-expanded": "false", "aria-controls": panelId,
        "aria-label": `${verdictName(v)}: ${c.claimed_by}, ${c.date}`,
      }, verdictMark(doc, v));
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") === "true";
        marks.querySelectorAll("button.vdot").forEach((b) => b.setAttribute("aria-expanded", "false"));
        if (open) { panel.hidden = true; panel.replaceChildren(); return; }
        button.setAttribute("aria-expanded", "true");
        panel.replaceChildren(
          h(doc, "p", { class: "vpick-head" }, cite(doc, "results", `claims.claims.${i}.date`, "text"), " · ", h(doc, "span", { lang: "en" }, c.claimed_by)),
          h(doc, "p", { class: "vpick-lab lab" }, "Texto da fonte, em inglês"),
          h(doc, "p", { class: "vpick-claim", lang: "en" }, c.claim),
          h(doc, "a", { href: `#${entryId(c.id)}` }, "Ver a base e o desfecho no registro"),
        );
        panel.hidden = false;
      });
      marks.append(button);
    });
    list.append(h(doc, "li", { class: "vgroup", "data-verdict": v },
      h(doc, "p", { class: "vgroup-name" }, verdictMark(doc, v), h(doc, "span", {}, verdictName(v)), " ", cite(doc, "results", `claims.counts.${v}`, "int")),
      h(doc, "p", { class: "prose vgroup-gist" }, verdictGist(v)),
      marks,
      panel,
    ));
  });
  return list;
}

/** The full register, in the appendix: one stacked entry per claim, the sources' English kept as written. */
function entries(doc: Document): HTMLElement {
  const list = h(doc, "ol", { class: "entries" });
  results.claims.claims.forEach((c, i) => {
    const base = `claims.claims.${i}`;
    list.append(h(doc, "li", { class: "entry", id: entryId(c.id) },
      h(doc, "p", { class: "entry-head" },
        cite(doc, "results", `${base}.date`, "text"),
        h(doc, "span", { class: "entry-verdict" }, verdictMark(doc, c.verdict), h(doc, "span", {}, verdictName(c.verdict)))),
      h(doc, "p", { class: "claim", lang: "en" }, c.claim),
      h(doc, "p", { class: "entry-by", lang: "en" }, c.claimed_by),
      h(doc, "p", { class: "basis" }, h(doc, "span", { class: "lab" }, "Base"), " ", h(doc, "span", { lang: "en" }, c.verdict_basis)),
      c.outcome ? h(doc, "p", { class: "basis" }, h(doc, "span", { class: "lab" }, "Desfecho"), " ", h(doc, "span", { lang: "en" }, c.outcome)) : null,
    ));
  });
  return list;
}

export function panicsScene(doc: Document): HTMLElement {
  const statement = [
    "Das ", cite(doc, "results", "claims.claims.length", "int"), " afirmações deste registro, ",
    cite(doc, "results", "claims.counts.verified", "int"), " foram resolvidas por primos publicados que qualquer pessoa pode conferir, e ",
    cite(doc, "results", "claims.counts.rumor", "int"), " eram boatos sem nada publicado.",
  ];
  return clause(doc, PANICS, "Quais pânicos eram reais", statement,
    h(doc, "p", { class: "prose lede" },
      "Cada afirmação ganha a marca pelo que publicou, não por quem a fez nem por quanto se espalhou. ",
      "Um ataque que funciona, um resultado que só vale no limite e um boato nunca dividem a mesma marca. Toque numa marca para ver a afirmação."),
    groups(doc),
  );
}

export const REGISTER: Clause = { id: "registro", short: "Registro" };

export function registerScene(doc: Document): HTMLElement {
  const statement = [
    "O registro inteiro tem ", cite(doc, "results", "claims.claims.length", "int"),
    " afirmações, da mais antiga à mais recente, cada uma com a base do seu veredito.",
  ];
  return clause(doc, REGISTER, "O registro de afirmações", statement,
    h(doc, "p", { class: "prose lede" }, "Afirmação, autoria, base e desfecho ficam no texto original das fontes, em inglês; o veredito e a data, em português."),
    entries(doc),
    layer(doc, "Camada técnica: o que cada veredito quer dizer",
      h(doc, "p", {}, "Verificado: os fatores foram publicados e, multiplicados, dão o número. Real, mas não é fatoração: um ataque que funciona contra outra coisa, não contra a fatoração em si. Crível, não verificado: uma fonte séria, mas ainda sem nada que se possa conferir. Só assintótico: uma afirmação sobre como o custo cresce, que não dá custo nenhum em tamanhos reais de chave. Boato: nada foi publicado."),
      h(doc, "p", {}, "Registro com dados de ", cite(doc, "results", "claims.as_of", "text"), "; cada linha lista suas fontes em output/results.json, na chave claims.")),
  );
}
