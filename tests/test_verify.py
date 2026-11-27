# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the verifier and its command line interface.

Purpose
-------
Run every vector of data/test-vectors.json through the Python verifier and through the
command line, and check the three exclusive labels and the input limits.

Inputs
------
``data/test-vectors.json``, ``data/challenges.json`` and ``data/challenge-ladder.json``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_verify.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

import pytest

from twoprimes.verify import LABEL_NOT, InvalidInputError, label_for, verify

ROOT = Path(__file__).resolve().parent.parent
VECTORS = json.loads((ROOT / "data" / "test-vectors.json").read_text(encoding="utf-8"))
CHALLENGES = json.loads((ROOT / "data" / "challenges.json").read_text(encoding="utf-8"))
LADDER = json.loads((ROOT / "data" / "challenge-ladder.json").read_text(encoding="utf-8"))


def _run_cli(*args: str) -> subprocess.CompletedProcess[str]:
    """Run ``python -m twoprimes`` in a subprocess.

    Parameters
    ----------
    *args : str
        Command line arguments.

    Returns
    -------
    subprocess.CompletedProcess
        The completed process with captured text output.
    """
    env = dict(os.environ, PYTHONPATH=str(ROOT / "src"))
    return subprocess.run(
        [sys.executable, "-m", "twoprimes", *args],
        capture_output=True,
        text=True,
        env=env,
        cwd=ROOT,
        check=False,
    )


@pytest.mark.parametrize("vec", VECTORS["vectors"], ids=lambda v: str(v["id"]))
def test_vector_python(vec: dict[str, Any]) -> None:
    """The Python verifier reproduces the full expected result of each vector."""
    assert verify(vec["n"], vec["p"]).to_dict() == vec["expected"]


@pytest.mark.parametrize("vec", VECTORS["vectors"], ids=lambda v: str(v["id"]))
def test_vector_cli(vec: dict[str, Any]) -> None:
    """The command line reproduces the expected result, label and exit status."""
    expected = vec["expected"]
    proc = _run_cli("verify", vec["n"], vec["p"], "--json")
    assert json.loads(proc.stdout) == expected
    assert proc.returncode == (0 if expected["ok"] else 1)
    text = _run_cli("verify", vec["n"], vec["p"])
    assert text.returncode == proc.returncode
    if expected["label"] == LABEL_NOT:
        assert f"!!! {LABEL_NOT} !!!" in text.stdout
    else:
        assert f"Label: {expected['label']}" in text.stdout
        assert "NOT an RSA" not in text.stdout


@pytest.mark.parametrize("bad", VECTORS["invalid"], ids=lambda v: str(v["id"]))
def test_invalid_inputs(bad: dict[str, Any]) -> None:
    """Non-digit and over-long inputs are rejected in Python and on the command line."""
    with pytest.raises(InvalidInputError):
        verify(bad["n"], bad["p"])
    proc = _run_cli("verify", bad["n"], bad["p"])
    assert proc.returncode == 2
    assert proc.stdout == ""
    assert "error:" in proc.stderr


def test_digit_limit_boundary() -> None:
    """Exactly 2000 digits is accepted; 2001 is rejected."""
    assert verify("1" * 2000, "3").ok is False
    with pytest.raises(InvalidInputError):
        verify("1" * 2001, "3")
    with pytest.raises(InvalidInputError):
        verify("15", "3" * 2001)


def test_labels_are_exclusive_and_complete() -> None:
    """Every challenge and rung has its own label; anything else gets the NOT label."""
    for entry in CHALLENGES["challenges"]:
        assert label_for(int(entry["n"])) == entry["name"]
    for rung in LADDER["rungs"]:
        assert label_for(int(rung["n"])) == f"Show Me the Primes ladder, rung {rung['rung']}"
    assert label_for(15) == LABEL_NOT
    assert label_for(int(CHALLENGES["challenges"][0]["n"]) + 1) == LABEL_NOT


def test_every_published_factorization_verifies() -> None:
    """Each factored challenge verifies with its published p and with its q."""
    for entry in CHALLENGES["challenges"]:
        if entry["status"] == "factored":
            for factor in (entry["p"], entry["q"]):
                result = verify(entry["n"], factor)
                assert result.ok
                assert result.label == entry["name"]


def test_leading_zeros_do_not_change_the_label() -> None:
    """Leading zeros are digits; the number is the same and gets the same label."""
    n = CHALLENGES["challenges"][0]["n"]
    assert verify("000" + n, CHALLENGES["challenges"][0]["p"]).label == "RSA-100"
