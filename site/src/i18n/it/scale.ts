// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptScale } from "../pt-BR/scale";

/** it text: scale. */
export const itScale: Readonly<Record<keyof typeof ptScale, string>> = {
  // The bench's guesses (lib/bench.ts)
  "bench.option.mid.0": "Circa il doppio",
  "bench.option.mid.1": "Circa dieci volte di più",
  "bench.option.mid.2": "Circa trenta volte di più",
  "bench.option.far.0": "Circa mille volte di più",
  "bench.option.far.1": "Circa un milione di volte di più",
  "bench.option.far.2": "Circa un miliardo di volte di più",

  // The section
  "scale.short": "Quanto manca",
  "scale.title": "Qualcuno ha dimostrato pubblicamente di aver violato l'RSA?",
  "scale.statement": "Per l'RSA-{far}, no, almeno pubblicamente. Il più grande numero della sfida RSA di cui sia stata resa pubblica la fattorizzazione è {name} ({bits} bit). Secondo quanto riportato, sono serviti circa {total} GPU-anni.",

  // Units said after a number: "di" goes between a number said in words (a million or more) and its noun
  "scale.unit.gpuYears.small": "GPU-anni",
  "scale.unit.gpuYears.big": "di GPU-anni",
  "scale.times.small": "volte di più",
  "scale.times.big": "di volte di più",
  "scale.timesBare.small": "volte",
  "scale.timesBare.big": "di volte",

  // The table of measured values
  "scale.table.measuredSr": "(misura riportata)",
  "scale.table.projectedSr": "(proiezione, estrapolazione)",
  "scale.table.qty.gpu": "{total} GPU-anni",
  "scale.table.qty.cpu": "{total} anni-core di CPU",
  "scale.table.offRuler": "anni-core di CPU: non rappresentati sulla scala delle GPU",
  "scale.table.range": "da {min} a {max} {unit}",
  "scale.table.unvalidated": "estrapolazione, non validata",
  "scale.table.head.0": "Voce",
  "scale.table.head.1": "Bit",
  "scale.table.head.2": "Costo riportato o proiettato",
  "scale.table.head.3": "GPU-anni, scala logaritmica",
  "scale.table.head.4": "Fonte",
  "scale.table.title": "Tutti i numeri della lezione, in un'unica tabella",
  "scale.table.legend.measured": "misura riportata",
  "scale.table.legend.projected": "proiezione (estrapolazione)",
  "scale.table.region": "Tabella dei valori misurati",
  "scale.table.caption": "Tabella dei valori misurati: record e proiezioni",
  "scale.table.rulerNote": "Scala logaritmica in GPU-anni, con una tacca a ogni aumento di un fattore dieci. Un punto indica un valore riportato. Una parentesi quadra indica l'intervallo dichiarato, rappresentato con la sua larghezza effettiva anche quando si riduce a una linea sottilissima.",

  // The technical layer
  "scale.tech.summary": "Livello tecnico: come si fanno le proiezioni e come citarle",
  "scale.tech.model": "Modello: {formula}, con c = {c}.",
  "scale.tech.status": "Stato: {text}.",
  "scale.tech.gpuModels": "Modelli di GPU: {text}.",
  "scale.tech.cpuClass": "Classe di CPU: {text}.",
  "scale.tech.cite": "Come citare: Show Me the Primes, output/results.json, chiave scale; il sigillo nell'intestazione identifica la versione congelata.",

  // The lesson: tags and what the bench shows
  "scale.tag.how": "L'unità",
  "scale.tag.record": "Il record",
  "scale.tag.predict": "Ipotesi",
  "scale.tag.reveal": "La risposta",
  "scale.tag.takeaway": "Conclusione",
  "scale.bench.how": "Sul banco di lavoro è rappresentato il primo record ottenuto con le GPU: un blocco per ogni GPU-anno, con l'ultimo blocco tagliato. L'omino di colore chiaro serve a dare un'idea delle dimensioni.",
  "scale.bench.record": "Arriva una seconda pila, più grande: il record pubblico.",
  "scale.bench.predictMid": "Il posto della prossima pila resta vuoto finché non fai la tua ipotesi.",
  "scale.bench.predictFar": "Ora si vede tutto il banco di lavoro. Fai la tua ipotesi prima che l'inquadratura cambi.",
  "scale.bench.revealFar": "L'inquadratura si allarga fino a comprendere tutto il quadrato sul pavimento, coperto di punti. Ogni punto rappresenta molti GPU-anni (la riga accanto ai pulsanti indica quanti). I punti sono pieni fino all'estremo inferiore dell'intervallo e chiari fino all'estremo superiore. L'intero banco di lavoro è diventato il puntino dentro l'anello, più piccolo di un pixel. Nulla è stato ingrandito. Avvicinati con il pulsante più, una potenza di dieci alla volta, fino al banco di lavoro.",
  "scale.bench.revealMid": "L'inquadratura si allarga. La nuova pila è piena fino all'estremo inferiore dell'intervallo previsto dalla proiezione e chiara fino all'estremo superiore.",
  "scale.bench.takeaway": "I punti del quadrato rappresentano il lavoro necessario per la chiave usata oggi. Il puntino nell'anello racchiude tutto ciò che è stato disegnato prima. Con i pulsanti più e meno puoi avvicinarti fino al banco di lavoro e tornare indietro.",

  // The verdict on a guess
  "scale.verdict.skipped": "Hai saltato l'ipotesi. La risposta è qui sotto.",
  "scale.verdict.ok": "Giusto.",
  "scale.verdict.miss": "Quasi.",
  "scale.verdict.guess": "Hai ipotizzato «{guess}»; il modello dice «{answer}».",

  // The beats
  "scale.how.title": "Un blocco è un GPU-anno",
  "scale.how.p1": "Con il miglior metodo classico noto, il GNFS, fattorizzare una chiave RSA richiede un'enorme pila di calcoli. Misuriamo questa pila in GPU-anni: un GPU-anno corrisponde al lavoro di una scheda video (GPU) per un anno intero. Su questo banco di lavoro, ogni blocco rappresenta un GPU-anno. Un computer quantistico procederebbe in modo diverso e questo calcolo non sarebbe applicabile.",
  "scale.how.p2": "{name}, una chiave di {bits} bit, ha richiesto circa {total} GPU-anni. L'ultimo blocco è tagliato perché il totale non corrisponde a un numero intero di anni.",
  "scale.record.title": "Il più grande numero della sfida RSA di cui sia stata resa pubblica la fattorizzazione",
  "scale.record.p1": "Secondo il gruppo che ha eseguito la fattorizzazione, per fattorizzare {name}, di {bits} bit, sono serviti circa {total} GPU-anni di lavoro.",
  "scale.record.p2": "Il GPU-anno misura il tempo di utilizzo complessivo delle schede: molte GPU per un anno o una GPU per molti anni corrispondono allo stesso numero di blocchi. In pratica, aumentare il numero di GPU non riduce i tempi nella stessa proporzione e i diversi modelli di scheda non hanno le stesse prestazioni.",
  "scale.predictMid.title": "L'RSA-{bits} ha solo {gap} bit in più del record. Quanto lavoro in più?",
  "scale.predictMid.p1": "Fai prima la tua ipotesi; poi il banco di lavoro mostra che cosa proietta il modello. Sbagliare fa parte della lezione.",
  "scale.predictFar.title": "L'RSA-{far}, con la dimensione di chiave usata oggi, ha altri {gap} bit in più. Quanto lavoro in più richiede rispetto all'RSA-{mid}?",
  "scale.predictFar.p1": "Il primo salto è stato piccolo in termini di bit, ma grande in termini di lavoro. Prova a indovinare di quanto aumenta il lavoro con il secondo salto.",
  "scale.revealMid.title": "Da circa {min} a {max} {times}",
  "scale.revealMid.p1": "Per l'RSA-{bits} il modello prevede da {min} a {max} {unit}: i blocchi sono pieni fino all'estremo inferiore dell'intervallo dichiarato e chiari nella parte restante.",
  "scale.revealFar.title": "Circa {n} {times}",
  "scale.revealFar.p1": "Da {min} a {max} {unit}. Nessun banco di lavoro potrebbe contenere tutti questi blocchi: disposti in un solo strato, alla stessa scala, coprirebbero il quadrato sul pavimento. Ogni punto del quadrato rappresenta molti blocchi. I pulsanti più e meno modificano la scala di un fattore dieci alla volta, finché un punto corrisponde a un GPU-anno.",
  "scale.revealFar.p2": "Quando l'inquadratura si allarga abbastanza da comprendere tutto il quadrato, l'intero banco di lavoro delle prime fasi diventa più piccolo di un pixel. L'anello ne indica la posizione. Nulla è stato ingrandito.",
  "scale.takeaway.title": "Qualcuno ha reso pubblica la fattorizzazione dell'RSA-{bits}? No.",
  "scale.takeaway.p1": "Il più grande numero della sfida RSA di cui sia stata resa pubblica la fattorizzazione è {name}, con circa {total} GPU-anni. Secondo la proiezione, la chiave usata oggi richiederebbe circa {n} {times} il lavoro necessario per l'RSA-{mid}.",
  "scale.takeaway.p2": "Questo vale per i risultati pubblicamente documentati. Non dimostra che ogni sistema che usa RSA sia sicuro, né giustifica un rinvio del passaggio alla crittografia post-quantistica. Per le chiavi più corte, come quelle da {bits} bit ancora presenti nei sistemi meno recenti, il costo stimato della fattorizzazione è molto più basso. Sono quindi tra le prime da sostituire. Anche i dati registrati oggi per essere decifrati in seguito hanno la priorità. {link}.",
  "scale.takeaway.link": "Che cosa è davvero a rischio e cosa fare",

  // The chips over the stage
  "scale.chips.aria": "Su questa chiave",
  "scale.chip.key": "Chiave",
  "scale.chip.gpuYears": "GPU-anni",
  "scale.chip.status": "Stato",
  "scale.chip.factored": "fattorizzazione documentata",
  "scale.chip.guessFirst": "prima la tua ipotesi",
  "scale.chip.projection": "proiezione",
  "scale.chip.cost": "Costo indicativo",
  "scale.chip.projectionUnvalidated": "proiezione, non validata",
  "scale.chip.range": "da {min} a {max}",

  // The stage and the powers-of-ten dive
  "scale.stage.ask": "?",
  "scale.zoom.out": "Riduci lo zoom di un fattore dieci",
  "scale.zoom.in": "Aumenta lo zoom di un fattore dieci",
  "scale.zoom.replay": "Ripeti lo zoom all'indietro, dal banco di lavoro fino a vedere l'intero quadrato",
  "scale.zoom.group": "Zoom sul quadrato dell'RSA-2048",
  "scale.dot.bench": "Banco di lavoro: 1 blocco = 1 GPU-anno. Il pavimento attorno è il quadrato dell'RSA-2048, con 1 punto = 1 GPU-anno.",
  "scale.dot.line": "1 punto = {unit} · il quadrato contiene {count}",
  "scale.dot.unit.one": "1 GPU-anno",
  "scale.dot.unit.small": "{n} GPU-anni",
  "scale.dot.unit.big": "{n} di GPU-anni",
  "scale.dot.count.small": "da {min} a {max} punti",
  "scale.dot.count.big": "da {min} a {max} di punti",

  // The keys line under the lesson
  "scale.keys.pick": "{keys} scegli l'ipotesi",
  "scale.keys.zoom": "{keys} zoom sul quadrato dell'RSA-2048",
  "scale.keys.source": "Clicca su un numero qualsiasi per vedere la fonte.",

  // RSA-2048 in human terms
  "scale.human.title": "Su scala umana: il lavoro stimato per l'RSA-2048",
  "scale.human.intro": "Questi confronti illustrano un'estrapolazione basata sul calcolo classico che nessuno ha validato per chiavi di queste dimensioni. L'intervallo comprende solo due proiezioni e non rappresenta tutta l'incertezza. I costi monetari sono indicativi e nessuno ha dimostrato che un calcolo di questa portata sia possibile.",
  "scale.human.universes": "Una GPU da sola impiegherebbe da {min} a {max} volte l'età dell'universo.",
  "scale.human.millionGpus": "Un milione di GPU al lavoro insieme, con un parallelismo perfetto (che in pratica non esiste), impiegherebbe da {min} a {max} di anni: da {smin} a {smax} volte il tempo da cui esiste la nostra specie, circa {years} anni.",
  "scale.human.electricity": "Per la sola elettricità, ipotizzando in entrambe le proiezioni {watts} W per GPU (la potenza massima della scheda di riferimento) e senza contare il resto delle apparecchiature, servirebbe l'equivalente di un periodo compreso tra {min} e {max} anni di consumo elettrico mondiale.",
  "scale.human.gdp": "In termini economici: l'equivalente di quanto produce il mondo intero in un periodo compreso tra {min} e {max} anni, calcolato sull'intero PIL mondiale.",
  "scale.human.queue": "Per finire in un anno con parallelismo perfetto, le GPU in fila, una a ridosso dell'altra, coprirebbero da {min} a {max} volte la distanza dalla Terra al Sole.",
  "scale.human.sand": "Se ogni granello di sabbia rappresentasse una GPU al lavoro per un anno, al record pubblico corrisponderebbe un pizzico di sabbia, {grains} granelli. Per la chiave usata oggi servirebbero da {min} a {max} metri cubi di sabbia, granello per granello.",
  "scale.human.limits": "Queste immagini descrivono soltanto questa estrapolazione basata sul calcolo classico. Non stimano né il costo di un attacco quantistico né quanto tempo manca prima che sia possibile, e non giustificano alcun rinvio della migrazione.",
  "scale.human.note": "Seleziona un numero per vedere il calcolo e la fonte. Gli estremi inferiore e superiore sono quelli della proiezione. I calcoli si trovano in site/src/data/derived.ts.",

  // What did not hold: the failed registered predictions
  "scale.failed.title": "Ciò che non ha retto",
  "scale.failed.p1": "Abbiamo scritto le previsioni prima di eseguirle, e alcune sono fallite. Ci aspettavamo che la legge di costo del nostro modello seguisse una scala di fattorizzazioni eseguite da noi, su numeri molto più piccoli di qualsiasi chiave in uso. Non l'ha seguita: il costo reale cresce più lentamente di quanto dica quella legge. Ci aspettavamo anche che un modello di GPU più recente fosse nettamente più veloce di uno più vecchio con lo stesso programma; quello più vecchio ha finito prima, ma il programma è ricaduto su un'impostazione predefinita in entrambe, quindi quel test non mette in classifica le due GPU.",
  "scale.failed.p2": "Cosa cambia: le fasce di costo per chiavi da {mid} e {far} bit non hanno dietro una verifica della loro forma. Vanno lette come un limite inferiore dell'incertezza, non come una stima convalidata.",
  "scale.failed.p3": "I numeri e tutte le previsioni registrate, quelle che hanno retto e quelle che no, sono {link}.",
  "scale.failed.link": "nei risultati del repository",
};
