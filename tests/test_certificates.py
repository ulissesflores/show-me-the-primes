# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the ECPP primality certificates of the factored RSA records (ADR-0002, layer 3).

Purpose
-------
Lock three properties: (1) every factor ``p`` and ``q`` of every factored record has a
certificate whose SHA-256 matches ``data/certificates/index.json``; (2) each certificate is
about the right number (a certificate for another integer is rejected); (3) PARI/GP
``primecertisvalid`` returns 1 for every certificate. Property (3) needs the ``gp`` binary; it
is skipped locally without it and fails in CI (``CI`` set) without it.

How to run: ``uv run pytest tests/test_certificates.py``.
Author: Carlos Ulisses Flores (ORCID 0000-0002-6034-7765).
Repository: https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import ast
import hashlib
import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
CERTS = ROOT / "data" / "certificates"
INDEX: dict[str, dict[str, str]] = json.loads((CERTS / "index.json").read_text())
RECORDS = [
    r
    for r in json.loads((ROOT / "data" / "challenges.json").read_text())["challenges"]
    if r.get("status") == "factored" and r.get("p") and r.get("q")
]


def certified_number(text: str) -> int:
    """Return the integer that a GP ``primecert`` certificate claims to prove prime.

    Parameters
    ----------
    text : str
        Certificate in GP text syntax: a list of ``[N, t, s, a4, [x, y]]`` steps.

    Returns
    -------
    int
        ``N`` of the first step.
    """
    steps = ast.literal_eval(text.strip())
    return int(steps[0][0])


def proves(text: str, n: int) -> bool:
    """Tell whether a certificate is about ``n`` (structure only, not the ECPP arithmetic).

    Parameters
    ----------
    text : str
        Certificate in GP text syntax.
    n : int
        Integer the caller wants proven prime.

    Returns
    -------
    bool
        True when the certificate's first ``N`` equals ``n``.
    """
    return certified_number(text) == n


def test_every_factor_has_a_certificate_with_matching_hash() -> None:
    """Every p and q of every factored record has a certificate file whose hash is indexed."""
    expected = {f"{r['name']}-{label}.gp" for r in RECORDS for label in ("p", "q")}
    assert set(INDEX) == expected
    assert len(expected) == 2 * len(RECORDS)
    for name, meta in INDEX.items():
        data = (CERTS / name).read_bytes()
        assert hashlib.sha256(data).hexdigest() == meta["sha256"], name


def test_each_certificate_is_about_its_factor() -> None:
    """Each certificate proves its own factor and is rejected for the other factor."""
    for rec in RECORDS:
        p_text = (CERTS / f"{rec['name']}-p.gp").read_text()
        q_text = (CERTS / f"{rec['name']}-q.gp").read_text()
        assert proves(p_text, int(rec["p"])), rec["name"]
        assert proves(q_text, int(rec["q"])), rec["name"]
        assert not proves(p_text, int(rec["q"])), rec["name"]
        assert not proves(q_text, int(rec["n"])), rec["name"]


def test_primecertisvalid_accepts_every_certificate() -> None:
    """PARI/GP ``primecertisvalid`` returns 1 for every certificate (needs ``gp``)."""
    gp = shutil.which("gp")
    if gp is None:
        if os.environ.get("CI"):
            pytest.fail("PARI/GP is required in CI to check ECPP certificates")
        pytest.skip("PARI/GP not installed")
    names = sorted(INDEX)
    script = "".join(
        f'print(primecertisvalid(read("{(CERTS / name).as_posix()}")));\n' for name in names
    )
    run = subprocess.run(
        [gp, "-q", "-f"], input=script, capture_output=True, text=True, check=True, timeout=600
    )
    assert run.stdout.split() == ["1"] * len(names)
