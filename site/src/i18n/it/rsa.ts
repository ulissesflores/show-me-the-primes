// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptRsa } from "../pt-BR/rsa";

/** it text: rsa. */
export const itRsa: Readonly<Record<keyof typeof ptRsa, string>> = {
  "rsa.nav.short": "Come funziona",

  "rsa.head.title": "Come funziona l'RSA",
  "rsa.head.lede": "Prima di misurare quanto costa violare l'RSA, vediamo che cosa significa violarlo. Scorri la pagina: la stessa nuvola di punti diventa una chiave, cifra una lettera, la decifra e poi resiste a un attacco.",
  "rsa.head.toyNote": "Numeri di esempio, calcolati nel tuo browser a partire dai numeri primi che scegli. Non provengono dal repository sigillato e non costituiscono una chiave reale.",

  "rsa.pick.p": "Primo numero primo, p",
  "rsa.pick.q": "Secondo numero primo, q",
  "rsa.pick.letter": "Lettera",

  "rsa.btn.lock": "Cifra di nuovo",
  "rsa.btn.unlock": "Decifra di nuovo",
  "rsa.btn.attack": "Attacca di nuovo",

  "rsa.keyLive": "Chiave nuova: n = {n}, e = {e}, d = {d}.",
  "rsa.fixedNote": "Una coincidenza: con questi numeri primi, la lettera {letter} rimane invariata. Nell'RSA da manuale esistono alcuni punti di questo tipo. Nelle applicazioni reali, l'RSA rimescola il messaggio prima di cifrarlo e questi punti diventano irrilevanti.",

  "rsa.beat.0.title": "Due numeri primi tenuti segreti",
  "rsa.beat.0.intro": "Tutto comincia con due numeri primi che solo il proprietario della chiave conosce. Sceglili:",
  "rsa.beat.0.sides": "Sul palco, ogni primo è un lato di un rettangolo di punti: un lato con {p} punti, l'altro con {q}.",

  "rsa.beat.1.title": "Moltiplicare è facile",
  "rsa.beat.1.fill": "Riempi il rettangolo: {q} file da {p} punti. Il conteggio è {eq}. Per un computer questa moltiplicazione è istantanea, anche con primi di centinaia di cifre.",

  "rsa.beat.2.title": "Il numero che tutti vedono",
  "rsa.beat.2.public": "Ora le pareti spariscono. Il proprietario pubblica solo il numero totale di punti, {eqN}, e un secondo numero, {eqE}. Questa coppia è la chiave pubblica. I punti diventano un orologio con {n} posizioni, sul quale i calcoli ricominciano da capo a ogni giro, come le ore dopo mezzogiorno.",
  "rsa.beat.2.lost": "Nota che cosa si è perso: guardando solo l'orologio, non si vede da quale rettangolo vengano i punti.",

  "rsa.beat.3.title": "Cifrare: a salti sul quadrante",
  "rsa.beat.3.intro": "Scegli una lettera da cifrare:",
  "rsa.beat.3.lock": "Il computer memorizza la lettera {letter} come numero {eqM}. Cifrare significa elevare m alla potenza e, modulo n: il prodotto di e copie di m, ricominciando da capo a ogni giro del quadrante. Nessuno esegue tutte le moltiplicazioni una per una: con elevamenti al quadrato e moltiplicazioni bastano {hops} salti. La lettera cifrata è {eqC}.",

  "rsa.beat.4.title": "Decifrare: con la chiave segreta",
  "rsa.beat.4.unlock": "Per tornare indietro serve un altro esponente, {eqD}. Si ricava da {eqPhi}, un calcolo che richiede di conoscere i due primi. Con d, la stessa danza di {hops} salti riporta {eqC} a {eqM}: la lettera {letter}.",

  "rsa.beat.5.title": "Perché fattorizzare è il collo di bottiglia",
  "rsa.beat.5.tries": "Chi non conosce i numeri primi vede solo {eqN}. Per trovare d deve ricostruire i lati del rettangolo: divide i punti in gruppi da due, da tre, da cinque e così via, finché non trova una suddivisione senza resto. Qui ci sono voluti {tries} tentativi. Con i gruppi da {small} non è avanzato nessun punto e si è riformato il rettangolo.",
  "rsa.beat.5.cost": "Con i numeri primi di esempio basta un istante. Cambia i numeri primi qui sopra e osserva come varia il numero di tentativi. Una chiave reale ha centinaia di cifre e il numero di tentativi cresce così rapidamente che persino i migliori metodi noti richiedono anni di calcolo, sempre di più all'aumentare della dimensione della chiave. La sezione {link} ne quantifica il costo. Questa pagina misura il costo della fattorizzazione. Chiavi generate male o sistemi configurati male possono essere compromessi anche in altri modi.",
  "rsa.beat.5.costLink": "Quanto manca",
  "rsa.beat.5.bridge": "Quanto costa su una chiave vera",

  "rsa.stage.p": "p = {p}",
  "rsa.stage.q": "q = {q}",
  "rsa.stage.hops": "{done} / {total} salti",
  "rsa.stage.groups.closed": "gruppi da {d}: non resta nulla · {n} = {d} × {other}",
  "rsa.stage.groups.left.one": "gruppi da {d}: resta {r}",
  "rsa.stage.groups.left.other": "gruppi da {d}: restano {r}",

  "rsa.say.0": "I lati del rettangolo: p = {p} punti e q = {q} punti.",
  "rsa.say.1": "{q} file da {p}: n = {n} punti.",
  "rsa.say.2": "Gli stessi {n} punti, ora un orologio. Chiave pubblica: n = {n}, e = {e}.",
  "rsa.say.3": "{letter} = {m} cifrata in {hops} salti: c = {c}.",
  "rsa.say.4": "Con d = {d}, {hops} salti riportano c = {c} a {m}.",
  "rsa.say.5": "L'attaccante prova a raggruppare i punti usando un numero primo alla volta: dopo {tries} tentativi, con gruppi da {small} non avanza nessun punto.",

  "rsa.layer.title": "Livello tecnico: che cosa semplifica questa simulazione",
  "rsa.layer.0": "È l'RSA da manuale, una lettera alla volta e senza il rimescolamento (padding, come l'OAEP) che l'RSA applica nelle situazioni reali prima di cifrare il messaggio. Serve quindi a capire il principio e non va mai usato per proteggere alcunché.",
  "rsa.layer.1": "Come esponente pubblico e si sceglie, da un breve elenco che comincia con diciassette (come nel classico esempio dei manuali), il primo valore che non ha divisori in comune con (p − 1)(q − 1), è diverso dal proprio inverso e lascia invariato il minor numero di lettere. L'esponente segreto d è l'inverso di e modulo (p − 1)(q − 1), calcolato con l'algoritmo di Euclide esteso.",
  "rsa.layer.2": "I salti rappresentano il metodo dell'elevamento al quadrato e della moltiplicazione: il primo bit dell'esponente serve solo a impostare la base. Per ogni bit successivo si esegue un elevamento al quadrato e, per ogni bit uguale a uno, una moltiplicazione in più. Per questo la cifratura e la decifratura sono rapide anche con esponenti enormi.",
  "rsa.layer.3": "L'attacco mostrato è il più semplice che esista: la divisione per tentativi. I record riportati nella sezione «Quanto manca» sono stati ottenuti con il crivello dei campi di numeri (GNFS), molto più veloce ma comunque costoso.",
};
