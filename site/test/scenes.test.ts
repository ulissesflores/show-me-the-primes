// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// @vitest-environment happy-dom
// The certificate as a whole: every clause mounts, every number is bound and traceable, the
// key-size selector reaches the scenes, and nothing writes inline styles (strict CSP).
import { beforeAll, describe, expect, it } from "vitest";
import { ladder, results } from "../src/data/sources";
import { keySizes, selectKey } from "../src/frame";
import { parityErrors } from "../src/lib/num";
import { ACT_BREAKS, APPENDIX, CLAUSES, NAV, STORY, buildPage } from "../src/page";
import { rightOption } from "../src/lib/bench";
import { verdictGist, verdictMark, verdictName } from "../src/scenes/panics";
import { labelText } from "../src/scenes/verify";
import { DEADLINES } from "../src/scenes/todo";
import { POINTS } from "../src/scenes/calm";

let root: HTMLElement;

beforeAll(async () => {
  root = buildPage(document, window);
  document.body.replaceChildren(root);
  await Promise.resolve(); // let buildPage's microtask select the default key
});

describe("certificate page", () => {
  it("tells one story in reading order, unnumbered, opening with calm and one h1", () => {
    const order = [...root.querySelectorAll(".sheet > section")].map((el) => el.id);
    expect(order).toEqual(["calma", "rsa", "scale", "panics", "todo", "registro", "verify", "challenges"]);
    expect(order).toEqual(NAV.map((c) => c.id));
    const ids = [...root.querySelectorAll("section.clause")].map((el) => el.id);
    expect(ids).toEqual(CLAUSES.map((c) => c.id));
    const nav = [...root.querySelectorAll("a[data-clause]")].map((a) => a.textContent);
    expect(nav).toEqual(NAV.map((c) => c.short));
    expect(nav.join(" ")).not.toContain("§");
    expect(root.querySelectorAll("h1").length).toBe(1);
    expect(root.querySelector("#calma h1")).not.toBeNull();
  });

  it("every bound number matches its source (parity) and there are many of them", () => {
    expect(parityErrors(root)).toEqual([]);
    expect(root.querySelectorAll("data.num").length).toBeGreaterThan(100);
  });

  it("every bound number sits inside a traceability button", () => {
    const loose = [...root.querySelectorAll("data.num")].filter((el) => !el.closest("button.trace"));
    expect(loose.map((el) => (el as HTMLElement).dataset["src"])).toEqual([]);
  });

  it("writes no inline style attribute anywhere (CSP style-src 'self')", () => {
    expect(root.querySelectorAll("[style]").length).toBe(0);
  });

  it("prose and statements carry no digit outside a bound number", () => {
    const offenders: string[] = [];
    for (const el of root.querySelectorAll(".prose, .stmt")) {
      const copy = el.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("data, .slip").forEach((d) => d.remove());
      const text = copy.textContent ?? "";
      if (/\d/.test(text)) offenders.push(text.slice(0, 80));
    }
    expect(offenders).toEqual([]);
  });

  it("splits the navigation into the story's track and the appendix set apart", () => {
    expect([...root.querySelectorAll(".clauses .track a")].map((a) => a.getAttribute("data-clause"))).toEqual(STORY.map((c) => c.id));
    expect([...root.querySelectorAll(".clauses .apx-nav a")].map((a) => a.getAttribute("data-clause"))).toEqual(APPENDIX.map((c) => c.id));
  });

  it("opens each act with a break between chapters, never a label over a heading", () => {
    const breaks = [...root.querySelectorAll(".sheet > .act-break")];
    expect(breaks.map((b) => (b.nextElementSibling as HTMLElement).id)).toEqual(Object.keys(ACT_BREAKS));
    expect(breaks.map((b) => b.textContent)).toEqual(Object.values(ACT_BREAKS));
    expect(root.querySelector("#registro")!.previousElementSibling?.getAttribute("data-act")).toBe("apart");
    for (const t of root.querySelectorAll("h1, h2")) expect(t.previousElementSibling?.className ?? "").not.toMatch(/act/);
  });

  it("carries the reader from chapter to chapter and ends the story with the door to the details", () => {
    for (const [from, to] of [["rsa", "scale"], ["scale", "panics"], ["panics", "todo"]]) {
      expect(root.querySelector(`#${from} p.next a`)?.getAttribute("href"), from).toBe(`#${to}`);
    }
    expect(root.querySelector("#todo p.next")).toBeNull();
    const end = root.querySelector("#todo .story-end")!;
    expect(end.querySelector("a.next")?.getAttribute("href")).toBe("#registro");
  });

  it("each clause opens with a Statement of Result", () => {
    for (const c of CLAUSES) {
      const stmt = root.querySelector(`#${c.id} > .stmt`);
      expect(stmt?.textContent, c.id).toMatch(/^Resultado em uma frase/);
    }
  });
});

