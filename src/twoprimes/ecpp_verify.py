# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Clean-room verifier for elliptic-curve primality proofs (ECPP) in pure Python.

Purpose
-------
Check, with arithmetic written from the theorem and not from any library, the certificates in
``data/certificates/`` that PARI/GP ``primecert`` produced. A certificate checked by the tool
that wrote it is a circular proof; this module is a second, independent implementation.

The theorem used is the one of Goldwasser and Kilian (1986), in the form of Atkin and Morain:
let ``N`` be an integer coprime to 6, ``E: y^2 = x^3 + a x + b`` a curve over ``Z/N`` whose
discriminant is a unit, ``P`` a point on it, ``m`` an integer, ``q`` a prime divisor of ``m``
with ``q > (N^(1/4) + 1)^2``, ``Q = (m/q) P`` different from the point at infinity ``O`` and
``q Q = O``. Then ``N`` is prime. Every addition uses affine formulas and a modular inverse;
a denominator that is neither a unit nor zero exposes a factor of ``N`` and rejects the proof.

Certificate format (GP text): a list of steps ``[N, t, s, a4, [x, y]]``. Here ``m = N + 1 - t``
is the claimed group order, ``s`` a cofactor with ``s | m``, ``q = m / s``, the curve is
``y^2 = x^3 + a4 x + a6`` with ``a6`` forced by the point, and ``P = (x, y)``. The ``N`` of each
step after the first must equal the ``q`` of the step before; the last ``q`` must be below
2^64 and is settled by deterministic Miller-Rabin.

Inputs
------
A certificate as GP text (a string) or as parsed ``Step`` objects, and optionally the integer
the certificate is expected to prove prime.

Outputs
-------
``verify_certificate`` returns the proven prime or raises ``CertificateError`` with the first
failed condition; ``is_valid_certificate`` returns a boolean.

How to run
----------
``uv run python -m twoprimes.ecpp_verify data/certificates/RSA-100-p.gp`` (one or more files;
exit status 0 only if every certificate is accepted).

Status
------
Registered layer 3 of ADR-0002 (primality evidence), independent of PARI/GP.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import ast
import sys
from dataclasses import dataclass
from math import gcd
from pathlib import Path

#: Largest prime the last step may leave to Miller-Rabin (bases below suffice for it).
SMALL_LIMIT = 2**64
#: The first twelve primes decide primality exactly below 3.18e23 (Sorenson and Webster, 2015).
MR_BASES = (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37)

Point = tuple[int, int] | None


class CertificateError(ValueError):
    """A certificate is malformed or one of its conditions fails."""


class _Composite(Exception):  # noqa: N818 - a signal, not an error type of the public API
    """A modular inverse failed: ``N`` has a non-trivial divisor, so it is composite."""


@dataclass(frozen=True)
class Step:
    """One link of an ECPP chain.

    Attributes
    ----------
    n : int
        Integer the step proves prime, given that ``q`` is prime.
    t : int
        Trace: the claimed group order is ``n + 1 - t``.
    s : int
        Cofactor: ``q = (n + 1 - t) / s``.
    a4 : int
        Coefficient ``a`` of the curve ``y^2 = x^3 + a x + b``.
    x : int
        Abscissa of the point.
    y : int
        Ordinate of the point.
    """

    n: int
    t: int
    s: int
    a4: int
    x: int
    y: int


def _as_int(value: object, what: str) -> int:
    """Return ``value`` if it is a plain integer (not a bool).

    Parameters
    ----------
    value : object
        Parsed token.
    what : str
        Name used in the error message.

    Returns
    -------
    int
        The integer.

    Raises
    ------
    CertificateError
        If ``value`` is not an ``int``.
    """
    if not isinstance(value, int) or isinstance(value, bool):
        raise CertificateError(f"{what} is not an integer")
    return value


