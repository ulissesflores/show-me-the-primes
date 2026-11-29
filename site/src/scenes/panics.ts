// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 5, Panics: the dated register of claims (output/results.json, key claims). Each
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

/** The printed mark of a verdict; an unknown verdict is a data error and throws. */
export function verdictMark(doc: Document, verdict: string): SVGElement {
  const shape = SHAPES[verdict];
  if (!shape) throw new Error(`no mark for verdict: ${verdict}`);
  return s(doc, "svg", { viewBox: "0 0 16 16", width: 16, height: 16, class: "vmark", "aria-hidden": "true" }, shape(doc));
}

function legend(doc: Document): HTMLElement {
  const list = h(doc, "ul", { class: "vlegend" });
  for (const v of results.claims.verdicts as Verdict[]) {
    list.append(h(doc, "li", {}, verdictMark(doc, v), h(doc, "span", {}, v), " ", cite(doc, "results", `claims.counts.${v}`, "int")));
  }
  return list;
}

function register(doc: Document): HTMLElement {
  const body = h(doc, "tbody", {});
  results.claims.claims.forEach((c, i) => {
    const base = `claims.claims.${i}`;
    body.append(h(doc, "tr", {},
      h(doc, "td", { class: "n" }, cite(doc, "results", `${base}.date`, "text")),
      h(doc, "th", { scope: "row" }, h(doc, "span", { class: "claim" }, c.claim), h(doc, "small", {}, c.claimed_by)),
      h(doc, "td", { class: "verdict" }, verdictMark(doc, c.verdict), h(doc, "span", {}, c.verdict)),
      h(doc, "td", {}, h(doc, "small", { class: "basis" }, c.verdict_basis), c.outcome ? h(doc, "small", { class: "basis" }, `Outcome: ${c.outcome}`) : null),
    ));
  });
  const head = h(doc, "thead", {}, h(doc, "tr", {}, ...["Date", "Claim", "Verdict", "Basis"].map((t) => h(doc, "th", { scope: "col" }, t))));
  return h(doc, "div", { class: "table-wrap", role: "region", "aria-label": "Register of claims", tabindex: "0" },
    tableRoles(h(doc, "table", { class: "cert register" }, h(doc, "caption", { class: "sr-only" }, "Register of claims, in date order"), head, body)));
}

export function panicsScene(doc: Document): HTMLElement {
  const statement = [
    "Of the ", cite(doc, "results", "claims.claims.length", "int"), " claims on this register, ",
    cite(doc, "results", "claims.counts.verified", "int"), " were settled by published primes that anyone can check, and ",
    cite(doc, "results", "claims.counts.rumor", "int"), " were rumors with nothing posted at all.",
  ];
  return clause(doc, 3, PANICS, "Which panics were real", statement,
    h(doc, "p", { class: "prose lede" },
      "A claim earns its mark from what it posted, not from who made it or how far it spread. ",
      "An attack that works, a result that only holds in the limit, and a rumor never share a mark."),
    legend(doc),
    register(doc),
    layer(doc, "Technical layer: what each verdict means",
      h(doc, "p", {}, "Verified: the factors were published and multiply back to the number. Real, not factoring: a working attack on something other than factoring itself. Credible, unverified: a serious source, no checkable artifact yet. Asymptotic only: a statement about growth rates that gives no cost at real key sizes. Rumor: nothing was posted."),
      h(doc, "p", {}, "Register as of ", cite(doc, "results", "claims.as_of", "text"), "; each row lists its sources in output/results.json under the key claims.")),
  );
}
