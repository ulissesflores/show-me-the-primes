# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Classical state-vector simulation of Shor's order finding, and the quantum literature table.

Purpose
-------
Two things, kept apart on purpose.

1. A *classical* simulation of the order-finding step of Shor's algorithm for N = 15 and
   N = 21. The simulation builds the amplitudes of the counting register after modular
   exponentiation, applies the quantum Fourier transform as an explicit sum, and reads the
   period from the outcome distribution with continued fractions. It is not a quantum
   computer, it does not run faster than classical factoring, and it only shows *why* the
   period appears. It is limited to N = 15 and N = 21 because the cost grows as 4**n.
2. A table of quantum factoring demonstrations, resource estimates and hardware counts
   (``data/quantum-table.json``). Every row cites entries of ``data/sources.lock.json`` and
   carries a ``qubit_regime`` column: ``physical`` (a count of physical qubits, no
   error-corrected Shor shown) or ``below threshold`` (error correction below the surface-code
   threshold demonstrated). The table comes from the literature, never from the simulation.

Inputs
------
``data/quantum-table.json``. The simulation takes N (15 or 21) and a base ``a`` coprime to N.

Outputs
-------
``ShorResult`` objects, the table, the qubit gap, and ``output/parts/quantum.json``
(deterministic, sorted keys) when run as a script.

How to run
----------
``uv run python -m twoprimes.quantum`` rewrites ``output/parts/quantum.json``.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import cmath
import json
import math
import random
from dataclasses import dataclass
from fractions import Fraction
from pathlib import Path
from typing import Any

from twoprimes.verify import DATA_DIR

SUPPORTED_N = (15, 21)
SIMULATION_LABEL = "classical state-vector simulation; not a quantum computer"
TABLE_PATH = DATA_DIR / "quantum-table.json"
PART_PATH = DATA_DIR.parent / "output" / "parts" / "quantum.json"
REGIMES = ("physical", "below threshold")
PEAK_FLOOR = 1e-9
ROUND_DIGITS = 6


@dataclass(frozen=True)
class ShorResult:
    """Outcome of one simulated order-finding run.

    Attributes
    ----------
    n : int
        The number to factor (15 or 21).
    a : int
        The base, coprime to ``n``.
    counting_qubits : int
        Size ``t`` of the counting register; the register has ``2**t`` basis states.
    work_qubits : int
        Qubits needed to hold residues modulo ``n``.
    probabilities : tuple of float
        Probability of each counting-register outcome ``k`` after the Fourier transform.
    period : int or None
        Period ``r`` of ``a**x mod n`` read from the most probable useful outcome.
    factors : tuple of int or None
        Non-trivial factors ``(p, q)`` with ``p <= q`` derived from the period, or ``None``
        when the period is odd or gives a trivial square root.
    success_probability : float
        Chance that a single measurement yields the true period through continued fractions.
    """

    n: int
    a: int
    counting_qubits: int
    work_qubits: int
    probabilities: tuple[float, ...]
    period: int | None
    factors: tuple[int, int] | None
    success_probability: float

    def peaks(self, limit: int = 8) -> list[tuple[int, float]]:
        """Return the most probable counting-register outcomes.

        Parameters
        ----------
        limit : int
            Maximum number of outcomes to return.

        Returns
        -------
        list of tuple
            Pairs ``(k, probability)`` sorted by probability (descending) then ``k``.
        """
        ranked = [(k, p) for k, p in enumerate(self.probabilities) if p > PEAK_FLOOR]
        ranked.sort(key=lambda kp: (-round(kp[1], 12), kp[0]))
        return ranked[:limit]


def classical_order(a: int, n: int) -> int:
    """Return the multiplicative order of ``a`` modulo ``n`` by brute force.

    Used only to check the simulation; it is the step a quantum computer would replace.

    Parameters
    ----------
    a : int
        Base, coprime to ``n``.
    n : int
        Modulus greater than 1.

    Returns
    -------
    int
        Smallest ``r > 0`` with ``a**r % n == 1``.
    """
    r, x = 1, a % n
    while x != 1:
        x = (x * a) % n
        r += 1
    return r


