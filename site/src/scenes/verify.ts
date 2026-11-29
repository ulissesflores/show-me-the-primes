// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 2, Verify: the visitor checks a claimed factorization N = p * q in the browser.
 * The work runs in a Web Worker with a time limit (lib/verify-client.ts); the result is
 * printed as a calibration result: holds or does not hold, the label of N, and the
 * primality label of each factor. Examples are loaded from data/challenges.json.
 */
import { challenges } from "../data/sources";
import { clause, keySizes, layer, onKey, selectKey, type Clause } from "../frame";
import { h, s } from "../lib/dom";
import { verifyInWorker, type ClientReply } from "../lib/verify-client";

export const VERIFY: Clause = { id: "verify", short: "Verificar" };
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

function stamp(doc: Document, ok: boolean): SVGElement {
  // Distinct shapes, not colours: a filled disc when the claim holds, an open square when it does not.
  return s(doc, "svg", { viewBox: "0 0 20 20", width: 20, height: 20, class: "stamp", "aria-hidden": "true" },
    ok ? s(doc, "circle", { cx: 10, cy: 10, r: 8, class: "fill" }) : s(doc, "rect", { x: 2.5, y: 2.5, width: 15, height: 15, class: "open" }));
}

function report(doc: Document, reply: ClientReply): HTMLElement {
  if (reply.status !== "done") {
    return h(doc, "div", { class: "result" }, h(doc, "p", { class: "res-head" }, stamp(doc, false), "Not checked"), h(doc, "p", {}, reply.message));
  }
  const r = reply.result;
  const rows: HTMLElement[] = [
    h(doc, "p", { class: "res-head" }, stamp(doc, r.ok), r.ok ? "The claim holds: N = p × q with both factors probable primes" : "The claim does not hold"),
    h(doc, "p", {}, h(doc, "span", { class: "lab" }, "Label of N"), " ", r.label),
  ];
  if (r.q !== null) rows.push(h(doc, "p", {}, h(doc, "span", { class: "lab" }, "q = N / p"), " ", h(doc, "code", { class: "digits" }, r.q)));
  if (r.primality) {
    rows.push(h(doc, "p", {}, h(doc, "span", { class: "lab" }, "p"), " ", r.primality.p.label));
    rows.push(h(doc, "p", {}, h(doc, "span", { class: "lab" }, "q"), " ", r.primality.q.label));
  } else if (r.q === null) {
    rows.push(h(doc, "p", {}, "p does not divide N, or p is not between 2 and N."));
  }
  return h(doc, "div", { class: "result" }, ...rows);
}

export function verifyScene(doc: Document): HTMLElement {
  const nField = h(doc, "textarea", { id: "v-n", name: "n", rows: "4", spellcheck: "false", autocomplete: "off", inputmode: "numeric" });
  const pField = h(doc, "textarea", { id: "v-p", name: "p", rows: "2", spellcheck: "false", autocomplete: "off", inputmode: "numeric" });
  const out = h(doc, "div", { class: "out", "aria-live": "polite" });
  const empty = (): void => out.replaceChildren(h(doc, "div", { class: "result empty" },
    h(doc, "p", { class: "res-head" }, "Nothing checked yet"),
    h(doc, "p", {}, "Paste N and one claimed factor p, or load an example, then press Verify.")));
  empty();
  const submit = h(doc, "button", { type: "submit", class: "act" }, "Verify");
  const form = h(doc, "form", { class: "verifier", novalidate: "" },
    h(doc, "label", { for: "v-n", class: "lab" }, "N, the claimed product (digits only)"), nField,
    h(doc, "label", { for: "v-p", class: "lab" }, "p, one claimed factor (digits only)"), pField,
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
    out.replaceChildren(h(doc, "p", {}, "Checking in a separate thread; it stops by itself if it takes too long."));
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

  const pick = h(doc, "select", { id: "v-example", name: "example" }, h(doc, "option", { value: "" }, "Choose a factored challenge number"));
  for (const e of examples()) pick.append(h(doc, "option", { value: e.name }, `${e.name} · ${e.bits} bits`));
  const note = h(doc, "p", { class: "hint", "aria-live": "polite" });
  const load = (name: string): void => {
    const e = examples().find((x) => x.name === name);
    if (!e) return;
    nField.value = e.n;
    pField.value = e.p;
    run(); // an example is loaded to be checked: show the verdict at once
  };
  pick.addEventListener("change", () => load(pick.value));
  onKey(doc, (bits) => {
    const same = examples().filter((e) => e.bits === bits);
    const e = same.find((x) => x.name === `RSA-${bits}`) ?? same[0];
    if (e) {
      pick.value = e.name;
      load(e.name);
      note.textContent = `Loaded ${e.name}, the factored challenge number at the key size chosen in the running head.`;
    } else {
      note.textContent = "No challenge number of the chosen key size has been factored, so there is nothing to load. Paste any numbers to test.";
      reset();
      pick.value = "";
      nField.value = "";
      pField.value = "";
      // Largest factored example that the key selector offers, so the switch reaches every clause.
      const offered = new Set(keySizes().map((k) => k.bits));
      const largest = examples().filter((x) => offered.has(x.bits)).sort((a, b) => b.bits - a.bits)[0];
      const rows: HTMLElement[] = [
        h(doc, "p", { class: "res-head" }, "Nothing to check at this key size"),
        h(doc, "p", {}, "No challenge number of the key size chosen in the running head has been factored, so no pair of primes exists to check."),
      ];
      if (largest) {
        const go = h(doc, "button", { type: "button", class: "act small" }, `Switch to ${largest.name}, the largest factored key`);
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
    note.textContent = "Ladder number loaded. Its factors are not on record: enter a factor you found.";
    nField.focus();
  });

  const statement = [
    "Checking a claimed factorization takes your browser a moment. Producing it took the record teams years of computing. ",
    "That gap is why a claim with two primes can be settled at once, and a claim without them cannot be settled at all.",
  ];
  return clause(doc, 2, VERIFY, "Check a claim yourself", statement,
    h(doc, "div", { class: "verify-grid" },
      h(doc, "div", {},
        h(doc, "div", { class: "field-row" }, h(doc, "label", { for: "v-example", class: "lab" }, "Load an example"), pick),
        note,
        form),
      h(doc, "div", { class: "verify-out" }, h(doc, "p", { class: "lab" }, "Result"), out)),
    layer(doc, "Technical layer: what the browser runs",
      h(doc, "p", {}, "The page checks that p divides N, then tests p and N / p with Miller-Rabin over a fixed set of bases and with the Baillie-PSW test. A pass is reported as a probable prime, the honest name for this kind of test."),
      h(doc, "p", {}, "The code is a line-by-line port of the Python verifier in the repository, and both read the same test vectors from data/test-vectors.json. Nothing you type leaves the page."),
      h(doc, "p", {}, "The label of N says whether it is a canonical RSA challenge number, a rung of this project's ladder, or neither, so a known number cannot be passed off as a new one.")),
  );
}
