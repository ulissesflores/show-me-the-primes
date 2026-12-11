// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 5, Challenges (Desafios; static): the frozen ladder from data/challenge-ladder.json. The
 * factors were never written, so any factor found is a real result; each rung loads into
 * the verifier of scene 2, which labels it as a ladder rung.
 */
import { ladder } from "../data/sources";
import { clause, layer, type Clause } from "../frame";
import { h } from "../lib/dom";
import { tableRoles } from "../lib/table";
import { cite } from "../lib/trace";
import { LOAD_EVENT, VERIFY } from "./verify";

export const CHALLENGES: Clause = { id: "challenges", short: "Desafios" };

export function challengesScene(doc: Document): HTMLElement {
  const last = ladder.rungs.length - 1;
  const body = h(doc, "tbody", {});
  ladder.rungs.forEach((r, i) => {
    const base = `rungs.${i}`;
    const load = h(doc, "button", { type: "button", class: "act small" }, "Carregar no verificador");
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
  const head = h(doc, "thead", {}, h(doc, "tr", {}, ...["Degrau", "Bits", "N", "sha256 de N"].map((t) => h(doc, "th", { scope: "col" }, t)),
    h(doc, "th", { scope: "col" }, h(doc, "span", { class: "sr-only" }, "Ação"))));
  const statement = [
    cite(doc, "ladder", "rungs.length", "int"), " números de ", cite(doc, "ladder", "rungs.0.bits", "int"), " a ",
    cite(doc, "ladder", `rungs.${last}.bits`, "int"),
    " bits foram gerados uma única vez por um programa que descarta os fatores sem gravá-los. Fatore um deles e o verificador acima vai reconhecê-lo.",
  ];
  return clause(doc, CHALLENGES, "Desafios em aberto", statement,
    h(doc, "p", { class: "prose lede" },
      "Os degraus pequenos caem diante de um notebook; os grandes sobem em direção aos recordes da primeira seção. ",
      "O projeto declara não ter guardado as respostas (é preciso confiar nisso, como explica a camada técnica), então um fator publicado para qualquer degrau é evidência, não uma repetição."),
    h(doc, "div", { class: "table-wrap", role: "region", "aria-label": "Escada de desafios", tabindex: "0" },
      tableRoles(h(doc, "table", { class: "cert ladder" }, h(doc, "caption", { class: "sr-only" }, "Escada de desafios"), head, body))),
    layer(doc, "Camada técnica: como a escada foi feita",
      h(doc, "p", { lang: "en" }, cite(doc, "ladder", "note", "text")),
      h(doc, "p", {}, "Cada N é o produto de dois primos do mesmo tamanho, sorteados na fonte aleatória segura do sistema operacional; a coluna sha256 permite a qualquer pessoa confirmar que o número não foi alterado depois do congelamento. Os fatores passaram pela memória do programa e foram descartados; nenhum código prova que ninguém os guardou, então essa parte é uma declaração do autor em que se confia.")),
  );
}
