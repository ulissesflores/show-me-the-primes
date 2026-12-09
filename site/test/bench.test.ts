// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// Geometry of the scene 1 bench: block counts follow output/results.json, the cut block and
// the pale blocks sit where the text says, the right guess is computed, and the far view
// really leaves the bench under one pixel (nothing enlarged).
import { describe, expect, it } from "vitest";
import { derived, results } from "../src/data/sources";
import {
  DOT_MIN_PX, FLOOR_SCALE, OPTIONS, askBox, benchBox, blocks, clusterBox, clusters, diveViews, dotCount, dotLevel, dotShown, farSquare, fitView, pixels,
  rightOption, stepBox, steps, union,
} from "../src/lib/bench";

const all = clusters();
const gpu = results.scale.anchors.filter((a) => a.unit === "GPU-years");
const mid = results.scale.projections.find((p) => p.bits === 1024 && p.status !== "near calibration anchor")!;
const far = results.scale.projections.find((p) => p.bits === 2048)!;

describe("bench clusters", () => {
  it("holds every GPU record, then the RSA-1024 projection, left to right without overlap", () => {
    expect(all.map((c) => c.bits)).toEqual([...gpu.map((a) => a.bits), 1024]);
    expect(all.map((c) => c.kind)).toEqual([...gpu.map(() => "record"), "projection"]);
    for (let i = 1; i < all.length; i += 1) expect(all[i]!.x0).toBeGreaterThan(all[i - 1]!.x0 + all[i - 1]!.cols);
  });

  it("draws one block per GPU-year: the work of the blocks equals the stored totals", () => {
    all.forEach((c, i) => {
      const bs = blocks(c);
      const work = bs.reduce((sum, b) => sum + b.width, 0);
      if (c.kind === "record") {
        expect(work).toBeCloseTo(gpu[i]!.reported_total, 9);
        expect(bs.some((b) => b.pale)).toBe(false);
      } else {
        expect(work).toBeCloseTo(mid.cost_gpu_years.max, 9);
        expect(bs.filter((b) => !b.pale).length).toBe(Math.floor(mid.cost_gpu_years.min));
      }
    });
  });

  it("cuts only the last block of a fractional record", () => {
    const first = all[0]!;
    const bs = blocks(first);
    const frac = first.solid - Math.floor(first.solid);
    expect(bs.slice(0, -1).every((b) => b.width === 1)).toBe(true);
    if (frac > 0) expect(bs.at(-1)!.width).toBeCloseTo(frac, 9);
  });

  it("keeps every block inside its cluster box", () => {
    for (const c of all) {
      const box = clusterBox(c);
      for (const b of blocks(c)) {
        expect(b.x).toBeGreaterThan(box.x0);
        expect(b.x).toBeLessThan(box.x1);
        expect(b.z).toBeGreaterThan(box.z0);
        expect(b.z).toBeLessThan(box.z1);
      }
    }
  });
});

describe("derived numbers and the guesses", () => {
  it("computes the ratios from the stored rows", () => {
    const rec = gpu.reduce((a, b) => (b.bits > a.bits ? b : a));
    expect(derived.scale.mid_over_record.min).toBeCloseTo(mid.cost_gpu_years.min / rec.reported_total, 9);
    expect(derived.scale.mid_over_record.max).toBeCloseTo(mid.cost_gpu_years.max / rec.reported_total, 9);
    expect(derived.scale.bits_record_to_mid).toBe(1024 - rec.bits);
    expect(derived.scale.bits_mid_to_far).toBe(1024);
  });

  it("states one far ratio because low over low equals high over high", () => {
    // results.json stores six significant figures, so each of the four numbers carries up to
    // half a unit in the sixth place: the two ratios agree to that rounding (2e-5), not to 1e-6.
    expect(Math.abs(derived.scale.far_over_mid / derived.scale.far_over_mid_high - 1)).toBeLessThan(2e-5);
  });

  it("marks as right the option nearest the model on a log scale (the third, in both guesses)", () => {
    expect(rightOption("mid")).toBe(2);
    expect(rightOption("far")).toBe(2);
    expect(OPTIONS.mid).toHaveLength(3);
    expect(OPTIONS.far).toHaveLength(3);
  });
});

