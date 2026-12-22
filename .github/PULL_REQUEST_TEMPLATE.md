## What changes, and why

<!-- Two or three lines. Link the issue if there is one. -->

## Checks

- [ ] `uv run pytest -q`
- [ ] `uv run ruff check . && uv run ruff format --check .`
- [ ] `uv run mypy`
- [ ] `uvx interrogate -c pyproject.toml src tests scripts make_provenance.py run_all.py`
- [ ] `uvx --with charset-normalizer reuse lint`
- [ ] `python make_provenance.py --verify`
- [ ] I did not edit a frozen file (`PREREGISTRATION.md` above its amendments, `data/preregistration.*`, `data/challenge-ladder.json`, `data/timestamps/`); I re-sealed with `python run_all.py --seal` if a sealed file changed
- [ ] New functionality comes with a test (added or updated) in this pull request, and a number, a claim or a behaviour that changed has its locking test changed too
- [ ] No secret, token, personal path or e-mail address in the diff

By contributing you agree that your contribution is licensed under the terms in `NOTICE`.
