# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Metadata consistency tests.

Purpose
-------
Check that the version and licensing metadata agree across every metadata file.

Inputs
------
pyproject.toml, CITATION.cff, codemeta.json, .zenodo.json and the package.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_metadata.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import re
import tomllib
from pathlib import Path

import twoprimes

ROOT = Path(__file__).resolve().parent.parent


def _cff_version() -> str:
    """Read the version field of CITATION.cff with a simple regular expression.

    Returns
    -------
    str
        The version string.
    """
    text = (ROOT / "CITATION.cff").read_text(encoding="utf-8")
    match = re.search(r"^version:\s*(\S+)\s*$", text, re.MULTILINE)
    assert match is not None
    return match.group(1)


def test_versions_agree() -> None:
    """All metadata files and the package report the same version."""
    with (ROOT / "pyproject.toml").open("rb") as handle:
        pyproject_version = tomllib.load(handle)["project"]["version"]
    codemeta = json.loads((ROOT / "codemeta.json").read_text(encoding="utf-8"))
    zenodo = json.loads((ROOT / ".zenodo.json").read_text(encoding="utf-8"))
    versions = {
        pyproject_version,
        _cff_version(),
        codemeta["version"],
        zenodo["version"],
        twoprimes.__version__,
    }
    assert versions == {"0.1.0"}


def test_zenodo_is_closed() -> None:
    """The Zenodo record stays closed until a DOI is explicitly authorized."""
    zenodo = json.loads((ROOT / ".zenodo.json").read_text(encoding="utf-8"))
    assert zenodo["access_right"] == "closed"


def test_citation_has_no_email() -> None:
    """CITATION.cff carries no e-mail address."""
    text = (ROOT / "CITATION.cff").read_text(encoding="utf-8")
    assert re.search(r"[\w.+-]+" + "@" + r"[\w-]+\.[\w.]+", text) is None


def test_no_changelog_or_roadmap() -> None:
    """The pre-DOI repository has neither a changelog nor a roadmap."""
    assert not (ROOT / "CHANGELOG.md").exists()
    assert not (ROOT / "ROADMAP.md").exists()
