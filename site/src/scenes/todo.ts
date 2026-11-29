// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 4, What to do (O que fazer): the published deadlines for the move to post-quantum cryptography,
 * read by id from data/sources.lock.json with their verbatim quotes, then what each
 * reader can do. The advice holds no number of its own.
 */
import { fact } from "../data/sources";
import { clause, layer, type Clause } from "../frame";
import { h } from "../lib/dom";
import { cite } from "../lib/trace";

export const TODO: Clause = { id: "todo", short: "O que fazer" };

/** Deadlines in date order, with the body that published each one. */
export const DEADLINES: readonly { id: string; issuer: string; gist: string }[] = [
  { id: "cnsa-2027-new-acquisitions", issuer: "NSA, CNSA 2.0",
    gist: "Em resumo: a partir da data indicada, os algoritmos do CNSA passam a ser exigidos em todas as novas aquisições de sistemas de segurança nacional (NSS)." },
  { id: "nist-ir-8547-2030-2035", issuer: "NIST IR 8547",
    gist: "Em resumo: o NIST vai desaconselhar a criptografia de chave pública vulnerável a computadores quânticos depois da primeira data e proibir o seu uso, sob os padrões e as diretrizes do NIST, depois da segunda." },
  { id: "cnsa-2030-phaseout", issuer: "NSA, CNSA 2.0",
    gist: "Em resumo: até a data indicada, todo equipamento e serviço de sistemas de segurança nacional (NSS) que não consiga dar suporte ao CNSA deve ser retirado de uso." },
  { id: "cnsa-2031-mandated", issuer: "NSA, CNSA 2.0",
    gist: "Em resumo: até a data indicada, o uso dos algoritmos do CNSA passa a ser obrigatório." },
  { id: "cnsa-nsm10-2035", issuer: "NSA, CNSA 2.0",
    gist: "Em resumo: a meta é alcançar resistência quântica até a data indicada." },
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

const ADVICE: readonly [string, readonly string[]][] = [
  ["Todos", [
    "Nada nesta página pede que você mude algo hoje. Mantenha o navegador e o sistema operacional atualizados: é assim que a migração chega até você.",
    "Trate uma manchete que diz que o RSA foi quebrado como uma afirmação a conferir. O registro acima mostra quantas dessas afirmações se confirmaram.",
  ]],
  ["Desenvolvedores e administradores", [
    "Faça um inventário de todos os lugares onde se usam chaves RSA e de curvas elípticas: TLS, SSH, assinatura de código, assinaturas guardadas, firmware.",
    "Planeje a troca de acordo com as datas desta seção. Dados que precisam ficar em segredo por décadas vêm primeiro, porque podem ser gravados agora e atacados depois.",
    "Não troque nem abandone chaves às pressas por causa de um boato. Confira a afirmação e depois siga o plano.",
  ]],
  ["Jornalistas", [
    "Peça os dois primos. Uma afirmação de fatoração sem eles não está verificada, não importa quem a faça.",
    "Informe um custo com a sua unidade e a sua faixa, e cite o \"Resultado em uma frase\" da seção de onde ele vem.",
  ]],
];

export function todoScene(doc: Document): HTMLElement {
  const statement = [
    "Nenhum resultado público cria uma emergência hoje. Planeje a mudança para a criptografia pós-quântica pelos prazos que órgãos de padronização já publicaram.",
  ];
  const advice = h(doc, "div", { class: "advice" });
  for (const [who, items] of ADVICE) {
    advice.append(h(doc, "section", { "aria-label": who }, h(doc, "h3", {}, who), h(doc, "ul", {}, ...items.map((t) => h(doc, "li", { class: "prose" }, t)))));
  }
  return clause(doc, 4, TODO, "O que fazer", statement,
    h(doc, "div", { class: "todo-grid" }, timeline(doc), advice),
    layer(doc, "Camada técnica: de onde vêm as datas",
      h(doc, "p", {}, "Cada data é lida de data/sources.lock.json pelo identificador do fato, junto com a frase citada literalmente da publicação; abra qualquer data para ver o identificador, a data da captura e a página de origem."),
      h(doc, "p", {}, "As datas da NSA valem para sistemas de segurança nacional dos Estados Unidos; as do NIST valem sob os padrões e as diretrizes do NIST. Outras jurisdições publicam seus próprios cronogramas.")),
  );
}
