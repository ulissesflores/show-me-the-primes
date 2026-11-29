// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Number formatting and binding. A number reaches the DOM only through `numberEl`, which
 * writes a `<data>` element carrying the source and path of the value; the parity tests
 * resolve that path again and compare. Text is set with `textContent`, never as HTML.
 */
import { at, type SourceName } from "../data/sources";

const FORMATS = {
  // Up to 3 significant digits, English grouping; keeps small and large values legible.
  sig3: new Intl.NumberFormat("en-US", { maximumSignificantDigits: 3 }),
  int: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }),
  sci: new Intl.NumberFormat("en-US", { notation: "scientific", maximumSignificantDigits: 3 }),
  usd: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumSignificantDigits: 3 }),
  // Key sizes inside names ("RSA-2048"): no grouping separator.
  plain: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0, useGrouping: false }),
  // Stored constants shown exactly as stored (1.923 stays 1.923).
  exact: new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 }),
  // Very large values in words: 1.05 trillion.
  words: new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "long", maximumSignificantDigits: 3 }),
} as const;

/**
 * Dollars in words. Intl's compact notation stops at trillion ("$24,700T"), so the two
 * steps above it are named here; below a quadrillion it is Intl's own long compact form.
 */
const BIG = [[1e18, "quintillion"], [1e15, "quadrillion"]] as const;
function usdWords(v: number): string {
  const unit = BIG.find(([n]) => Math.abs(v) >= n);
  return unit ? `$${FORMATS.sig3.format(v / unit[0])} ${unit[1]}` : `$${FORMATS.words.format(v)}`;
}

/** String formats: `text` shows the stored string as is; `hash` shows a digest as `first8…last4`. */
const TEXT_FORMATS = {
  text: (s: string): string => s,
  hash: (s: string): string => {
    if (!/^[0-9a-f]{64}$/.test(s)) throw new TypeError(`not a sha256 hex digest: ${s}`);
    return `${s.slice(0, 8)}…${s.slice(-4)}`;
  },
} as const;

export type Format = keyof typeof FORMATS | keyof typeof TEXT_FORMATS | "usdWords";

/** Format a finite number (or a string, for the string formats); anything else throws. */
export function format(value: unknown, how: Format): string {
  if (how === "text" || how === "hash") {
    if (typeof value !== "string" || value === "") throw new TypeError(`not a non-empty string: ${String(value)}`);
    return TEXT_FORMATS[how](value);
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`not a finite number: ${String(value)}`);
  }
  return how === "usdWords" ? usdWords(value) : FORMATS[how].format(value);
}

/** Create the bound `<data>` element for the value at `source:path`. */
export function numberEl(doc: Document, source: SourceName, path: string, how: Format): HTMLDataElement {
  const value = at(source, path);
  const el = doc.createElement("data");
  el.className = "num";
  el.value = String(value);
  el.dataset["src"] = `${source}:${path}`;
  el.dataset["fmt"] = how;
  el.textContent = format(value, how);
  return el;
}

/** Re-resolve every bound number in `root`; returns the mismatches (empty = parity). */
export function parityErrors(root: ParentNode): string[] {
  const errors: string[] = [];
  root.querySelectorAll<HTMLDataElement>("data.num").forEach((el) => {
    const [source, path] = (el.dataset["src"] ?? "").split(/:(.*)/s) as [SourceName, string];
    try {
      const value = at(source, path);
      const shown = format(value, el.dataset["fmt"] as Format);
      if (el.value !== String(value) || el.textContent !== shown) {
        errors.push(`${source}:${path} shows "${el.textContent}" (value ${el.value}), source says ${String(value)}`);
      }
    } catch (error) {
      errors.push(`${source}:${path}: ${(error as Error).message}`);
    }
  });
  return errors;
}
