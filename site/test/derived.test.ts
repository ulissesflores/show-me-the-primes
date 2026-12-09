// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// The human-scale comparisons: every input is read off its locked fact, and the comparisons
// follow from output/results.json and those inputs alone.
import { describe, expect, it } from "vitest";
import { HUMAN_INPUTS, derived } from "../src/data/derived";
import { fact, results } from "../src/data/sources";

const far = results.scale.projections.find((p) => p.bits === 2048)!;
const digits = (s: string): string => s.replace(/[^0-9]/g, "");

describe("human-scale inputs", () => {
  it("each input's digits appear in its locked fact (value or quote)", () => {
    for (const [key, { value, fact: id }] of Object.entries(HUMAN_INPUTS)) {
      const f = fact(id);
      const text = digits(`${f.value} ${f.quote}`);
      // 13.787e9 -> 13787; 0.2677 -> 2677; 0.5e-3 -> 5 (inside "0.25 to 0.5 mm")
      const own = digits(String(value).replace(/e[-+]?\d+$/, "")).replace(/^0+|0+$/g, "");
      expect(text, key).toContain(own);
    }
  });

  it("the grain size sits inside the locked range for sand", () => {
    expect(HUMAN_INPUTS.grain_m.value).toBeGreaterThan(62.5e-6);
    expect(HUMAN_INPUTS.grain_m.value).toBeLessThan(2e-3);
  });
});

describe("human-scale comparisons", () => {
  const h = derived.human;
  it("one GPU takes tens of ages of the universe, low end below high end", () => {
    expect(h.universes.min).toBeCloseTo(far.cost_gpu_years.min / 13.787e9, 6);
    expect(h.universes.min).toBeLessThan(h.universes.max);
  });
  it("a million GPUs outlast our species, and the energy and money run to centuries", () => {
    expect(h.over_sapiens.min).toBeGreaterThan(1);
    expect(h.electricity_years.min).toBeGreaterThan(100);
    expect(h.gdp_years.min).toBeGreaterThan(100);
  });
  it("the queue of GPUs reaches past the Sun and the sand is a heap of cubic metres", () => {
    expect(h.queue_au.min).toBeGreaterThan(1);
    expect(h.sand_m3.min).toBeCloseTo(far.cost_gpu_years.min * 1.25e-10, 3);
  });
});
