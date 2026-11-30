# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Physics- and biology-inspired factoring heuristics, measured against classic methods (E-N3).

Purpose
-------
Give software versions of the two "unconventional" families most often proposed for factoring,
so that their growth with the size of N can be measured on the same machine and the same numbers
as Pollard rho and the quadratic sieve (amendment A2 of ``PREREGISTRATION.md``):

- ``anneal_factor``: simulated annealing over the bits of p and q on the direct energy
  ``|N - p q|``, the cost function that the published QUBO/Ising formulations of factoring are
  reduced from. The Metropolis step uses the bit length of ``|N - p q|`` (a log scale), so one
  temperature schedule works at every size.
- ``genetic_factor``: a genetic algorithm over candidate factors p with fitness ``N mod p``
  (zero means p divides N), tournament selection, uniform crossover and bit-flip mutation.

Both restart until a factor is found or a deadline passes. Neither is expected to beat rho; the
point is to measure how fast their cost grows, not to break anything. ``slope_with_ci`` fits
``log2 T = a + k bits`` with a 95% interval, the statistic of amendment A2. Every function takes
plain integers and a ``random.Random``; nothing reads files or the network.

Inputs
------
Integers (the modulus N, the bit length of each factor), a ``random.Random`` and a deadline.

Outputs
-------
A factor pair ``(p, q)`` with ``p <= q`` or ``None`` at the deadline; slope fits as dicts.

How to run
----------
``uv run pytest -q tests/test_unconventional.py``

Status
------
Registered (amendment A2, 2026-11-28), written before any E-N3 instance was run.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import math
import random
import time
from collections.abc import Sequence

from twoprimes.lab import _pair

# Two-sided 95% Student t critical values by degrees of freedom; 1.96 beyond the table.
_T95 = {
    1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262,
    10: 2.228, 12: 2.179, 15: 2.131, 20: 2.086, 25: 2.060, 30: 2.042, 40: 2.021, 60: 2.000,
}  # fmt: skip


def _t95(df: int) -> float:
    """Return the 95% two-sided t critical value for ``df`` (the next smaller tabled df)."""
    if df < 1:
        raise ValueError("need at least one degree of freedom")
    if df > 60:
        return 1.96
    return _T95[max(k for k in _T95 if k <= df)]


def _random_odd(bits: int, rng: random.Random) -> int:
    """Return a random odd integer of exactly ``bits`` bits."""
    return rng.getrandbits(bits) | (1 << (bits - 1)) | 1


def anneal_factor(
    n: int,
    half_bits: int,
    rng: random.Random,
    deadline: float,
    sweeps: int = 2000,
    t_start: float = 4.0,
    t_end: float = 0.05,
) -> tuple[int, int] | None:
    """Search p and q by simulated annealing on the energy ``bitlen(|N - p q|)``.

    Parameters
    ----------
    n : int
        Modulus, a product of two primes of ``half_bits`` bits each.
    half_bits : int
        Bit length of each factor; the top and bottom bits of p and q are fixed to 1.
    rng : random.Random
        Source of randomness.
    deadline : float
        ``time.monotonic()`` value after which the search gives up.
    sweeps : int
        Sweeps per restart; one sweep proposes one flip per free bit.
    t_start, t_end : float
        Geometric temperature schedule, in units of bits of energy.

    Returns
    -------
    tuple of int or None
        ``(p, q)`` with ``p <= q`` and ``p q = n``, or None at the deadline.
    """
    if half_bits < 3:
        raise ValueError("half_bits must be at least 3")
    free = [i for i in range(1, half_bits - 1)]  # bit positions that may flip, in p and in q
    steps = max(1, sweeps * 2 * len(free))
    ratio = (t_end / t_start) ** (1.0 / steps)
    while time.monotonic() < deadline:
        p, q = _random_odd(half_bits, rng), _random_odd(half_bits, rng)
        energy = abs(n - p * q).bit_length()
        temp = t_start
        for step in range(steps):
            if energy == 0:
                return _pair(n, p)
            if step % 4096 == 0 and time.monotonic() >= deadline:
                return None
            bit = 1 << rng.choice(free)
            if rng.random() < 0.5:
                cand_p, cand_q = p ^ bit, q
            else:
                cand_p, cand_q = p, q ^ bit
            cand = abs(n - cand_p * cand_q).bit_length()
            if cand <= energy or rng.random() < math.exp((energy - cand) / temp):
                p, q, energy = cand_p, cand_q, cand
            temp *= ratio
        if energy == 0:
            return _pair(n, p)
    return None


