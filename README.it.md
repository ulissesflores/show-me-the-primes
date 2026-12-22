<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/banner-it-dark.svg">
  <img src="assets/brand/banner-it-light.svg" width="100%" alt="Show Me the Primes. Due primi, o non è successo. Il vero ordine di grandezza di rompere RSA ed ECC.">
</picture>

[English](README.md) · [Português (Brasil)](README.pt-BR.md) · [Español](README.es.md) · **Italiano** · [עברית](README.he.md)

Sito web (in portoghese): [showmetheprimes.com](https://showmetheprimes.com/)

**Verificare l'affermazione di aver fattorizzato un numero RSA costa poco: pubblica i due primi. Questo repository verifica quei primi, attribuisce un prezzo ai record pubblici con fasce oneste e tiene un registro datato delle affermazioni pubbliche fatte dal 2021, con le prove di ciascuna.**

[![CI](https://github.com/ulissesflores/show-me-the-primes/actions/workflows/ci.yml/badge.svg)](https://github.com/ulissesflores/show-me-the-primes/actions/workflows/ci.yml)
[![Code: Apache-2.0](https://img.shields.io/badge/code-Apache--2.0-blue)](LICENSES/Apache-2.0.txt)
[![Text and data: CC BY 4.0](https://img.shields.io/badge/text%20%26%20data-CC%20BY%204.0-lightgrey)](LICENSES/CC-BY-4.0.txt)
[![Python 3.11 | 3.12 | 3.13](https://img.shields.io/badge/python-3.11%20%7C%203.12%20%7C%203.13-3776AB)](pyproject.toml)
[![Tests: 505 passing](https://img.shields.io/badge/tests-505%20passing-brightgreen)](tests/)
[![Reproducible: SHA-256 chain](https://img.shields.io/badge/reproducible-SHA--256%20chain-6f42c1)](output/hash-chain.md)
[![REUSE compliant](https://img.shields.io/badge/REUSE-compliant-green)](REUSE.toml)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18551/badge)](https://www.bestpractices.dev/projects/18551)

</div>

> [!IMPORTANT]
> **Risultato.** Il registro contiene 28 affermazioni pubbliche sul rompere RSA, le curve ellittiche, gli
> schemi post-quantistici o le ipotesi di difficoltà che ne stanno alla base (2021 a 2026-12-10). Sono di tipo
> diverso (record di fattorizzazione, stime di risorse, risultati teorici, resoconti) e solo un'
> affermazione di fattorizzazione può essere decisa dai suoi primi: **3 sono verificate**, le fattorizzazioni di
> RSA-260, RSA-270 e RSA-896, i cui due primi sono pubblicati e moltiplicati restituiscono N. Gli
> altri conteggi non sono un tasso di affermazioni false. Il più grande numero della sfida RSA fattorizzato in
> pubblico ha **896 bit**; la dimensione RSA comune in uso è 2048, e i sistemi più vecchi hanno ancora chiavi più piccole. Il progetto di Gidney del 2025 per RSA-2048 richiede **897.864 qubit fisici**,
> 761 volte il più grande array registrato qui (1.180); i progetti su altro hardware, come circa
> 23.000 qubit cat, poggiano su ipotesi diverse e non sono direttamente confrontabili.

> [!WARNING]
> **Ciò che non ha retto.** Abbiamo scritto le previsioni prima di eseguirle e riportiamo subito quelle fallite.
> Ci aspettavamo che la legge di costo del nostro modello (una costante fissa) restasse entro 2 punti dal miglior
> adattamento (punti AIC, una misura della qualità dell'adattamento) su una scala di 45 fattorizzazioni eseguite da
> noi, da 60 a 100 cifre. È **a 189 punti**: il costo reale cresce più lentamente di quanto dica quella legge. È
> fallita anche una seconda previsione: con lo stesso programma GPU ci aspettavamo la B200 da 1,1 a 2,5 volte più
> veloce della H100, e la H100 ha impiegato il 6% e il 10% di tempo in meno. Quel test ha anche fallito il proprio
> controllo dell'ambiente e su entrambe le GPU il programma è ricaduto su un'impostazione predefinita, quindi misura
> quel ripiego e non ciascuna GPU al meglio (con le impostazioni degli stessi autori la B200 è stata più veloce). Cosa
> cambia: le fasce del modello per 1024 e 2048 bit non hanno dietro una verifica della forma; vanno lette come un limite inferiore dell'incertezza. Dettagli: [`docs/findings.md`](docs/findings.md#what-did-not-hold).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/findings-it-dark.svg">
  <img src="assets/brand/findings-it-light.svg" width="100%" alt="Tre pannelli. Le affermazioni: 3 su 28 affermazioni dal 2021 sono verificate, e solo un'affermazione di fattorizzazione può esserlo; il resto non è un tasso di affermazioni false (3 verificate, 1 reale ma non fattorizzazione, 9 credibili ma non verificate, 8 solo asintotiche, 7 voci). I record: il più grande numero della sfida RSA fattorizzato in pubblico ha 896 bit, contro 2048 bit, la dimensione RSA comune in uso. Conteggi di qubit: 897.864 qubit fisici nel progetto di Gidney del 2025 per RSA-2048 contro 1.180 nel più grande array registrato qui, 761 volte di più, scala logaritmica, solo conteggi, non capacità né calendario.">
</picture>

## Cosa apporta questo lavoro

1. **Uno standard di verifica, reso eseguibile.** `python -m twoprimes verify N p` verifica una
   fattorizzazione dichiarata in ben meno di un secondo e dice che cos'è N (un numero della sfida RSA, un
   gradino della scala pubblica delle sfide, o nessuno dei due). Produrre RSA-896 ha richiesto circa 30 anni-GPU, secondo il suo stesso autore;
   verificarlo richiede una divisione e due test di primalità. Ogni fattore dei numeri della
   sfida RSA fattorizzati è anche dimostrato primo da un certificato ECPP (52 di essi) che PARI/GP verifica.
2. **Un registro di affermazioni con tassonomia fissa.** Ciascuna delle 28 righe riporta un verdetto
   (`verified`, `real, not factoring`, `credible, unverified`, `asymptotic only`, `rumor`), come
   potrebbe essere verificata, e fonti datate le cui frasi citate hanno un hash
   (`data/sources.lock.json`, 181 voci di fonti, archiviate ovunque sia stato possibile archiviare).
3. **Un modello di costo calibrato che riporta fasce, non punti.** La legge di scala del crivello
   generale dei campi di numeri, calibrata sui record pubblici e verificata rispetto a una tolleranza congelata in
   una pre-registrazione con marca temporale prima che il modello girasse. Le estrapolazioni sono etichettate come tali.

## In breve

| | |
|---|---|
| Domanda | Quanto sono lontani i risultati pubblici dal rompere le chiavi RSA ed ECC in uso? |
| Dati | 5 record di fattorizzazione usati come ancore, 15 righe quantistiche, 28 affermazioni, 181 voci di fonti datate |
| Metodo | Modello di costo del GNFS con tolleranza pre-registrata; soglie invertite per le affermazioni asintotiche; simulazione classica di Shor per 15 e 21 |
| Prova degli oggetti centrali | Certificati di primalità ECPP per ogni fattore dei numeri della sfida RSA fattorizzati, ricontrollati dai test |
| Integrità | Chain hash SHA-256 su codice, test, dati e risultati; `SHA256SUMS`; dichiarazione in-toto; RFC 3161 e OpenTimestamps sulla pre-registrazione |
| Sito web | una spiegazione statica in `site/`, costruita da `output/results.json` |

## Avvio rapido

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/demo/verify-dark.gif">
  <img src="assets/demo/verify-light.gif" width="100%" alt="Terminale: i due primi pubblicati di RSA-896 superano la verifica, un fattore inventato no, e il sigillo dei risultati regge.">
</picture>

```bash
git clone https://github.com/ulissesflores/show-me-the-primes
cd show-me-the-primes
uv sync                                  # pip route: REPRODUCIBILITY.md, Track 1
uv run python make_provenance.py --verify
uv run python run_all.py
```

Il ricontrollo dei certificati richiede PARI/GP (`gp` nel PATH, per esempio `brew install pari` o `apt install pari-gp`); senza, quel test viene saltato.

Output atteso (ultime righe):

```text
505 passed
== verify seal
seal holds. chain_hash: 7c16f1137a0ad7e0b60877be7f1de1760773504e888ad55246f1f3348270b421
provenance verified
```

Verifica tu stesso una fattorizzazione:

```bash
uv run python -m twoprimes verify 3233 53
```

```text
!!! NOT an RSA challenge number / NOT a ladder rung !!!
N has 4 digits; p has 2 digits.
q = N / p has 2 digits.
p: probable prime (BPSW + 64-base Miller-Rabin)
q: probable prime (BPSW + 64-base Miller-Rabin)
RESULT: OK. N = p * q with p and q probable primes (not a proof).
```

Nessuna configurazione: `colab/replication.ipynb` clona il repository, ricostruisce i risultati e
verifica ogni hash.

## Risultati

**Costo del crivello generale dei campi di numeri, in anni-GPU.** Le fasce coprono le proiezioni a partire
dalle due ancore GPU (RSA-260 su GPU di classe B200, RSA-896 assunto come H100: la fonte indica H100 per i nodi, non per il totale di 30 anni-GPU), tenute separate perché nessuna
fonte leggibile fornisce un rapporto di throughput tra quei modelli.

| Bit | Anni-GPU | Stato |
|---|---|---|
| 895 | 29,2 a 34 | accanto alle ancore |
| 1024 | 900 a 1.050 | estrapolazione, non validata |
| 2048 | 1,05e12 a 1,22e12 | estrapolazione, non validata |

Il controllo di coerenza pre-registrato (RSA-250 su RSA-240: modello 2,713, riportato 2,7,
tolleranza 1,81 a 4,07) è stato superato. Nulla qui mette alla prova il modello a 1024 o 2048 bit, e non si sa se
l'esecuzione a 2048 bit sia fisicamente realizzabile; [`docs/findings.md`](docs/findings.md)
fornisce stime di energia che escludono l'infrastruttura e costi indicativi in dollari, sotto
ipotesi dichiarate, non costi minimi validati di un attacco.

La verifica di forma preregistrata, sulla nostra scala misurata (da 60 a 100 cifre), non è stata superata; vedi l'avviso in alto e [`docs/findings.md`](docs/findings.md#a1-a-measured-factoring-ladder-60-to-100-digits-amendment-a1).

![Fasce di costo del crivello generale dei campi di numeri per dimensione della chiave, ancore misurate e fasce proiettate](output/figures/fig-cost-bands.svg)

**Affermazioni asintotiche contro le curve ellittiche in uso.** Per le due forme di esponente modellate
(Zhejiang e Bochum), con i termini di ordine inferiore posti a zero, la costante che servirebbe per
battere l'attacco generico di 2^128 a 256 bit è inferiore a 0,9. Nessuna delle due fonti indica una costante, perciò il
materiale citato non stabilisce alcuna vittoria pratica a 256, 384 o 521 bit; le soglie sono
illustrative, non un'analisi di sicurezza.

![Soglie di incrocio delle affermazioni asintotiche rispetto alle dimensioni di curva ellittica in uso](output/figures/fig-crossover.svg)

**Quantistico.** La ricerca dell'ordine di Shor, simulata in modo classico, fattorizza 15 e 21 e mostra le basi
che falliscono. Il progetto di Gidney del 2025 per RSA-2048 richiede 897.864 qubit fisici con un errore di porta dello 0,1%;
il più grande array fisico registrato qui ne ha 1.180 e l'unico chip sotto soglia nella tabella ne ha 105.
Il rapporto è una fascia, da 761 a 8.551 volte: confronta conteggi di qubit, non capacità utilizzabile, e
non è un calendario. La tabella contiene anche stime su altro hardware (circa 23.000 qubit cat, non
sottoposte a revisione tra pari, ipotizzando assenza di bit-flip) che non sono direttamente confrontabili.

**Il laboratorio degli attacchi.** Sette attacchi classici (divisione per tentativi, rho di Pollard, p-1 di Pollard, Fermat,
primo condiviso, Wiener, esponente piccolo) recuperano chiavi deboli sintetiche da 63 a 128 bit e falliscono
dove devono. Il laboratorio rifiuta qualsiasi modulo oltre i 256 bit ([ADR-0005](docs/adr/0005-ethics.md)).

I numeri principali di questa sezione sono asseriti da `tests/test_readme.py` rispetto a `output/results.json`; il laboratorio di attacchi ha i propri test (`tests/test_lab.py`).

## Cosa si afferma e cosa no

| Affermato | Non affermato | Congelato |
|---|---|---|
| Le tre fattorizzazioni verificate sono valide, e i loro fattori sono dimostrati primi | Che RSA-2048 o una qualsiasi curva in uso sia sicura o violata a una data precisa | La pre-registrazione (`PREREGISTRATION.md`) e le sue marche temporali |
| Le fasce di costo derivano dal modello e dalle ancore citate | Che il modello valga a 1024 o 2048 bit | La scala delle sfide (`data/challenge-ladder.json`) |
| Il verdetto di ogni affermazione segue la tassonomia e le sue fonti al 2026-12-10 | Qualsiasi giudizio sulle persone che hanno fatto o rilanciato un'affermazione | I digest delle fonti archiviate in `data/sources.lock.json` |

Due primi decidono un'affermazione di fattorizzazione; le affermazioni su metodi, costi, firme o altri
problemi richiedono altre prove, e il registro dice quali. Il repository non prende posizione su
quando esisterà un computer quantistico crittograficamente rilevante. L'assenza di una violazione pubblica di RSA-2048
non è un motivo per rimandare la migrazione post-quantistica: la migrazione richiede anni, e i dati
cifrati raccolti oggi possono essere ancora sensibili quando un attacco diventerà fattibile.

## Integrità

```bash
uv run python make_provenance.py --verify   # seal holds. chain_hash: 7c16f113...0b421
shasum -a 256 -c SHA256SUMS                  # same digests, standard tool
```

Il chain hash copre codice, test, dati dichiarati e risultati derivati; figure, file di lock e
la piattaforma sono registrati ma non entrano nell'hash perché variano da macchina a macchina
([`REPRODUCIBILITY.md`](REPRODUCIBILITY.md), due sigilli). L'hash della pre-registrazione porta una marca
RFC 3161 (FreeTSA) e una prova OpenTimestamps (`data/preregistration.sha256.*`).

Il repository è archiviato in [Software Heritage](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/ulissesflores/show-me-the-primes), indipendente da GitHub. Identificatori permanenti (SWHID) della copia archiviata; release, revisione e albero sono il tag `v0.1.0`, e lo snapshot è la cattura del repository fatta dall'archivio il 2026-12-11:

```text
swh:1:snp:0a98dc0c56ffa555319b1a84f2e604e6f9e575a1   # snapshot of the archive visit
swh:1:rel:7e356240d7f1305a3145277a3793704c1c24aeef   # release (tag v0.1.0)
swh:1:rev:7948a7bda5d5131b3615d6321115478851b30f14   # revision tagged v0.1.0
swh:1:dir:3357dccb903287c1bb746dd1159492c7bebfc7e1   # source tree of v0.1.0
```

## Struttura

```text
src/twoprimes/        verifier, cost model, crossover, quantum table, claims, attack lab
data/                 records, claims, archived sources, ECPP certificates, timestamps
output/               results.json, parts, figures, hash chain, in-toto statement
tests/                every published number as an assertion
scripts/              builders of data and figures
site/                 static website built from output/results.json
docs/                 findings, algorithm, architecture, code reference, ADRs
colab/                zero-setup replication notebook
assets/               README art (drawn by code) and terminal demos
run_all.py            rebuild -> test -> verify
make_provenance.py    seal and --verify
PREREGISTRATION.md    predictions frozen before the cost search
```

## Autore

<a href="https://ulissesflores.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/lab-lockup-dark.png">
    <img src="assets/brand/lab-lockup-light.png" height="48" alt="Codex Hash Research Laboratory">
  </picture>
</a>

**Carlos Ulisses Flores**, Codex Hash Research Laboratory (Codex Hash Ltda.)

[![ORCID](https://img.shields.io/badge/ORCID-0000--0002--6034--7765-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0002-6034-7765)
[![Website](https://img.shields.io/badge/website-ulissesflores.com-111111)](https://ulissesflores.com)
[![Lattes](https://img.shields.io/badge/Lattes-CNPq-005A9C)](http://lattes.cnpq.br/6905246706890561)

## Citazione

La versione 0.1.1 è un pre-rilascio senza DOI: citi il repository e la versione.

```bibtex
@software{flores_2026_show_me_the_primes,
  author  = {Flores, Carlos Ulisses},
  title   = {Show Me the Primes: the real order of magnitude of breaking RSA and ECC},
  year    = {2026},
  version = {0.1.1},
  url     = {https://github.com/ulissesflores/show-me-the-primes}
}
```

Metadati per gli strumenti di citazione: [`CITATION.cff`](CITATION.cff) e [`codemeta.json`](codemeta.json).

## Licenza

Codice sotto [Apache-2.0](LICENSES/Apache-2.0.txt); testo, figure e dati sotto
[CC BY 4.0](LICENSES/CC-BY-4.0.txt); i caratteri tipografici del sito web sotto la SIL Open Font License 1.1.
Le frasi citate da fonti di terzi restano opera dei loro autori. Dettagli in
[`NOTICE`](NOTICE) e [`REUSE.toml`](REUSE.toml).

## Riferimenti ancora

- Kleinjung et al., *Factorization of a 768-bit RSA modulus* (2010): https://members.loria.fr/EThome/files/rsa768.pdf
- Cognition, la fattorizzazione di RSA-260: https://cognition.com/blog/factoring-rsa-260
- S. A. Weis, la fattorizzazione di RSA-896: https://saweis.net/posts/rsa-896.html
- C. Gidney, *How to factor 2048 bit RSA integers with less than a million noisy qubits* (2025): https://arxiv.org/abs/2505.15917
- Smolin, Smith and Vargo, *Oversimplifying quantum factoring* (2013): https://arxiv.org/abs/1301.7007
