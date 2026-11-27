# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the layered primality checks.

Purpose
-------
Check Miller-Rabin, the strong Lucas test and BPSW against trial division and against
well-known pseudoprimes, Carmichael numbers and large primes.

Inputs
------
The ``twoprimes.primality`` module.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_primality.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from math import isqrt

import pytest
from hypothesis import given, settings
from hypothesis import strategies as st

from twoprimes.primality import (
    FIRST_64_PRIMES,
    PROBABLE_PRIME_LABEL,
    check,
    is_bpsw_prime,
    is_probable_prime_mr64,
    miller_rabin,
    strong_lucas,
)

STRONG_PSEUDOPRIMES_BASE2 = [2047, 3277, 4033, 4681, 8321]
STRONG_LUCAS_PSEUDOPRIMES = [5459, 5777, 10877, 16109, 18971]
CARMICHAEL = [561, 1105, 1729, 2465, 2821, 6601]


def _trial_division(n: int) -> bool:
    """Decide primality by trial division.

    Parameters
    ----------
    n : int
        Candidate.

    Returns
    -------
    bool
        ``True`` if ``n`` is prime.
    """
    if n < 2:
        return False
    return all(n % d for d in range(2, isqrt(n) + 1))


def test_first_64_primes() -> None:
    """The fixed base set is the first 64 primes."""
    assert len(FIRST_64_PRIMES) == 64
    assert FIRST_64_PRIMES[0] == 2
    assert FIRST_64_PRIMES[-1] == 311
    assert all(_trial_division(p) for p in FIRST_64_PRIMES)


@settings(max_examples=400, deadline=None)
@given(st.integers(min_value=0, max_value=10**6 - 1))
def test_matches_trial_division(n: int) -> None:
    """Every layer agrees with trial division below one million."""
    expected = _trial_division(n)
    assert is_bpsw_prime(n) is expected
    assert is_probable_prime_mr64(n) is expected
    assert check(n).probable_prime is expected
    if expected:
        assert strong_lucas(n)


def test_exhaustive_small_range() -> None:
    """The layers agree with trial division for every n below 20000."""
    for n in range(20000):
        assert check(n).probable_prime is _trial_division(n), n


def test_strong_lucas_pseudoprime_list_is_exact() -> None:
    """Below 20000 the composites passing the strong Lucas test are exactly the known five."""
    found = [n for n in range(3, 20000, 2) if strong_lucas(n) and not _trial_division(n)]
    assert found == STRONG_LUCAS_PSEUDOPRIMES


@pytest.mark.parametrize("n", STRONG_PSEUDOPRIMES_BASE2)
def test_base2_strong_pseudoprimes(n: int) -> None:
    """Base-2 strong pseudoprimes pass base 2 but fail BPSW and the layered check."""
    assert miller_rabin(n, [2])
    assert not is_bpsw_prime(n)
    assert not check(n).probable_prime


@pytest.mark.parametrize("n", STRONG_LUCAS_PSEUDOPRIMES)
def test_strong_lucas_pseudoprimes(n: int) -> None:
    """Strong Lucas pseudoprimes pass the Lucas test but fail BPSW."""
    assert strong_lucas(n)
    assert not miller_rabin(n, [2])
    assert not is_bpsw_prime(n)
    assert not check(n).probable_prime


@pytest.mark.parametrize("n", CARMICHAEL)
def test_carmichael_numbers(n: int) -> None:
    """Carmichael numbers are rejected."""
    assert not is_bpsw_prime(n)
    assert not is_probable_prime_mr64(n)
    assert not check(n).probable_prime


def test_large_primes_and_composite() -> None:
    """Mersenne primes pass, 2**127 + 1 and squares of primes fail."""
    for exponent in (127, 521):
        result = check(2**exponent - 1)
        assert result.probable_prime
        assert result.layers == ("miller-rabin-64", "bpsw")
        assert result.label == PROBABLE_PRIME_LABEL
    assert not check(2**127 + 1).probable_prime
    assert not check((2**127 - 1) ** 2).probable_prime
    assert not is_bpsw_prime((2**61 - 1) ** 2)


def test_label_never_claims_proof() -> None:
    """The label says probable and never says proven."""
    assert "proven" not in PROBABLE_PRIME_LABEL
    assert PROBABLE_PRIME_LABEL == "probable prime (BPSW + 64-base Miller-Rabin)"
    assert check(2**127 - 1).label == PROBABLE_PRIME_LABEL


def test_edge_cases() -> None:
    """Negative numbers, 0, 1, 2, 3 and even numbers behave."""
    assert not check(-7).probable_prime
    assert not check(0).probable_prime
    assert not check(1).probable_prime
    assert check(2).probable_prime
    assert check(3).probable_prime
    assert not check(10**30).probable_prime
    assert not strong_lucas(1)
    assert strong_lucas(2)
    assert not strong_lucas(4)
    assert not strong_lucas(9)
