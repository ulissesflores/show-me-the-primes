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
import { rich, t, tf, type Key } from "../i18n";
import { h, s } from "../lib/dom";
import { cite } from "../lib/trace";

export const PANICS: Clause = { id: "panics", get short() { return t("panics.short"); } };

type Verdict = (typeof results.claims.verdicts)[number];

const SHAPES: Record<string, (doc: Document) => SVGElement> = {
  verified: (doc) => s(doc, "circle", { cx: 8, cy: 8, r: 6, class: "fill" }),
  "real, not factoring": (doc) => s(doc, "rect", { x: 2.5, y: 2.5, width: 11, height: 11, class: "fill" }),
  "credible, unverified": (doc) => s(doc, "circle", { cx: 8, cy: 8, r: 5.5, class: "open" }),
  "asymptotic only": (doc) => s(doc, "path", { d: "M8 2 L14 13.5 H2 Z", class: "open" }),
  rumor: (doc) => s(doc, "path", { d: "M8 1.5 L14.5 8 L8 14.5 L1.5 8 Z", class: "open dashed" }),
};

/** Dictionary entries of each verdict; the data keys stay in English (SHAPES and counts are indexed by them). */
const TEXT: Record<string, { readonly name: Key; readonly gist: Key }> = {
  verified: { name: "panics.verdict.verified.name", gist: "panics.verdict.verified.gist" },
  "real, not factoring": { name: "panics.verdict.realNotFactoring.name", gist: "panics.verdict.realNotFactoring.gist" },
  "credible, unverified": { name: "panics.verdict.credibleUnverified.name", gist: "panics.verdict.credibleUnverified.gist" },
  "asymptotic only": { name: "panics.verdict.asymptoticOnly.name", gist: "panics.verdict.asymptoticOnly.gist" },
  rumor: { name: "panics.verdict.rumor.name", gist: "panics.verdict.rumor.gist" },
};

/** The name shown for a verdict; an unknown verdict is a data error and throws. */
export function verdictName(verdict: string): string {
  const entry = TEXT[verdict];
  if (!entry) throw new Error(`no name for verdict: ${verdict}`);
  return t(entry.name);
}

/** The printed mark of a verdict; an unknown verdict is a data error and throws. */
export function verdictMark(doc: Document, verdict: string): SVGElement {
  const shape = SHAPES[verdict];
  if (!shape) throw new Error(`no mark for verdict: ${verdict}`);
  return s(doc, "svg", { viewBox: "0 0 16 16", width: 16, height: 16, class: "vmark", "aria-hidden": "true" }, shape(doc));
}

/** The plain gist of a verdict, for the main thread (no digit: counts are bound); an unknown verdict is a data error and throws. */
export function verdictGist(verdict: string): string {
  const entry = TEXT[verdict];
  if (!entry) throw new Error(`no gist for verdict: ${verdict}`);
  return t(entry.gist);
}

/** Where a claim's full entry lives in the appendix. */
const entryId = (id: string): string => `claim-${id}`;

/**
 * The main thread's view of the register: one row per verdict, real attacks first and rumors
 * last, each with its plain meaning, its count and one mark per claim. A mark opens that claim
 * in place (date, who, our English summary of the claim) and links to its full entry in the appendix.
 */
function groups(doc: Document): HTMLElement {
  const list = h(doc, "ol", { class: "vgroups" });
  (results.claims.verdicts as Verdict[]).forEach((v, g) => {
    const panelId = `vpick-${g}`;
    const panel = h(doc, "div", { class: "vpick", id: panelId, hidden: "" });
    const marks = h(doc, "div", { class: "vmarks", role: "group", "aria-label": tf("panics.group.aria", { verdict: verdictName(v) }) });
    results.claims.claims.forEach((c, i) => {
      if (c.verdict !== v) return;
      const button = h(doc, "button", {
        type: "button", class: "vdot", "aria-expanded": "false", "aria-controls": panelId,
        "aria-label": tf("panics.dot.aria", { verdict: verdictName(v), by: c.claimed_by, date: c.date }),
      }, verdictMark(doc, v));
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") === "true";
        marks.querySelectorAll("button.vdot").forEach((b) => b.setAttribute("aria-expanded", "false"));
        if (open) { panel.hidden = true; panel.replaceChildren(); return; }
        button.setAttribute("aria-expanded", "true");
        panel.replaceChildren(
          h(doc, "p", { class: "vpick-head" }, ...rich("panics.pick.head", {
            date: cite(doc, "results", `claims.claims.${i}.date`, "text"), by: h(doc, "span", { lang: "en" }, c.claimed_by),
          })),
          h(doc, "p", { class: "vpick-lab lab" }, t("panics.pick.lab")),
          h(doc, "p", { class: "vpick-claim", lang: "en" }, c.claim),
          h(doc, "a", { href: `#${entryId(c.id)}` }, t("panics.pick.link")),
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

/** The full register, in the appendix: one stacked entry per claim, each in our English summary. */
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
      h(doc, "p", { class: "basis" }, h(doc, "span", { class: "lab" }, t("register.basis")), " ", h(doc, "span", { lang: "en" }, c.verdict_basis)),
      c.outcome ? h(doc, "p", { class: "basis" }, h(doc, "span", { class: "lab" }, t("register.outcome")), " ", h(doc, "span", { lang: "en" }, c.outcome)) : null,
    ));
  });
  return list;
}

export function panicsScene(doc: Document): HTMLElement {
  const statement = rich("panics.statement", {
    total: cite(doc, "results", "claims.claims.length", "int"),
    verified: cite(doc, "results", "claims.counts.verified", "int"),
    rumor: cite(doc, "results", "claims.counts.rumor", "int"),
  });
  return clause(doc, PANICS, t("panics.title"), statement,
    h(doc, "p", { class: "prose lede" }, t("panics.lede")),
    groups(doc),
  );
}

export const REGISTER: Clause = { id: "registro", get short() { return t("register.short"); } };

export function registerScene(doc: Document): HTMLElement {
  const statement = rich("register.statement", { total: cite(doc, "results", "claims.claims.length", "int") });
  return clause(doc, REGISTER, t("register.title"), statement,
    h(doc, "p", { class: "prose lede" }, t("register.lede")),
    entries(doc),
    layer(doc, t("register.layer.title"),
      h(doc, "p", {}, t("register.layer.verdicts")),
      h(doc, "p", {}, ...rich("register.layer.asof", { asof: cite(doc, "results", "claims.as_of", "text") }))),
  );
}
