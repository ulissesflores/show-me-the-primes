# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the clean-room ECPP verifier (``twoprimes.ecpp_verify``).

Purpose
-------
Lock four properties: (1) the verifier accepts all 52 certificates in ``data/certificates/``
and each one proves the factor the index says it proves; (2) changing a single integer of a
single step makes it reject (a Hypothesis property over every certificate, step and field);
(3) structural damage (truncation, a swapped chain, junk) is rejected; (4) when PARI/GP is
available, ``primecertisvalid`` accepts the originals and rejects the very same mutants, so the
two implementations agree on both sides. The PARI part is skipped locally without ``gp`` and
fails in CI (``CI`` set) without it, like ``tests/test_certificates.py``.

How to run
----------
``uv run pytest -q tests/test_ecpp_verify.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import ast
import json
import os
import random
import shutil
import subprocess
from pathlib import Path

import pytest
from hypothesis import assume, given, settings
from hypothesis import strategies as st

from twoprimes import ecpp_verify as ev

ROOT = Path(__file__).resolve().parents[1]
CERTS = ROOT / "data" / "certificates"
INDEX: dict[str, dict[str, str]] = json.loads((CERTS / "index.json").read_text())
NAMES = sorted(INDEX)
RAW = {name: ast.literal_eval((CERTS / name).read_text()) for name in NAMES}
GP_CANDIDATES = ("/opt/homebrew/bin/gp",)


def gp_binary() -> str | None:
    """Locate PARI/GP by absolute path or on ``PATH`` (never through a shell alias).

    Returns
    -------
    str or None
        Path of the executable, or ``None`` if there is none.
    """
    for candidate in GP_CANDIDATES:
        if Path(candidate).is_file():
            return candidate
    return shutil.which("gp")


def mutate(name: str, step: int, field: int, delta: int) -> list[list[object]]:
    """Return a copy of one certificate with one integer shifted by ``delta``.

    Parameters
    ----------
    name : str
        Certificate file name.
    step : int
        Index of the step (taken modulo the number of steps).
    field : int
        0 ``N``, 1 ``t``, 2 ``s``, 3 ``a4``, 4 ``x``, 5 ``y`` (taken modulo 6).
    delta : int
        Non-zero amount added to the integer.

    Returns
    -------
    list
        The mutated certificate in parsed form.
    """
    cert = ast.literal_eval(repr(RAW[name]))
    row = cert[step % len(cert)]
    field %= 6
    if field < 4:
        row[field] += delta
    else:
        row[4][field - 4] += delta
    return list(cert)


def same_order_twist(name: str, step: int, field: int) -> bool:
    """Tell whether a mutation can legitimately yield another valid proof.

    On a step with ``a4 = 0`` the curve is ``y^2 = x^3 + b`` and ``b`` is forced by the point,
    so moving ``x`` or ``y`` moves ``b``. When the new ``b`` lies in the same sextic class as
    the old one the new curve has the same order and the step is still a correct proof (about
    one case in six). Every other single-integer change destroys the proof.

    Parameters
    ----------
    name : str
        Certificate file name.
    step : int
        Step index (taken modulo the number of steps).
    field : int
        Field index as in ``mutate``.

    Returns
    -------
    bool
        ``True`` for an ``x`` or ``y`` mutation of a step with ``a4 = 0``.
    """
    cert = RAW[name]
    return bool(cert[step % len(cert)][3] == 0 and field % 6 >= 4)


def accepts(cert: list[list[object]], expected: int | None = None) -> bool:
    """Tell whether the verifier accepts a parsed certificate.

    Parameters
    ----------
    cert : list
        Certificate as nested lists.
    expected : int, optional
        Integer the certificate must prove prime.

    Returns
    -------
    bool
        The verifier's verdict.
    """
    return ev.is_valid_certificate(repr(cert), expected)


@pytest.mark.parametrize("name", NAMES)
def test_every_certificate_is_accepted_and_proves_its_factor(name: str) -> None:
    """Each of the 52 certificates is accepted and proves the number the index names."""
    text = (CERTS / name).read_text()
    assert ev.verify_certificate(text) == int(INDEX[name]["n"])
    assert ev.is_valid_certificate(text, int(INDEX[name]["n"]))
    assert not ev.is_valid_certificate(text, int(INDEX[name]["n"]) + 2)


def test_there_are_52_certificates() -> None:
    """The index lists exactly 52 certificates, so the parametrised test covers all of them."""
    assert len(NAMES) == 52