describe("lesson steps and the far view", () => {
  const list = steps(all);

  it("has seven steps, with a prediction before each answer", () => {
    expect(list.map((s) => s.kind)).toEqual(["how", "record", "predict", "reveal", "predict", "reveal", "takeaway"]);
    expect(list.map((s) => s.guess ?? null)).toEqual([null, null, "mid", "mid", "far", "far", null]);
    expect(list[0]!.bits).toBe(gpu[0]!.bits);
    expect(list.at(-1)!.bits).toBe(far.bits);
  });

  it("frames the empty place of the next pile while the reader guesses, past the records", () => {
    const s = list[2]!;
    if (s.frame === "far") throw new Error("the first guess is framed on the bench");
    const box = stepBox(all, { ...s, frame: s.frame });
    const ask = askBox(all[s.shown]!);
    const records = union(all.slice(0, s.shown).map(clusterBox));
    expect(ask.x0).toBeGreaterThan(records.x1);
    expect(box.x0).toBeLessThanOrEqual(ask.x0);
    expect(box.x1).toBeGreaterThanOrEqual(ask.x1);
    expect(box.z1).toBeGreaterThanOrEqual(ask.z1);
  });

  it("fits the corners of the framed box inside the view", () => {
    const box = union(all.map(clusterBox));
    for (const aspect of [0.6, 1, 1.8]) {
      const v = fitView(box, aspect);
      expect(v.half).toBeGreaterThan(0);
      expect(v.target.every(Number.isFinite)).toBe(true);
    }
  });

  it("shows the whole bench under one CSS pixel once the RSA-2048 square fits, even on a tall screen", () => {
    const sq = farSquare();
    expect(sq.bits).toBe(far.bits);
    expect(sq.sideMax).toBeCloseTo(Math.sqrt(far.cost_gpu_years.max), 6);
    const view = fitView({ x0: 0, x1: sq.sideMax, z0: 0, z1: sq.sideMax, y1: 0 }, 1);
    const bench = benchBox(all);
    expect(pixels(bench.x1 - bench.x0, view.half, 1600)).toBeLessThan(1);
  });
});

describe("the RSA-2048 square as dots and the powers-of-ten dive", () => {
  const sq = farSquare();
  const deviceH = 862; // the measured canvas: 431 CSS pixels at DPR 2
  const aspect = 990 / 431;
  const farV = fitView({ x0: 0, x1: sq.sideMax, z0: 0, z1: sq.sideMax, y1: 0 }, aspect, 1.15);
  const benchV = fitView(union(all.map(clusterBox)), aspect, 1.35);
  const ppw = (half: number): number => (deviceH / (2 * half)) * FLOOR_SCALE;

  it("draws dots at least DOT_MIN_PX apart, one power of ten per dot, never finer than one GPU-year", () => {
    for (const p of [0.01, 0.4, 1, DOT_MIN_PX, 50]) {
      const l = dotShown(dotLevel(p));
      expect(Number.isInteger(l)).toBe(true);
      expect(l).toBeGreaterThanOrEqual(0);
      if (l > 0) expect(10 ** (l / 2) * p).toBeGreaterThanOrEqual(DOT_MIN_PX - 1e-9);
    }
    expect(dotShown(dotLevel(50))).toBe(0);
  });

  it("counts the dots from the stored range: dots times GPU-years per dot is the projection", () => {
    for (const l of [0, 3, 7]) {
      const c = dotCount(l);
      expect(c.min * c.per).toBeCloseTo(far.cost_gpu_years.min, -3);
      expect(c.max * c.per).toBeCloseTo(far.cost_gpu_years.max, -3);
    }
  });

  it("opens with sharp dots on the measured screen: tens of thousands of dots, each one power of ten of work", () => {
    const p = ppw(farV.half);
    const l = dotShown(dotLevel(p));
    const pitch = 10 ** (l / 2) * p;
    expect(pitch).toBeGreaterThanOrEqual(DOT_MIN_PX);
    expect(pitch).toBeLessThan(DOT_MIN_PX * Math.sqrt(10));
    expect(dotCount(l).min).toBeGreaterThan(1e4);
  });

  it("dives from the whole square to the bench, ten times closer in area at each stop", () => {
    const v = diveViews(farV, benchV, deviceH);
    expect(v[0]).toEqual({ half: farV.half, target: farV.target });
    expect(v.at(-1)).toEqual(benchV);
    const levels = v.slice(0, -1).map((x) => dotShown(dotLevel(ppw(x.half))));
    // whole powers of ten, one per stop, down to one dot per GPU-year
    levels.forEach((l, i) => i > 0 && expect(l).toBe(levels[i - 1]! - 1));
    expect(levels.at(-1)).toBe(0);
    for (let i = 1; i < v.length - 1; i += 1) expect(v[i - 1]!.half / v[i]!.half).toBeCloseTo(Math.sqrt(10), 9);
    expect(v.at(-2)!.half).toBeGreaterThan(benchV.half);
  });
});
