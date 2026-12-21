// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 5, Challenges (Desafios; static): the frozen ladder from data/challenge-ladder.json. The
 * factors were never written, so any factor found is a real result; each rung loads into
 * the verifier of scene 2, which labels it as a ladder rung.
 */
import { ladder } from "../data/sources";
import { clause, layer, type Clause } from "../frame";
import { rich, t } from "../i18n";
import { h } from "../lib/dom";
import { tableRoles } from "../lib/table";
import { cite } from "../lib/trace";
import { LOAD_EVENT, VERIFY } from "./verify";

export const CHALLENGES: Clause = { id: "challenges", get short() { return t("nav.challenges"); } };

export function challengesScene(doc: Document): HTMLElement {
  const last = ladder.rungs.length - 1;
  const body = h(doc, "tbody", {});
  ladder.rungs.forEach((r, i) => {
    const base = `rungs.${i}`;
    const load = h(doc, "button", { type: "button", class: "act small" }, t("challenges.load"));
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
  const head = h(doc, "thead", {}, h(doc, "tr", {}, ...([t("challenges.col.rung"), t("challenges.col.bits"), t("challenges.col.n"), t("challenges.col.sha")]).map((label) => h(doc, "th", { scope: "col" }, label)),
    h(doc, "th", { scope: "col" }, h(doc, "span", { class: "sr-only" }, t("challenges.col.action")))));
  const statement = rich("challenges.statement", {
    count: cite(doc, "ladder", "rungs.length", "int"),
    from: cite(doc, "ladder", "rungs.0.bits", "int"),
    to: cite(doc, "ladder", `rungs.${last}.bits`, "int"),
  });
  return clause(doc, CHALLENGES, t("challenges.title"), statement,
    h(doc, "p", { class: "prose lede" }, t("challenges.lede")),
    h(doc, "div", { class: "table-wrap", role: "region", "aria-label": t("challenges.table"), tabindex: "0" },
      tableRoles(h(doc, "table", { class: "cert ladder" }, h(doc, "caption", { class: "sr-only" }, t("challenges.table")), head, body))),
    layer(doc, t("challenges.layer.title"),
      h(doc, "p", { lang: "en" }, cite(doc, "ladder", "note", "text")),
      h(doc, "p", {}, t("challenges.layer.text"))),
  );
}
