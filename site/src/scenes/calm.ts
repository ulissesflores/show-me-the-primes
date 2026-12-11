// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Opening, Calm (Calma): what was announced in December, in plain words, for a reader who does
 * not follow cryptography. Each point restates only what its locked fact says and links to it;
 * it never pairs the announcements with the measured records below (those are a separate story:
 * the announcements do not say which cryptography is affected). Carries the page's h1.
 */
import { type Clause } from "../frame";
import { h } from "../lib/dom";
import { cite } from "../lib/trace";

export const CALM: Clause = { id: "calma", short: "Calma" };

/** One point: a short lead, the plain sentence, and the locked facts that hold it (none for advice). */
interface Point { lead: string; text: string; facts: readonly { id: string; who: string }[] }

export const POINTS: readonly Point[] = [
  { lead: "O que se sabe",
    text: "A Anthropic e a OpenAI, duas empresas de inteligência artificial, contaram que, testando modelos ainda não lançados, acharam fraquezas em parte da criptografia que protege a internet. Avisaram o governo dos Estados Unidos e não publicaram os métodos. Segundo elas, essas fraquezas não afetam os padrões pós-quânticos do NIST e não têm relação com os artigos da Anthropic sobre reticulados.",
    facts: [{ id: "anthropic-openai-joint-crypto-statement", who: "Declaração conjunta da Anthropic e da OpenAI" }] },
  { lead: "Não é uma ameaça imediata e generalizada",
    text: "A avaliação oficial do governo americano, feita junto com as duas empresas, é que essas descobertas não representam uma ameaça imediata e generalizada a essa criptografia.",
    facts: [{ id: "cisa-oncd-nsa-no-widespread-threat-2026-12-02", who: "Declaração da CISA, do ONCD e da NSA" }] },
  { lead: "Mas pede pressa",
    text: "Ao mesmo tempo, a agência de segurança nacional americana (NSA) pediu que os sistemas de segurança nacional acelerem já a troca para a criptografia pós-quântica, e as duas empresas anteciparam em anos a troca dos próprios sistemas.",
    facts: [
      { id: "nsa-immediate-pqc-2026-12-02", who: "Orientação da NSA" },
      { id: "anthropic-openai-migration-2027", who: "Plano de migração das duas empresas" },
    ] },
  { lead: "O que você faz hoje",
    text: "Mantenha o celular, o computador e o navegador atualizados: é por eles que a criptografia nova chega até você. E leia uma manchete dizendo que \"o RSA foi quebrado\" como uma afirmação a conferir; o resto desta página mostra como conferir.",
    facts: [] },
];

/** Where the rest of the page goes, in reading order (the ids of the chapters below). */
const ROUTE: readonly [string, string][] = [
  ["rsa", "Como o RSA funciona, por dentro"],
  ["scale", "Quão longe está a maior quebra feita em público"],
  ["panics", "Quais pânicos eram reais"],
  ["todo", "O que fazer, com as datas oficiais"],
];

function source(doc: Document, f: { id: string; who: string }): HTMLElement {
  return h(doc, "p", { class: "calm-src" }, `${f.who} (página capturada em `, cite(doc, "lock", `${f.id}.accessed`, "text", [f.id]), ")");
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
    ...ROUTE.map(([id, label]) => h(doc, "li", {}, h(doc, "a", { href: `#${id}` }, label))));
  return h(doc, "section", { id: CALM.id, class: "machine opening", "aria-labelledby": "calma-title" },
    h(doc, "div", { class: "machine-in" },
      h(doc, "header", { class: "machine-head" },
        h(doc, "h1", { id: "calma-title" }, "Calma. O que aconteceu, sem jargão"),
        h(doc, "p", { class: "machine-lede prose" }, "Em dezembro, duas empresas de inteligência artificial e o governo dos Estados Unidos falaram em público sobre fraquezas na criptografia. Antes de qualquer conta, o que isso quer dizer para você.")),
      points,
      h(doc, "nav", { class: "route-nav", "aria-label": "O resto da página" }, h(doc, "p", { class: "calm-lead" }, "Daqui para baixo"), route)),
  );
}
