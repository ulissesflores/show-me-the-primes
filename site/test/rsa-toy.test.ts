// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// The toy RSA of the interlude, checked over every pair of primes and every letter the page offers.
import { describe, expect, it } from "vitest";
import { LETTERS, TOY_PRIMES, gcd, isPrime, makeKey, modInverse, modPow, modPowHops, trialDivision } from "../src/lib/rsa-toy";

const PAIRS = TOY_PRIMES.flatMap((p, i) => TOY_PRIMES.slice(i + 1).map((q) => [p, q] as const));

describe("toy RSA", () => {
  it("offers only primes", () => {
    expect(TOY_PRIMES.every(isPrime)).toBe(true);
  });

  it("reproduces the textbook example (61, 53)", () => {
    const k = makeKey(61, 53);
    expect([k.n, k.phi, k.e, k.d]).toEqual([3233, 3120, 17, 2753]);
    expect(modPow(65, 17, 3233)).toBe(2790);
    expect(modPow(2790, 2753, 3233)).toBe(65);
  });

  it("for every pair: e is coprime to phi, d inverts e, and every letter makes the round trip", () => {
    for (const [p, q] of PAIRS) {
      const k = makeKey(p, q);
      expect(gcd(k.e, k.phi), `${p}x${q}`).toBe(1);
      expect((k.e * k.d) % k.phi).toBe(1);
      expect(k.d).not.toBe(k.e);
      for (const l of LETTERS) {
        const m = l.charCodeAt(0);
        expect(modPow(modPow(m, k.e, k.n), k.d, k.n), `${p}x${q} ${l}`).toBe(m);
      }
    }
  });

  it("fixed points are rare and declared: at most two letters per key, and only they lock to themselves", () => {
    let pairsWithFixed = 0;
    for (const [p, q] of PAIRS) {
      const k = makeKey(p, q);
      expect(k.fixed.length).toBeLessThanOrEqual(2);
      if (k.fixed.length) pairsWithFixed++;
      for (const l of LETTERS) {
        const m = l.charCodeAt(0);
        expect(modPow(m, k.e, k.n) === m).toBe(k.fixed.includes(l));
      }
    }
    expect(pairsWithFixed).toBeLessThanOrEqual(5);
    expect(makeKey(61, 53).fixed).toEqual([]);
  });

  it("square-and-multiply hops end on the result and follow the bits of the exponent", () => {
    const { result, hops } = modPowHops(65, 17, 3233); // 17 = 10001b: four squares, one multiply
    expect(hops.map((h) => h.op)).toEqual(["square", "square", "square", "square", "multiply"]);
    expect(hops.at(-1)?.value).toBe(result);
    for (const [p, q] of PAIRS) {
      const k = makeKey(p, q);
      expect(modPowHops(70, k.d, k.n).result).toBe(modPow(70, k.d, k.n));
    }
  });

  it("modInverse refuses a non-invertible value, and makeKey refuses equal or non-toy primes", () => {
    expect(() => modInverse(6, 9)).toThrow();
    expect(() => makeKey(61, 61)).toThrow();
    expect(() => makeKey(61, 51)).toThrow();
  });

  it("trial division tries primes in order and stops at the smaller factor", () => {
    for (const [p, q] of PAIRS) {
      const tries = trialDivision(p * q);
      expect(tries.at(-1)).toEqual({ divisor: Math.min(p, q), remainder: 0 });
      expect(tries.slice(0, -1).every((t) => t.remainder !== 0 && isPrime(t.divisor))).toBe(true);
    }
    expect(trialDivision(3233).length).toBe(16); // the primes 2..53
  });
});
