# Code reference

Every file of the repository: purpose, inputs, outputs, author and licence. Files that carry
a header describe themselves in their module docstring; this table is generated from those
docstrings and covers the files that cannot carry one (data, proofs, generated files). Frozen
files are never edited to add a header; their licence is declared in `REUSE.toml`.

Code licence: Apache-2.0. Text, figures and data: CC-BY-4.0. The time-stamp authority's certificates are third-party and unmodified.

## Entry points

| File | Purpose | Inputs | Outputs | Author | Licence |
|---|---|---|---|---|---|
| `run_all.py` | Single entry point: rebuild the results, run the tests, check the seal. | The repository working tree (code, data, tests). No network access, no arguments needed. | Rebuilt ``output/parts/*.json`` and ``output/results.json`` (identical bytes when the seal holds), test results on standard output, and the final line ``provenance verified``. With ``--seal`` the seal files are rewritten before the check (use it after an intended change, then commit the new seal). | Carlos Ulisses Flores | Apache-2.0 |
| `make_provenance.py` | Seal the repository: one chain hash, a SHA256SUMS file and an in-toto statement. | The files selected by ``SEALED`` below (code, tests, data, results) and, for the informational block only, the figures, the lock files, the pre-registration ``.ots`` proof and the git state. | ``output/provenance.json`` chain hash, per-file digests, informational block. ``output/hash-chain.md`` the same information for humans. ``SHA256SUMS`` one line per sealed file; ``shasum -a 256 -c SHA256SUMS`` must pass. ``output/provenance.intoto.json`` an in-toto v1 statement whose subjects are the sealed files (a SLSA v1 provenance predicate that records ``run_all.py`` as the entry point; it is not signed and claims no SLSA level). | Carlos Ulisses Flores | Apache-2.0 |

## Package `src/twoprimes/`

| File | Purpose | Inputs | Outputs | Author | Licence |
|---|---|---|---|---|---|
| `src/twoprimes/__init__.py` | Show Me the Primes: package root. | None. | The ``__version__`` string. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/__main__.py` | Command line interface: ``python -m twoprimes verify N p``. | The subcommand ``verify``, then N and p as decimal digits; optional ``--json``. | Text (or JSON) on standard output. Exit status 0 when the factorization holds, 1 when it does not, 2 for invalid input. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/claims.py` | Register of public claims against RSA and ECC, with a fixed verdict taxonomy. | ``data/claims.json``, ``data/sources.lock.json`` and ``data/challenges.json``. | A list of schema errors per row (empty when valid) and ``output/parts/claims.json`` (deterministic, sorted keys) when run as a script. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/crossover.py` | Crossover table for the 2026 asymptotic claims on factoring and elliptic-curve logarithms. | Constants and thresholds quoted from sources, each with its identifier in ``data/sources.lock.json``. The inversion is recomputed here from the stated forms. | A dictionary (``build_part``) written as ``output/parts/crossover.json``, plus the pure functions ``wins`` and ``unwarned_wins`` used by the tests and by the results guard. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/ecpp_verify.py` | Clean-room verifier for elliptic-curve primality proofs (ECPP) in pure Python, independent of PARI/GP. | A certificate in GP text syntax (`data/certificates/*.gp`) and optionally the integer it must prove prime. | The proven prime, or a `CertificateError` naming the first failed condition; `python -m twoprimes.ecpp_verify FILE...` prints ACCEPTED or REJECTED per file. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/lab.py` | Educational factoring attacks and the synthetic weak keys they break. | Integers only: moduli, public exponents, ciphertexts and a seeded random generator. | Factor pairs ``(p, q)`` with ``p <= q`` (or ``None`` when the attack does not apply), recovered private exponents and messages, and ``SyntheticKey`` records. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/primality.py` | Layered probable-prime tests: 64-base Miller-Rabin and Baillie-PSW. | Non-negative Python integers. | Booleans from the individual tests and a ``PrimalityResult`` from ``check``. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/quantum.py` | Classical state-vector simulation of Shor's order finding, and the quantum literature table. | ``data/quantum-table.json``. The simulation takes N (15 or 21) and a base ``a`` coprime to N. | ``ShorResult`` objects, the table, the qubit gap, and ``output/parts/quantum.json`` (deterministic, sorted keys) when run as a script. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/scale.py` | Cost model for factoring records: order-of-magnitude bands, never a single number. | Reported figures hard-coded below, each with the identifier of its entry in ``data/sources.lock.json``. The frozen text ``PREREGISTRATION.md`` is read only by the tests. | A dictionary (``build_part``) written as ``output/parts/scale.json``. Every cost or energy value in it is a band object ``{"min", "max", "unit"}`` with ``min < max``; a bare number under a ``cost*`` or ``energy*`` key is a violation reported by ``cost_band_violations``. | Carlos Ulisses Flores | Apache-2.0 |
| `src/twoprimes/verify.py` | Verify a claimed factorization N = p * q and label the number N honestly. | Decimal strings of N and p (digits only, at most 2000 digits each). The challenge and ladder tables are read from the ``data/`` directory of the repository, located relative to this file. | A ``VerifyResult``; the command line prints it as text or JSON. | Carlos Ulisses Flores | Apache-2.0 |

## Builders and tools `scripts/`

| File | Purpose | Inputs | Outputs | Author | Licence |
|---|---|---|---|---|---|
| `scripts/build_certificates.py` | Build ECPP primality certificates for the factors of every factored RSA record. | ``data/challenges.json`` (records with ``status == "factored"`` and both ``p`` and ``q``). Requires the PARI/GP binary ``gp`` on ``PATH`` (``brew install pari`` / ``apt install pari-gp``). | ``data/certificates/<record>-<p\|q>.gp``: one certificate per factor, in GP's native text syntax (a vector of ``[N, t, s, a4, [x, y]]`` steps, readable with GP ``read``), and ``data/certificates/index.json`` with the SHA-256 of each certificate file. | Carlos Ulisses Flores | Apache-2.0 |
| `scripts/build_challenges.py` | Build data/challenges.json from archived captures of the RSA challenge numbers. | ``--captures DIR`` holding the captures named in the source lock, whose SHA-256 digests are checked against ``data/sources.lock.json`` before use. | ``data/challenges.json`` (or the path given with ``--out``). Divergences between the sources are printed on standard output. | Carlos Ulisses Flores | Apache-2.0 |
| `scripts/build_results.py` | Merge every ``output/parts/*.json`` into the single ``output/results.json``. | ``output/parts/*.json`` (or the directory given with ``--parts``) and ``data/sources.lock.json`` (to resolve the sources of reported figures). | ``output/results.json`` (or the path given with ``--out``). Exit status 1 and a message if a guard fails; nothing is written in that case. | Carlos Ulisses Flores | Apache-2.0 |
| `scripts/build_test_vectors.py` | Build data/test-vectors.json, the parity vectors for the verifier. | ``data/challenges.json`` and ``data/challenge-ladder.json``. | ``data/test-vectors.json`` (or the path given with ``--out``). | Carlos Ulisses Flores | Apache-2.0 |
| `scripts/build_primality_vectors.py` | Build data/primality-adversarial.json, the composites that fool weak primality tests (Carmichael numbers of Chernick form, strong pseudoprimes, prime squares) and prime controls. | None; every stated property is recomputed and the script stops if one fails. | `data/primality-adversarial.json` (or the path given with `--out`). | Carlos Ulisses Flores | Apache-2.0 |
| `scripts/generate_ladder.py` | Generate the challenge ladder: semiprimes whose factors are never written anywhere. | Optional ``--out FILE`` (default ``data/challenge-ladder.json``) and ``--force``. | The JSON ladder file with a top-level note and one record per rung. | Carlos Ulisses Flores | Apache-2.0 |
| `scripts/generate_nums_series.py` | Generate data/nums-series.json: composites derived from the binary digits of pi (unknown factorization, not RSA-style semiprimes). | None; pi comes from Machin's formula in exact integer arithmetic. | `data/nums-series.json` (or the path given with `--out`). | Carlos Ulisses Flores | Apache-2.0 |
| `scripts/make_figures.py` | Draw the figures for the cost model and the crossover table. | The modules ``twoprimes.scale`` and ``twoprimes.crossover`` (no files are read). | PNG and SVG files in ``output/figures/``. Matplotlib is imported only inside the drawing functions, so this module can be imported without the ``figures`` dependency group. | Carlos Ulisses Flores | Apache-2.0 |
| `scripts/verify_paper_numbers.py` | Check that every number printed in the article ties to a script and a committed output. | ``paper_numbers.json`` and the files it names. | One line per problem on standard error; exit status 1 if there is any, otherwise a line ``paper numbers verified: N``. | Carlos Ulisses Flores | Apache-2.0 |

## Benchmarks `benchmarks/`

| File | Purpose | Inputs | Outputs | Author | Licence |
|---|---|---|---|---|---|
| `benchmarks/lab_scaling.py` | Time the lab attacks as the synthetic modulus grows (informational, never sealed). | Optional ``--bits`` list (bit length of each prime, default 16 20 24 28 32) and ``--seed``. | A text table on standard output: prime bits, modulus bits, seconds per attack. | Carlos Ulisses Flores | Apache-2.0 |
| `benchmarks/verify_vs_produce.py` | Measure the asymmetry between verifying a factorization and producing it (informational, never sealed). | Optional `--seed` and `--out`; reads `data/challenges.json`. | `benchmarks/results/verify_vs_produce.json`: median and interquartile range of produce and verify times for 64 to 128-bit moduli, and verify times of the real RSA challenge factors. | Carlos Ulisses Flores | Apache-2.0 |
| `benchmarks/shor_wall.py` | Measure where the classical state-vector simulation of Shor stops (time and peak memory per counting-register size; informational, never sealed). | Optional `--time-cap`, `--memory-cap` and `--out`. | `benchmarks/results/shor_wall.json`: one point per size until the first cap is hit, and where and why it stopped. | Carlos Ulisses Flores | Apache-2.0 |
| `benchmarks/results/*.json` | Measured results of the two benchmarks above, machine dependent | The benchmark scripts | Read by humans; asserted by no test | Carlos Ulisses Flores | CC-BY-4.0 |
| `benchmarks/README.md` | How to read the benchmark results | None | Reference | Carlos Ulisses Flores | CC-BY-4.0 |

## Tests `tests/`

| File | Purpose | Inputs | Outputs | Author | Licence |
|---|---|---|---|---|---|
| `tests/test_certificates.py` | Tests for the ECPP primality certificates of the factored RSA records (ADR-0002, layer 3). | `data/certificates/`, `data/challenges.json`; the PARI/GP binary for the validity check | Pass or fail per check; the validity check is skipped locally without PARI/GP and fails in CI | Carlos Ulisses Flores | Apache-2.0 |
| `tests/__init__.py` | Marks the test folder as a package. | None | None | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_challenges.py` | Consistency tests for data/challenges.json. | ``data/challenges.json`` and ``data/sources.lock.json``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_claims.py` | Schema tests for the register of claims (data/claims.json). | ``data/claims.json``, ``data/sources.lock.json``, ``data/challenges.json``, ``output/parts/claims.json``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_crossover.py` | Tests for the crossover table (``twoprimes.crossover``) and its figure rules. | ``twoprimes.crossover``, ``output/parts/crossover.json``, ``data/sources.lock.json``, ``docs/findings.md`` and ``scripts/make_figures.py`` (read as plain data, no plotting). | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_ecpp_verify.py` | Tests for the clean-room ECPP verifier. | `data/certificates/`; the PARI/GP binary for the cross-check | Pass or fail per check; the PARI cross-check is skipped locally without `gp` and fails in CI | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_hygiene.py` | Repository hygiene tests: license headers and forbidden strings. | The files of the repository working tree (the virtual environment, git data and node_modules are skipped). | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_lab.py` | Tests for the educational attack lab: each attack recovers its synthetic key. | Keys generated in the tests from ``random.Random(SEED)``; nothing is read from disk. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_lab_audit.py` | Runtime proof (PEP 578 audit hook) that the attack lab touches no file, network, process or native code. | Synthetic keys generated in the test | Pass or fail per check | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_ladder.py` | Tests for the challenge ladder and its generator. | ``data/challenge-ladder.json`` and ``scripts/generate_ladder.py``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_metamorphic.py` | Metamorphic tests: monotonicity, transitivity, containment, widening, double inversion of thresholds and order invariance of the results. | `twoprimes.scale`, `crossover`, `claims`, `quantum` | Pass or fail per relation | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_metadata.py` | Metadata consistency tests. | pyproject.toml, CITATION.cff, codemeta.json, .zenodo.json and the package. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_nums_series.py` | Tests for the pi-derived composite series. | `data/nums-series.json`, `scripts/generate_nums_series.py`; PARI/GP for the cross-check | Pass or fail per check | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_paper_numbers.py` | Tests for the paper-numbers registry and its verifier. | ``paper_numbers.json`` and ``scripts/verify_paper_numbers.py``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_preregistration.py` | Immutability test for the pre-registration. | ``PREREGISTRATION.md`` and ``data/preregistration.sha256``. | Pass or fail. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_primality.py` | Tests for the layered primality checks. | The ``twoprimes.primality`` module. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_primality_adversarial.py` | Tests for the adversarial primality vectors. | `data/primality-adversarial.json`; PARI/GP for the cross-check | Pass or fail per check | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_provenance.py` | Tests for the seal (``make_provenance.py``) and the entry point (``run_all.py``). | The working tree (copied into a temporary directory) and ``run_all.py``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_quantum.py` | Tests for the Shor order-finding simulation (including a chi-square test against the closed-form law) and the quantum literature table. | ``data/quantum-table.json``, ``data/sources.lock.json``, ``output/parts/quantum.json``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_results_guard.py` | Guard tests applied to ``output/results.json``, the file the website consumes. | ``output/results.json``, ``output/parts/*.json``, ``data/sources.lock.json`` and ``scripts/build_results.py``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_scale.py` | Tests for the cost model (``twoprimes.scale``): frozen constants, checks and bands. | ``twoprimes.scale``, ``PREREGISTRATION.md``, ``data/sources.lock.json``, ``output/parts/scale.json`` and ``docs/findings.md``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_sources_lock.py` | Schema tests for the source lock file. | ``data/sources.lock.json``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |
| `tests/test_verify.py` | Tests for the verifier and its command line interface. | ``data/test-vectors.json``, ``data/challenges.json`` and ``data/challenge-ladder.json``. | Pass or fail per check. | Carlos Ulisses Flores | Apache-2.0 |

## Data, evidence and results

| File | Purpose | Inputs | Outputs | Author | Licence |
|---|---|---|---|---|---|
| `data/challenges.json` | RSA challenge numbers with published factors, digits, bits, date and team | Archived captures (via `scripts/build_challenges.py`) | Read by the verifier, the claims register and the tests | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/challenge-ladder.json` | Frozen challenge ladder: N, bit length, rung and SHA-256 per rung; factors never stored | `scripts/generate_ladder.py`, run once (not re-runnable) | Read by the verifier and the tests | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/claims.json` | Register of public claims against RSA and ECC with a fixed verdict taxonomy | Hand-curated with sources | Validated by `twoprimes.claims` | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/quantum-table.json` | Sourced table of quantum resource estimates for factoring | Hand-curated with sources | Read by `twoprimes.quantum` | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/sources.lock.json` | Every source cited: URL, date read, digest of the capture | Hand-curated; digests computed | Resolved by the results guard and the tests | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/captures/wb-gdp.json` | World Bank API response for world GDP (series NY.GDP.MKTP.CD), read on 2026-11-30, unmodified | Captured live; no archive copy exists | Checked against its digest in `data/sources.lock.json` by `tests/test_sources_lock.py` | The World Bank | CC-BY-4.0 |
| `data/test-vectors.json` | Verification vectors shared by the Python and JavaScript verifiers | `scripts/build_test_vectors.py` | Read by `tests/test_verify.py` and the site tests | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/primality-adversarial.json` | Adversarial primality vectors shared by the Python and JavaScript verifiers | `scripts/build_primality_vectors.py` | Sealed; read by `tests/test_primality_adversarial.py` | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/nums-series.json` | Composites of unknown factorization derived from the digits of pi, six sizes | `scripts/generate_nums_series.py` | Sealed; read by `tests/test_nums_series.py` | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/certificates/*.gp`, `index.json` | ECPP primality certificate for each prime factor of each factored record, and an index with SHA-256 digests | `scripts/build_certificates.py` (PARI/GP `primecert`) | Checked with `primecertisvalid` by `tests/test_certificates.py` and in CI | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/preregistration.sha256` and `.ots`, `.tsq`, `.tsr` | SHA-256 of the frozen pre-registration and its OpenTimestamps and RFC 3161 proofs | Computed once from `PREREGISTRATION.md` | Checked by `tests/test_preregistration.py`, `ots verify` and `openssl ts -verify` | Carlos Ulisses Flores | CC-BY-4.0 |
| `data/timestamps/freetsa-cacert.pem`, `freetsa-tsa.crt` | Third-party certificates of the time-stamp authority, unmodified | Published by FreeTSA | Used to verify the `.tsr` proof | Carlos Ulisses Flores | LicenseRef-FreeTSA-public-certificate |
| `PREREGISTRATION.md` | Predictions, tolerances and decision rules fixed before the model ran; dated amendments only | Written once | Hash recomputed by `tests/test_preregistration.py` | Carlos Ulisses Flores | CC-BY-4.0 |
| `paper_numbers.json` | Registry of every number printed in the article (empty until the article exists) | Filled when the article is written | Checked by `scripts/verify_paper_numbers.py` and `tests/test_paper_numbers.py` | Carlos Ulisses Flores | CC-BY-4.0 |
| `output/parts/*.json` | One derived part per module (scale, crossover, quantum, claims) | `python -m twoprimes.<module>` | Merged by `scripts/build_results.py` | Carlos Ulisses Flores | CC-BY-4.0 |
| `output/results.json` | Merged results consumed by the website and the tests | `scripts/build_results.py` | Sealed; parity-checked by the site tests | Carlos Ulisses Flores | CC-BY-4.0 |
| `output/figures/*.png`, `*.svg` | Figures with a stated claim each | `scripts/make_figures.py` | Embedded in the README and the article; not hashed (toolchain-dependent) | Carlos Ulisses Flores | CC-BY-4.0 |
| `output/provenance.json`, `hash-chain.md`, `provenance.intoto.json`, `SHA256SUMS` | The seal in four formats | `make_provenance.py` | Checked by `make_provenance.py --verify` and `shasum -a 256 -c SHA256SUMS` | Carlos Ulisses Flores | CC-BY-4.0 |

## Documentation, metadata and automation

| File | Purpose | Inputs | Outputs | Author | Licence |
|---|---|---|---|---|---|
| `docs/findings.md` | Results and sensitivity, one section per deliverable | Committed parts in `output/parts/` | Read by tests that lock its numbers | Carlos Ulisses Flores | CC-BY-4.0 |
| `docs/algorithm.md` | Cost model, crossover math, primality layers, verifier, Shor simulation | None | Reference | Carlos Ulisses Flores | CC-BY-4.0 |
| `docs/architecture.md` | Layers, data flow, trust boundaries | None | Reference | Carlos Ulisses Flores | CC-BY-4.0 |
| `docs/code-reference.md` | This file | None | Reference | Carlos Ulisses Flores | CC-BY-4.0 |
| `docs/adr/0001` to `0005` | Architecture decision records (layout, primality, cost model, provenance, ethics) | None | Reference | Carlos Ulisses Flores | CC-BY-4.0 |
| `REPRODUCIBILITY.md` | Two-seals contract, Track 1 and Track 2, what cannot be re-run | None | Reference | Carlos Ulisses Flores | CC-BY-4.0 |
| `SECURITY.md`, `CONTRIBUTING.md`, `NOTICE` | Vulnerability reporting, contribution rules, licence notice | None | Reference | Carlos Ulisses Flores | CC-BY-4.0 |
| `CITATION.cff`, `codemeta.json`, `.zenodo.json` | Scientific metadata | None | Checked by `tests/test_metadata.py` | Carlos Ulisses Flores | CC-BY-4.0 |
| `pyproject.toml`, `uv.lock`, `requirements.txt`, `requirements.lock` | Package, tool configuration and pinned environment | `uv lock`, `uv export` | Used by `uv`, `pip` and CI | Carlos Ulisses Flores | Apache-2.0 |
| `REUSE.toml`, `LICENSES/` | Licence coverage for files that cannot carry a header; licence texts | None | Checked by `reuse lint` | Carlos Ulisses Flores | Apache-2.0 |
| `.github/workflows/ci.yml`, `scorecard.yml` | Continuous integration and OpenSSF Scorecard; actions pinned by commit SHA | The repository | Pass or fail per job | Carlos Ulisses Flores | Apache-2.0 |
| `colab/replication.ipynb` | Replication notebook parameterised by `REPO_URL` and `REF` | A repository URL and a tag or commit | Per-step pass or fail and the chain hash | Carlos Ulisses Flores | Apache-2.0 |
