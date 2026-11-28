// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Verify a claimed factorization N = p * q and label N honestly; port of
 * `src/twoprimes/verify.py`. The three labels are mutually exclusive: a canonical RSA
 * challenge number, a rung of the Show Me the Primes ladder, or neither. The tables are
 * imported from the repository's `data/` directory at build time, never copied.
 */

import challenges from "@data/challenges.json";
import ladder from "@data/challenge-ladder.json";
import { check, type PrimalityResult } from "./primality";

export const MAX_DIGITS = 2000;
export const LABEL_NOT = "NOT an RSA challenge number / NOT a ladder rung";

/** Raised when an input is not a plain decimal number of acceptable size. */
export class InvalidInputError extends Error {
  override name = "InvalidInputError";
}

/** JSON shape shared with `VerifyResult.to_dict()` in Python. */
export interface VerifyResult {
  readonly ok: boolean;
  readonly q: string | null;
  readonly label: string;
  readonly primality: { readonly p: PrimalityResult; readonly q: PrimalityResult } | null;
}

function buildLabels(): ReadonlyMap<string, string> {
  const labels = new Map<string, string>();
  for (const entry of challenges.challenges) labels.set(BigInt(entry.n).toString(), entry.name);
  for (const rung of ladder.rungs) {
    const key = BigInt(rung.n).toString();
    if (labels.has(key)) throw new Error("a ladder rung coincides with a challenge number");
    labels.set(key, `Show Me the Primes ladder, rung ${rung.rung}`);
  }
  return labels;
}

const LABELS = buildLabels();

/** Parse a decimal string; anything but the digits 0-9 (signs, spaces, empty) is rejected. */
export function parseNumber(text: string, what: string): bigint {
  if (!/^[0-9]+$/.test(text)) throw new InvalidInputError(`${what} must contain only the digits 0-9`);
  if (text.length > MAX_DIGITS) throw new InvalidInputError(`${what} has more than ${MAX_DIGITS} digits`);
  return BigInt(text);
}

/** Exclusive label of N: `RSA-<k>`, `Show Me the Primes ladder, rung <k>` or `LABEL_NOT`. */
export function labelFor(n: bigint): string {
  return LABELS.get(n.toString()) ?? LABEL_NOT;
}

/** Verify that p divides N and that p and N / p are probable primes. */
export function verify(nText: string, pText: string): VerifyResult {
  const n = parseNumber(nText, "N");
  const p = parseNumber(pText, "p");
  const label = labelFor(n);
  if (p < 2n || p >= n || n % p !== 0n) return { ok: false, q: null, label, primality: null };
  const q = n / p;
  const primality = { p: check(p), q: check(q) };
  return { ok: primality.p.probable_prime && primality.q.probable_prime, q: q.toString(), label, primality };
}
