// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptSite } from "../pt-BR/site";

/** it text: the document head, number words and the language switch. */
export const itSite: Readonly<Record<keyof typeof ptSite, string>> = {
  "site.title": "Show Me the Primes: quanto è davvero difficile violare l'RSA?",
  "site.description": "Ordini di grandezza documentati del costo della fattorizzazione RSA, uno strumento per verificare nel browser i fattori dichiarati, un registro degli allarmi con le relative date e le scadenze ufficiali per la migrazione.",
  "site.skip": "Vai al contenuto",
  "site.boot": "Caricamento delle scene. Tutti i dati della ricerca riportati in questa pagina provengono dai risultati congelati del repository o dalle fonti registrate. Gli esempi interattivi vengono calcolati nel browser.",
  "site.noscript": "Questa pagina richiede JavaScript per costruire le scene e verificare i numeri nel tuo browser. I dati e il codice sono nel repository: https://github.com/ulissesflores/show-me-the-primes",
  "site.cardAlt": "Show Me the Primes: quanto è davvero difficile violare l'RSA? Numeri documentati, un verificatore e le scadenze ufficiali.",
  "site.langLabel": "Lingua",
  "num.scale.k.one": "mille",
  "num.scale.k.other": "mila",
  "num.scale.m.one": "milione",
  "num.scale.m.other": "milioni",
  "num.scale.b.one": "miliardo",
  "num.scale.b.other": "miliardi",
  "num.scale.t.one": "bilione",
  "num.scale.t.other": "bilioni",
  "num.scale.q.one": "biliardo",
  "num.scale.q.other": "biliardi",
  "num.scale.qi.one": "trilione",
  "num.scale.qi.other": "trilioni",
  "num.usd.scaled": "{n} di dollari statunitensi",
  "num.usd.plain": "{n} dollari statunitensi",
};
