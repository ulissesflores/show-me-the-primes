// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { at, fact, results } from "../src/data/sources";
import { format, numberEl, parityErrors } from "../src/lib/num";

describe("number binding", () => {
  it("binds a results.json value with its path and passes parity", () => {
    const el = numberEl(document, "results", "quantum.gap.required_physical_qubits", "int");
    document.body.append(el);
    expect(el.value).toBe(String(results.quantum.gap.required_physical_qubits));
    expect(parityErrors(document.body)).toEqual([]);
  });

  it("detects a number edited after rendering", () => {
    const el = numberEl(document, "results", "scale.projections.0.bits", "int");
    document.body.append(el);
    el.textContent = "896";
    expect(parityErrors(document.body).length).toBe(1);
  });

  it("refuses unknown paths and unknown fact ids instead of rendering", () => {
    expect(() => at("results", "scale.nope")).toThrow(/path not found/);
    expect(() => fact("no-such-fact")).toThrow(/unknown fact id/);
  });

  it("names dollars above a trillion in words, where Intl's compact form stops", () => {
    expect(format(2.47176e16, "usdWords")).toBe("US$ 24,7 quatrilhões");
    expect(format(4.70217e16, "usdWords")).toBe("US$ 47 quatrilhões");
    expect(format(2.12166e7, "usdWords")).toBe("US$ 21,2 milhões");
  });

  it("refuses non-numeric values", () => {
    expect(() => format("12", "int")).toThrow(TypeError);
    expect(() => format(Number.NaN, "sig3")).toThrow(TypeError);
  });
});