describe("traceability slip", () => {
  it("opens in place with the file and path, and closes again", () => {
    const button = root.querySelector<HTMLButtonElement>("#scale .stmt button.trace");
    expect(button).not.toBeNull();
    const id = button!.getAttribute("aria-controls") ?? "";
    expect(document.getElementById(id)).toBeNull(); // mounted on first open
    button!.click();
    const slip = document.getElementById(id);
    expect(button!.getAttribute("aria-expanded")).toBe("true");
    expect(slip?.hidden).toBe(false);
    const src = button!.querySelector("data")!.dataset["src"]!.split(":")[1];
    expect(slip?.textContent).toContain(`output/results.json → ${src}`);
    button!.click();
    expect(button!.getAttribute("aria-expanded")).toBe("false");
    expect(slip?.hidden).toBe(true);
  });

  it("a locked fact shows its id, capture date and source link", () => {
    const button = root.querySelector<HTMLButtonElement>("#todo .deadlines button.trace")!;
    button.click();
    const slip = document.getElementById(button.getAttribute("aria-controls") ?? "")!;
    expect(slip.textContent).toContain(DEADLINES[0]!.id);
    expect(slip.querySelector("a")?.getAttribute("href")).toMatch(/^https:\/\//);
  });
});

describe("every slip says what backs its value", () => {
  it("opening each slip shows at least one Fact or Derived-from row, never splitting a sentence", () => {
    const buttons = [...root.querySelectorAll<HTMLButtonElement>("button.trace")];
    expect(buttons.length).toBeGreaterThan(100);
    const bare: string[] = [];
    for (const b of buttons) {
      if (b.getAttribute("aria-expanded") !== "true") b.click();
      const slip = document.getElementById(b.getAttribute("aria-controls") ?? "")!;
      const labels = [...slip.querySelectorAll(".slip-row > .lab")].map((l) => l.textContent);
      if (!labels.includes("Fato") && !labels.includes("De onde vem")) bare.push(b.querySelector("data")!.dataset["src"]!);
      // The slip never sits inside the paragraph that holds the number (it would split the sentence).
      const p = b.closest("p");
      if (p && !b.closest(".head")) expect(p.contains(slip)).toBe(false);
      b.click();
    }
    expect(bare).toEqual([]);
  });

  it("a computed projection names what it was derived from", () => {
    const b = [...root.querySelectorAll<HTMLButtonElement>("#scale button.trace")]
      .find((x) => x.querySelector("data")?.dataset["src"]?.includes("cost_gpu_years.max"))!;
    b.click();
    const slip = document.getElementById(b.getAttribute("aria-controls") ?? "")!;
    expect(slip.textContent).toContain("De onde vem");
    expect(slip.textContent).toContain("Fato");
    b.click();
  });

  it("a projection's key size is labelled as an input, not as a computed result", () => {
    const b = [...root.querySelectorAll<HTMLButtonElement>("#scale .stmt button.trace")]
      .find((x) => /scale\.projections\.\d+\.bits$/.test(x.querySelector("data")?.dataset["src"] ?? ""))!;
    b.click();
    const slip = document.getElementById(b.getAttribute("aria-controls") ?? "")!;
    expect(slip.textContent).toContain("uma entrada");
    expect(slip.textContent).not.toContain("aplicado aos recordes de calibração");
    b.click();
  });
});

describe("tables keep their semantics when restacked", () => {
  it("every certificate table has explicit roles and labelled cells", () => {
    const tables = [...root.querySelectorAll("table.cert")];
    expect(tables.length).toBe(2); // values (scale) and ladder (challenges); the register is stacked entries
    for (const t of tables) {
      expect(t.getAttribute("role")).toBe("table");
      for (const tr of t.querySelectorAll("tr")) expect(tr.getAttribute("role")).toBe("row");
      for (const th of t.querySelectorAll("thead th")) expect(th.getAttribute("role")).toBe("columnheader");
      for (const td of t.querySelectorAll("tbody td")) expect(td.getAttribute("role")).toBe("cell");
      for (const th of t.querySelectorAll("tbody th")) expect(th.getAttribute("role")).toBe("rowheader");
    }
  });

  it("chapter titles carry no number", () => {
    expect(root.querySelectorAll(".clause-no, .cl-no").length).toBe(0);
    for (const t of root.querySelectorAll("section > h2, section h1")) expect(t.textContent).not.toMatch(/§/);
  });
});

describe("key-size selector", () => {
  it("offers every record and projection, largest selected by default", () => {
    const options = [...root.querySelectorAll<HTMLOptionElement>("#key-size option")].map((o) => Number(o.value));
    expect(options).toEqual(keySizes().map((k) => k.bits));
    const largest = Math.max(...options);
    expect(root.querySelector(`#scale tr[data-key="on"]`)?.getAttribute("data-bits")).toBe(String(largest));
  });

  it("marks exactly the chosen row in the table and loads a factored example", () => {
    const factored = results.scale.anchors.find((a) => a.bits === 768)!;
    selectKey(document, factored.bits);
    const on = [...root.querySelectorAll(`#scale tr[data-key="on"]`)].map((tr) => tr.getAttribute("data-bits"));
    expect(on).toEqual(["768"]);
    expect(root.querySelector<HTMLSelectElement>("#v-example")!.value).toBe("RSA-768");
    expect(root.querySelector<HTMLTextAreaElement>("#v-n")!.value).not.toBe("");
  });

  it("says there is nothing to load when no number of that size was factored", () => {
    selectKey(document, 2048);
    expect(root.querySelector("#verify .hint")?.textContent).toMatch(/não há nada para carregar/);
    const out = root.querySelector("#verify .out")!;
    expect(out.textContent).toMatch(/Nada para verificar neste tamanho de chave/);
  });

  it("offers a switch to the largest factored key, which reaches the selector and the table", () => {
    selectKey(document, 2048);
    const go = root.querySelector<HTMLButtonElement>("#verify .out button.act")!;
    expect(go.textContent).toMatch(/maior número de desafio já fatorado/);
    go.click();
    expect(root.querySelector<HTMLSelectElement>("#key-size")!.value).toBe("896");
    expect(root.querySelector(`#scale tr[data-key="on"]`)?.getAttribute("data-bits")).toBe("896");
    expect(root.querySelector<HTMLSelectElement>("#v-example")!.value).toBe("RSA-896");
    expect(document.activeElement).toBe(root.querySelector("#v-example"));
  });

  it("a late reply for an earlier key never covers a newer state", async () => {
    selectKey(document, 768); // starts a check
    selectKey(document, 2048); // resets before the check answers
    for (let i = 0; i < 5; i++) await Promise.resolve();
    expect(root.querySelector("#verify .out")!.textContent).toMatch(/Nada para verificar neste tamanho de chave/);
  });
});

describe("challenges and panics", () => {
  it("lists every ladder rung and loads one into the verifier", () => {
    const rows = root.querySelectorAll("#challenges tbody tr");
    expect(rows.length).toBe(ladder.rungs.length);
    const load = rows[2]!.querySelector<HTMLButtonElement>("button.act")!;
    load.click();
    expect(root.querySelector<HTMLTextAreaElement>("#v-n")!.value).toBe(ladder.rungs[2]!.n);
    expect(root.querySelector<HTMLTextAreaElement>("#v-p")!.value).toBe("");
  });

  it("groups the claims by verdict in the story, one mark per claim, and lists each one in the register", () => {
    const groups = [...root.querySelectorAll("#panics .vgroup")];
    expect(groups.map((g) => g.getAttribute("data-verdict"))).toEqual([...results.claims.verdicts]);
    expect(root.querySelectorAll("#panics button.vdot").length).toBe(results.claims.claims.length);
    expect(root.querySelectorAll("#registro li.entry").length).toBe(results.claims.claims.length);
    expect(root.querySelector("#panics table, #registro table")).toBeNull();
    for (const v of results.claims.verdicts) expect(() => verdictMark(document, v)).not.toThrow();
  });

  it("refuses an unknown verdict instead of drawing a default mark", () => {
    expect(() => verdictMark(document, "probably fine")).toThrow(/no mark for verdict/);
    expect(() => verdictGist("probably fine")).toThrow(/no gist for verdict/);
  });

  it("names every verdict in Portuguese and still refuses an unknown one", () => {
    const names = results.claims.verdicts.map((v) => verdictName(v));
    expect(names).toEqual(["verificado", "real, mas não é fatoração", "crível, não verificado", "só assintótico", "boato"]);
    expect(() => verdictName("probably fine")).toThrow(/no name for verdict/);
    const shown = [...root.querySelectorAll("#panics .vgroup-name > span:not(.cite), #registro .entry-verdict > span")].map((el) => el.textContent);
    expect(shown.length).toBe(results.claims.verdicts.length + results.claims.claims.length);
    for (const v of results.claims.verdicts) expect(shown, v).not.toContain(v);
  });

  it("a mark opens its claim in place, in the source's English, linked to its entry, and closes again", () => {
    const dot = root.querySelector<HTMLButtonElement>("#panics button.vdot")!;
    const panel = document.getElementById(dot.getAttribute("aria-controls") ?? "")!;
    expect(panel.hidden).toBe(true);
    dot.click();
    expect(dot.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);
    expect(panel.querySelector(".vpick-claim")?.getAttribute("lang")).toBe("en");
    const href = panel.querySelector("a")!.getAttribute("href")!;
    expect(root.querySelector(`#registro ${href}`)).not.toBeNull();
    dot.click();
    expect(dot.getAttribute("aria-expanded")).toBe("false");
    expect(panel.hidden).toBe(true);
  });

  it("keeps sealed English text marked lang=en in the register, with Base and Desfecho outside it", () => {
    const first = root.querySelector("#registro li.entry")!;
    expect(first.querySelector(".claim")?.getAttribute("lang")).toBe("en");
    expect(first.querySelector(".entry-by")?.getAttribute("lang")).toBe("en");
    const basis = [...root.querySelectorAll("#registro p.basis")];
    expect(basis.length).toBeGreaterThan(0);
    for (const b of basis) {
      expect(b.getAttribute("lang")).toBeNull();
      expect(b.querySelector(".lab")?.textContent).toMatch(/^(Base|Desfecho)$/);
      expect(b.querySelector("span[lang=en]")).not.toBeNull();
    }
    expect(basis.some((b) => b.textContent?.startsWith("Desfecho"))).toBe(true);
    expect(root.querySelector("#challenges .layer-body p")?.getAttribute("lang")).toBe("en");
  });

  it("legend counts add up to the number of claims", () => {
    const counts = Object.values(results.claims.counts as Record<string, number>);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(results.claims.claims.length);
  });
});

describe("deadlines and verifier labels", () => {
  it("each deadline keeps its quote in English and adds one Portuguese gist with no digit", () => {
    const items = [...root.querySelectorAll("#todo .deadlines li")];
    expect(items).toHaveLength(DEADLINES.length);
    items.forEach((li, i) => {
      expect(li.querySelector("blockquote")?.getAttribute("lang")).toBe("en");
      const gist = li.querySelector(".gist")!;
      expect(gist.textContent).toMatch(/^Em resumo: /);
      expect(gist.textContent).toBe(DEADLINES[i]!.gist);
      expect(gist.textContent).not.toMatch(/\d/);
    });
  });

  it("maps the verifier's labels to Portuguese and leaves an unmapped one as it came", () => {
    expect(labelText("RSA-768")).toBe("RSA-768");
    expect(labelText("Show Me the Primes ladder, rung 3")).toBe("escada do Show Me the Primes, degrau 3");
    expect(labelText("probable prime (BPSW + 64-base Miller-Rabin)")).toMatch(/^provável primo/);
    expect(labelText("composite (failed a primality layer)")).toMatch(/^composto/);
    expect(labelText("NOT an RSA challenge number / NOT a ladder rung")).toMatch(/^NÃO é/);
    expect(labelText("something else")).toBe("something else");
  });
});

describe("scene 1 lesson", () => {
  const q = <T extends Element>(sel: string): T => root.querySelector<T>(`#scale ${sel}`)!;
  const beats = (): HTMLLIElement[] => [...root.querySelectorAll<HTMLLIElement>("#scale li.beat")];
  /** Text of one beat with every bound number taken out: what is left must have no digit. */
  const bare = (li: HTMLElement): string => {
    const c = li.cloneNode(true) as HTMLElement;
    c.querySelectorAll(".cite, .beat-no, .opt-key, .slip").forEach((el) => el.remove());
    return c.textContent ?? "";
  };
  const selector = (): string => root.querySelector<HTMLSelectElement>("#key-size")!.value;
  const verdictOf = (i: number): string => beats()[i]!.querySelector(".verdict")?.className ?? "";
  const opts = (i: number): HTMLButtonElement[] => [...beats()[i]!.querySelectorAll<HTMLButtonElement>(".opt")];
  const change = (bits: number): void => {
    const sel = root.querySelector<HTMLSelectElement>("#key-size")!;
    sel.value = String(bits);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  };

  it("reads as seven beats in one scroll, a prediction before each answer, no loose digit", () => {
    expect(beats().map((li) => li.querySelector(".beat-tag")?.textContent)).toEqual(
      ["A unidade", "O recorde", "Palpite", "A resposta", "Palpite", "A resposta", "Conclusão"]);
    beats().forEach((li, i) => expect(bare(li), `beat ${i + 1}`).not.toMatch(/\d/));
    expect(beats()[0]!.hasAttribute("data-on")).toBe(true);
    expect(root.querySelector("#scale .btn, #scale .track")).toBeNull();
    expect(opts(2)).toHaveLength(3);
    expect(opts(4)).toHaveLength(3);
  });

  it("never blocks: a skipped guess is answered, a picked one updates its answer beat", () => {
    expect(verdictOf(3)).toContain("skipped");
    const right = rightOption("mid");
    opts(2)[(right + 1) % 3]!.click();
    expect(verdictOf(3)).toContain("miss");
    opts(2)[right]!.click();
    expect(opts(2)[right]!.getAttribute("aria-pressed")).toBe("true");
    expect(verdictOf(3)).toContain("ok");
  });

  it("picks with the number keys inside a prediction beat", () => {
    const beat = beats()[4]!;
    beat.querySelector(".opt")!.dispatchEvent(new KeyboardEvent("keydown", { key: "1", bubbles: true }));
    expect(opts(4)[0]!.getAttribute("aria-pressed")).toBe("true");
    expect(verdictOf(5)).toMatch(/ok|miss/);
  });

  it("moves to a key's first beat when the header selector changes, and the selector follows the beat", () => {
    change(1024);
    expect(beats()[2]!.hasAttribute("data-on")).toBe(true);
    expect(beats().filter((li) => li.hasAttribute("data-on"))).toHaveLength(1);
    expect(selector()).toBe("1024");
    change(2048);
    expect(beats()[4]!.hasAttribute("data-on")).toBe(true);
  });

  it("keeps the stage in text mode without WebGL, with the chips and the caption", () => {
    expect(q(".stage").getAttribute("data-mode")).toBe("text");
    expect(root.querySelectorAll("#scale .chips .chip").length).toBeGreaterThanOrEqual(2);
    expect(q(".stage-say").textContent?.length).toBeGreaterThan(20);
    expect(q("canvas.bench").getAttribute("aria-hidden")).toBe("true");
  });
});

describe("chapter: how RSA works (toy numbers)", () => {
  const rsa = (): HTMLElement => root.querySelector<HTMLElement>("#rsa")!;
  const out = (k: string): string => rsa().querySelector<HTMLOutputElement>(`output[data-k="${k}"]`)!.value;

  it("comes right after the opening, before the records, and reads as text where it cannot draw", () => {
    const order = [...root.querySelectorAll(".sheet > section")].map((el) => el.id);
    expect(order.slice(0, 3)).toEqual(["calma", "rsa", "scale"]);
    expect(rsa().querySelector("h2")?.textContent).toBe("Como o RSA funciona");
    expect(rsa().querySelector(".machine-body")?.getAttribute("data-mode")).toBe("text");
    expect(rsa().querySelectorAll("li.beat").length).toBe(6);
  });

  it("shows the textbook key for the default primes, in outputs, never as bound data", () => {
    expect([out("p"), out("q"), out("n"), out("e"), out("d"), out("m"), out("c")]).toEqual(["61", "53", "3233", "17", "2753", "65", "2790"]);
    expect(rsa().querySelectorAll("data.num, button.trace").length).toBe(0);
  });

  it("its copy holds no digit of its own: every number is a computed output", () => {
    const offenders: string[] = [];
    for (const el of rsa().querySelectorAll(".beat-copy, .machine-lede, .toy-note, h3")) {
      const copy = el.cloneNode(true) as HTMLElement;
      // A formula's constants (the one in p − 1) are notation, not a figure.
      copy.querySelectorAll("output, .formula").forEach((o) => o.remove());
      if (/\d/.test(copy.textContent ?? "")) offenders.push((copy.textContent ?? "").slice(0, 80));
    }
    expect(offenders).toEqual([]);
  });

  it("follows the reader's primes and keeps them distinct", () => {
    const p = rsa().querySelector<HTMLSelectElement>("#rsa-p")!;
    const q = rsa().querySelector<HTMLSelectElement>("#rsa-q")!;
    p.value = "53";
    p.dispatchEvent(new Event("change"));
    expect(q.value).not.toBe("53");
    expect(Number(out("n"))).toBe(53 * Number(q.value));
    expect(out("small")).toBe(String(Math.min(53, Number(q.value))));
    p.value = "61"; p.dispatchEvent(new Event("change"));
    q.value = "53"; q.dispatchEvent(new Event("change"));
    expect(out("n")).toBe("3233");
  });
});

describe("opening: calm, in plain words", () => {
  const calm = (): HTMLElement => root.querySelector<HTMLElement>("#calma")!;

  it("says each point in plain words and backs each announcement with its locked fact", () => {
    expect(calm().querySelectorAll(".calm-points > li").length).toBe(POINTS.length);
    const backed = [...calm().querySelectorAll("button.trace data")].map((d) => (d as HTMLElement).dataset["src"]);
    for (const pt of POINTS) for (const f of pt.facts) expect(backed).toContain(`lock:${f.id}.accessed`);
  });

  it("states the official no-immediate-threat assessment and the call to hurry on the same screen", () => {
    const text = calm().textContent ?? "";
    expect(text).toContain("não representam uma ameaça imediata e generalizada");
    expect(text).toContain("acelerem já a troca para a criptografia pós-quântica");
  });

  it("never pairs the announcements with the measured records (no key size, no record)", () => {
    const text = calm().querySelector(".calm-points")!.textContent ?? "";
    expect(text).not.toMatch(/RSA-|bits|recorde|fatora/i);
  });

  it("routes the reader to the chapters below, by their ids", () => {
    const hrefs = [...calm().querySelectorAll(".route a")].map((a) => a.getAttribute("href"));
    for (const href of hrefs) expect(root.querySelector(href!)).not.toBeNull();
  });
});
