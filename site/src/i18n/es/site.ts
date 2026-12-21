// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptSite } from "../pt-BR/site";

/** es text: the document head, number words and the language switch. */
export const esSite: Readonly<Record<keyof typeof ptSite, string>> = {
  "site.title": "Show Me the Primes: ¿qué tan difícil es realmente romper el RSA?",
  "site.description": "Órdenes de magnitud del coste de factorizar el RSA, con sus fuentes, un verificador de supuestos factores en el navegador, un registro de alarmas con sus fechas y los plazos oficiales de migración.",
  "site.skip": "Saltar al contenido",
  "site.boot": "Cargando las escenas. Cada cifra de esta página que procede de la investigación se ha tomado de los resultados congelados del repositorio o de las fuentes registradas. Los ejemplos interactivos se calculan en el navegador.",
  "site.noscript": "Esta página necesita JavaScript para montar las escenas y comprobar los números en tu navegador. Los datos y el código están en el repositorio: https://github.com/ulissesflores/show-me-the-primes",
  "site.cardAlt": "Show Me the Primes: ¿qué tan difícil es realmente romper el RSA? Cifras con sus fuentes, un verificador y los plazos oficiales.",
  "site.langLabel": "Idioma",
  "num.scale.k.one": "mil",
  "num.scale.k.other": "mil",
  "num.scale.m.one": "millón",
  "num.scale.m.other": "millones",
  "num.scale.b.one": "mil millones",
  "num.scale.b.other": "mil millones",
  "num.scale.t.one": "billón",
  "num.scale.t.other": "billones",
  "num.scale.q.one": "mil billones",
  "num.scale.q.other": "mil billones",
  "num.scale.qi.one": "trillón",
  "num.scale.qi.other": "trillones",
  "num.usd.scaled": "{n} de dólares estadounidenses",
  "num.usd.plain": "{n} dólares estadounidenses",
};
