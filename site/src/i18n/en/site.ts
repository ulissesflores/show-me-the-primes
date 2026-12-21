// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptSite } from "../pt-BR/site";

/** en text: the document head, number words and the language switch. */
export const enSite: Readonly<Record<keyof typeof ptSite, string>> = {
  "site.title": "Show Me the Primes: how hard is it really to break RSA?",
  "site.description": "Sourced orders of magnitude for factoring RSA, an in-browser checker for claimed factors, a dated register of panics and the official migration deadlines.",
  "site.skip": "Skip to content",
  "site.boot": "Loading the scenes. Every research number on this page comes from the repository's frozen results or from the recorded sources; the interactive examples are computed in your browser.",
  "site.noscript": "This page needs JavaScript to build its scenes and check the numbers in your browser. The data and the code are in the repository: https://github.com/ulissesflores/show-me-the-primes",
  "site.cardAlt": "Show Me the Primes: how hard is it really to break RSA? Sourced numbers, a checker and the official deadlines.",
  "site.langLabel": "Language",
  "num.scale.k.one": "thousand",
  "num.scale.k.other": "thousand",
  "num.scale.m.one": "million",
  "num.scale.m.other": "million",
  "num.scale.b.one": "billion",
  "num.scale.b.other": "billion",
  "num.scale.t.one": "trillion",
  "num.scale.t.other": "trillion",
  "num.scale.q.one": "quadrillion",
  "num.scale.q.other": "quadrillion",
  "num.scale.qi.one": "quintillion",
  "num.scale.qi.other": "quintillion",
  "num.usd.scaled": "${n}",
  "num.usd.plain": "${n}",
};
