// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// Parity of the browser verifier with the Python one, on the vectors both suites read.
import { describe, expect, it } from "vitest";
import vectors from "@data/test-vectors.json";
import adversarial from "@data/primality-adversarial.json";
import ladder from "@data/challenge-ladder.json";
import { InvalidInputError, LABEL_NOT, MAX_DIGITS, labelFor, verify } from "../src/lib/verify";
import { SMALL_PRIMES, check, isBpswPrime, millerRabin, strongLucas } from "../src/lib/primality";

describe("shared parity vectors (data/test-vectors.json)", () => {
  it("uses the same digit limit and NOT label as Python", () => {
    expect(MAX_DIGITS).toBe(vectors.max_digits);
    expect(LABEL_NOT).toBe(vectors.labels.other);
  });

  for (const v of vectors.vectors) {
    it(`${v.id}: ${v.description}`, () => {
      expect(verify(v.n, v.p)).toEqual(v.expected);
    });
  }

  for (const v of vectors.invalid) {
    it(`${v.id} is rejected as invalid input`, () => {
      expect(() => verify(v.n, v.p)).toThrow(InvalidInputError);
    });
  }
});

describe("adversarial primality vectors (data/primality-adversarial.json)", () => {
  for (const c of adversarial.composites) {
    it(`${c.kind} ${c.bits}-bit composite is rejected`, () => {
      expect(check(BigInt(c.n)).probable_prime).toBe(false);
    });
  }
  for (const c of adversarial.controls) {
    it(`${c.kind} ${c.bits}-bit control is accepted`, () => {
      expect(check(BigInt(c.n)).probable_prime).toBe(true);
    });
  }
  for (const c of adversarial.composites) {
    const bases = (c as { strong_to_bases?: number[] }).strong_to_bases;
    if (!bases) continue;
    it(`${c.kind} ${c.bits}-bit fools Miller-Rabin restricted to its ${bases.length} bases`, () => {
      expect(millerRabin(BigInt(c.n), bases.map(BigInt))).toBe(true);
    });
  }
});

describe("BPSW layer on its own (the 64-base layer must not mask it)", () => {
  for (const c of adversarial.composites) {
    it(`BPSW rejects the ${c.kind} ${c.bits}-bit composite`, () => {
      expect(isBpswPrime(BigInt(c.n))).toBe(false);
    });
  }
  for (const c of adversarial.controls) {
    it(`BPSW and strong Lucas accept the ${c.kind} ${c.bits}-bit prime`, () => {
      expect(isBpswPrime(BigInt(c.n))).toBe(true);
      expect(strongLucas(BigInt(c.n))).toBe(true);
    });
  }
  it("strong Lucas rejects the composites that fool base-2 Miller-Rabin", () => {
    const base2 = adversarial.composites.filter((c) => millerRabin(BigInt(c.n), [2n]));
    expect(base2.length).toBeGreaterThan(0);
    for (const c of base2) expect(strongLucas(BigInt(c.n))).toBe(false);
  });
  it("agrees with trial division on every odd number below 20000", () => {
    const isPrime = (n: number): boolean => {
      for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
      return n >= 2;
    };
    for (let n = 1; n < 20000; n += 2) expect(isBpswPrime(BigInt(n)), String(n)).toBe(isPrime(n));
    expect(SMALL_PRIMES.length).toBe(168);
  });
});

describe("labels", () => {
  it("every ladder rung gets its rung label and a one-digit change loses it", () => {
    for (const rung of ladder.rungs) {
      const n = BigInt(rung.n);
      expect(labelFor(n)).toBe(`Show Me the Primes ladder, rung ${rung.rung}`);
      expect(labelFor(n + 1n)).toBe(LABEL_NOT);
    }
  });

  it("rejects an input one digit over the limit before any arithmetic", () => {
    const giant = "9".repeat(MAX_DIGITS + 1);
    expect(() => verify(giant, "3")).toThrow(InvalidInputError);
  });
});
