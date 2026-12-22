<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/banner-en-dark.svg">
  <img src="assets/brand/banner-en-light.svg" width="100%" alt="Show Me the Primes. Two primes, or it didn't happen: the real order of magnitude of breaking RSA and ECC.">
</picture>

**English** · [Português (Brasil)](README.pt-BR.md) · [Español](README.es.md) · [Italiano](README.it.md) · [עברית](README.he.md)

Website (in Portuguese): [showmetheprimes.com](https://showmetheprimes.com/)

**A claim to have factored an RSA number is cheap to check: post the two primes. This repository checks them, prices the public records with honest bands, and keeps a dated register of public claims made since 2021, with the evidence for each.**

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
> **Finding.** The register holds 28 public claims about breaking RSA, elliptic curves, post-quantum
> schemes or the hardness assumptions behind them (2021 to 2026-12-10). They are of different kinds
> (factoring records, resource estimates, theoretical results, reports) and only a factoring claim
> can be settled by its primes: **3 are verified**, the factorizations of RSA-260, RSA-270 and
> RSA-896, whose two primes are posted and multiply back to N. The other counts are not a rate of
> false claims. The largest RSA challenge number factored in public has **896 bits**; the common
> RSA size in use is 2048, and older systems still carry smaller keys. Gidney's 2025 design for RSA-2048 needs **897,864 physical qubits**,
> 761 times the largest array recorded here (1,180); designs on other hardware, such as about
> 23,000 cat qubits, rest on different assumptions and are not directly comparable.

> [!WARNING]
> **What did not hold.** We wrote our predictions down before running them, and we report the failed ones up front.
> We expected the cost law of our model (one fixed constant) to stay within 2 points of the best fit (AIC points,
> a measure of fit quality) on a ladder of 45 factorizations we ran ourselves, 60 to 100 digits. It is **189 points
> away**: the real cost grows more slowly than that law says. A second prediction failed too: with one GPU program
> we expected the B200 to be 1.1 to 2.5 times faster than the H100, and the H100 took 6% and 10% less time. That test
> also failed its own environment check, and on both GPUs the program fell back to a default setting, so it measures
> that fallback, not either GPU at its best (with the authors' own settings the B200 was faster). What this changes:
> the model's bands for 1024 and 2048 bits have no shape check behind them; read them as a lower bound on the
> uncertainty. Details: [`docs/findings.md`](docs/findings.md#what-did-not-hold).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/findings-en-dark.svg">
  <img src="assets/brand/findings-en-light.svg" width="100%" alt="Three panels. The claims: 3 of 28 claims since 2021 are verified, and only a factoring claim can be; the rest are not a rate of false claims (3 verified, 1 real but not factoring, 9 credible but unverified, 8 asymptotic only, 7 rumors). The records: the largest RSA challenge number factored in public has 896 bits, against 2048 bits, the common RSA size in use. Qubit counts: 897,864 physical qubits in Gidney's 2025 design for RSA-2048 against 1,180 in the largest array recorded here, 761 times more, log scale, counts only, not capability or a timeline.">
</picture>

## What this contributes

1. **A verification standard, made executable.** `python -m twoprimes verify N p` checks a
   claimed factorization in well under a second and says what N is (an RSA challenge number, a
   rung of the public challenge ladder, or neither). Producing RSA-896 took about 30 GPU-years, as its author declared;
   checking it takes one division and two primality tests. Every factor of the factored RSA
   challenge numbers is also proved prime by an ECPP certificate (52 of them) that PARI/GP checks.
2. **A claims register with a fixed taxonomy.** Each of the 28 rows carries a verdict
   (`verified`, `real, not factoring`, `credible, unverified`, `asymptotic only`, `rumor`), how it
   could be checked, and dated sources whose quoted sentences are hashed
   (`data/sources.lock.json`, 181 source entries, archived wherever archiving was possible).
3. **A calibrated cost model that reports bands, not points.** The general number field sieve
   scaling law, calibrated on the public records and checked against a tolerance frozen in a
   timestamped pre-registration before the model ran. Extrapolations are labelled as such.

## At a glance

| | |
|---|---|
| Question | How far are public results from breaking the RSA and ECC keys in use? |
| Data | 5 factoring records used as anchors, 15 quantum rows, 28 claims, 181 dated source entries |
| Method | GNFS cost model with pre-registered tolerance; inverted thresholds for asymptotic claims; classical simulation of Shor for 15 and 21 |
| Proof of the central objects | ECPP primality certificates for every factor of the factored RSA challenge numbers, re-checked by the tests |
| Integrity | SHA-256 chain over code, tests, data and results; `SHA256SUMS`; in-toto statement; RFC 3161 and OpenTimestamps on the pre-registration |
| Website | a static explainer in `site/`, built from `output/results.json` |

## Quick start

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/demo/verify-dark.gif">
  <img src="assets/demo/verify-light.gif" width="100%" alt="Terminal: the two published primes of RSA-896 pass the check, a made-up factor does not, and the seal of the results holds.">
</picture>

```bash
git clone https://github.com/ulissesflores/show-me-the-primes
cd show-me-the-primes
uv sync                                  # pip route: REPRODUCIBILITY.md, Track 1
uv run python make_provenance.py --verify
uv run python run_all.py
```

The certificate re-check needs PARI/GP (`gp` on the PATH, for example `brew install pari` or `apt install pari-gp`); without it, that test is skipped.

Expected output (last lines):

```text
505 passed
== verify seal
seal holds. chain_hash: 7c16f1137a0ad7e0b60877be7f1de1760773504e888ad55246f1f3348270b421
provenance verified
```

Check a factorization yourself:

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

No setup at all: `colab/replication.ipynb` clones the repository, rebuilds the results and
checks every hash.

## Results

**Cost of the general number field sieve, in GPU-years.** Bands span the projections from the
two GPU anchors (RSA-260 on B200-class GPUs, RSA-896 taken as H100: the post names H100 for the nodes, not for the 30 GPU-years total), kept apart because no readable
source gives a throughput ratio between those models.

| Bits | GPU-years | Status |
|---|---|---|
| 895 | 29.2 to 34 | next to the anchors |
| 1024 | 900 to 1,050 | extrapolation, not validated |
| 2048 | 1.05e12 to 1.22e12 | extrapolation, not validated |

The pre-registered consistency check (RSA-250 over RSA-240: model 2.713, reported 2.7,
tolerance 1.81 to 4.07) passed. Nothing here tests the model at 1024 or 2048 bits, and the
2048-bit run is not known to be physically realisable; [`docs/findings.md`](docs/findings.md)
gives energy estimates that leave out infrastructure and indicative dollar costs, under stated
assumptions, not validated minimum costs of an attack.

The pre-registered shape check on our own measured ladder (60 to 100 digits) did not pass; see the warning at the top and [`docs/findings.md`](docs/findings.md#a1-a-measured-factoring-ladder-60-to-100-digits-amendment-a1).

![Cost bands of the general number field sieve by key size, measured anchors and projected bands](output/figures/fig-cost-bands.svg)

**Asymptotic claims against deployed elliptic curves.** For the two modeled exponent forms
(Zhejiang and Bochum), with lower-order terms set to zero, the constant that would be needed to
beat the generic 2^128 attack at 256 bits is below 0.9. Neither source states a constant, so the
cited material establishes no practical win at 256, 384 or 521 bits; the thresholds are
illustrative, not a security analysis.

![Crossover thresholds of asymptotic claims against the deployed elliptic-curve sizes](output/figures/fig-crossover.svg)

**Quantum.** Shor's order finding, simulated classically, factors 15 and 21 and shows the bases
that fail. Gidney's 2025 design for RSA-2048 needs 897,864 physical qubits at 0.1% gate error;
the largest physical array recorded here has 1,180 and the only below-threshold chip in the table has 105.
The ratio is a band, 761 to 8,551 times: it compares qubit counts, not usable capability, and it
is not a timeline. The table also holds estimates on other hardware (about 23,000 cat qubits, not
peer reviewed, assuming no bit-flips) that are not directly comparable.

**The attack lab.** Seven classical attacks (trial division, Pollard rho, Pollard p-1, Fermat,
shared prime, Wiener, small exponent) recover synthetic weak keys of 63 to 128 bits and fail
where they should. The lab refuses any modulus above 256 bits ([ADR-0005](docs/adr/0005-ethics.md)).

The headline numbers of this section are asserted by `tests/test_readme.py` against `output/results.json`; the attack lab has its own tests (`tests/test_lab.py`).

## What is and isn't claimed

| Claimed | Not claimed | Frozen |
|---|---|---|
| The three verified factorizations hold, and their factors are proved prime | That RSA-2048 or any deployed curve is safe or broken on a given date | The pre-registration (`PREREGISTRATION.md`) and its timestamps |
| The cost bands follow from the model and the cited anchors | That the model holds at 1024 or 2048 bits | The challenge ladder (`data/challenge-ladder.json`) |
| The verdict of each claim follows the taxonomy and its sources as of 2026-12-10 | Any judgement of the people who made or relayed a claim | The archived-source digests in `data/sources.lock.json` |

Two primes settle a claimed factorization; claims about methods, costs, signatures or other
problems need other evidence, and the register says which. The repository takes no position on
when a cryptographically relevant quantum computer will exist. The absence of a public RSA-2048
break is not a reason to postpone post-quantum migration: migration takes years, and encrypted
data collected today may still be sensitive when an attack becomes feasible.

## Integrity

```bash
uv run python make_provenance.py --verify   # seal holds. chain_hash: 7c16f113...0b421
shasum -a 256 -c SHA256SUMS                  # same digests, standard tool
```

The chain hash covers code, tests, declared data and derived results; figures, lock files and
the platform are recorded but not hashed because they vary by machine
([`REPRODUCIBILITY.md`](REPRODUCIBILITY.md), two seals). The pre-registration hash carries an
RFC 3161 timestamp (FreeTSA) and an OpenTimestamps proof (`data/preregistration.sha256.*`).

The repository is archived in [Software Heritage](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/ulissesflores/show-me-the-primes), independent of GitHub. Permanent identifiers (SWHID) of the archived copy; the release, revision and tree are the `v0.1.0` tag, and the snapshot is the archive's capture of the repository on 2026-12-11:

```text
swh:1:snp:0a98dc0c56ffa555319b1a84f2e604e6f9e575a1   # snapshot of the archive visit
swh:1:rel:7e356240d7f1305a3145277a3793704c1c24aeef   # release (tag v0.1.0)
swh:1:rev:7948a7bda5d5131b3615d6321115478851b30f14   # revision tagged v0.1.0
swh:1:dir:3357dccb903287c1bb746dd1159492c7bebfc7e1   # source tree of v0.1.0
```

## Layout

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

## Author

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

## Citation

Version 0.1.1 is a pre-release without a DOI: cite the repository and the version.

```bibtex
@software{flores_2026_show_me_the_primes,
  author  = {Flores, Carlos Ulisses},
  title   = {Show Me the Primes: the real order of magnitude of breaking RSA and ECC},
  year    = {2026},
  version = {0.1.1},
  url     = {https://github.com/ulissesflores/show-me-the-primes}
}
```

Metadata for citation tools: [`CITATION.cff`](CITATION.cff) and [`codemeta.json`](codemeta.json).

## License

Code under [Apache-2.0](LICENSES/Apache-2.0.txt); text, figures and data under
[CC BY 4.0](LICENSES/CC-BY-4.0.txt); the website's typefaces under the SIL Open Font License 1.1.
Quoted sentences from third-party sources remain their authors' work. Details in
[`NOTICE`](NOTICE) and [`REUSE.toml`](REUSE.toml).

## Anchor references

- Kleinjung et al., *Factorization of a 768-bit RSA modulus* (2010): https://members.loria.fr/EThome/files/rsa768.pdf
- Cognition, the RSA-260 factorization: https://cognition.com/blog/factoring-rsa-260
- S. A. Weis, the RSA-896 factorization: https://saweis.net/posts/rsa-896.html
- C. Gidney, *How to factor 2048 bit RSA integers with less than a million noisy qubits* (2025): https://arxiv.org/abs/2505.15917
- Smolin, Smith and Vargo, *Oversimplifying quantum factoring* (2013): https://arxiv.org/abs/1301.7007
