// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 2, Verify (Verificar): the visitor checks a claimed factorization N = p * q in the browser.
 * The work runs in a Web Worker with a time limit (lib/verify-client.ts); the result is
 * printed as a calibration result: holds or does not hold, the label of N, and the
 * primality label of each factor. Examples are loaded from data/challenges.json.
 */
import { challenges } from "../data/sources";
import { clause, keySizes, layer, onKey, selectKey, type Clause } from "../frame";
import { h, s } from "../lib/dom";
import { COMPOSITE_LABEL, PROBABLE_PRIME_LABEL } from "../lib/primality";
import { LABEL_NOT } from "../lib/verify";
import { verifyInWorker, type ClientReply } from "../lib/verify-client";

export const VERIFY: Clause = { id: "verify", short: "Confira" };
export const LOAD_EVENT = "smtp:load";

type Factored = { name: string; bits: number; n: string; p: string };

/** Factored challenge numbers that carry their factors, canonical names first per size. */
export function examples(): Factored[] {
  const out: Factored[] = [];
  for (const c of challenges.challenges as { name: string; bits: number; n: string; p?: string | null }[]) {
    if (typeof c.p === "string" && c.p !== "") out.push({ name: c.name, bits: c.bits, n: c.n, p: c.p });
  }
  return out;
}

/**
 * lib/verify.ts and lib/primality.ts are a port of the Python verifier, locked by shared test
 * vectors, so they keep their English labels; the page says them in Portuguese here. A label
 * that is not mapped is shown as it came.
 */
const LABELS_PT = new Map<string, string>([
  [COMPOSITE_LABEL, "composto (reprovado em uma camada do teste de primalidade)"],
  [PROBABLE_PRIME_LABEL, "provável primo (BPSW e Miller-Rabin com sessenta e quatro bases)"],
  [LABEL_NOT, "NÃO é um número do desafio RSA e NÃO é um degrau da escada"],
]);

/** The printed label, in Portuguese; `RSA-<k>` is already the canonical name. */
export function labelPt(label: string): string {
  const known = LABELS_PT.get(label);
  if (known) return known;
  const rung = /^Show Me the Primes ladder, rung (\d+)$/.exec(label);
  return rung ? `escada do Show Me the Primes, degrau ${rung[1]}` : label;
}

function stamp(doc: Document, ok: boolean): SVGElement {
  // Distinct shapes, not colours: a filled disc when the claim holds, an open square when it does not.
  return s(doc, "svg", { viewBox: "0 0 20 20", width: 20, height: 20, class: "stamp", "aria-hidden": "true" },
    ok ? s(doc, "circle", { cx: 10, cy: 10, r: 8, class: "fill" }) : s(doc, "rect", { x: 2.5, y: 2.5, width: 15, height: 15, class: "open" }));
}

function report(doc: Document, reply: ClientReply): HTMLElement {
  if (reply.status !== "done") {
    return h(doc, "div", { class: "result" }, h(doc, "p", { class: "res-head" }, stamp(doc, false), "Não verificado"), h(doc, "p", {}, reply.message));
  }
  const r = reply.result;
  const rows: HTMLElement[] = [
    h(doc, "p", { class: "res-head" }, stamp(doc, r.ok), r.ok ? "A afirmação vale: N = p × q, com os dois fatores prováveis primos" : "A afirmação não vale"),
    h(doc, "p", {}, h(doc, "span", { class: "lab" }, "Rótulo de N"), " ", labelPt(r.label)),
  ];
  if (r.q !== null) rows.push(h(doc, "p", {}, h(doc, "span", { class: "lab" }, "q = N / p"), " ", h(doc, "code", { class: "digits" }, r.q)));
  if (r.primality) {
    rows.push(h(doc, "p", {}, h(doc, "span", { class: "lab" }, "p"), " ", labelPt(r.primality.p.label)));
    rows.push(h(doc, "p", {}, h(doc, "span", { class: "lab" }, "q"), " ", labelPt(r.primality.q.label)));
  } else if (r.q === null) {
    rows.push(h(doc, "p", {}, "p não divide N, ou p está fora do intervalo de dois até N."));
  }
  return h(doc, "div", { class: "result" }, ...rows);
}

