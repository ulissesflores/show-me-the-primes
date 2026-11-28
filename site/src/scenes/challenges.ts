// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 6, Challenges (static): the frozen ladder from data/challenge-ladder.json. The
 * factors were never written, so any factor found is a real result; each rung loads into
 * the verifier of scene 2, which labels it as a ladder rung.
 */
import { ladder } from "../data/sources";
import { clause, layer, type Clause } from "../frame";
import { h } from "../lib/dom";
import { tableRoles } from "../lib/table";
import { cite } from "../lib/trace";
import { LOAD_EVENT, VERIFY } from "./verify";

export const CHALLENGES: Clause = { id: "challenges", short: "Challenges" };

export function challengesScene(doc: Document): HTMLElement {
  const last = ladder.rungs.length - 1;
  const body = h(doc, "tbody", {});
  ladder.rungs.forEach((r, i) => {
    const base = `rungs.${i}`;
    const load = h(doc, "button", { type: "button", class: "act small" }, "Load into the verifier");
    load.addEventListener("click", () => {
      doc.dispatchEvent(new CustomEvent<string>(LOAD_EVENT, { detail: r.n }));
      doc.getElementById(VERIFY.id)?.scrollIntoView({ block: "start" });
    });
    body.append(h(doc, "tr", {},
      h(doc, "th", { scope: "row", class: "n" }, cite(doc, "ladder", `${base}.rung`, "int")),
      h(doc, "td", { class: "n" }, cite(doc, "ladder", `${base}.bits`, "int")),
      h(doc, "td", { class: "digits" }, cite(doc, "ladder", `${base}.n`, "text")),
      h(doc, "td", { class: "n" }, cite(doc, "ladder", `${base}.sha256`, "hash")),
      h(doc, "td", {}, load),
    ));
  });
  const head = h(doc, "thead", {}, h(doc, "tr", {}, ...["Rung", "Bits", "N", "sha256 of N"].map((t) => h(doc, "th", { scope: "col" }, t)),
    h(doc, "th", { scope: "col" }, h(doc, "span", { class: "sr-only" }, "Action"))));
  const statement = [
    cite(doc, "ladder", "rungs.length", "int"), " numbers from ", cite(doc, "ladder", "rungs.0.bits", "int"), " to ",
    cite(doc, "ladder", `rungs.${last}.bits`, "int"),
    " bits were generated once, and their factors were never written down. Factor one and the verifier above will recognise it.",
  ];
  return clause(doc, 5, CHALLENGES, "Open challenges", statement,
    h(doc, "p", { class: "prose lede" },
      "The small rungs fall to a laptop; the large ones climb toward the records of the first clause. ",
      "Because nobody holds the answers, a factor posted for any rung is evidence, not a replay."),
    h(doc, "div", { class: "table-wrap", role: "region", "aria-label": "Challenge ladder", tabindex: "0" },
      tableRoles(h(doc, "table", { class: "cert ladder" }, h(doc, "caption", { class: "sr-only" }, "Challenge ladder"), head, body))),
    layer(doc, "Technical layer: how the ladder was made",
      h(doc, "p", {}, cite(doc, "ladder", "note", "text")),
      h(doc, "p", {}, "Each N is the product of two primes of equal size drawn from the operating system's secure random source; the sha256 column lets anyone confirm the number was not changed after the freeze.")),
  );
}
