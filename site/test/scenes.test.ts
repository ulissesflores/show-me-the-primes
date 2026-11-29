// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// @vitest-environment happy-dom
// The certificate as a whole: every clause mounts, every number is bound and traceable, the
// key-size selector reaches the scenes, and nothing writes inline styles (strict CSP).
import { beforeAll, describe, expect, it } from "vitest";
import { ladder, results } from "../src/data/sources";
import { keySizes, selectKey } from "../src/frame";
import { parityErrors } from "../src/lib/num";
import { CLAUSES, buildPage } from "../src/page";
import { verdictMark, verdictName } from "../src/scenes/panics";
import { labelPt } from "../src/scenes/verify";
import { DEADLINES } from "../src/scenes/todo";

let root: HTMLElement;

beforeAll(async () => {
  root = buildPage(document, window);
  document.body.replaceChildren(root);
  await Promise.resolve(); // let buildPage's microtask select the default key
});

describe("certificate page", () => {
  it("mounts the clauses in reading order, numbered §1..§5, with one h1", () => {
    const ids = [...root.querySelectorAll("section.clause")].map((el) => el.id);
    expect(ids).toEqual(CLAUSES.map((c) => c.id));
    expect(ids).toEqual(["scale", "verify", "panics", "todo", "challenges"]);
    const nav = [...root.querySelectorAll("a[data-clause]")].map((a) => a.textContent);
    expect(nav).toEqual(CLAUSES.map((c, i) => `§${i + 1} ${c.short}`));
    expect(root.querySelectorAll("h1").length).toBe(1);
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
    expect(tables.length).toBe(3);
    for (const t of tables) {
      expect(t.getAttribute("role")).toBe("table");
      for (const tr of t.querySelectorAll("tr")) expect(tr.getAttribute("role")).toBe("row");
      for (const th of t.querySelectorAll("thead th")) expect(th.getAttribute("role")).toBe("columnheader");
      for (const td of t.querySelectorAll("tbody td")) expect(td.getAttribute("role")).toBe("cell");
      for (const th of t.querySelectorAll("tbody th")) expect(th.getAttribute("role")).toBe("rowheader");
    }
  });

  it("clause numbers are part of the title, in reading order, with no kicker label", () => {
    expect(root.querySelectorAll(".clause-no").length).toBe(0);
    const nums = [...root.querySelectorAll("section.clause > :is(h1, h2) > .cl-no")].map((el) => el.textContent);
    expect(nums).toEqual(CLAUSES.map((_, i) => `§${i + 1}`));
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
    expect(go.textContent).toMatch(/maior chave já fatorada/);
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

  it("has one register row per claim and a mark for every verdict", () => {
    expect(root.querySelectorAll("#panics tbody tr").length).toBe(results.claims.claims.length);
    for (const v of results.claims.verdicts) expect(() => verdictMark(document, v)).not.toThrow();
  });

  it("refuses an unknown verdict instead of drawing a default mark", () => {
    expect(() => verdictMark(document, "probably fine")).toThrow(/no mark for verdict/);
  });

  it("names every verdict in Portuguese and still refuses an unknown one", () => {
    const names = results.claims.verdicts.map((v) => verdictName(v));
    expect(names).toEqual(["verificado", "real, mas não é fatoração", "crível, não verificado", "só assintótico", "boato"]);
    expect(() => verdictName("probably fine")).toThrow(/no name for verdict/);
    const shown = [...root.querySelectorAll("#panics td.vcell span, #panics .vlegend li > span:not(.cite)")].map((el) => el.textContent);
    for (const v of results.claims.verdicts) expect(shown, v).not.toContain(v);
  });

  it("keeps sealed English text marked lang=en, with the Outcome prefix outside it", () => {
    const first = root.querySelector("#panics tbody tr")!;
    expect(first.querySelector(".claim")?.getAttribute("lang")).toBe("en");
    expect(first.querySelector("small.basis")?.getAttribute("lang")).toBe("en");
    const out = [...root.querySelectorAll("#panics small.basis")].find((el) => el.textContent?.startsWith("Desfecho: "))!;
    expect(out.getAttribute("lang")).toBeNull();
    expect(out.querySelector("span")?.getAttribute("lang")).toBe("en");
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
    expect(labelPt("RSA-768")).toBe("RSA-768");
    expect(labelPt("Show Me the Primes ladder, rung 3")).toBe("escada do Show Me the Primes, degrau 3");
    expect(labelPt("probable prime (BPSW + 64-base Miller-Rabin)")).toMatch(/^provável primo/);
    expect(labelPt("composite (failed a primality layer)")).toMatch(/^composto/);
    expect(labelPt("NOT an RSA challenge number / NOT a ladder rung")).toMatch(/^NÃO é/);
    expect(labelPt("something else")).toBe("something else");
  });
});

describe("scene 1 lesson", () => {
  const q = <T extends Element>(sel: string): T => root.querySelector<T>(`#scale ${sel}`)!;
  const stepNo = (): string => q(".count").textContent ?? "";
  /** Text of the panel with every bound number taken out: what is left must have no digit. */
  const bare = (): string => {
    const panel = q<HTMLElement>(".panel").cloneNode(true) as HTMLElement;
    panel.querySelectorAll(".cite, .count, .opt-key, .slip").forEach((el) => el.remove());
    return panel.textContent ?? "";
  };
  const selector = (): string => root.querySelector<HTMLSelectElement>("#key-size")!.value;

  it("walks seven steps; each prediction blocks Continue until a guess is picked", () => {
    const next = q<HTMLButtonElement>(".btn.go");
    const back = q<HTMLButtonElement>(".btn.back");
    expect(stepNo()).toBe("1 / 7");
    expect(back.disabled).toBe(true);
    const seen: string[] = [];
    for (let i = 0; i < 12 && !next.hidden; i += 1) {
      seen.push(q(".tag").textContent ?? "");
      expect(bare(), `step ${stepNo()}`).not.toMatch(/\d/);
      if (q<HTMLElement>(".tag").dataset["kind"] === "predict") {
        expect(next.getAttribute("aria-disabled")).toBe("true");
        const at = stepNo();
        next.click();
        expect(stepNo()).toBe(at); // blocked: no guess yet
        expect(q(".go-hint").textContent).toMatch(/Escolha um palpite/);
        const opts = [...root.querySelectorAll<HTMLButtonElement>("#scale .opt")];
        expect(opts).toHaveLength(3);
        opts[2]!.click();
        expect(root.querySelectorAll<HTMLButtonElement>("#scale .opt")[2]!.getAttribute("aria-pressed")).toBe("true");
        expect(next.getAttribute("aria-disabled")).toBe("false");
      }
      next.click();
    }
    seen.push(q(".tag").textContent ?? "");
    expect(seen).toEqual(["Como funciona", "O recorde", "Palpite", "A resposta", "Palpite", "A resposta", "Conclusão"]);
    expect(stepNo()).toBe("7 / 7");
    expect(bare()).not.toMatch(/\d/);
    expect(selector()).toBe("2048");
  });

  it("praises the computed right answer and moves the header selector with the step", () => {
    const dots = [...root.querySelectorAll<HTMLButtonElement>("#scale .track .dot")];
    expect(dots).toHaveLength(7);
    dots[3]!.click();
    expect(q(".verdict").className).toContain("ok");
    expect(selector()).toBe("1024");
    expect(dots[3]!.getAttribute("aria-current")).toBe("step");
    dots[0]!.click();
    expect(selector()).not.toBe("1024");
  });

  it("follows the arrow and number keys inside the lesson", () => {
    const lesson = q<HTMLElement>(".lesson");
    const key = (k: string): void => void lesson.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
    root.querySelectorAll<HTMLButtonElement>("#scale .track .dot")[2]!.click();
    key("1");
    expect(root.querySelectorAll<HTMLButtonElement>("#scale .opt")[0]!.getAttribute("aria-pressed")).toBe("true");
    key("ArrowRight");
    expect(stepNo()).toBe("4 / 7");
    expect(q(".verdict").className).toContain("miss");
    key("ArrowLeft");
    expect(stepNo()).toBe("3 / 7");
  });

  it("keeps the stage in text mode without WebGL, with the chips and the caption", () => {
    expect(q(".stage").getAttribute("data-mode")).toBe("text");
    expect(root.querySelectorAll("#scale .chips .chip").length).toBeGreaterThanOrEqual(2);
    expect(q(".stage-say").textContent?.length).toBeGreaterThan(20);
    expect(q("canvas.bench").getAttribute("aria-hidden")).toBe("true");
  });
});
