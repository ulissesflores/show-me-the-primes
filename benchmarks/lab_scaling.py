# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Time the lab attacks as the synthetic modulus grows (informational, never sealed).

Purpose
-------
Show the wall: each extra bit in the smaller prime doubles the work of trial division and
multiplies the work of Pollard rho by about 1.41 (the square root of two), so a few dozen
more bits move a run from milliseconds to ages. Times depend on the machine, so they are printed
for the reader and are neither written to the sealed files nor asserted by any test.

Inputs
------
Optional ``--bits`` list (bit length of each prime, default 16 20 24 28 32) and ``--seed``.

Outputs
-------
A text table on standard output: prime bits, modulus bits, seconds per attack.

How to run
----------
``uv run python benchmarks/lab_scaling.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import argparse
import random
import time
from collections.abc import Callable

from twoprimes import lab

ATTACKS: dict[str, Callable[[int], object]] = {
    "trial division": lambda n: lab.trial_division(n, bound=10**9),
    "pollard rho": lab.pollard_rho,
}


def timed(attack: Callable[[int], object], n: int) -> float:
    """Return the wall-clock seconds one attack takes on one modulus.

    Parameters
    ----------
    attack : callable
        A function of the modulus.
    n : int
        The synthetic modulus.

    Returns
    -------
    float
        Elapsed seconds.
    """
    start = time.perf_counter()
    attack(n)
    return time.perf_counter() - start


def main() -> None:
    """Print the scaling table for two balanced primes of each requested size."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bits", type=int, nargs="+", default=[16, 20, 24, 28, 32])
    parser.add_argument("--seed", type=int, default=1)
    args = parser.parse_args()
    rng = random.Random(args.seed)
    print("informational timings, not sealed, machine dependent")
    print(f"{'prime bits':>10} {'modulus bits':>12} " + " ".join(f"{k:>16}" for k in ATTACKS))
    for bits in args.bits:
        p, q = lab.random_prime(bits, rng), lab.random_prime(bits, rng)
        row = " ".join(f"{timed(a, p * q):>16.4f}" for a in ATTACKS.values())
        print(f"{bits:>10} {(p * q).bit_length():>12} {row}")


if __name__ == "__main__":
    main()
