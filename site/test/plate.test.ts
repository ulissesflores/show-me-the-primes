// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// @vitest-environment happy-dom
// The scale plate: geometry bound to output/results.json, the sub-pixel claim the page makes
// in words, and the step buttons wired to the key selector. No GPU here: the page stays in
// SVG mode, which is the fallback the tests can see.
import { beforeAll, describe, expect, it } from "vitest";
import { results } from "../src/data/sources";
import { selectKey } from "../src/frame";
import { DRAW_LIMIT, MEASURED, MIN_HALF, PROJECTED, RANGE, clusterFor, clusters, dots, pixels, radius, viewFor } from "../src/lib/plate";
import { buildPage } from "../src/page";
import { plateSay } from "../src/scenes/scale";

const all = clusters();
const byBits = (bits: number) => all.find((c) => c.bits === bits)!;

describe("plate geometry", () => {
  it("has one disc per GPU-year row, smallest first, no CPU core-years and no check row", () => {
    const gpuAnchors = results.scale.anchors.filter((a) => a.unit === "GPU-years");
    const projections = results.scale.projections.filter((p) => p.status !== "near calibration anchor");
    expect(all.map((c) => c.bits)).toEqual([...gpuAnchors.map((a) => a.bits), ...projections.map((p) => p.bits)].sort((a, b) => a - b));
    for (let i = 1; i < all.length; i += 1) expect(all[i]!.cx - all[i]!.rMax).toBeGreaterThan(all[i - 1]!.cx + all[i - 1]!.rMax);
    for (const c of all) expect(c.cy).toBe(c.rMax); // every disc stands on the baseline y = 0
  });

  it("draws exactly the bound counts: ceil of the total, with the fractional last dot cut", () => {
    for (const a of results.scale.anchors.filter((x) => x.unit === "GPU-years")) {
      const c = all.find((x) => x.name === a.name)!;
      const d = dots(c);
      expect(d.kind.length).toBe(Math.ceil(a.reported_total));
      expect([...d.kind].every((k) => k === MEASURED)).toBe(true);
      const sum = [...d.frac].reduce((s, f) => s + f, 0);
      expect(sum).toBeCloseTo(a.reported_total, 9);
    }
  });

  it("a drawable projection is open dots to its min and dashed dots to its max", () => {
    for (const p of results.scale.projections.filter((x) => x.status !== "near calibration anchor" && x.cost_gpu_years.max < DRAW_LIMIT)) {
      const d = dots(byBits(p.bits));
      const { min, max } = p.cost_gpu_years;
      expect(d.kind.length).toBe(Math.ceil(max));
      expect([...d.kind].filter((k) => k === PROJECTED).length).toBe(Math.floor(min));
      expect([...d.kind].filter((k) => k === RANGE).length).toBe(Math.ceil(max) - Math.floor(min));
      expect([...d.frac].reduce((s, f) => s + f, 0)).toBeCloseTo(max, 6);
    }
  });

  it("a projection beyond the draw limit is outline only, with both radii of its range", () => {
    for (const p of results.scale.projections.filter((x) => x.cost_gpu_years.max >= DRAW_LIMIT)) {
      const c = byBits(p.bits);
      expect(c.outline).toBe(true);
      expect(dots(c).kind.length).toBe(0);
      expect(c.rMin).toBeCloseTo(radius(p.cost_gpu_years.min), 6);
      expect(c.rMax).toBeCloseTo(radius(p.cost_gpu_years.max), 6);
    }
  });

  it("proves the page's sentence: at the outline step the largest drawn disc is under one pixel", () => {
    const outline = all.find((c) => c.outline)!;
    const drawn = all.filter((c) => !c.outline).at(-1)!;
    // Even a canvas 4000 px tall, far taller than any screen, keeps it under a pixel.
    for (const [w, hPx] of [[390, 292], [1440, 480], [4000, 4000]] as const) {
      expect(pixels(drawn.rMax, viewFor(all, outline, w / hPx), hPx)).toBeLessThan(1);
    }
    // And at its own step every disc is visible, more than a few pixels wide.
    for (const c of all.filter((x) => !x.outline)) expect(pixels(c.rMax, viewFor(all, c, 390 / 292), 292)).toBeGreaterThan(4);
  });

  it("at the outline step the 7 px ring holds every disc too small to draw, not only the last", () => {
    const outline = all.find((c) => c.outline)!;
    const hidden = all.filter((c) => !c.outline);
    const mark = hidden.at(-1)!;
    for (const [w, hPx] of [[390, 255], [1307, 572]] as const) {
      const v = viewFor(all, outline, w / hPx);
      for (const c of hidden) expect(pixels(Math.abs(mark.cx - c.cx) + c.rMax, v, hPx)).toBeLessThan(7);
    }
  });

  it("at every step the baseline sits at the bottom of the frame, never mid-sheet", () => {
    for (const aspect of [16 / 7, 4 / 3, 390 / 255]) {
      for (const target of all) {
        const v = viewFor(all, target, aspect);
        const gap = (0 - (v.y - v.half)) / (2 * v.half); // ground gap, as a share of the frame height
        expect(gap).toBeGreaterThanOrEqual(0);
        expect(gap).toBeLessThan(0.08);
      }
    }
  });

  it("at every step, at every screen shape, each disc drawn sits wholly inside the frame", () => {
    for (const aspect of [16 / 7, 4 / 3, 390 / 255]) {
      for (const target of all) {
        const v = viewFor(all, target, aspect);
        for (const c of all.filter((x) => x.cx <= target.cx)) {
          expect(c.cx - c.rMax).toBeGreaterThanOrEqual(v.x - v.half * aspect);
          expect(c.cx + c.rMax).toBeLessThanOrEqual(v.x + v.half * aspect);
          expect(c.cy - c.rMax).toBeGreaterThanOrEqual(v.y - v.half);
          expect(c.cy + c.rMax).toBeLessThanOrEqual(v.y + v.half);
        }
        expect(v.half).toBeGreaterThanOrEqual(MIN_HALF); // the first record is never blown up
      }
    }
  });

  it("a key size with no GPU-year disc points at the smallest disc", () => {
    const cpu = results.scale.anchors.find((a) => a.unit !== "GPU-years")!;
    expect(clusterFor(all, cpu.bits)).toBe(all[0]);
  });
});

