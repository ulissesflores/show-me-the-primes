// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Opening, Calm (Calma): what was announced in December, in plain words, for a reader who does
 * not follow cryptography. Each point restates only what its locked fact says and links to it;
 * it never pairs the announcements with the measured records below (those are a separate story:
 * the announcements do not say which cryptography is affected). Carries the page's h1.
 */
import { type Clause } from "../frame";
import { rich, t } from "../i18n";
import { h } from "../lib/dom";
import { cite } from "../lib/trace";

export const CALM: Clause = { id: "calma", get short() { return t("nav.calm"); } };

/** One point: a short lead, the plain sentence, and the locked facts that hold it (none for advice). */
interface Fact { readonly id: string; readonly who: string }
interface Point { readonly lead: string; readonly text: string; readonly facts: readonly Fact[] }

export const POINTS: readonly Point[] = [
  { get lead() { return t("calm.points.0.lead"); },
    get text() { return t("calm.points.0.text"); },
    facts: [{ id: "anthropic-openai-joint-crypto-statement", get who() { return t("calm.points.0.who.0"); } }] },
  { get lead() { return t("calm.points.1.lead"); },
    get text() { return t("calm.points.1.text"); },
    facts: [{ id: "cisa-oncd-nsa-no-widespread-threat-2026-12-02", get who() { return t("calm.points.1.who.0"); } }] },
  { get lead() { return t("calm.points.2.lead"); },
    get text() { return t("calm.points.2.text"); },
    facts: [
      { id: "nsa-immediate-pqc-2026-12-02", get who() { return t("calm.points.2.who.0"); } },
      { id: "anthropic-openai-migration-2027", get who() { return t("calm.points.2.who.1"); } },
    ] },
  { get lead() { return t("calm.points.3.lead"); },
    get text() { return t("calm.points.3.text"); },
    facts: [] },
];

/** Where the rest of the page goes, in reading order (the ids of the chapters below). */
const ROUTE: readonly [string, () => string][] = [
  ["rsa", () => t("calm.route.rsa")],
  ["scale", () => t("calm.route.scale")],
  ["panics", () => t("calm.route.panics")],
  ["todo", () => t("calm.route.todo")],
];

function source(doc: Document, f: Fact): HTMLElement {
  return h(doc, "p", { class: "calm-src" }, ...rich("calm.source", { who: f.who, date: cite(doc, "lock", `${f.id}.accessed`, "text", [f.id]) }));
}

export function calmScene(doc: Document): HTMLElement {
  const points = h(doc, "ol", { class: "calm-points" });
  for (const pt of POINTS) {
    points.append(h(doc, "li", {},
      h(doc, "p", { class: "calm-lead" }, pt.lead),
      h(doc, "p", { class: "prose calm-text" }, pt.text),
      ...pt.facts.map((f) => source(doc, f))));
  }
  const route = h(doc, "ol", { class: "route" },
    ...ROUTE.map(([id, label]) => h(doc, "li", {}, h(doc, "a", { href: `#${id}` }, label()))));
  return h(doc, "section", { id: CALM.id, class: "machine opening", "aria-labelledby": "calma-title" },
    h(doc, "div", { class: "machine-in" },
      h(doc, "header", { class: "machine-head" },
        h(doc, "h1", { id: "calma-title" }, t("calm.title")),
        h(doc, "p", { class: "machine-lede prose" }, t("calm.lede"))),
      points,
      h(doc, "nav", { class: "route-nav", "aria-label": t("calm.route.label") }, h(doc, "p", { class: "calm-lead" }, t("calm.route.lead")), route)),
  );
}
