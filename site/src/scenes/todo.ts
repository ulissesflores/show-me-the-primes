// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 4, What to do (O que fazer): the published deadlines for the move to post-quantum cryptography,
 * read by id from data/sources.lock.json with their verbatim quotes, then what each
 * reader can do. The advice holds no number of its own.
 */
import { fact } from "../data/sources";
import { clause, layer, type Clause } from "../frame";
import { rich, t, type Key } from "../i18n";
import { h } from "../lib/dom";
import { cite } from "../lib/trace";

export const TODO: Clause = { id: "todo", get short() { return t("nav.todo"); } };

/** Deadlines in date order, with the body that published each one. */
export const DEADLINES: readonly { id: string; issuer: string; gist: string }[] = [
  { id: "cnsa-2027-new-acquisitions", issuer: "NSA, CNSA 2.0", get gist() { return t("todo.gist.0"); } },
  { id: "nist-ir-8547-2030-2035", issuer: "NIST IR 8547", get gist() { return t("todo.gist.1"); } },
  { id: "cnsa-2030-phaseout", issuer: "NSA, CNSA 2.0", get gist() { return t("todo.gist.2"); } },
  { id: "cnsa-2031-mandated", issuer: "NSA, CNSA 2.0", get gist() { return t("todo.gist.3"); } },
  { id: "cnsa-nsm10-2035", issuer: "NSA, CNSA 2.0", get gist() { return t("todo.gist.4"); } },
];

function timeline(doc: Document): HTMLElement {
  const list = h(doc, "ol", { class: "deadlines" });
  for (const d of DEADLINES) {
    const f = fact(d.id);
    list.append(h(doc, "li", {},
      // A sealed value that is a date reads the same in any language; one that is a phrase stays in English.
      h(doc, "p", /^[0-9-]+$/.test(f.value) ? { class: "when" } : { class: "when", lang: "en" }, cite(doc, "lock", `${d.id}.value`, "text")),
      h(doc, "div", {}, h(doc, "p", { class: "lab" }, d.issuer),
        h(doc, "blockquote", { lang: "en" }, h(doc, "p", {}, f.quote)), h(doc, "p", { class: "gist" }, d.gist))));
  }
  return list;
}

/** Advice that rests on a published recommendation ends with the lock fact that holds it. */
type Advice = { key: Key; fact?: string };

const ADVICE: readonly [Key, readonly Advice[]][] = [
  ["todo.who.0", [
    { key: "todo.advice.0.0", fact: "cisa-oncd-nsa-no-widespread-threat-2026-12-02" },
    { key: "todo.advice.0.1", fact: "anthropic-openai-joint-crypto-statement" },
    { key: "todo.advice.0.2" },
  ]],
  ["todo.who.1", [
    { key: "todo.advice.1.0" },
    { key: "todo.advice.1.1", fact: "nsa-immediate-pqc-2026-12-02" },
    { key: "todo.advice.1.2", fact: "chrome-p256-ca-distrust-2027-03-15" },
    { key: "todo.advice.1.3" },
    { key: "todo.advice.1.4", fact: "cirg-lattices-recommendation" },
    { key: "todo.advice.1.5" },
  ]],
  ["todo.who.2", [
    { key: "todo.advice.2.0" },
    { key: "todo.advice.2.1" },
  ]],
];

export function todoScene(doc: Document): HTMLElement {
  const statement = [t("todo.statement")];
  const advice = h(doc, "div", { class: "advice" });
  for (const [whoKey, items] of ADVICE) {
    const who = t(whoKey);
    advice.append(h(doc, "section", { "aria-label": who }, h(doc, "h3", {}, who), h(doc, "ul", {}, ...items.map((item) => item.fact === undefined
      ? h(doc, "li", { class: "prose" }, t(item.key))
      : h(doc, "li", { class: "prose" }, ...rich(item.key, { date: h(doc, "span", { lang: "en" }, cite(doc, "lock", `${item.fact}.value`, "text")) }))))));
  }
  return clause(doc, TODO, t("todo.title"), statement,
    h(doc, "div", { class: "todo-grid" }, timeline(doc), advice),
    layer(doc, t("todo.layer.title"),
      h(doc, "p", {}, t("todo.layer.0")),
      h(doc, "p", {}, t("todo.layer.1"))),
  );
}