export function verifyScene(doc: Document): HTMLElement {
  const nField = h(doc, "textarea", { id: "v-n", name: "n", rows: "4", spellcheck: "false", autocomplete: "off", inputmode: "numeric" });
  const pField = h(doc, "textarea", { id: "v-p", name: "p", rows: "2", spellcheck: "false", autocomplete: "off", inputmode: "numeric" });
  const out = h(doc, "div", { class: "out", "aria-live": "polite" });
  const empty = (): void => out.replaceChildren(h(doc, "div", { class: "result empty" },
    h(doc, "p", { class: "res-head" }, "Nada verificado ainda"),
    h(doc, "p", {}, "Cole N e um fator p que alguém afirma ser dele, ou carregue um exemplo, e aperte Verificar.")));
  empty();
  const submit = h(doc, "button", { type: "submit", class: "act" }, "Verificar");
  const form = h(doc, "form", { class: "verifier", novalidate: "" },
    h(doc, "label", { for: "v-n", class: "lab" }, "N, o produto afirmado (só dígitos)"), nField,
    h(doc, "label", { for: "v-p", class: "lab" }, "p, um fator afirmado (só dígitos)"), pField,
    h(doc, "div", { class: "row" }, submit),
  );
  // Every run and every reset takes a new ticket; a reply is shown only if its ticket is still
  // the latest, so a slow answer for an earlier key can never cover a newer verdict or reset.
  let ticket = 0;
  const reset = (): void => {
    ticket += 1;
    submit.disabled = false;
  };
  const run = (): void => {
    const mine = ++ticket;
    submit.disabled = true;
    out.replaceChildren(h(doc, "p", {}, "Verificando em segundo plano; para sozinho se demorar demais."));
    void verifyInWorker(nField.value.trim(), pField.value.trim()).then((reply) => {
      if (mine !== ticket) return;
      out.replaceChildren(report(doc, reply));
      submit.disabled = false;
    });
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run();
  });

  const pick = h(doc, "select", { id: "v-example", name: "example" }, h(doc, "option", { value: "" }, "Escolha um número de desafio já fatorado"));
  for (const e of examples()) pick.append(h(doc, "option", { value: e.name }, `${e.name} · ${e.bits} bits`));
  const note = h(doc, "p", { class: "hint", "aria-live": "polite" });
  const load = (name: string): void => {
    const e = examples().find((x) => x.name === name);
    if (!e) return;
    nField.value = e.n;
    pField.value = e.p;
    run(); // an example is loaded to be checked: show the verdict at once
  };
  pick.addEventListener("change", () => {
    note.textContent = ""; // a hint about an earlier key or number no longer applies
    load(pick.value);
  });
  onKey(doc, (bits) => {
    const same = examples().filter((e) => e.bits === bits);
    const e = same.find((x) => x.name === `RSA-${bits}`) ?? same[0];
    if (e) {
      pick.value = e.name;
      load(e.name);
      note.textContent = `Carregado: ${e.name}, o número de desafio já fatorado do tamanho de chave escolhido no cabeçalho.`;
    } else {
      note.textContent = "Nenhum número de desafio do tamanho de chave escolhido foi fatorado, então não há nada para carregar. Cole quaisquer números para testar.";
      reset();
      pick.value = "";
      nField.value = "";
      pField.value = "";
      // Largest factored example that the key selector offers, so the switch reaches every clause.
      const offered = new Set(keySizes().map((k) => k.bits));
      const largest = examples().filter((x) => offered.has(x.bits)).sort((a, b) => b.bits - a.bits)[0];
      const rows: HTMLElement[] = [
        h(doc, "p", { class: "res-head" }, "Nada para verificar neste tamanho de chave"),
        h(doc, "p", {}, "Nenhum número de desafio do tamanho de chave escolhido no cabeçalho foi fatorado, então não existe par de primos para conferir."),
      ];
      if (largest) {
        const go = h(doc, "button", { type: "button", class: "act small" }, `Trocar para ${largest.name}, o maior número de desafio já fatorado`);
        go.addEventListener("click", () => {
          selectKey(doc, largest.bits); // the check that follows replaces this button
          pick.focus(); // so keep the keyboard focus on the control that now shows the example
        });
        rows.push(h(doc, "p", {}, go));
      }
      out.replaceChildren(h(doc, "div", { class: "result empty" }, ...rows));
    }
  });
  doc.addEventListener(LOAD_EVENT, (event) => {
    nField.value = (event as CustomEvent<string>).detail;
    pField.value = "";
    reset();
    empty();
    pick.value = "";
    note.textContent = "Número da escada carregado. Os fatores dele não estão registrados: digite um fator que você encontrou.";
    nField.focus();
  });

  const statement = [
    "Conferir uma fatoração leva só um instante no seu navegador. Descobri-la custou anos de computação às equipes dos recordes. ",
    "Por causa dessa diferença, uma afirmação de fatoração com os dois primos se resolve na hora; sem eles, este verificador não tem o que conferir.",
  ];
  return clause(doc, VERIFY, "Confira você mesmo", statement,
    h(doc, "div", { class: "verify-grid" },
      h(doc, "div", {},
        h(doc, "div", { class: "field-row" }, h(doc, "label", { for: "v-example", class: "lab" }, "Carregar um exemplo"), pick),
        note,
        form),
      h(doc, "div", { class: "verify-out" }, h(doc, "p", { class: "lab" }, "Resultado"), out)),
    layer(doc, "Camada técnica: o que o navegador executa",
      h(doc, "p", {}, "A página confere se p divide N e depois testa p e N / p com o teste de Miller-Rabin sobre um conjunto fixo de bases e com o teste de Baillie-PSW. Quem passa é chamado de provável primo, o nome honesto para esse tipo de teste."),
      h(doc, "p", {}, "O código é uma tradução linha a linha do verificador em Python do repositório, e os dois leem os mesmos vetores de teste em data/test-vectors.json. Nada do que você digita sai da página."),
      h(doc, "p", {}, "O rótulo de N diz se ele é um número canônico do desafio RSA, um degrau da escada deste projeto ou nenhum dos dois, para que um número conhecido não passe por novo.")),
  );
}
