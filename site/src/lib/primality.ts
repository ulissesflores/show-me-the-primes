// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Layered probable-prime check, a line-by-line port of `src/twoprimes/primality.py`.
 *
 * Layer 1 is Miller-Rabin with the first 64 primes as bases; layer 2 is Baillie-PSW
 * (trial division, strong base-2 Miller-Rabin, strong Lucas with Selfridge method A).
 * The verdict is probable-prime evidence, never a proof. Parity with the Python module is
 * enforced by `test/parity.test.ts` on the shared vectors in `data/`.
 */

export const PROBABLE_PRIME_LABEL = "probable prime (BPSW + 64-base Miller-Rabin)";
export const COMPOSITE_LABEL = "composite (failed a primality layer)";
export const LAYER_MR64 = "miller-rabin-64";
export const LAYER_BPSW = "bpsw";

/** Outcome of the layered check; `layers` lists the layers that ran, in order. */
export interface PrimalityResult {
  readonly probable_prime: boolean;
  readonly layers: readonly string[];
  readonly label: string;
}

/** Non-negative remainder (Python `%` semantics; BigInt `%` keeps the dividend's sign). */
function mod(a: bigint, n: bigint): bigint {
  const r = a % n;
  return r < 0n ? r + n : r;
}

/** Modular exponentiation by right-to-left binary powering. */
export function modPow(base: bigint, exponent: bigint, n: bigint): bigint {
  let result = 1n % n;
  let b = mod(base, n);
  let e = exponent;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % n;
    b = (b * b) % n;
    e >>= 1n;
  }
  return result;
}

/** Integer square root (floor) by Newton's method; `n` must be non-negative. */
export function isqrt(n: bigint): bigint {
  if (n < 0n) throw new RangeError("isqrt of a negative number");
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

function sieve(limit: number): bigint[] {
  const flags = new Uint8Array(limit).fill(1);
  flags[0] = 0;
  flags[1] = 0;
  for (let i = 2; i * i < limit; i++) {
    if (flags[i]) for (let j = i * i; j < limit; j += i) flags[j] = 0;
  }
  const primes: bigint[] = [];
  flags.forEach((f, i) => {
    if (f) primes.push(BigInt(i));
  });
  return primes;
}

export const SMALL_PRIMES: readonly bigint[] = sieve(1000);
export const FIRST_64_PRIMES: readonly bigint[] = SMALL_PRIMES.slice(0, 64);

/** Strong probable-prime test for fixed bases; a base that is a multiple of `n` is skipped. */
export function millerRabin(n: bigint, bases: Iterable<bigint>): boolean {
  if (n < 2n) return false;
  if (n < 4n) return true;
  if (n % 2n === 0n) return false;
  let d = n - 1n;
  let s = 0;
  while (d % 2n === 0n) {
    d /= 2n;
    s += 1;
  }
  outer: for (const a of bases) {
    if (a % n === 0n) continue;
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let i = 0; i < s - 1; i++) {
      x = (x * x) % n;
      if (x === n - 1n) continue outer;
    }
    return false;
  }
  return true;
}

export function isProbablePrimeMr64(n: bigint): boolean {
  return millerRabin(n, FIRST_64_PRIMES);
}

/** Jacobi symbol (a/n) for odd positive n. */
function jacobi(a0: bigint, n0: bigint): number {
  let a = mod(a0, n0);
  let n = n0;
  let result = 1;
  while (a !== 0n) {
    while (a % 2n === 0n) {
      a /= 2n;
      const r = n % 8n;
      if (r === 3n || r === 5n) result = -result;
    }
    [a, n] = [n, a];
    if (a % 4n === 3n && n % 4n === 3n) result = -result;
    a = mod(a, n);
  }
  return n === 1n ? result : 0;
}

/** First D in 5, -7, 9, -11, ... with (D/n) = -1, or null when a candidate exposes a factor. */
function selfridgeD(n: bigint): bigint | null {
  let d = 5n;
  for (;;) {
    const j = jacobi(d, n);
    if (j === -1) return d;
    if (j === 0 && (d < 0n ? -d : d) !== n) return null;
    d = d > 0n ? -(d + 2n) : -d + 2n;
  }
}

/** Strong Lucas probable-prime test with P = 1, Q = (1 - D) / 4. */
export function strongLucas(n: bigint): boolean {
  if (n < 2n) return false;
  if (n === 2n) return true;
  if (n % 2n === 0n) return false;
  if (SMALL_PRIMES.includes(n)) return true;
  const root = isqrt(n);
  if (root * root === n) return false;
  const dParam = selfridgeD(n);
  if (dParam === null) return false;
  const pParam = 1n;
  const qParam = (1n - dParam) / 4n; // exact: D is 1 mod 4
  const halve = (x: bigint): bigint => (x % 2n === 0n ? x / 2n : (x + n) / 2n);
  let exponent = n + 1n;
  let s = 0;
  while (exponent % 2n === 0n) {
    exponent /= 2n;
    s += 1;
  }
  let u = 1n;
  let v = mod(pParam, n);
  let qk = mod(qParam, n);
  for (const bit of exponent.toString(2).slice(1)) {
    [u, v] = [(u * v) % n, mod(v * v - 2n * qk, n)];
    qk = (qk * qk) % n;
    if (bit === "1") {
      [u, v] = [halve(mod(pParam * u + v, n)), halve(mod(dParam * u + pParam * v, n))];
      qk = mod(qk * qParam, n);
    }
  }
  if (u === 0n || v === 0n) return true;
  for (let i = 0; i < s - 1; i++) {
    v = mod(v * v - 2n * qk, n);
    qk = (qk * qk) % n;
    if (v === 0n) return true;
  }
  return false;
}

export function isBpswPrime(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of SMALL_PRIMES) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  const root = isqrt(n);
  if (root * root === n) return false;
  return millerRabin(n, [2n]) && strongLucas(n);
}

/** Run the 64-base Miller-Rabin layer, then the BPSW layer. */
export function check(n: bigint): PrimalityResult {
  if (n < 2n) return { probable_prime: false, layers: [], label: COMPOSITE_LABEL };
  if (!isProbablePrimeMr64(n)) {
    return { probable_prime: false, layers: [LAYER_MR64], label: COMPOSITE_LABEL };
  }
  if (!isBpswPrime(n)) {
    return { probable_prime: false, layers: [LAYER_MR64, LAYER_BPSW], label: COMPOSITE_LABEL };
  }
  return { probable_prime: true, layers: [LAYER_MR64, LAYER_BPSW], label: PROBABLE_PRIME_LABEL };
}
