# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Educational factoring attacks and the synthetic weak keys they break.

Purpose
-------
Show, on keys generated inside this module, how the classic shortcuts against badly built RSA
keys work: trial division (a small factor), Pollard rho (a medium factor), Pollard p-1 (a
smooth p - 1), Fermat (two close primes), a shared prime across several keys, Wiener's
attack (a small private exponent) and the unpadded small-exponent message. All of these
were published decades ago. The module reads no file, certificate, socket or environment
variable: every function takes plain integers, refuses moduli above ``MAX_BITS`` bits
and refuses anything that is not an ``int`` (a path or a PEM string raises ``TypeError``). The
keys are generated from a seeded ``random.Random`` and are labelled ``synthetic``. Timing
benchmarks live in the ``benchmarks/`` folder, outside this module and outside the seal.

Inputs
------
Integers only: moduli, public exponents, ciphertexts and a seeded random generator.

Outputs
-------
Factor pairs ``(p, q)`` with ``p <= q`` (or ``None`` when the attack does not apply),
recovered private exponents and messages, and ``SyntheticKey`` records.

How to run
----------
``uv run pytest -q tests/test_lab.py`` runs every attack on its synthetic key; in code,
``lab.fermat(lab.close_primes_key(random.Random(1)).n)`` returns the two primes.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import math
import random
from collections.abc import Sequence
from dataclasses import dataclass

from twoprimes.primality import is_bpsw_prime

MAX_BITS = 256
SMALL_PRIMES = (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71)


@dataclass(frozen=True)
class SyntheticKey:
    """A toy RSA key generated inside this module, with its secrets kept for checking.

    Attributes
    ----------
    label : str
        Which weakness the key was built with.
    n : int
        Modulus ``p * q``.
    e : int
        Public exponent.
    p : int
        Smaller prime factor (known only because the key is synthetic).
    q : int
        Larger prime factor.
    d : int
        Private exponent.
    synthetic : bool
        Always ``True``; marks the key as generated here, never read from outside.
    """

    label: str
    n: int
    e: int
    p: int
    q: int
    d: int
    synthetic: bool = True


def _check_int(value: object, what: str) -> int:
    """Accept only a plain integer, so no key file or certificate can enter the lab.

    Parameters
    ----------
    value : object
        The argument to check.
    what : str
        Name of the argument, used in the error message.

    Returns
    -------
    int
        The same value.

    Raises
    ------
    TypeError
        If ``value`` is not an ``int`` (a path, a PEM string and bytes are all refused).
    """
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError(
            f"{what} must be a plain int; the lab does not read keys, certificates or paths"
        )
    return value


def _check_modulus(n: object) -> int:
    """Validate a modulus: a plain integer, at least 4, at most ``MAX_BITS`` bits.

    Parameters
    ----------
    n : object
        The candidate modulus.

    Returns
    -------
    int
        The modulus.

    Raises
    ------
    TypeError
        If ``n`` is not an ``int``.
    ValueError
        If ``n`` is below 4 or longer than ``MAX_BITS`` bits (real keys are 1024 bits or more).
    """
    value = _check_int(n, "modulus")
    if value < 4:
        raise ValueError("modulus must be at least 4")
    if value.bit_length() > MAX_BITS:
        raise ValueError(f"the lab refuses moduli above {MAX_BITS} bits; real keys are 1024+")
    return value


def _pair(n: int, p: int) -> tuple[int, int]:
    """Order a factor pair of ``n`` given one factor.

    Parameters
    ----------
    n : int
        The modulus.
    p : int
        A factor of ``n``.

    Returns
    -------
    tuple of int
        ``(smaller, larger)``.
    """
    q = n // p
    return (min(p, q), max(p, q))


def trial_division(n: int, bound: int = 1_000_000) -> tuple[int, int] | None:
    """Find a small factor by trying every candidate up to ``bound``.

    Parameters
    ----------
    n : int
        Modulus to attack.
    bound : int
        Largest candidate divisor tried.

    Returns
    -------
    tuple of int or None
        ``(p, q)`` or ``None`` if no divisor up to ``bound`` exists.
    """
    n = _check_modulus(n)
    if n % 2 == 0:
        return _pair(n, 2)
    f = 3
    while f <= bound and f * f <= n:
        if n % f == 0:
            return _pair(n, f)
        f += 2
    return None