def parse_certificate(text: str) -> list[Step]:
    """Parse a GP-syntax certificate without executing anything.

    Parameters
    ----------
    text : str
        A list of ``[N, t, s, a4, [x, y]]`` steps.

    Returns
    -------
    list of Step
        The steps in file order.

    Raises
    ------
    CertificateError
        If the text is not a non-empty list of well-formed steps.
    """
    try:
        raw = ast.literal_eval(text.strip())
    except (ValueError, SyntaxError, MemoryError, RecursionError) as exc:
        raise CertificateError(f"not a GP vector: {exc}") from exc
    if not isinstance(raw, list) or not raw:
        raise CertificateError("a certificate is a non-empty list of steps")
    steps: list[Step] = []
    for i, item in enumerate(raw):
        if not (isinstance(item, list) and len(item) == 5):
            raise CertificateError(f"step {i}: expected [N, t, s, a4, [x, y]]")
        point = item[4]
        if not (isinstance(point, list) and len(point) == 2):
            raise CertificateError(f"step {i}: the point must be [x, y]")
        n, t, s, a4 = (_as_int(v, f"step {i}") for v in item[:4])
        steps.append(
            Step(n, t, s, a4, _as_int(point[0], f"step {i} x"), _as_int(point[1], f"step {i} y"))
        )
    return steps


def _inverse(d: int, n: int) -> int:
    """Invert ``d`` modulo ``n`` or signal that ``n`` is composite.

    Parameters
    ----------
    d : int
        A value not divisible by ``n``.
    n : int
        The modulus.

    Returns
    -------
    int
        ``d^-1 mod n``.
    """
    if gcd(d % n, n) != 1:
        raise _Composite
    return pow(d, -1, n)


def _add(p: Point, r: Point, a: int, n: int) -> Point:
    """Add two points of ``y^2 = x^3 + a x + b`` over ``Z/n`` with affine formulas.

    Parameters
    ----------
    p : tuple of int or None
        First point; ``None`` is the point at infinity.
    r : tuple of int or None
        Second point.
    a : int
        Curve coefficient ``a``.
    n : int
        Modulus.

    Returns
    -------
    tuple of int or None
        The sum; ``None`` when it is the point at infinity.
    """
    if p is None:
        return r
    if r is None:
        return p
    (x1, y1), (x2, y2) = p, r
    if x1 == x2:
        if (y1 + y2) % n == 0:
            return None
        if y1 != y2:  # same abscissa, ordinates neither equal nor opposite: n is composite
            raise _Composite
        lam = (3 * x1 * x1 + a) * _inverse(2 * y1, n) % n
    else:
        lam = (y2 - y1) * _inverse(x2 - x1, n) % n
    x3 = (lam * lam - x1 - x2) % n
    return (x3, (lam * (x1 - x3) - y1) % n)


def _multiply(k: int, p: Point, a: int, n: int) -> Point:
    """Compute ``k * p`` by double-and-add.

    Parameters
    ----------
    k : int
        Positive multiplier.
    p : tuple of int or None
        The point.
    a : int
        Curve coefficient ``a``.
    n : int
        Modulus.

    Returns
    -------
    tuple of int or None
        ``k * p``.
    """
    result: Point = None
    for bit in bin(k)[2:]:
        result = _add(result, result, a, n)
        if bit == "1":
            result = _add(result, p, a, n)
    return result


def is_prime_below_2_64(n: int) -> bool:
    """Decide primality of ``n < 2^64`` exactly (trial division, then 12-base Miller-Rabin).

    Parameters
    ----------
    n : int
        Integer below ``2**64``.

    Returns
    -------
    bool
        ``True`` iff ``n`` is prime.
    """
    if n < 2:
        return False
    for p in MR_BASES:
        if n % p == 0:
            return n == p
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    for a in MR_BASES:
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


def _large_enough(q: int, n: int) -> bool:
    """Tell whether ``q > (n^(1/4) + 1)^2``, using integers only.

    With ``x = sqrt(q)`` the condition is ``(x - 1)^4 > n``, which expands to
    ``q^2 + 6q + 1 - n > 4 (q + 1) x``; both sides are squared after checking the sign.

    Parameters
    ----------
    q : int
        Claimed prime order.
    n : int
        The integer being proven prime.

    Returns
    -------
    bool
        ``True`` iff the Goldwasser-Kilian size condition holds.
    """
    lhs = q * q + 6 * q + 1 - n
    return lhs > 0 and lhs * lhs > 16 * (q + 1) ** 2 * q