def genetic_factor(
    n: int,
    half_bits: int,
    rng: random.Random,
    deadline: float,
    population: int = 64,
    generations: int = 500,
    mutation: float = 0.02,
) -> tuple[int, int] | None:
    """Search a factor p with a genetic algorithm whose fitness is ``N mod p`` (lower is better).

    Parameters
    ----------
    n : int
        Modulus, a product of two primes of ``half_bits`` bits each.
    half_bits : int
        Bit length of the candidates; top and bottom bits are fixed to 1.
    rng : random.Random
        Source of randomness.
    deadline : float
        ``time.monotonic()`` value after which the search gives up.
    population, generations : int
        Population size and generations per restart.
    mutation : float
        Per-bit flip probability of a child.

    Returns
    -------
    tuple of int or None
        ``(p, q)`` with ``p <= q`` and ``p q = n``, or None at the deadline.
    """
    if half_bits < 3:
        raise ValueError("half_bits must be at least 3")
    fixed = (1 << (half_bits - 1)) | 1
    mask = (1 << half_bits) - 1

    def tournament(pop: list[int], fit: list[int]) -> int:
        """Return the fitter of two individuals drawn at random (lower fitness wins)."""
        a, b = rng.randrange(len(pop)), rng.randrange(len(pop))
        return pop[a] if fit[a] <= fit[b] else pop[b]

    while time.monotonic() < deadline:
        pop = [_random_odd(half_bits, rng) for _ in range(population)]
        for _ in range(generations):
            fit = [n % p for p in pop]
            for p, f in zip(pop, fit, strict=True):
                if f == 0 and 1 < p < n:
                    return _pair(n, p)
            if time.monotonic() >= deadline:
                return None
            children = []
            for _ in range(population):
                a, b = tournament(pop, fit), tournament(pop, fit)
                cross = rng.getrandbits(half_bits)
                child = (a & cross) | (b & ~cross & mask)
                for i in range(half_bits):
                    if rng.random() < mutation:
                        child ^= 1 << i
                children.append((child & mask) | fixed)
            pop = children
    return None


def slope_with_ci(bits: Sequence[float], seconds: Sequence[float]) -> dict[str, float]:
    """Fit ``log2 T = a + k bits`` by least squares and return k with its 95% interval.

    Parameters
    ----------
    bits : sequence of float
        Bit length of N for each run.
    seconds : sequence of float
        Measured time of each run, positive.

    Returns
    -------
    dict
        ``k``, ``a``, ``k_low``, ``k_high`` (95% two-sided, Student t) and ``n``.
    """
    if len(bits) != len(seconds) or len(bits) < 3:
        raise ValueError("need at least three paired points")
    if len(set(bits)) < 2:
        raise ValueError("need at least two distinct sizes")
    ys = [math.log2(s) for s in seconds]
    n = len(bits)
    mx, my = sum(bits) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in bits)
    k = sum((x - mx) * (y - my) for x, y in zip(bits, ys, strict=True)) / sxx
    a = my - k * mx
    rss = sum((y - a - k * x) ** 2 for x, y in zip(bits, ys, strict=True))
    se = math.sqrt(rss / (n - 2) / sxx) if n > 2 else math.inf
    half = _t95(n - 2) * se
    return {"k": k, "a": a, "k_low": k - half, "k_high": k + half, "n": float(n)}
