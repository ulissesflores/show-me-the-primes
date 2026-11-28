# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Generate data/nums-series.json: composites derived from the digits of pi, "nothing up my sleeve".

Purpose
-------
The frozen challenge ladder (``data/challenge-ladder.json``) draws its primes from the operating
system, so a reader has to trust that the author never kept them. This series needs no such
trust: each number is a deterministic function of the binary expansion of pi, so the author had
no freedom to choose a number whose factors he knows. For a bit length ``b``:

``N(b) = (floor(pi * 2^(b-2)) | 1) + 2k``, with the smallest ``k >= 0`` such that ``N(b)`` has
exactly ``b`` bits, has no prime factor below 10^7 and is composite by Baillie-PSW.

Pi comes from Machin's formula in exact integer arithmetic with guard bits (no library, no
floating point), so the series is reproducible byte for byte; a test checks the digits against
independent computations.

What the numbers are not: the factors are unknown to the author by construction, but nothing
makes them two balanced primes. A member may be a product of more than two primes, or of one
small and one large prime (a factor above 10^7 can still be far smaller than ``sqrt(N)``).
They are composites of unknown factorization, not RSA-style semiprimes, and no claim is made
about how hard any of them is to factor. To submit a factor, check it with
``python -m twoprimes verify N p``.

Inputs
------
None.

Outputs
-------
``data/nums-series.json`` (or the path given with ``--out``): the rule, the sieve bound and, for
each size, ``bits``, ``k`` and ``n`` (decimal string).

How to run
----------
``uv run python scripts/generate_nums_series.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import argparse
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes.primality import is_bpsw_prime  # noqa: E402

SIZES = (256, 384, 512, 768, 1024, 2048)
SIEVE_BOUND = 10**7
GUARD_BITS = 64
RULE = (
    "N(b) = (floor(pi * 2^(b-2)) | 1) + 2k, k >= 0 smallest such that N has exactly b bits, "
    "no prime factor below 10^7, and is composite by Baillie-PSW"
)
NOTE = (
    "Composites of unknown factorization derived from the binary digits of pi: the author had no "
    "freedom to choose them, and their factors are unknown to the author by construction. They "
    "may be unbalanced or have more than two prime factors, so they are NOT RSA-style semiprimes "
    "and nothing here says how hard any of them is to factor. This series sits beside the frozen "
    "challenge ladder (data/challenge-ladder.json), which it does not replace or modify."
)


def arctan_inverse(x: int, one: int) -> int:
    """Compute ``arctan(1/x)`` in fixed point by its Taylor series.

    Parameters
    ----------
    x : int
        Integer greater than 1.
    one : int
        Fixed-point representation of 1.

    Returns
    -------
    int
        ``arctan(1/x) * one`` truncated to an integer (error below the number of terms).
    """
    term = one // x
    total, n, sign = term, 1, 1
    x2 = x * x
    while term:
        term //= x2
        n += 2
        sign = -sign
        total += sign * (term // n)
    return total


def floor_pi_scaled(shift: int) -> int:
    """Return ``floor(pi * 2**shift)`` exactly (Machin: ``pi = 16 atan(1/5) - 4 atan(1/239)``).

    Parameters
    ----------
    shift : int
        Non-negative binary scale.

    Returns
    -------
    int
        The floor.

    Raises
    ------
    ArithmeticError
        If the fractional part is too close to an integer for the guard bits to decide.
    """
    bits = shift + GUARD_BITS
    one = 1 << bits
    pi_fixed = 16 * arctan_inverse(5, one) - 4 * arctan_inverse(239, one)
    value, remainder = pi_fixed >> GUARD_BITS, pi_fixed & ((1 << GUARD_BITS) - 1)
    margin = 1 << (GUARD_BITS - 16)  # the series error is far below 2^(GUARD_BITS - 16) ulps
    if not margin < remainder < (1 << GUARD_BITS) - margin:
        raise ArithmeticError("floor(pi * 2^shift) is not decided by the guard bits")
    return value


def small_primes(bound: int) -> list[int]:
    """List the primes below ``bound`` with a sieve of Eratosthenes.

    Parameters
    ----------
    bound : int
        Exclusive upper limit.

    Returns
    -------
    list of int
        The primes, increasing.
    """
    flags = bytearray([1]) * bound
    flags[0:2] = b"\x00\x00"
    for i in range(2, int(bound**0.5) + 1):
        if flags[i]:
            flags[i * i :: i] = bytes(len(range(i * i, bound, i)))
    return [i for i, f in enumerate(flags) if f]


def has_small_factor(n: int, primes: list[int]) -> bool:
    """Tell whether ``n`` is divisible by any of ``primes``.

    Parameters
    ----------
    n : int
        Candidate.
    primes : list of int
        Primes to try, increasing.

    Returns
    -------
    bool
        ``True`` if some prime divides ``n``.
    """
    return any(n % p == 0 for p in primes)


def member(bits: int, primes: list[int]) -> dict[str, Any]:
    """Build the series member of one size.

    Parameters
    ----------
    bits : int
        Bit length ``b``.
    primes : list of int
        Primes below ``SIEVE_BOUND``.

    Returns
    -------
    dict
        ``{"bits", "k", "n"}`` with ``n`` as a decimal string.
    """
    start = floor_pi_scaled(bits - 2) | 1
    k = 0
    while True:
        n = start + 2 * k
        if n.bit_length() == bits and not has_small_factor(n, primes) and not is_bpsw_prime(n):
            return {"bits": bits, "k": k, "n": str(n)}
        k += 1


def build() -> dict[str, Any]:
    """Build the whole series.

    Returns
    -------
    dict
        The document to write.
    """
    primes = small_primes(SIEVE_BOUND)
    return {
        "note": NOTE,
        "rule": RULE,
        "constant": "pi",
        "sieve_bound": SIEVE_BOUND,
        "series": [member(b, primes) for b in SIZES],
    }


def main(argv: list[str] | None = None) -> int:
    """Write the series file.

    Parameters
    ----------
    argv : list of str, optional
        Command-line arguments; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        Process exit status (0).
    """
    parser = argparse.ArgumentParser(description="Generate the pi-derived composite series.")
    parser.add_argument("--out", type=Path, default=ROOT / "data" / "nums-series.json")
    args = parser.parse_args(argv)
    args.out.write_text(
        json.dumps(build(), indent=2, sort_keys=True, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    sys.stdout.write(f"{args.out}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
