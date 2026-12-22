# Contributing

**English** · [Português (Brasil)](docs/community/CONTRIBUTING.pt-BR.md) · [Español](docs/community/CONTRIBUTING.es.md) · [Italiano](docs/community/CONTRIBUTING.it.md) · [עברית](docs/community/CONTRIBUTING.he.md)

Thank you for looking. This is a research repository whose numbers are sealed, so a few rules
differ from an ordinary project.

## Setup

```bash
uv sync                      # Python 3.11 or newer; installs the pinned dev environment
uv run python run_all.py     # rebuild, test, verify the seal
```

## The gate

Every change must leave all of these green:

```bash
set -o pipefail
uv run pytest -q && uv run ruff check . && uv run ruff format --check . && uv run mypy \
  && uvx interrogate -c pyproject.toml src tests scripts make_provenance.py run_all.py \
  && uvx --with charset-normalizer reuse lint
```

## Rules

1. **Every published number is asserted by a test.** If you change a number, change the test
   and explain why in the pull request.
2. **Never edit a frozen file.** `PREREGISTRATION.md` above its amendments section,
   `data/preregistration.*`, `data/challenge-ladder.json` and the TSA certificates in
   `data/timestamps/` are evidence. Amendments are dated and appended.
3. **Re-seal after an intended change.** Run `python run_all.py --seal` and commit the changed
   `SHA256SUMS`, `output/hash-chain.md`, `output/provenance.json` and
   `output/provenance.intoto.json` with your change.
4. **Bands, not numbers.** A cost or energy value is a `{min, max, unit}` band. A test fails on a
   bare number.
5. **Source or it did not happen.** A figure from the literature needs an entry in
   `data/sources.lock.json` with a URL, a date read and a digest.
6. **Headers and docstrings.** Each code file starts with the SPDX tag and the copyright line,
   has a numpy module docstring (summary, purpose, inputs, outputs, how to run, author) and numpy
   docstrings on every function and class. Text is in English.
7. **No private data.** No personal paths, no e-mail addresses (except inside third-party
   certificates), no tokens. `tests/test_hygiene.py` enforces this.
8. **Decisions go in an ADR** (`docs/adr/`), numbered and dated, never rewritten.

## Pull requests

Describe what changed and why in a few lines. Keep commits small; commit messages are in
English, imperative, with a title of at most 50 characters.

By contributing you agree that your contribution is licensed under Apache-2.0 for code and
CC-BY-4.0 for text and data, as stated in `NOTICE`.

## Security

Report vulnerabilities privately; see `SECURITY.md`.

Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).
