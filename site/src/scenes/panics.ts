// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 3, Panics (Pânicos): the dated register of claims (output/results.json, key claims). Each
 * verdict has its own printed mark, a distinct shape, so an attack that works and a rumor
 * never share a mark and colour carries no meaning on its own.
 */
import { results } from "../data/sources";
import { clause, layer, type Clause } from "../frame";
import { h, s } from "../lib/dom";
import { tableRoles } from "../lib/table";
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

function legend(doc: Document): HTMLElement {
  const list = h(doc, "ul", { class: "vlegend" });
  for (const v of results.claims.verdicts as Verdict[]) {
    list.append(h(doc, "li", {}, verdictMark(doc, v), h(doc, "span", {}, verdictName(v)), " ", cite(doc, "results", `claims.counts.${v}`, "int")));
  }
  return list;
}

function register(doc: Document): HTMLElement {
  const body = h(doc, "tbody", {});
  results.claims.claims.forEach((c, i) => {
    const base = `claims.claims.${i}`;
    body.append(h(doc, "tr", {},
      h(doc, "td", { class: "n" }, cite(doc, "results", `${base}.date`, "text")),
      h(doc, "th", { scope: "row" }, h(doc, "span", { class: "claim", lang: "en" }, c.claim), h(doc, "small", { lang: "en" }, c.claimed_by)),
      h(doc, "td", { class: "vcell" }, verdictMark(doc, c.verdict), h(doc, "span", {}, verdictName(c.verdict))),
      h(doc, "td", {}, h(doc, "small", { class: "basis", lang: "en" }, c.verdict_basis), c.outcome ? h(doc, "small", { class: "basis" }, "Desfecho: ", h(doc, "span", { lang: "en" }, c.outcome)) : null),
    ));
  });
  const head = h(doc, "thead", {}, h(doc, "tr", {}, ...["Data", "Afirmação", "Veredito", "Base"].map((t) => h(doc, "th", { scope: "col" }, t))));
  return h(doc, "div", { class: "table-wrap", role: "region", "aria-label": "Registro de afirmações", tabindex: "0" },
    tableRoles(h(doc, "table", { class: "cert register" }, h(doc, "caption", { class: "sr-only" }, "Registro de afirmações, em ordem de data"), head, body)));
}

export function panicsScene(doc: Document): HTMLElement {
  const statement = [
    "Das ", cite(doc, "results", "claims.claims.length", "int"), " afirmações deste registro, ",
    cite(doc, "results", "claims.counts.verified", "int"), " foram resolvidas por primos publicados que qualquer pessoa pode conferir, e ",
    cite(doc, "results", "claims.counts.rumor", "int"), " eram boatos sem nada publicado.",
  ];
  return clause(doc, 3, PANICS, "Quais pânicos eram reais", statement,
    h(doc, "p", { class: "prose lede" },
      "Uma afirmação ganha a marca pelo que publicou, não por quem a fez nem por quanto se espalhou. ",
      "Um ataque que funciona, um resultado que só vale no limite e um boato nunca dividem a mesma marca."),
    legend(doc),
    register(doc),
    layer(doc, "Camada técnica: o que cada veredito quer dizer",
      h(doc, "p", {}, "Verificado: os fatores foram publicados e, multiplicados, dão o número. Real, mas não é fatoração: um ataque que funciona contra outra coisa, não contra a fatoração em si. Crível, não verificado: uma fonte séria, mas ainda sem nada que se possa conferir. Só assintótico: uma afirmação sobre como o custo cresce, que não dá custo nenhum em tamanhos reais de chave. Boato: nada foi publicado."),
      h(doc, "p", {}, "Registro com dados de ", cite(doc, "results", "claims.as_of", "text"), "; cada linha lista suas fontes em output/results.json, na chave claims.")),
  );
}
