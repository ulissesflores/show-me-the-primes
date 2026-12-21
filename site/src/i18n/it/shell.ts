// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptShell } from "../pt-BR/shell";

/** it text: shell. */
export const itShell: Readonly<Record<keyof typeof ptShell, string>> = {
  // frame: running head, clause wrapper, footer
  "frame.seal": "Sigillato",
  "frame.asof": "Dati al",
  "frame.keyLabel": "Dimensione della chiave",
  "frame.keyOption": "{name} · {bits} bit",
  "frame.statementLabel": "Risultato in una frase",
  "frame.foot.trace": "Tracciabilità: {files}",
  "frame.foot.privacy": "Conteggio anonimo delle visite, senza cookie, fatto dall'hosting (Vercel Web Analytics) su questo stesso dominio. Nessun altro tracker.",

  // nav: chapter track and clause names
  "nav.sections": "Sezioni",
  "nav.story": "La storia",
  "nav.appendix": "Per verificare",
  "nav.calm": "Calma",
  "nav.todo": "Cosa fare",
  "nav.challenges": "Sfide",

  // page: act breaks, the line to the next chapter, the end of the story
  "page.act.rsa": "La parte centrale: come lo sappiamo",
  "page.act.todo": "Fine",
  "page.act.registro": "Dettagli a parte",
  "page.next.rsa": "Prossima tappa: quanto siamo lontani dal record pubblico di fattorizzazione",
  "page.next.scale": "Prossima tappa: quali allarmi erano fondati",
  "page.next.panics": "Prossima tappa: cosa fare",
  "page.end.k": "Fine della storia",
  "page.end.text": "A parte trovi il registro di tutte le affermazioni, con un nostro riassunto e il link a ciascuna fonte, uno strumento per verificare una fattorizzazione e le sfide ancora aperte.",
  "page.end.link": "Per verificare: il registro completo",

  // trace: slip labels and what backs a value
  "trace.row.file": "File",
  "trace.row.value": "Valore registrato",
  "trace.row.derived": "Da dove viene",
  "trace.row.fact": "Fatto",
  "trace.fact.row": "{id} · acquisito il {date} · {link}",
  "trace.fact.link": "pagina della fonte",
  "trace.derived.ladder": "generato una sola volta da scripts/generate_ladder.py con il generatore sicuro di numeri casuali del sistema operativo e poi congelato. Non è un dato tratto da una fonte",
  "trace.derived.provenance": "calcolato da run_all.py sui file sigillati elencati in SHA256SUMS",
  "trace.derived.projectionBits": "la dimensione della chiave a cui si riferisce questa proiezione: un dato in ingresso per src/twoprimes/scale.py, non un risultato",
  "trace.derived.projection": "calcolato da src/twoprimes/scale.py: il modello in scale.model applicato ai record di calibrazione",
  "trace.derived.model": "il modello di src/twoprimes/scale.py, adattato ai record di calibrazione",
  "trace.derived.claims": "contato da src/twoprimes/claims.py sul registro in data/claims.json",
  "trace.derived.read": "letto da {file}",

  // derived: what each computed number was computed from
  "derived.by": "calcolato da {file}: {what}",
  "derived.midOverRecord": "calcolato da {file}: la proiezione per l'RSA-1024 (output/results.json, scale.projections) divisa per il totale dichiarato per il maggiore dei record ottenuti con GPU (scale.anchors)",
  "derived.farOverMid": "calcolato da {file}: la proiezione per l'RSA-2048 divisa per quella per l'RSA-1024, usando gli estremi inferiori dei due intervalli. Entrambe derivano dallo stesso modello e dagli stessi record, quindi con gli estremi superiori si ottiene lo stesso rapporto",
  "derived.bits": "calcolato da {file}: la differenza tra due dimensioni di chiave in output/results.json, scale",
  "derived.fallback": "calcolato da {file} a partire da output/results.json, scale",
  "derived.what.universes": "la proiezione dell'RSA-2048 in GPU-anni (output/results.json) divisa per l'età dell'universo",
  "derived.what.million_gpus_years": "la proiezione dell'RSA-2048 in GPU-anni divisa per un milione di GPU",
  "derived.what.over_sapiens": "gli anni con un milione di GPU divisi per l'età della nostra specie",
  "derived.what.sapiens_years": "l'età della nostra specie, ricavata dal dato citato",
  "derived.what.gpu_watts": "la potenza massima indicata nella scheda tecnica della GPU di riferimento, ricavata dal dato citato e usata in entrambe le proiezioni",
  "derived.what.electricity_years": "GPU-anni per la potenza della GPU per le ore di un anno giuliano (365,25 giorni), diviso per l'elettricità usata nel mondo in un anno",
  "derived.what.gdp_years": "il costo proiettato dell'RSA-2048 in dollari (output/results.json) diviso per il PIL mondiale di un anno",
  "derived.what.queue_au": "GPU-anni (una GPU per ogni GPU-anno, al lavoro per un anno) per la lunghezza di una scheda, diviso per la distanza Terra-Sole",
  "derived.what.sand_m3": "GPU-anni (un granello per ogni GPU-anno) per il volume di un cubo di mezzo millimetro di lato, la dimensione massima di un granello di sabbia media",
  "derived.what.record_grains": "il totale riportato del record pubblico, un granello per ogni GPU-anno",
  "derived.what.other": "a partire da output/results.json e dai fatti citati",
};