def counting_distribution(n: int, a: int, counting_qubits: int) -> tuple[float, ...]:
    """Return the outcome distribution of the counting register of Shor's circuit.

    The joint state after modular exponentiation is ``sum_x |x>|a**x mod n> / sqrt(Q)`` with
    ``Q = 2**t``. For each value ``v`` of the work register the counting amplitudes are
    transformed with the quantum Fourier transform (an explicit sum, no shortcut) and the
    probabilities of the branches are added, which is what measuring only the counting
    register gives.

    Parameters
    ----------
    n : int
        Modulus.
    a : int
        Base, coprime to ``n``.
    counting_qubits : int
        Size ``t`` of the counting register.

    Returns
    -------
    tuple of float
        ``P(k)`` for ``k`` in ``range(2**t)``; the entries sum to 1.
    """
    q = 2**counting_qubits
    twiddle = [cmath.exp(2j * math.pi * j / q) for j in range(q)]
    branches: dict[int, list[int]] = {}
    for x in range(q):
        branches.setdefault(pow(a, x, n), []).append(x)
    probs = [0.0] * q
    for xs in branches.values():
        for k in range(q):
            amp = sum(twiddle[(x * k) % q] for x in xs)
            probs[k] += abs(amp) ** 2 / q**2
    return tuple(probs)


def period_from_outcome(k: int, counting_qubits: int, a: int, n: int) -> int | None:
    """Read a period candidate from one measurement with continued fractions.

    Parameters
    ----------
    k : int
        Measured value of the counting register.
    counting_qubits : int
        Size ``t`` of the counting register.
    a : int
        Base used in the circuit.
    n : int
        Modulus.

    Returns
    -------
    int or None
        The denominator ``d`` of the best fraction ``k / 2**t`` with ``d < n`` when
        ``a**d % n == 1`` and ``d > 1``; otherwise ``None`` (a failed measurement).
    """
    d = Fraction(k, 2**counting_qubits).limit_denominator(n - 1).denominator
    if d > 1 and pow(a, d, n) == 1:
        return d
    return None


