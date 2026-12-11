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

/** Advice that rests on a published recommendation ends with the lock fact that holds it. */
type Advice = string | { text: string; fact: string };

const ADVICE: readonly [string, readonly Advice[]][] = [
  ["Todos", [
    { text: "Para a maioria das pessoas, a avaliação oficial do governo dos Estados Unidos é que não há ameaça imediata e generalizada, e a medida prática é manter o navegador e o sistema operacional atualizados, que é como a migração chega até você:",
      fact: "cisa-oncd-nsa-no-widespread-threat-2026-12-02" },
    { text: "O que mudou em dezembro: os dois laboratórios e o governo confirmaram em público que foram achadas fraquezas em parte da criptografia em uso, sem publicar detalhes, e a orientação passou a ser acelerar a mudança, não esperar", fact: "anthropic-openai-joint-crypto-statement" },
    "Trate uma manchete que diz que o RSA foi quebrado como uma afirmação a conferir. O registro acima mostra o que cada uma dessas afirmações demonstrou.",
  ]],
  ["Desenvolvedores e administradores", [
    "Faça um inventário de todos os lugares onde se usam chaves RSA e de curvas elípticas: TLS, SSH, assinatura de código, assinaturas guardadas, firmware. Dê prioridade às chaves RSA mais curtas que o padrão atual, comuns em sistemas antigos, e, em paralelo, aos dados de sigilo longo e aos sistemas cuja troca demora; a ordem depende também da exposição de cada sistema.",
    { text: "A orientação oficial endureceu: depois das revelações dos laboratórios, a NSA pede para acelerar imediatamente a transição pós-quântica em sistemas de segurança nacional. Onde as datas abaixo se aplicam, trate-as como teto, não como folga", fact: "nsa-immediate-pqc-2026-12-02" },
    { text: "Quem mantém um site: o Chrome anunciou que pretende deixar de confiar em chaves de autoridades certificadoras que usam a curva elíptica indicada a seguir. Confira se algum certificado da cadeia do seu site vem de uma delas e peça um novo à sua autoridade certificadora ou ao seu provedor antes da data:",
      fact: "chrome-p256-ca-distrust-2027-03-15" },
    "Planeje a troca pelas datas que se aplicam à sua organização, pela exposição de cada sistema e pelo tempo que a troca leva. Vêm primeiro os dados cujo prazo de sigilo, somado ao tempo da migração, pode alcançar o dia em que o ataque ficar viável, porque podem ser gravados agora e atacados depois.",
    { text: "Ao adotar os padrões pós-quânticos, escolha o nível de segurança mais alto que cada aplicação suporta, combine esquemas de bases matemáticas diferentes e projete o sistema para trocar um esquema depressa. É o que recomenda um grupo independente de criptógrafos depois dos artigos da Anthropic sobre reticulados, cujo ataque quântico por ora só vale na teoria:",
      fact: "cirg-lattices-recommendation" },
    "Não troque nem abandone chaves às pressas por causa de um boato. Confira a afirmação e depois siga o plano.",
  ]],
  ["Jornalistas", [
    "Peça os dois primos. Uma afirmação de fatoração sem eles não está verificada, não importa quem a faça.",
    "Informe um custo com a sua unidade e a sua faixa, e cite o \"Resultado em uma frase\" da seção de onde ele vem.",
  ]],
];

export function todoScene(doc: Document): HTMLElement {
  const statement = [
    "Os dois laboratórios e o governo dos Estados Unidos confirmaram em público que foram achadas fraquezas em parte da criptografia em uso, sem publicar os detalhes. A avaliação oficial é que não há ameaça imediata e generalizada para o público; mesmo assim, a orientação passou a ser acelerar a mudança para a criptografia pós-quântica, não esperar.",
  ];
  const advice = h(doc, "div", { class: "advice" });
  for (const [who, items] of ADVICE) {
    advice.append(h(doc, "section", { "aria-label": who }, h(doc, "h3", {}, who), h(doc, "ul", {}, ...items.map((t) => typeof t === "string"
      ? h(doc, "li", { class: "prose" }, t)
      : h(doc, "li", { class: "prose" }, `${t.text} `, h(doc, "span", { lang: "en" }, cite(doc, "lock", `${t.fact}.value`, "text")), ".")))));
  }
  return clause(doc, TODO, "O que fazer", statement,
    h(doc, "div", { class: "todo-grid" }, timeline(doc), advice),
    layer(doc, "Camada técnica: de onde vêm as datas",
      h(doc, "p", {}, "Cada data é lida de data/sources.lock.json pelo identificador do fato, junto com a frase citada literalmente da publicação; abra qualquer data para ver o identificador, a data da captura e a página de origem."),
      h(doc, "p", {}, "As datas da NSA valem para sistemas de segurança nacional dos Estados Unidos; as do NIST valem sob os padrões e as diretrizes do NIST. Outras jurisdições publicam seus próprios cronogramas.")),
  );
}
