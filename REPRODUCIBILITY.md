# Reproducibility

This repository makes two different kinds of claim, and each has its own seal.

## The two seals

| Seal | What it covers | How to check it | Can it be re-run? |
|---|---|---|---|
| 1. Reproducible derivation | Everything computed from code and data: the cost-model parts, the crossover table, the quantum table, the claims register, `output/results.json` | `python run_all.py` rebuilds all of it and ends with `provenance verified` only if the rebuilt bytes equal the sealed bytes | Yes, on any machine, with no network and no random input |
| 2. Frozen evidence | The challenge ladder (`data/challenge-ladder.json`), the pre-registration (`PREREGISTRATION.md`) and its timestamps (`data/preregistration.sha256` with its `.ots`, `.tsq` and `.tsr` proofs), the ECPP certificates, and the archived-source digests in `data/sources.lock.json` | The files are inside the SHA-256 seal; the timestamps are checked with `openssl ts -verify` and `ots verify` | No, by design (see below) |

The chain hash (`output/hash-chain.md`, `output/provenance.json`) covers both seals: code,
tests, declared data and derived results. `SHA256SUMS` lists the same digests for
`shasum -a 256 -c SHA256SUMS`, and `output/provenance.intoto.json` is an in-toto statement whose
subjects are the same files. Figures, lock files and the platform are recorded as "Informational
(NOT hashed)" because they vary by machine.

## Track 1: light (about a minute)

Needs Python 3.11 or newer. The package itself uses only the standard library; the tests need
`pytest` and `hypothesis`.

```bash
python -m pip install -r requirements.lock      # or: uv sync
python make_provenance.py --verify              # integrity of the committed seal
python run_all.py                               # rebuild, test, verify
```

`run_all.py` runs, in order: (1) rebuild `output/parts/*.json` and `output/results.json`;
(2) the full test suite; (3) `make_provenance.py --verify`. It prints `provenance verified` as
its last line only if all three pass. After an intended change, `python run_all.py --seal`
rewrites the seal first; commit the new seal together with the change.

## Track 2: full (adds the primality proofs and the figures)

```bash
brew install pari            # or: sudo apt install pari-gp
uv run pytest -q tests/test_certificates.py     # primecertisvalid == 1 for all 52 certificates
uv sync --group figures
uv run python scripts/make_figures.py           # output/figures/*.png and *.svg
```

Without the PARI/GP binary the certificate check is skipped locally and fails in CI. The
certificates were produced by `scripts/build_certificates.py` (PARI/GP `primecert`, Atkin-Morain
ECPP) and are re-checked by `primecertisvalid` in the CI job `certificates`.

Figures are drawn with Matplotlib, whose output bytes depend on the toolchain, so they are not
part of the chain hash; each figure's claim is stated in the docstring of `scripts/make_figures.py`.

## What cannot be re-run

- **The challenge ladder.** `scripts/generate_ladder.py` draws two fresh random primes per rung
  with `secrets` (no seed) and discards them; only N, its size and its SHA-256 are written. A
  second run would produce a different ladder, so the script refuses to overwrite the file
  without `--force`, and `run_all.py` never calls it. The ladder is evidence that was frozen at
  generation time; nobody, including the author, holds the factors.
- **The timestamps.** The pre-registration hash was timestamped once with OpenTimestamps (Bitcoin)
  and once with an RFC 3161 authority (FreeTSA). A timestamp proves that the hash existed at a
  time; it cannot be produced again for a past date. `PREREGISTRATION.md` is never edited above
  its amendments section, and a test recomputes its hash.
- **The archived web captures** named in `data/sources.lock.json`. Pages change; the lock stores
  the digest of what was read, and `scripts/build_challenges.py` refuses captures whose digest
  differs. The World Bank API response, which has no archive copy, is published unmodified as
  `data/captures/wb-gdp.json`, and a test checks it against its digest in the lock.
- **Readings that failed.** A source that could not be read (for example an HTTP 403) is recorded
  as such in the lock and is not re-tried by any script.

## Determinism contract

Every derived file is a pure function of code and data: sorted keys, no timestamps, no random
numbers, no network. The lab attacks use a seeded `random.Random`. A change to any sealed file
makes `make_provenance.py --verify` fail until the seal is regenerated and committed, which makes
every change visible in the diff of `SHA256SUMS`.

## Environment

`requirements.lock` is the exact pinned dev environment (`uv export`); `uv.lock` is the full
resolution. CI runs Python 3.11, 3.12 and 3.13. The same `chain_hash` must come out on all three.
