# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the pi-derived composite series (``data/nums-series.json``).

Purpose
-------
Lock the "nothing up my sleeve" property: (1) the binary digits of pi used by the generator
agree with an independent computation (Gauss-Legendre in ``decimal``) and with a hard-coded
prefix; (2) the committed file is exactly what the generator produces; (3) each member has the
stated size, no prime factor below 10^7, is composite, and ``k`` is the smallest value that
satisfies the rule; (4) PARI/GP, when available, agrees that each member is composite (skipped
locally without ``gp``, a failure in CI); (5) the file states that the members are not
RSA-style semiprimes, and the frozen ladder is untouched and disjoint.

How to run
----------
``uv run pytest -q tests/test_nums_series.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from decimal import Decimal, getcontext
from pathlib import Path
from typing import Any

import pytest

from twoprimes.primality import is_bpsw_prime

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import generate_nums_series as gen  # noqa: E402

PATH = ROOT / "data" / "nums-series.json"
DOC: dict[str, Any] = json.loads(PATH.read_text())
PI_100 = (
    "3.14159265358979323846264338327950288419716939937510"
    "58209749445923078164062862089986280348253421170679"
)


def gauss_legendre_pi(digits: int) -> Decimal:
    """Compute pi with the Gauss-Legendre iteration in decimal arithmetic.

    Parameters
    ----------
    digits : int
        Decimal digits of working precision (the result is good to about ``digits - 10``).

    Returns
    -------
    decimal.Decimal
        Pi.
    """
    getcontext().prec = digits + 20
    a, b, t, p = Decimal(1), Decimal(1) / Decimal(2).sqrt(), Decimal(1) / 4, Decimal(1)
    for _ in range(digits.bit_length() + 4):
        a_next = (a + b) / 2
        b = (a * b).sqrt()
        t -= p * (a - a_next) ** 2
        a, p = a_next, 2 * p
    return (a + b) ** 2 / (4 * t)


def test_pi_prefix_matches_the_hard_coded_digits() -> None:
    """``floor(pi * 10^k)`` computed from the generator's binary pi equals the known digits."""
    shift = 600
    value = gen.floor_pi_scaled(shift)
    getcontext().prec = 400
    digits = str(Decimal(value) / Decimal(2**shift))[: len(PI_100)]
    assert digits == PI_100


def test_binary_pi_agrees_with_an_independent_algorithm_at_every_size() -> None:
    """Machin in integers and Gauss-Legendre in decimal give the same ``floor(pi * 2^s)``."""
    reference = gauss_legendre_pi(720)
    for bits in gen.SIZES:
        shift = bits - 2
        getcontext().prec = 760
        assert gen.floor_pi_scaled(shift) == int(reference * Decimal(2) ** shift), bits


def test_binary_pi_agrees_with_mpmath_when_it_is_installed() -> None:
    """The same floor from mpmath at 3000 bits (skipped when mpmath is absent)."""
    mpmath = pytest.importorskip("mpmath")
    mpmath.mp.prec = 3000
    for bits in gen.SIZES:
        assert gen.floor_pi_scaled(bits - 2) == int(mpmath.floor(mpmath.pi * 2 ** (bits - 2)))


def test_the_committed_file_is_what_the_generator_produces() -> None:
    """Regenerating the series gives the committed file byte for byte."""
    fresh = json.dumps(gen.build(), indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    assert PATH.read_text() == fresh


def test_each_member_meets_the_rule_and_k_is_minimal() -> None:
    """Size, sieve bound, compositeness and the minimality of k, recomputed independently."""
    primes = gen.small_primes(gen.SIEVE_BOUND)
    assert len(primes) == 664_579  # pi(10^7)
    assert [m["bits"] for m in DOC["series"]] == list(gen.SIZES)
    for member in DOC["series"]:
        bits, k, n = member["bits"], member["k"], int(member["n"])
        start = gen.floor_pi_scaled(bits - 2) | 1
        assert n == start + 2 * k
        assert n.bit_length() == bits
        assert all(n % p for p in primes)
        assert not is_bpsw_prime(n)
        for j in range(k):  # every smaller k fails one clause of the rule
            cand = start + 2 * j
            assert any(cand % p == 0 for p in primes) or is_bpsw_prime(cand), (bits, j)


def test_the_note_and_rule_are_honest() -> None:
    """The file says what the numbers are not and states the rule."""
    note = DOC["note"]
    assert "NOT RSA-style semiprimes" in note
    assert "unknown to the author" in note
    assert "unbalanced" in note and "more than two" in note
    assert DOC["rule"] == gen.RULE
    assert DOC["sieve_bound"] == 10**7


def test_the_frozen_ladder_is_untouched_and_disjoint() -> None:
    """No series number is a ladder rung (the ladder file itself is sealed as frozen evidence)."""
    ladder = json.loads((ROOT / "data" / "challenge-ladder.json").read_text())
    rungs = {r["n"] for r in ladder["rungs"]}
    assert len(rungs) == len(ladder["rungs"])
    assert not rungs & {m["n"] for m in DOC["series"]}


def test_pari_agrees_the_members_are_composite() -> None:
    """PARI/GP ``isprime`` returns 0 for every member (``ispseudoprime`` too)."""
    gp = shutil.which("gp")
    if Path("/opt/homebrew/bin/gp").is_file():
        gp = "/opt/homebrew/bin/gp"
    if gp is None:
        if os.environ.get("CI"):
            pytest.fail("PARI/GP is required in CI to cross-check the series")
        pytest.skip("PARI/GP not installed")
    script = "".join(
        f"print(isprime({m['n']}));\nprint(ispseudoprime({m['n']}));\n" for m in DOC["series"]
    )
    run = subprocess.run(
        [gp, "-q", "-f"], input=script, capture_output=True, text=True, check=True, timeout=600
    )
    assert run.stdout.split() == ["0", "0"] * len(DOC["series"])
