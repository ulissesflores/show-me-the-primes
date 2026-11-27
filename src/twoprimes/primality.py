# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Layered probable-prime tests: 64-base Miller-Rabin and Baillie-PSW.

Purpose
-------
Decide whether an integer is a probable prime with two layers (ADR-0002): Miller-Rabin
with the first 64 primes as fixed bases, then Baillie-PSW (strong base-2 Miller-Rabin
plus a strong Lucas test with Selfridge method A parameters). The result is evidence,
never a proof: no BPSW counterexample is known, but none is ruled out either.

Inputs
------
Non-negative Python integers.

Outputs
-------
Booleans from the individual tests and a ``PrimalityResult`` from ``check``.

How to run
----------
``uv run python -c "from twoprimes.primality import check; print(check(2**127 - 1))"``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from collections.abc import Iterable
from dataclasses import dataclass
from math import isqrt

PROBABLE_PRIME_LABEL = "probable prime (BPSW + 64-base Miller-Rabin)"
COMPOSITE_LABEL = "composite (failed a primality layer)"
LAYER_MR64 = "miller-rabin-64"
LAYER_BPSW = "bpsw"


def _sieve(limit: int) -> tuple[int, ...]:
    """Return all primes below ``limit`` with a sieve of Eratosthenes.

    Parameters
    ----------
    limit : int
        Exclusive upper bound.

    Returns
    -------
    tuple of int
        The primes below ``limit`` in increasing order.
    """
    flags = bytearray([1]) * limit
    flags[0:2] = b"\x00\x00"
    for i in range(2, isqrt(limit - 1) + 1):
        if flags[i]:
            flags[i * i :: i] = bytearray(len(range(i * i, limit, i)))
    return tuple(i for i in range(limit) if flags[i])


SMALL_PRIMES: tuple[int, ...] = _sieve(1000)
FIRST_64_PRIMES: tuple[int, ...] = SMALL_PRIMES[:64]


def miller_rabin(n: int, bases: Iterable[int]) -> bool:
    """Run the strong probable-prime test of Miller and Rabin for fixed bases.

    Parameters
    ----------
    n : int
        Candidate.
    bases : iterable of int
        Bases to try. A base that is a multiple of ``n`` carries no information and is
        skipped.

    Returns
    -------
    bool
        ``True`` if ``n`` is a strong probable prime to every base used.
    """
    if n < 2:
        return False
    if n < 4:
        return True
    if n % 2 == 0:
        return False
    d = n - 1
    s = 0
    while d % 2 == 0:
        d //= 2
        s += 1
    for a in bases:
        if a % n == 0:
            continue
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True


def is_probable_prime_mr64(n: int) -> bool:
    """Miller-Rabin with the first 64 primes as bases.

    Parameters
    ----------
    n : int
        Candidate.

    Returns
    -------
    bool
        ``True`` if ``n`` passes all 64 fixed bases.
    """
    return miller_rabin(n, FIRST_64_PRIMES)


def _jacobi(a: int, n: int) -> int:
    """Compute the Jacobi symbol ``(a/n)`` for odd positive ``n``.

    Parameters
    ----------
    a : int
        Numerator, any sign.
    n : int
        Odd positive denominator.

    Returns
    -------
    int
        -1, 0 or 1.
    """
    a %= n
    result = 1
    while a:
        while a % 2 == 0:
            a //= 2
            if n % 8 in (3, 5):
                result = -result
        a, n = n, a
        if a % 4 == 3 and n % 4 == 3:
            result = -result
        a %= n
    return result if n == 1 else 0


def _selfridge_d(n: int) -> int | None:
    """Find the first D in 5, -7, 9, -11, ... with Jacobi symbol (D/n) = -1.

    Parameters
    ----------
    n : int
        Odd, non-square integer greater than 1.

    Returns
    -------
    int or None
        The discriminant, or ``None`` if a candidate shares a proper factor with ``n``
        (so ``n`` is composite).
    """
    d = 5
    while True:
        j = _jacobi(d, n)
        if j == -1:
            return d
        if j == 0 and abs(d) != n:
            return None
        d = -(d + 2) if d > 0 else -d + 2


def strong_lucas(n: int) -> bool:
    """Strong Lucas probable-prime test with Selfridge method A parameters.

    Parameters
    ----------
    n : int
        Candidate. Even numbers, perfect squares and numbers with a small factor are
        handled before the Lucas sequence is computed.

    Returns
    -------
    bool
        ``True`` if ``n`` is a strong Lucas probable prime for P = 1, Q = (1 - D) / 4.
    """
    if n < 2:
        return False
    if n == 2:
        return True
    if n % 2 == 0:
        return False
    if n in SMALL_PRIMES:
        return True
    root = isqrt(n)
    if root * root == n:
        return False
    d_param = _selfridge_d(n)
    if d_param is None:
        return False
    p_param = 1
    q_param = (1 - d_param) // 4

    def halve(x: int) -> int:
        """Divide ``x`` by two modulo ``n``.

        Parameters
        ----------
        x : int
            Residue in ``[0, n)``.

        Returns
        -------
        int
            ``x / 2 mod n``.
        """
        return x // 2 if x % 2 == 0 else (x + n) // 2

    exponent = n + 1
    s = 0
    while exponent % 2 == 0:
        exponent //= 2
        s += 1
    u, v, qk = 1, p_param % n, q_param % n
    for bit in bin(exponent)[3:]:
        u, v = u * v % n, (v * v - 2 * qk) % n
        qk = qk * qk % n
        if bit == "1":
            u, v = halve((p_param * u + v) % n), halve((d_param * u + p_param * v) % n)
            qk = qk * q_param % n
    if u == 0 or v == 0:
        return True
    for _ in range(s - 1):
        v = (v * v - 2 * qk) % n
        qk = qk * qk % n
        if v == 0:
            return True
    return False


def is_bpsw_prime(n: int) -> bool:
    """Baillie-PSW test: trial division, strong base-2 Miller-Rabin, strong Lucas.

    Parameters
    ----------
    n : int
        Candidate.

    Returns
    -------
    bool
        ``True`` if ``n`` is a BPSW probable prime.
    """
    if n < 2:
        return False
    for p in SMALL_PRIMES:
        if n == p:
            return True
        if n % p == 0:
            return False
    root = isqrt(n)
    if root * root == n:
        return False
    return miller_rabin(n, [2]) and strong_lucas(n)


@dataclass(frozen=True)
class PrimalityResult:
    """Outcome of the layered primality check.

    Attributes
    ----------
    probable_prime : bool
        ``True`` only if every layer passed.
    layers : tuple of str
        Names of the layers that were run, in order (the last one is the one that
        rejected the number when ``probable_prime`` is ``False``).
    label : str
        Human-readable verdict. It never claims a proof.
    """

    probable_prime: bool
    layers: tuple[str, ...]
    label: str


def check(n: int) -> PrimalityResult:
    """Run the 64-base Miller-Rabin layer, then the BPSW layer.

    Parameters
    ----------
    n : int
        Candidate.

    Returns
    -------
    PrimalityResult
        The verdict, the layers that ran and the label.
    """
    if n < 2:
        return PrimalityResult(False, (), COMPOSITE_LABEL)
    if not is_probable_prime_mr64(n):
        return PrimalityResult(False, (LAYER_MR64,), COMPOSITE_LABEL)
    if not is_bpsw_prime(n):
        return PrimalityResult(False, (LAYER_MR64, LAYER_BPSW), COMPOSITE_LABEL)
    return PrimalityResult(True, (LAYER_MR64, LAYER_BPSW), PROBABLE_PRIME_LABEL)