def factors_from_period(a: int, r: int, n: int) -> tuple[int, int] | None:
    """Turn a period into factors of ``n`` when the period allows it.

    Parameters
    ----------
    a : int
        Base used in the circuit.
    r : int
        Period of ``a**x mod n``.
    n : int
        Modulus.

    Returns
    -------
    tuple of int or None
        ``(p, q)`` with ``p <= q`` and ``p * q == n``, or ``None`` when ``r`` is odd or
        ``a**(r/2) == -1 (mod n)``.
    """
    if r % 2:
        return None
    half = pow(a, r // 2, n)
    if half == n - 1:
        return None
    p = math.gcd(half - 1, n)
    if p in (1, n):
        return None
    return (min(p, n // p), max(p, n // p))


def simulate(n: int, a: int) -> ShorResult:
    """Simulate Shor's order finding for ``n`` in {15, 21} with base ``a``.

    Parameters
    ----------
    n : int
        The number to factor; only 15 and 21 are supported.
    a : int
        Base with ``1 < a < n`` and ``gcd(a, n) == 1``.

    Returns
    -------
    ShorResult
        Distribution, period, factors and the success probability of one measurement.

    Raises
    ------
    ValueError
        If ``n`` is not supported or ``a`` is not a valid base.
    """
    if n not in SUPPORTED_N:
        raise ValueError(f"only N in {SUPPORTED_N} is simulated (cost grows as 4**bits)")
    if not 1 < a < n or math.gcd(a, n) != 1:
        raise ValueError(f"a must satisfy 1 < a < {n} and gcd(a, {n}) == 1")
    t = 2 * n.bit_length()
    probs = counting_distribution(n, a, t)
    order = sorted(range(len(probs)), key=lambda k: (-round(probs[k], 12), k))
    period = None
    for k in order:
        if probs[k] <= PEAK_FLOOR:
            break
        period = period_from_outcome(k, t, a, n)
        if period is not None:
            break
    success = sum(p for k, p in enumerate(probs) if period_from_outcome(k, t, a, n) is not None)
    factors = None if period is None else factors_from_period(a, period, n)
    return ShorResult(n, a, t, n.bit_length(), probs, period, factors, success)


def run_shots(result: ShorResult, shots: int, seed: int) -> tuple[int | None, int]:
    """Measure the counting register repeatedly with a seeded generator.

    Parameters
    ----------
    result : ShorResult
        A simulated run.
    shots : int
        Maximum number of measurements.
    seed : int
        Seed of the pseudo-random generator, so the run is reproducible.

    Returns
    -------
    tuple
        ``(period, shots_used)``; ``period`` is ``None`` if no shot gave a valid period.
    """
    rng = random.Random(seed)
    ks = range(len(result.probabilities))
    for used in range(1, shots + 1):
        k = rng.choices(ks, weights=result.probabilities)[0]
        r = period_from_outcome(k, result.counting_qubits, result.a, result.n)
        if r is not None:
            return r, used
    return None, shots


def load_table(path: Path = TABLE_PATH) -> dict[str, Any]:
    """Load the quantum literature table.

    Parameters
    ----------
    path : pathlib.Path
        Location of the JSON file.

    Returns
    -------
    dict
        The parsed table with its ``rows``.
    """
    data = json.loads(path.read_text(encoding="utf-8"))
    assert isinstance(data, dict)
    return data


def qubit_gap(table: dict[str, Any]) -> dict[str, Any]:
    """Compare the qubits an RSA-2048 estimate needs with the machines that exist.

    The result is a band, never one number: the required physical qubits divided by the
    largest demonstrated physical array and by the below-threshold chip. Qubit quality is
    not captured by a count, so the band is a lower bound on the real distance.

    Parameters
    ----------
    table : dict
        The table from ``load_table``.

    Returns
    -------
    dict
        Required qubits, the two existing counts and the two integer ratios.
    """
    rows = {r["id"]: r for r in table["rows"]}
    spec = table["gap"]
    required = rows[spec["required_row"]]["qubits"]
    below = rows[spec["below_threshold_row"]]["qubits"]
    physical = rows[spec["physical_row"]]["qubits"]
    return {
        "required_physical_qubits": required,
        "existing_below_threshold_qubits": below,
        "existing_physical_qubits_max": physical,
        "ratio_vs_physical": round(required / physical),
        "ratio_vs_below_threshold": round(required / below),
        "note": "counts only; fidelity is not captured, so the real distance is larger",
    }


SIMULATION_CASES = ((15, 7), (15, 11), (21, 2), (21, 4), (21, 20))


def build_part() -> dict[str, Any]:
    """Assemble the machine-readable part for the site.

    Returns
    -------
    dict
        Simulation runs, the literature table and the qubit gap, all deterministic.
    """
    runs = []
    for n, a in SIMULATION_CASES:
        res = simulate(n, a)
        runs.append(
            {
                "n": n,
                "a": a,
                "counting_qubits": res.counting_qubits,
                "work_qubits": res.work_qubits,
                "true_period": classical_order(a, n),
                "period_found": res.period,
                "factors": list(res.factors) if res.factors else None,
                "success_probability": round(res.success_probability, ROUND_DIGITS),
                "peaks": [[k, round(p, ROUND_DIGITS)] for k, p in res.peaks()],
            }
        )
    table = load_table()
    return {
        "as_of": table["as_of"],
        "gap": qubit_gap(table),
        "simulation_label": SIMULATION_LABEL,
        "simulations": runs,
        "table": table["rows"],
    }


def main() -> None:
    """Write ``output/parts/quantum.json`` with sorted keys."""
    PART_PATH.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(build_part(), indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    PART_PATH.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
