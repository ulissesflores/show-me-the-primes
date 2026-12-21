// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// The five dictionaries say the same thing: same keys, same placeholders, same digits, nothing
// left in Portuguese, Hebrew in Hebrew, and the number words and money say the same value.
import { afterEach, describe, expect, it } from "vitest";
import { DICTIONARIES, LANGS, setLang, type Dictionary, type Key } from "../src/i18n";
import { format } from "../src/lib/num";

const PT = DICTIONARIES["pt-BR"];
const KEYS = Object.keys(PT) as Key[];
const OTHERS = LANGS.filter((l) => l !== "pt-BR");

const slots = (s: string): string[] => [...s.matchAll(/\{([A-Za-z0-9]+)\}/g)].map((m) => m[1] ?? "").sort();
const digits = (s: string): string[] => (s.replace(/\{[A-Za-z0-9]+\}/g, "").match(/\d+/g) ?? []).sort();
/** Words of four letters or more once placeholders are gone: what makes an entry "text" rather than a symbol or a name. */
const words = (s: string): string[] => s.replace(/\{[A-Za-z0-9]+\}/g, "").match(/\p{L}{4,}/gu) ?? [];

/** Entries that may read the same as the Portuguese one ("{name} · {bits} bits": a unit the two languages share), per language. */
const UNIT_ENTRIES = ["frame.keyOption", "verify.example.option"];
const SAME_AS_PT: Readonly<Record<string, readonly string[]>> = { en: UNIT_ENTRIES, es: UNIT_ENTRIES, it: UNIT_ENTRIES, he: UNIT_ENTRIES };

describe("dictionaries", () => {
  it("has a few hundred entries in the source language", () => {
    expect(KEYS.length).toBeGreaterThan(300);
  });

  for (const lang of OTHERS) {
    const dict: Dictionary = DICTIONARIES[lang];

    it(`${lang}: has exactly the keys of pt-BR`, () => {
      expect(Object.keys(dict).sort()).toEqual([...KEYS].sort());
    });

    it(`${lang}: every entry keeps its placeholders`, () => {
      const bad = KEYS.filter((k) => slots(dict[k]).join() !== slots(PT[k]).join());
      expect(bad.map((k) => `${k}: ${PT[k]} | ${dict[k]}`)).toEqual([]);
    });

    it(`${lang}: every entry keeps its digits (numbers are identical across languages)`, () => {
      const bad = KEYS.filter((k) => digits(dict[k]).join() !== digits(PT[k]).join());
      expect(bad.map((k) => `${k}: ${PT[k]} | ${dict[k]}`)).toEqual([]);
    });

    it(`${lang}: no entry is empty and none is left in Portuguese`, () => {
      expect(KEYS.filter((k) => dict[k].trim() === "")).toEqual([]);
      // A single word may be a cognate ("Registro", "Fonte", "Bits"); a phrase left identical is a missed translation.
      const phrase = (k: Key): boolean => PT[k].replace(/\{[A-Za-z0-9]+\}/g, "").trim().split(/\s+/).length > 1;
      const same = KEYS.filter((k) => dict[k] === PT[k] && words(PT[k]).length > 0 && phrase(k) && !(SAME_AS_PT[lang] ?? []).includes(k));
      expect(same).toEqual([]);
    });

    it(`${lang}: no stray space at the ends of an entry`, () => {
      expect(KEYS.filter((k) => dict[k] !== dict[k].trim() && PT[k] === PT[k].trim())).toEqual([]);
    });
  }

  it("he: the text is Hebrew", () => {
    const he = DICTIONARIES["he"];
    const latinOnly = KEYS.filter((k) => words(he[k]).length > 0 && !/[\u0590-\u05FF]/.test(he[k]) && k !== "site.noscript");
    expect(latinOnly).toEqual([]);
  });

  it("only he uses Hebrew letters; en, it and he carry no Portuguese-only letters", () => {
    for (const lang of ["en", "es", "it"] as const) {
      const d = DICTIONARIES[lang];
      expect(KEYS.filter((k) => /[\u0590-\u05FF]/.test(d[k])), lang).toEqual([]);
    }
    for (const lang of ["en", "it", "he"] as const) {
      const d = DICTIONARIES[lang];
      expect(KEYS.filter((k) => /[ãõç]/i.test(d[k])), lang).toEqual([]);
    }
  });
});

describe("numbers in words", () => {
  afterEach(() => setLang("pt-BR"));
  // The same quantities in every language. Spanish and Italian use the long scale (a "billón" is 10^12).
  const CASES: readonly [string, number, "words" | "usdWords", Record<string, string>][] = [
    ["a billion-ish ratio", 1165011208.6566172, "words",
      { "pt-BR": "1,17 bilhão", en: "1.17 billion", es: "1,17 mil millones", it: "1,17 miliardi", he: "1.17 מיליארד" }],
    ["a trillion-ish cost", 1048220000000, "words",
      { "pt-BR": "1,05 trilhão", en: "1.05 trillion", es: "1,05 billones", it: "1,05 bilioni", he: "1.05 טריליון" }],
    ["a million-ish count", 1221890, "words",
      { "pt-BR": "1,22 milhão", en: "1.22 million", es: "1,22 millones", it: "1,22 milioni", he: "1.22 מיליון" }],
    ["thousands", 105000, "words",
      { "pt-BR": "105 mil", en: "105 thousand", es: "105 mil", it: "105 mila", he: "105 אלף" }],
    ["quadrillions of dollars", 2.47176e16, "usdWords",
      { "pt-BR": "US$ 24,7 quatrilhões", en: "$24.7 quadrillion", es: "24,7 mil billones de dólares estadounidenses", it: "24,7 biliardi di dollari statunitensi", he: "24.7 קוודריליון דולר אמריקאי" }],
    ["millions of dollars", 2.12166e7, "usdWords",
      { "pt-BR": "US$ 21,2 milhões", en: "$21.2 million", es: "21,2 millones de dólares estadounidenses", it: "21,2 milioni di dollari statunitensi", he: "21.2 מיליון דולר אמריקאי" }],
    ["a quintillion", 3e18, "words",
      { "pt-BR": "3 quintilhões", en: "3 quintillion", es: "3 trillones", it: "3 trilioni", he: "3 קווינטיליון" }],
  ];
  for (const [what, value, how, expected] of CASES) {
    for (const lang of LANGS) {
      it(`${what} in ${lang}`, () => {
        setLang(lang);
        expect(format(value, how)).toBe(expected[lang]);
      });
    }
  }

  it("groups digits the way each language does", () => {
    const sig3 = (lang: (typeof LANGS)[number], v: number): string => (setLang(lang), format(v, "sig3"));
    expect(sig3("pt-BR", 13.5)).toBe("13,5");
    expect(sig3("en", 13.5)).toBe("13.5");
    expect(sig3("pt-BR", 1048.83)).toBe("1.050");
    expect(sig3("en", 1048.83)).toBe("1,050");
    expect(sig3("it", 12345)).toBe("12.300");
    expect(sig3("he", 12345)).toBe("12,300");
  });
});