def pollard_rho(n: int, c: int = 1, max_steps: int = 2_000_000) -> tuple[int, int] | None:
    """Find a factor with Pollard's rho cycle detection (Floyd).

    Cost is about the square root of the smallest prime factor.

    Parameters
    ----------
    n : int
        Modulus to attack.
    c : int
        Constant of the map ``x -> x*x + c``.
    max_steps : int
        Iteration cap.

    Returns
    -------
    tuple of int or None
        ``(p, q)`` or ``None`` if the cap is reached or the cycle closes on ``n`` itself.
    """
    n = _check_modulus(n)
    if n % 2 == 0:
        return _pair(n, 2)
    x = y = 2
    for _ in range(max_steps):
        x = (x * x + c) % n
        y = (y * y + c) % n
        y = (y * y + c) % n
        g = math.gcd(abs(x - y), n)
        if g == n:
            return None
        if g > 1:
            return _pair(n, g)
    return None


def pollard_p_minus_1(n: int, bound: int = 100_000) -> tuple[int, int] | None:
    """Find a factor ``p`` when ``p - 1`` has only small prime factors.

    Parameters
    ----------
    n : int
        Modulus to attack.
    bound : int
        Smoothness bound ``B``: the exponent is ``B!``.

    Returns
    -------
    tuple of int or None
        ``(p, q)`` or ``None`` if no prime factor has a ``B``-smooth ``p - 1``.
    """
    n = _check_modulus(n)
    a = 2
    for j in range(2, bound + 1):
        a = pow(a, j, n)
        if j % 64 == 0 or j == bound:
            g = math.gcd(a - 1, n)
            if 1 < g < n:
                return _pair(n, g)
            if g == n:
                return None
    return None


def fermat(n: int, max_steps: int = 1_000_000) -> tuple[int, int] | None:
    """Find two close prime factors by writing ``n`` as a difference of squares.

    Parameters
    ----------
    n : int
        Odd modulus to attack.
    max_steps : int
        How many values of ``a`` above ``sqrt(n)`` to try.

    Returns
    -------
    tuple of int or None
        ``(p, q)`` or ``None`` if the factors are not close enough within ``max_steps``.
    """
    n = _check_modulus(n)
    if n % 2 == 0:
        return _pair(n, 2)
    a = math.isqrt(n)
    if a * a < n:
        a += 1
    for _ in range(max_steps):
        b2 = a * a - n
        b = math.isqrt(b2)
        if b * b == b2:
            p, q = a - b, a + b
            return (p, q) if 1 < p else None
        a += 1
    return None


def shared_factors(moduli: Sequence[int]) -> list[tuple[int, int, int]]:
    """Find primes shared between moduli with pairwise greatest common divisors.

    Parameters
    ----------
    moduli : sequence of int
        Moduli generated in the lab.

    Returns
    -------
    list of tuple
        ``(i, j, g)`` for every pair whose gcd ``g`` is neither 1 nor a whole modulus.
    """
    checked = [_check_modulus(n) for n in moduli]
    found = []
    for i, ni in enumerate(checked):
        for j in range(i + 1, len(checked)):
            g = math.gcd(ni, checked[j])
            if 1 < g < ni and g < checked[j]:
                found.append((i, j, g))
    return found


def _convergents(num: int, den: int) -> list[tuple[int, int]]:
    """Return the convergents ``(k, d)`` of the continued fraction of ``num / den``.

    Parameters
    ----------
    num : int
        Numerator.
    den : int
        Denominator.

    Returns
    -------
    list of tuple
        Numerator and denominator of each convergent.
    """
    out = []
    h0, h1, k0, k1 = 0, 1, 1, 0
    while den:
        a, (num, den) = num // den, (den, num % den)
        h0, h1 = h1, a * h1 + h0
        k0, k1 = k1, a * k1 + k0
        out.append((h1, k1))
    return out