def _check_step(step: Step) -> int:
    """Check one step and return the ``q`` it needs to be prime.

    Parameters
    ----------
    step : Step
        The step.

    Returns
    -------
    int
        ``q = (N + 1 - t) / s``.

    Raises
    ------
    CertificateError
        If any condition of the theorem fails.
    """
    n, a = step.n, step.a4
    if n < 5 or gcd(n, 6) != 1:
        raise CertificateError("N must be at least 5 and coprime to 6")
    if not (0 <= a < n and 0 <= step.x < n and 0 <= step.y < n):
        raise CertificateError("a4, x and y must be reduced modulo N")
    b = (step.y * step.y - step.x**3 - a * step.x) % n  # the point lies on the curve by design
    if gcd((4 * a**3 + 27 * b * b) % n, n) != 1:
        raise CertificateError("discriminant is not a unit modulo N")
    m = n + 1 - step.t
    if step.t * step.t > 4 * n:
        raise CertificateError("trace violates the Hasse bound")
    if step.s < 1 or m % step.s:
        raise CertificateError("s must be a positive divisor of N + 1 - t")
    q = m // step.s
    if not _large_enough(q, n):
        raise CertificateError("q is not larger than (N^(1/4) + 1)^2")
    point: Point = (step.x, step.y)
    try:
        cofactor_point = _multiply(step.s, point, a, n)
        if cofactor_point is None:
            raise CertificateError("(m/q) P is the point at infinity")
        if _multiply(q, cofactor_point, a, n) is not None:
            raise CertificateError("q (m/q) P is not the point at infinity")
    except _Composite:
        raise CertificateError("a modular inverse failed: N is composite") from None
    return q


def verify_certificate(steps: list[Step] | str, expected: int | None = None) -> int:
    """Verify a whole chain and return the integer it proves prime.

    Parameters
    ----------
    steps : list of Step or str
        Parsed steps, or the certificate text.
    expected : int, optional
        When given, the first ``N`` must equal it.

    Returns
    -------
    int
        The proven prime (the ``N`` of the first step).

    Raises
    ------
    CertificateError
        If the certificate is malformed or any condition fails.
    """
    chain = parse_certificate(steps) if isinstance(steps, str) else steps
    if not chain:
        raise CertificateError("empty certificate")
    if expected is not None and chain[0].n != expected:
        raise CertificateError("the certificate is about another integer")
    for i, step in enumerate(chain):
        try:
            q = _check_step(step)
        except CertificateError as exc:
            raise CertificateError(f"step {i}: {exc}") from exc
        if i + 1 < len(chain):
            if chain[i + 1].n != q:
                raise CertificateError(f"step {i}: q does not match the N of step {i + 1}")
        elif q >= SMALL_LIMIT or not is_prime_below_2_64(q):
            raise CertificateError(f"step {i}: the final q is not a prime below 2^64")
    return chain[0].n


def is_valid_certificate(text: str, expected: int | None = None) -> bool:
    """Tell whether a certificate text is accepted.

    Parameters
    ----------
    text : str
        Certificate in GP text syntax.
    expected : int, optional
        Integer the certificate must be about.

    Returns
    -------
    bool
        ``True`` iff ``verify_certificate`` does not raise.
    """
    try:
        verify_certificate(text, expected)
    except CertificateError:
        return False
    return True


def main(argv: list[str] | None = None) -> int:
    """Verify the certificate files named on the command line.

    Parameters
    ----------
    argv : list of str, optional
        File names; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        0 if every file is accepted, 1 otherwise.
    """
    names = sys.argv[1:] if argv is None else argv
    bad = 0
    for name in names:
        try:
            n = verify_certificate(Path(name).read_text(encoding="utf-8"))
            sys.stdout.write(f"ACCEPTED {name} ({len(str(n))} digits)\n")
        except (CertificateError, OSError) as exc:
            bad += 1
            sys.stdout.write(f"REJECTED {name}: {exc}\n")
    return 1 if bad or not names else 0


if __name__ == "__main__":
    raise SystemExit(main())
