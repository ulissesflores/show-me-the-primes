# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the paper-numbers registry and its verifier.

Purpose
-------
Lock the contract between the article and the repository: every printed number is an entry
that ties to a script and a committed output. The registry is empty until the article is
written, so the live checks pass trivially; the synthetic checks prove the verifier detects
a changed output, a changed script and a wrong printed value.

Inputs
------
``paper_numbers.json`` and ``scripts/verify_paper_numbers.py``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_paper_numbers.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import hashlib
import importlib.util
import json
from pathlib import Path
from types import ModuleType
from typing import Any

ROOT = Path(__file__).resolve().parent.parent


def _load() -> ModuleType:
    """Import ``scripts/verify_paper_numbers.py`` by path.

    Returns
    -------
    types.ModuleType
        The loaded verifier module.
    """
    spec = importlib.util.spec_from_file_location(
        "verify_paper_numbers", ROOT / "scripts" / "verify_paper_numbers.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _digest(path: Path) -> str:
    """Return the SHA-256 hex digest of a file.

    Parameters
    ----------
    path : pathlib.Path
        File to hash.

    Returns
    -------
    str
        Hex digest.
    """
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _entry(root: Path, printed: str = "2.713") -> dict[str, Any]:
    """Build a registry entry over two files written under ``root``.

    Parameters
    ----------
    root : pathlib.Path
        Directory that receives ``gen.py`` and ``out.json``.
    printed : str, optional
        The printed value to record.

    Returns
    -------
    dict
        A complete registry entry.
    """
    (root / "gen.py").write_text("print('x')\n", encoding="utf-8")
    (root / "out.json").write_text(json.dumps({"a": {"b": [0, 2.7131]}}), encoding="utf-8")
    return {
        "id": "n1",
        "location": "Table 1",
        "printed": printed,
        "script": "gen.py",
        "output": "out.json",
        "key": "a.b.1",
        "script_sha256": _digest(root / "gen.py"),
        "output_sha256": _digest(root / "out.json"),
    }


def test_registry_schema_and_live_check_pass() -> None:
    """The committed registry has the expected shape and verifies (empty or not)."""
    registry = json.loads((ROOT / "paper_numbers.json").read_text(encoding="utf-8"))
    assert registry["schema_version"] == 1
    assert isinstance(registry["numbers"], list)
    assert _load().check(registry["numbers"]) == []


def test_a_consistent_entry_verifies(tmp_path: Path) -> None:
    """An entry whose hashes and value agree produces no problem."""
    entry = _entry(tmp_path)
    assert _load().check([entry], root=tmp_path) == []


def test_changed_output_script_or_value_is_detected(tmp_path: Path) -> None:
    """Altering the output, the script or the printed value is reported."""
    module = _load()
    entry = _entry(tmp_path)
    assert module.check([{**entry, "printed": "9.999"}], root=tmp_path)
    (tmp_path / "gen.py").write_text("print('y')\n", encoding="utf-8")
    assert any("script changed" in p for p in module.check([entry], root=tmp_path))
    entry = _entry(tmp_path)
    (tmp_path / "out.json").write_text(json.dumps({"a": {"b": [0, 3.5]}}), encoding="utf-8")
    assert any("output changed" in p for p in module.check([entry], root=tmp_path))


def test_incomplete_entry_is_reported(tmp_path: Path) -> None:
    """An entry without required fields is reported, not ignored."""
    assert _load().check([{"id": "n2"}], root=tmp_path)