def wiener(n: int, e: int) -> tuple[int, int] | None:
    """Recover the factors when the private exponent is small (below about ``n**0.25 / 3``).

    Parameters
    ----------
    n : int
        Modulus.
    e : int
        Public exponent.

    Returns
    -------
    tuple of int or None
        ``(p, q)`` or ``None`` if no convergent of ``e / n`` gives a consistent ``phi``.
    """
    n = _check_modulus(n)
    e = _check_int(e, "public exponent")
    for k, d in _convergents(e, n):
        if k == 0 or (e * d - 1) % k:
            continue
        phi = (e * d - 1) // k
        s = n - phi + 1
        disc = s * s - 4 * n
        if disc < 0:
            continue
        r = math.isqrt(disc)
        if r * r == disc and (s + r) % 2 == 0:
            p, q = (s - r) // 2, (s + r) // 2
            if p > 1 and p * q == n:
                return (p, q)
    return None


def integer_root(c: int, e: int) -> int:
    """Return the integer ``e``-th root of ``c`` (floor) by bisection.

    Parameters
    ----------
    c : int
        Non-negative integer.
    e : int
        Root degree, at least 1.

    Returns
    -------
    int
        Largest ``m`` with ``m**e <= c``.
    """
    lo, hi = 0, 1 << (c.bit_length() // e + 1)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid**e <= c:
            lo = mid
        else:
            hi = mid - 1
    return lo


def small_exponent_message(c: int, e: int) -> int | None:
    """Recover an unpadded message ``m`` with ``m**e < n`` from its ciphertext ``c``.

    No factoring is involved: when ``m**e`` never wraps around the modulus, ``c`` is the
    plain integer ``m**e`` and an ordinary root returns ``m``. Padding (OAEP) defeats it.

    Parameters
    ----------
    c : int
        Ciphertext ``m**e mod n``.
    e : int
        Public exponent.

    Returns
    -------
    int or None
        The message, or ``None`` if ``c`` is not a perfect ``e``-th power.
    """
    c = _check_int(c, "ciphertext")
    e = _check_int(e, "public exponent")
    if c < 0 or e < 1 or c.bit_length() > MAX_BITS:
        raise ValueError("ciphertext must be non-negative and at most MAX_BITS bits")
    m = integer_root(c, e)
    return m if m**e == c else None


def private_exponent(e: int, p: int, q: int) -> int:
    """Return the RSA private exponent for known factors.

    Parameters
    ----------
    e : int
        Public exponent.
    p : int
        First prime factor.
    q : int
        Second prime factor.

    Returns
    -------
    int
        ``d`` with ``e * d == 1 (mod (p - 1)(q - 1))``.
    """
    return pow(_check_int(e, "public exponent"), -1, (p - 1) * (q - 1))


def random_prime(bits: int, rng: random.Random) -> int:
    """Draw a probable prime of exactly ``bits`` bits from a seeded generator.

    Parameters
    ----------
    bits : int
        Bit length, at least 8.
    rng : random.Random
        Seeded generator; the same seed gives the same prime.

    Returns
    -------
    int
        A BPSW probable prime with its top bit set.
    """
    while True:
        cand = rng.getrandbits(bits) | (1 << (bits - 1)) | 1
        if is_bpsw_prime(cand):
            return cand


def _next_prime(start: int) -> int:
    """Return the smallest probable prime at or above ``start``.

    Parameters
    ----------
    start : int
        Lower bound.

    Returns
    -------
    int
        The prime.
    """
    cand = start | 1
    while not is_bpsw_prime(cand):
        cand += 2
    return cand


def _build(label: str, p: int, q: int, e: int = 65537, d: int | None = None) -> SyntheticKey:
    """Assemble a ``SyntheticKey`` from two primes.

    Parameters
    ----------
    label : str
        The weakness label.
    p : int
        One prime.
    q : int
        The other prime.
    e : int
        Public exponent.
    d : int or None
        Private exponent; computed from ``e`` when ``None``.

    Returns
    -------
    SyntheticKey
        The key with ``p <= q``.
    """
    lo, hi = min(p, q), max(p, q)
    return SyntheticKey(label, lo * hi, e, lo, hi, private_exponent(e, lo, hi) if d is None else d)


def _coprime_prime(bits: int, rng: random.Random, e: int) -> int:
    """Draw a prime ``p`` of ``bits`` bits with ``gcd(e, p - 1) == 1``.

    Parameters
    ----------
    bits : int
        Bit length.
    rng : random.Random
        Seeded generator.
    e : int
        Public exponent.

    Returns
    -------
    int
        The prime.
    """
    while True:
        p = random_prime(bits, rng)
        if math.gcd(e, p - 1) == 1:
            return p


def small_factor_key(rng: random.Random) -> SyntheticKey:
    """Build a key with one tiny prime (20 bits) and one 64-bit prime.

    Parameters
    ----------
    rng : random.Random
        Seeded generator.

    Returns
    -------
    SyntheticKey
        A key that trial division breaks.
    """
    return _build("small-factor", _coprime_prime(20, rng, 65537), _coprime_prime(64, rng, 65537))


def balanced_key(rng: random.Random) -> SyntheticKey:
    """Build a key from two 32-bit primes, within reach of Pollard rho but not of trial division.

    Parameters
    ----------
    rng : random.Random
        Seeded generator.

    Returns
    -------
    SyntheticKey
        A 64-bit modulus.
    """
    return _build("balanced-32", _coprime_prime(32, rng, 65537), _coprime_prime(32, rng, 65537))


def smooth_p_minus_1_key(rng: random.Random) -> SyntheticKey:
    """Build a key where ``p - 1`` is a product of primes below 72 and ``q`` is random.

    Parameters
    ----------
    rng : random.Random
        Seeded generator.

    Returns
    -------
    SyntheticKey
        A key that Pollard p-1 breaks with a small bound.
    """
    while True:
        p_minus_1 = 2
        while p_minus_1.bit_length() < 64:
            p_minus_1 *= rng.choice(SMALL_PRIMES)
        p = p_minus_1 + 1
        if is_bpsw_prime(p) and math.gcd(65537, p_minus_1) == 1:
            break
    return _build("smooth-p-minus-1", p, _coprime_prime(64, rng, 65537))


def close_primes_key(rng: random.Random) -> SyntheticKey:
    """Build a key whose two 64-bit primes differ by less than ``2**20``.

    Parameters
    ----------
    rng : random.Random
        Seeded generator.

    Returns
    -------
    SyntheticKey
        A key that Fermat's method breaks in a handful of steps.
    """
    while True:
        p = random_prime(64, rng)
        q = _next_prime(p + rng.randrange(2, 2**20))
        if math.gcd(65537, (p - 1) * (q - 1)) == 1:
            return _build("close-primes", p, q)


def shared_prime_keys(rng: random.Random, count: int = 4) -> list[SyntheticKey]:
    """Build ``count`` keys of which the first two share a prime.

    Parameters
    ----------
    rng : random.Random
        Seeded generator.
    count : int
        Number of keys, at least 3.

    Returns
    -------
    list of SyntheticKey
        Keys 0 and 1 share their smaller prime; the others are independent.
    """
    shared = _coprime_prime(64, rng, 65537)
    keys = [
        _build("shared-prime", shared, _coprime_prime(64, rng, 65537)),
        _build("shared-prime", shared, _coprime_prime(64, rng, 65537)),
    ]
    keys += [
        _build("independent", _coprime_prime(64, rng, 65537), _coprime_prime(64, rng, 65537))
        for _ in range(count - 2)
    ]
    return keys


def small_d_key(rng: random.Random) -> SyntheticKey:
    """Build a key with a private exponent below ``n**0.25 / 3`` (Wiener's bound), p < 2q.

    Parameters
    ----------
    rng : random.Random
        Seeded generator.

    Returns
    -------
    SyntheticKey
        A 128-bit modulus with a 28-bit private exponent.
    """
    while True:
        p, q = random_prime(64, rng), random_prime(64, rng)
        if p == q or max(p, q) >= 2 * min(p, q):
            continue
        n = p * q
        phi = (p - 1) * (q - 1)
        d = rng.getrandbits(28) | (1 << 27) | 1
        if 81 * d**4 < n and math.gcd(d, phi) == 1:
            return _build("small-d", p, q, pow(d, -1, phi), d)


def small_e_message(rng: random.Random) -> tuple[SyntheticKey, int, int]:
    """Build a key with ``e = 3`` and an unpadded message whose cube stays below ``n``.

    Parameters
    ----------
    rng : random.Random
        Seeded generator.

    Returns
    -------
    tuple
        ``(key, message, ciphertext)``.
    """
    while True:
        p, q = random_prime(64, rng), random_prime(64, rng)
        if p != q and math.gcd(3, (p - 1) * (q - 1)) == 1:
            break
    key = _build("small-e", p, q, 3)
    message = rng.getrandbits(40) | (1 << 39)
    return key, message, pow(message, 3, key.n)