@settings(max_examples=120, deadline=None)
@given(
    name=st.sampled_from(NAMES),
    step=st.integers(min_value=0, max_value=63),
    field=st.integers(min_value=0, max_value=5),
    delta=st.integers(min_value=1, max_value=2**20).flatmap(lambda d: st.sampled_from([d, -d])),
)
def test_changing_one_integer_makes_the_verifier_reject(
    name: str, step: int, field: int, delta: int
) -> None:
    """Shifting any single integer of any single step is rejected.

    The one exception, ``x`` or ``y`` of a ``a4 = 0`` step, is covered by the PARI comparison.
    """
    assume(not same_order_twist(name, step, field))
    assert not accepts(mutate(name, step, field, delta))


def test_structural_damage_is_rejected() -> None:
    """Truncation, a dropped step, a swapped step, junk and wrong types are all rejected."""
    cert = RAW["RSA-200-p.gp"]
    assert accepts(cert)
    assert not accepts(cert[:-1])
    assert accepts(cert[1:])  # a tail of a chain is a certificate for its own first N
    assert not ev.is_valid_certificate(repr(cert[1:]), int(cert[0][0]))
    assert not accepts([cert[1], cert[0], *cert[2:]])
    assert not accepts([])
    for junk in ("", "[]", "not a vector", "[[1, 2, 3]]", "__import__('os')", "[[1,2,3,4,5]]"):
        assert not ev.is_valid_certificate(junk)
    bad = ast.literal_eval(repr(cert))
    bad[0][0] = True
    assert not accepts(bad)
    bad = ast.literal_eval(repr(cert))
    bad[0][4][0] = float(bad[0][4][0])
    assert not accepts(bad)


def test_a_prime_reached_by_a_different_chain_is_not_enough() -> None:
    """A valid certificate for one number is rejected as a certificate for another."""
    text = (CERTS / "RSA-100-p.gp").read_text()
    assert not ev.is_valid_certificate(text, int(INDEX["RSA-100-q.gp"]["n"]))


def test_final_prime_check_is_exact() -> None:
    """The below-2^64 test agrees with trial division on a range and on known pseudoprimes."""

    def slow(n: int) -> bool:
        """Trial division."""
        return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))

    assert all(ev.is_prime_below_2_64(n) == slow(n) for n in range(0, 3000))
    for strong_pseudoprime in (2047, 1373653, 3215031751, 3825123056546413051):
        assert not ev.is_prime_below_2_64(strong_pseudoprime)
    assert ev.is_prime_below_2_64(2**61 - 1)
    assert not ev.is_prime_below_2_64(2**64 - 1)


def test_size_condition_is_exact_at_the_boundary() -> None:
    """``q > (N^(1/4) + 1)^2`` holds just above the real boundary and fails just below it."""
    n = 10**8  # N^(1/4) = 100, so the bound is 101^2 = 10201
    assert ev._large_enough(10202, n)
    assert not ev._large_enough(10201, n)
    assert not ev._large_enough(10200, n)


def _gp_valid(gp: str, certs: list[list[list[object]]]) -> list[str]:
    """Run ``primecertisvalid`` on several certificates in one GP session.

    Parameters
    ----------
    gp : str
        Path of the GP executable.
    certs : list
        Certificates in parsed form.

    Returns
    -------
    list of str
        One token per certificate: ``1`` valid, ``0`` invalid or malformed.
    """
    script = "".join(f"print(iferr(primecertisvalid({c!r}),E,0));\n" for c in certs)
    run = subprocess.run(
        [gp, "-q", "-f"], input=script, capture_output=True, text=True, check=True, timeout=600
    )
    return run.stdout.split()


def test_pari_and_the_verifier_agree_on_originals_and_mutants() -> None:
    """PARI accepts the same originals and rejects the same mutants as the verifier."""
    gp = gp_binary()
    if gp is None:
        if os.environ.get("CI"):
            pytest.fail("PARI/GP is required in CI to cross-check the ECPP verifier")
        pytest.skip("PARI/GP not installed")
    rng = random.Random(20261127)
    originals = [RAW[n] for n in NAMES[::6]]
    hard: list[list[list[object]]] = []
    twists: list[list[list[object]]] = []
    while len(hard) < 150 or len(twists) < 60:
        name, step, field = rng.choice(NAMES), rng.randrange(64), rng.randrange(6)
        mutant = mutate(name, step, field, rng.choice([-1, 1]) * rng.randrange(1, 2**20))
        (twists if same_order_twist(name, step, field) else hard).append(mutant)
    assert all(accepts(c) for c in originals)
    assert not any(accepts(c) for c in hard)
    assert _gp_valid(gp, originals) == ["1"] * len(originals)
    assert _gp_valid(gp, hard) == ["0"] * len(hard)
    # Where a mutant may be a correct proof of the same number, both must give the same verdict.
    assert _gp_valid(gp, twists) == ["1" if accepts(c) else "0" for c in twists]
