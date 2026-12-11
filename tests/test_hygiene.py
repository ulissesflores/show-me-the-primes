# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Repository hygiene tests: license headers and forbidden strings.

Purpose
-------
Check that every code file carries an SPDX header in its first three lines and that no
text file leaks private paths, internal jargon or e-mail addresses.

Inputs
------
The files of the repository working tree (hidden directories other than .github,
node_modules and build output are skipped).

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_hygiene.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import re
from collections.abc import Iterator
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".venv", ".git", "node_modules", ".mypy_cache", ".ruff_cache", ".pytest_cache"}
SKIP_DIRS |= {".hypothesis", "__pycache__", "dist"}  # dist: the site's ignored build output
CODE_SUFFIXES = {".py", ".ts", ".js", ".mjs", ".yml", ".yaml"}
SPDX_TAG = "SPDX-License-" + "Identifier"

# Patterns are assembled from pieces so that this file does not match itself.
FORBIDDEN: dict[str, re.Pattern[str]] = {
    "home path": re.compile(re.escape("/Us" + "ers/")),
    "internal jargon (pt)": re.compile("rod" + "ada", re.IGNORECASE),
    "session word (accented)": re.compile("ses" + "são", re.IGNORECASE),
    "session word (plain)": re.compile("ses" + "sao", re.IGNORECASE),
    "state file": re.compile(re.escape("STA" + "TE.md")),
    "e-mail address": re.compile(r"[\w.+-]+" + "@" + r"[\w-]+\.[\w.]+"),
    "numbered round": re.compile("Rou" + r"nd \d"),
}
TEXT_SKIP_NAMES = {"uv.lock", "LICENSE", ".gitignore"}


def _walk() -> Iterator[Path]:
    """Yield every regular file of the working tree outside the skipped directories.

    Yields
    ------
    pathlib.Path
        Absolute path of each file.
    """
    for path in sorted(ROOT.rglob("*")):
        rel = path.relative_to(ROOT)
        # Hidden directories other than .github hold tool caches and local drafts, never published.
        hidden = any(p.startswith(".") and p != ".github" for p in rel.parts[:-1])
        if hidden or any(part in SKIP_DIRS for part in rel.parts):
            continue
        if path.is_file():
            yield path


def test_code_files_have_spdx_header() -> None:
    """Every code file has an SPDX tag within its first three lines."""
    missing: list[str] = []
    for path in _walk():
        if path.suffix not in CODE_SUFFIXES:
            continue
        head = path.read_text(encoding="utf-8").splitlines()[:3]
        if not any(SPDX_TAG in line for line in head):
            missing.append(str(path.relative_to(ROOT)))
    assert not missing, f"files without SPDX header: {missing}"


def test_no_forbidden_strings_in_text_files() -> None:
    """No text file contains private paths, internal jargon or e-mail addresses."""
    hits: list[str] = []
    for path in _walk():
        rel = path.relative_to(ROOT)
        # Third-party files are kept verbatim: license texts and the timestamp authority's
        # certificates (which carry the authority's own contact address).
        if path.name in TEXT_SKIP_NAMES or rel.parts[0] == "LICENSES":
            continue
        if rel.parts[:2] == ("data", "timestamps"):
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for label, pattern in FORBIDDEN.items():
            if pattern.search(text):
                hits.append(f"{rel}: {label}")
    assert not hits, f"forbidden content found: {hits}"
