// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Number formatting and binding. A number reaches the DOM only through `numberEl`, which
 * writes a `<data>` element carrying the source and path of the value; the parity tests
 * resolve that path again and compare. Text is set with `textContent`, never as HTML.
 */
import { at, type SourceName } from "../data/sources";
import { currentLang, t, tf, type Key, type Lang } from "../i18n";

/** Intl locale of each page language (Spanish is Spain's, which does not group four digits: 1050). */
const LOCALES: Readonly<Record<Lang, string>> = { "pt-BR": "pt-BR", en: "en", es: "es", it: "it", he: "he" };

function formatsFor(locale: string) {
  return {
    // Up to 3 significant digits with the language's own grouping (pt 1.050; 13,5 / en 1,050; 13.5).
    sig3: new Intl.NumberFormat(locale, { maximumSignificantDigits: 3 }),
    int: new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
    sci: new Intl.NumberFormat(locale, { notation: "scientific", maximumSignificantDigits: 3 }),
    usd: new Intl.NumberFormat(locale, { style: "currency", currency: "USD", notation: "compact", maximumSignificantDigits: 3 }),
    // Key sizes inside names ("RSA-2048"): no grouping separator.
    plain: new Intl.NumberFormat(locale, { maximumFractionDigits: 0, useGrouping: false }),
    // Stored constants shown exactly as stored (1.923 stays 1.923).
    exact: new Intl.NumberFormat(locale, { maximumFractionDigits: 20 }),
  } as const;
}

const cache = new Map<Lang, ReturnType<typeof formatsFor>>();
/** The number formats of the active language, built once per language. */
function FORMATS(): ReturnType<typeof formatsFor> {
  const lang = currentLang();
  let f = cache.get(lang);
  if (!f) cache.set(lang, (f = formatsFor(LOCALES[lang])));
  return f;
}

/**
 * Powers of ten the page says in words, largest first. Each language names them in its own
 * dictionary (`num.scale.<id>.one|other`); Spanish and Italian use the long scale, so their
 * "billón" and "bilione" are 10^12, the trillion of English.
 */
const SCALES = [[1e18, "qi"], [1e15, "q"], [1e12, "t"], [1e9, "b"], [1e6, "m"], [1e3, "k"]] as const;

/**
 * A large value in words ("1,05 trilhão", "13 thousand"): three significant digits, then the
 * name of the power of ten, in the singular where the language says it so. Intl's own compact
 * notation stops at trillions and names the long scale differently from language to language.
 */
function words(v: number): string {
  const plain = FORMATS().sig3;
  let i = SCALES.findIndex(([size]) => Math.abs(v) >= size);
  if (i < 0) return plain.format(v);
  const sig = (x: number): number => Number(x.toPrecision(3));
  // 999 600 rounds to 1000 thousand: say it with the next power of ten up.
  if (i > 0 && Math.abs(sig(v / SCALES[i]![0])) >= 1000) i -= 1;
  const [size, id] = SCALES[i]!;
  const k = sig(v / size);
  const form = new Intl.PluralRules(LOCALES[currentLang()]).select(Math.abs(k)) === "one" ? "one" : "other";
  return `${plain.format(k)} ${t(`num.scale.${id}.${form}` as Key)}`;
}

/** Dollars in words ("US$ 21,2 milhões"); each language puts the currency where it belongs. */
function usdWords(v: number): string {
  return tf(Math.abs(v) >= 1e6 ? "num.usd.scaled" : "num.usd.plain", { n: words(v) });
}

/** String formats: `text` shows the stored string as is; `hash` shows a digest as `first8…last4`. */
const TEXT_FORMATS = {
  text: (s: string): string => s,
  hash: (s: string): string => {
    if (!/^[0-9a-f]{64}$/.test(s)) throw new TypeError(`not a sha256 hex digest: ${s}`);
    return `${s.slice(0, 8)}…${s.slice(-4)}`;
  },
} as const;

export type Format = keyof ReturnType<typeof formatsFor> | keyof typeof TEXT_FORMATS | "words" | "usdWords";

/** Format a finite number (or a string, for the string formats); anything else throws. */
export function format(value: unknown, how: Format): string {
  if (how === "text" || how === "hash") {
    if (typeof value !== "string" || value === "") throw new TypeError(`not a non-empty string: ${String(value)}`);
    return TEXT_FORMATS[how](value);
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`not a finite number: ${String(value)}`);
  }
  if (how === "usdWords") return usdWords(value);
  if (how === "words") return words(value);
  return FORMATS()[how].format(value);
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