describe("plate on the page (no WebGL: SVG mode)", () => {
  let root: HTMLElement;
  beforeAll(async () => {
    root = buildPage(document, window);
    document.body.replaceChildren(root);
    await Promise.resolve();
  });

  it("stays in SVG mode, with an aria-hidden canvas and no inline style", () => {
    const fig = root.querySelector("#scale .dotfield")!;
    expect(fig.getAttribute("data-mode")).toBe("svg");
    expect(fig.querySelector("canvas.plate")?.getAttribute("aria-hidden")).toBe("true");
    expect(root.querySelectorAll("[style]").length).toBe(0);
  });

  it("step buttons drive the key selector, keep their focus and mark the pressed step", () => {
    const select = root.querySelector<HTMLSelectElement>("#key-size")!;
    const buttons = [...root.querySelectorAll<HTMLButtonElement>(".plate-steps button")];
    expect(buttons.map((b) => b.textContent)).toEqual(all.map((c) => c.name));
    for (const b of buttons) {
      b.focus();
      b.click();
      expect(select.value).toBe(b.dataset["bits"]);
      expect(document.activeElement).toBe(b);
      expect(buttons.filter((x) => x.getAttribute("aria-pressed") === "true")).toEqual([b]);
    }
  });

  it("the spoken legend follows the key and types no digit", () => {
    const say = root.querySelector(".plate-say")!;
    for (const c of all) {
      selectKey(document, c.bits);
      expect(say.textContent).toBe(plateSay(c));
      expect(say.textContent).not.toMatch(/\d/);
    }
    const cpu = results.scale.anchors.find((a) => a.unit !== "GPU-years")!;
    selectKey(document, cpu.bits);
    expect(say.textContent).toBe(plateSay(undefined));
    expect(root.querySelectorAll('.plate-steps [aria-pressed="true"]').length).toBe(0);
  });
});

describe("SVG fallback marks", () => {
  it("a measured fractional total ends in a cut filled dot, never a dashed one", () => {
    const root = buildPage(document, window);
    const a = results.scale.anchors.find((x) => x.unit === "GPU-years" && !Number.isInteger(x.reported_total))!;
    const svg = [...root.querySelectorAll("#scale .dotrow")].find((r) => r.textContent?.includes(a.name))!.querySelector("svg.dots")!;
    expect(svg.querySelectorAll(".d-r").length).toBe(0);
    expect(svg.querySelectorAll(".d-m").length).toBe(Math.ceil(a.reported_total));
    expect(svg.querySelectorAll("circle[clip-path]").length).toBe(1);
  });
});
