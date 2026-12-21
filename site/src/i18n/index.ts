// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Languages of the page and the dictionary lookup. Brazilian Portuguese is the source dictionary
 * (`pt-BR/`); every other language is typed against it, so a missing or extra key is a compile
 * error, and `test/i18n.test.ts` checks the rest (placeholders, digits, untranslated text).
 *
 * Text reaches the page only through `t` (a plain string), `tf` (a string with `{name}` filled
 * from numbers or strings) and `rich` (a sentence with `{name}` slots that hold DOM nodes, such
 * as a bound number): the word order of a sentence belongs to its language, so a sentence is one
 * dictionary entry, never fragments glued in code.
 */
import type { Child } from "../lib/dom";
import { EN } from "./en";
import { HE } from "./he";
import { IT } from "./it";
import { ES } from "./es";
import { PT } from "./pt-BR";

export const LANGS = ["pt-BR", "en", "es", "it", "he"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "pt-BR";

/** Where each language lives on the site: the default at the root, the others in their own folder. */
export const PATHS: Readonly<Record<Lang, string>> = { "pt-BR": "/", en: "/en/", es: "/es/", it: "/it/", he: "/he/" };
export const DIRS: Readonly<Record<Lang, "ltr" | "rtl">> = { "pt-BR": "ltr", en: "ltr", es: "ltr", it: "ltr", he: "rtl" };
/** Each language named in itself (never translated: a reader must find their own). */
export const NATIVE_NAMES: Readonly<Record<Lang, string>> = { "pt-BR": "Português", en: "English", es: "Español", it: "Italiano", he: "עברית" };
/** Short form shown in the language switch. */
export const CODES: Readonly<Record<Lang, string>> = { "pt-BR": "PT", en: "EN", es: "ES", it: "IT", he: "עב" };
/** Open Graph locale of each language. */
export const OG_LOCALES: Readonly<Record<Lang, string>> = { "pt-BR": "pt_BR", en: "en_US", es: "es_ES", it: "it_IT", he: "he_IL" };
/** The one address of the site; canonical, hreflang, sitemap and structured data are built from it. */
export const ORIGIN = "https://showmetheprimes.com";
export const absoluteUrl = (lang: Lang): string => `${ORIGIN}${PATHS[lang]}`;

export type Key = keyof typeof PT;
export type Dictionary = Readonly<Record<Key, string>>;
export const DICTIONARIES: Readonly<Record<Lang, Dictionary>> = { "pt-BR": PT, en: EN, es: ES, it: IT, he: HE };

let active: Lang = DEFAULT_LANG;

/** Choose the language every later lookup uses (the page reads it from `<html lang>` once). */
export function setLang(lang: Lang): void {
  active = lang;
}
export const currentLang = (): Lang => active;

/** The language named by an `<html lang>` value; anything unknown is the default. */
export function langFrom(value: string | null | undefined): Lang {
  return LANGS.find((l) => l === value) ?? DEFAULT_LANG;
}

/** A dictionary entry as it is written. */
export const t = (key: Key): string => DICTIONARIES[active][key];

const SLOT = /\{([A-Za-z0-9]+)\}/g;

/** A dictionary entry with its `{name}` placeholders replaced; a placeholder without a value throws. */
export function tf(key: Key, values: Readonly<Record<string, string | number>> = {}): string {
  return t(key).replace(SLOT, (_, name: string) => {
    const v = values[name];
    if (v === undefined) throw new Error(`${key}: no value for {${name}}`);
    return String(v);
  });
}

export type Slot = Child | (() => Child);

/**
 * A sentence whose `{name}` placeholders are nodes (a bound number, a link, a formula). Pass a
 * function when the same placeholder appears twice in the entry: a node can sit in one place only.
 */
export function rich(key: Key, slots: Readonly<Record<string, Slot>> = {}): Child[] {
  const out: Child[] = [];
  let last = 0;
  const text = t(key);
  for (const m of text.matchAll(SLOT)) {
    const name = m[1] ?? "";
    const slot = slots[name];
    if (slot === undefined) throw new Error(`${key}: no slot for {${name}}`);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(typeof slot === "function" ? slot() : slot);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** `one` for a count the language says in the singular, `other` for the rest; entries come in `.one` and `.other`. */
export function pluralForm(n: number): "one" | "other" {
  return new Intl.PluralRules(active).select(n) === "one" ? "one" : "other";
}
