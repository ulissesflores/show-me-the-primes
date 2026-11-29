// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 7, What to do: the published deadlines for the move to post-quantum cryptography,
 * read by id from data/sources.lock.json with their verbatim quotes, then what each
 * reader can do. The advice holds no number of its own.
 */
import { fact } from "../data/sources";
import { clause, layer, type Clause } from "../frame";
import { h } from "../lib/dom";
import { cite } from "../lib/trace";

export const TODO: Clause = { id: "todo", short: "O que fazer" };

/** Deadlines in date order, with the body that published each one. */
export const DEADLINES: readonly { id: string; issuer: string }[] = [
  { id: "cnsa-2027-new-acquisitions", issuer: "NSA, CNSA 2.0" },
  { id: "nist-ir-8547-2030-2035", issuer: "NIST IR 8547" },
  { id: "cnsa-2030-phaseout", issuer: "NSA, CNSA 2.0" },
  { id: "cnsa-2031-mandated", issuer: "NSA, CNSA 2.0" },
  { id: "cnsa-nsm10-2035", issuer: "NSA, CNSA 2.0" },
];

function timeline(doc: Document): HTMLElement {
  const list = h(doc, "ol", { class: "deadlines" });
  for (const d of DEADLINES) {
    const f = fact(d.id);
    list.append(h(doc, "li", {},
      h(doc, "p", { class: "when" }, cite(doc, "lock", `${d.id}.value`, "text")),
      h(doc, "div", {}, h(doc, "p", { class: "lab" }, d.issuer), h(doc, "blockquote", {}, h(doc, "p", {}, f.quote)))));
  }
  return list;
}

const ADVICE: readonly [string, readonly string[]][] = [
  ["Everyone", [
    "Nothing on this page asks you to change anything today. Keep your browser and operating system updated: that is how the migration reaches you.",
    "Treat a headline that says RSA is broken as a claim. The register above shows how often such claims held.",
  ]],
  ["Developers and administrators", [
    "Inventory every place RSA and elliptic-curve keys are used: TLS, SSH, code signing, stored signatures, firmware.",
    "Plan the replacement against the dates in this clause. Data that must stay secret for decades moves first, because it can be recorded now and attacked later.",
    "Do not rotate or abandon keys in a hurry because of a rumor. Check the claim, then follow the plan.",
  ]],
  ["Journalists", [
    "Ask for the two primes. A factoring claim without them is unverified, whoever makes it.",
    "Report a cost with its unit and its range, and quote the Statement of Result of the clause it comes from.",
  ]],
];

export function todoScene(doc: Document): HTMLElement {
  const statement = [
    "No public result forces an emergency today. Plan the move to post-quantum cryptography on the deadlines that standards bodies have already published.",
  ];
  const advice = h(doc, "div", { class: "advice" });
  for (const [who, items] of ADVICE) {
    advice.append(h(doc, "section", { "aria-label": who }, h(doc, "h3", {}, who), h(doc, "ul", {}, ...items.map((t) => h(doc, "li", { class: "prose" }, t)))));
  }
  return clause(doc, 4, TODO, "What to do", statement,
    h(doc, "div", { class: "todo-grid" }, timeline(doc), advice),
    layer(doc, "Technical layer: where the dates come from",
      h(doc, "p", {}, "Each date is read from data/sources.lock.json by fact id, together with the sentence quoted verbatim from the publication; open any date to see the id, the capture date and the source page."),
      h(doc, "p", {}, "The NSA dates apply to United States national security systems; the NIST dates apply under NIST standards and guidelines. Other jurisdictions publish their own schedules.")),
  );
}
