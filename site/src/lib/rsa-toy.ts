// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Textbook RSA with toy primes, for the "how RSA works" interlude. Nothing here touches the
 * sealed data: every number is computed in the browser from the two primes the reader picks.
 * Products stay below 2^53 (n < 3600, so any product of two residues is < 13 million), which
 * lets plain numbers stand in for BigInt.
 */

/** The primes the reader may pick: large enough that the clock has room, small enough to draw. */
export const TOY_PRIMES: readonly number[] = [17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];

/** Messages are capital letters, encoded by their character code (A = 65), as a computer stores them. */
export const LETTERS: readonly string[] = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

/** Exponents tried in order; 17 first, as in the classic textbook example. */
const E_CANDIDATES: readonly number[] = [17, 5, 7, 11, 13, 3, ...Array.from({ length: 21 }, (_, i) => 19 + 2 * i)];

export function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}

/** Inverse of a modulo m (extended Euclid); throws when there is none. */
export function modInverse(a: number, m: number): number {
  let [r0, r1, t0, t1] = [m, a % m, 0, 1];
  while (r1) {
    const k = Math.floor(r0 / r1);
    [r0, r1, t0, t1] = [r1, r0 - k * r1, t1, t0 - k * t1];
  }
  if (r0 !== 1) throw new Error(`${a} has no inverse modulo ${m}`);
  return ((t0 % m) + m) % m;
}

export interface Hop {
  /** "square" squares the running value; "multiply" multiplies it by the base. */
  readonly op: "square" | "multiply";
  readonly value: number;
}

/**
 * base^exp mod n by left-to-right square-and-multiply, keeping every intermediate value:
 * these are the jumps the clock draws. The first square of the leading 1 bit is skipped
 * (it would square 1), so the walk starts at the base itself.
 */
export function modPowHops(base: number, exp: number, n: number): { result: number; hops: Hop[] } {
  const bits = exp.toString(2);
  let value = base % n;
  const hops: Hop[] = [];
  for (const bit of bits.slice(1)) {
    value = (value * value) % n;
    hops.push({ op: "square", value });
    if (bit === "1") {
      value = (value * base) % n;
      hops.push({ op: "multiply", value });
    }
  }
  return { result: value, hops };
}

export function modPow(base: number, exp: number, n: number): number {
  return modPowHops(base, exp, n).result;
}

export interface ToyKey {
  readonly p: number;
  readonly q: number;
  readonly n: number;
  readonly phi: number;
  readonly e: number;
  readonly d: number;
  /** Letters that this key leaves unchanged (textbook RSA has such fixed points; padding hides them). */
  readonly fixed: readonly string[];
}

function fixedLetters(e: number, n: number): string[] {
  return LETTERS.filter((l) => modPow(l.charCodeAt(0), e, n) === l.charCodeAt(0));
}

/**
 * The key for two distinct toy primes. e is the first candidate that is coprime to phi, differs
 * from its own inverse (else locking and unlocking would look the same) and leaves the fewest
 * letters unchanged; with these primes that is at most two letters, and none for most pairs.
 */
export function makeKey(p: number, q: number): ToyKey {
  if (p === q) throw new Error("the two primes must differ");
  if (!TOY_PRIMES.includes(p) || !TOY_PRIMES.includes(q)) throw new Error("not a toy prime");
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  let best: ToyKey | null = null;
  for (const e of E_CANDIDATES) {
    if (e >= phi || gcd(e, phi) !== 1) continue;
    const d = modInverse(e, phi);
    if (d === e) continue;
    const fixed = fixedLetters(e, n);
    if (!best || fixed.length < best.fixed.length) best = { p, q, n, phi, e, d, fixed };
    if (fixed.length === 0) break;
  }
  if (!best) throw new Error(`no exponent for ${p} and ${q}`);
  return best;
}

export interface Trial {
  readonly divisor: number;
  readonly remainder: number;
}

/** What an attacker who sees only n does first: try each prime in turn until one divides n. */
export function trialDivision(n: number): Trial[] {
  const tries: Trial[] = [];
  for (let k = 2; k * k <= n; k++) {
    if (!isPrime(k)) continue;
    tries.push({ divisor: k, remainder: n % k });
    if (n % k === 0) break;
  }
  return tries;
}

export function isPrime(k: number): boolean {
  if (k < 2) return false;
  for (let i = 2; i * i <= k; i++) if (k % i === 0) return false;
  return true;
}
