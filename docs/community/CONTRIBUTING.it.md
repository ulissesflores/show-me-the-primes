<!--
SPDX-License-Identifier: CC-BY-4.0
SPDX-FileCopyrightText: 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
-->

# Contribuire

[English](../../CONTRIBUTING.md) · [Português (Brasil)](CONTRIBUTING.pt-BR.md) · [Español](CONTRIBUTING.es.md) · **Italiano** · [עברית](CONTRIBUTING.he.md)

Grazie per averci dato un'occhiata. Questo è un repository di ricerca i cui numeri sono sigillati, quindi alcune regole
differiscono da quelle di un progetto ordinario.

## Configurazione

```bash
uv sync                      # Python 3.11 or newer; installs the pinned dev environment
uv run python run_all.py     # rebuild, test, verify the seal
```

## Il controllo di ingresso

Ogni modifica deve lasciare tutto questo in verde:

```bash
set -o pipefail
uv run pytest -q && uv run ruff check . && uv run ruff format --check . && uv run mypy \
  && uvx interrogate -c pyproject.toml src tests scripts make_provenance.py run_all.py \
  && uvx --with charset-normalizer reuse lint
```

## Regole

1. **Ogni numero pubblicato viene verificato da un test.** Se cambi un numero, cambia il test
   e spiega il perché nella pull request.
2. **Non modificare mai un file congelato.** `PREREGISTRATION.md` sopra la sua sezione delle modifiche,
   `data/preregistration.*`, `data/challenge-ladder.json` e i certificati TSA in
   `data/timestamps/` sono prove. Le modifiche sono datate e aggiunte in coda.
3. **Risigilla dopo una modifica voluta.** Esegui `python run_all.py --seal` e fai il commit dei file cambiati
   `SHA256SUMS`, `output/hash-chain.md`, `output/provenance.json` e
   `output/provenance.intoto.json` insieme alla tua modifica.
4. **Intervalli, non numeri.** Un valore di costo o di energia è un intervallo `{min, max, unit}`. Un test fallisce davanti a
   un numero isolato.
5. **Fonte, o non è successo.** Una cifra tratta dalla letteratura richiede una voce in
   `data/sources.lock.json` con un URL, la data di lettura e un digest.
6. **Intestazioni e docstring.** Ogni file di codice inizia con il tag SPDX e la riga di copyright,
   ha una docstring di modulo in stile numpy (riepilogo, scopo, input, output, come eseguirlo, autore) e docstring
   in stile numpy per ogni funzione e classe. Il testo è in inglese.
7. **Nessun dato privato.** Nessun percorso personale, nessun indirizzo e-mail (tranne all'interno di certificati
   di terze parti), nessun token. `tests/test_hygiene.py` lo fa rispettare.
8. **Le decisioni vanno in un ADR** (`docs/adr/`), numerato e datato, mai riscritto.

## Pull request

Descrivi che cosa è cambiato e perché in poche righe. Mantieni i commit piccoli; i messaggi di commit sono in
inglese, all'imperativo, con un titolo di al massimo 50 caratteri.

Contribuendo accetti che il tuo contributo sia concesso in licenza con Apache-2.0 per il codice e
CC-BY-4.0 per il testo e i dati, come indicato in `NOTICE`.

## Sicurezza

Segnala le vulnerabilità in privato; vedi `SECURITY.md`.

La partecipazione è regolata dal [Codice di Condotta](../../CODE_OF_CONDUCT.md).
