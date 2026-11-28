# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the Shor order-finding simulation and the quantum literature table.

Purpose
-------
Lock the classical simulation of Shor's order finding for N = 15 and N = 21 (the period is
found, factors follow, odd or trivial periods fail honestly), and lock every published row
of the quantum table: each row cites entries of the source lock, every number it shows is a
literal fragment of the cited entry, and the ``qubit_regime`` column is either ``physical`` or
``below threshold``. The pinned numbers are the ones published in ``output/parts/quantum.json``.

Inputs
------
``data/quantum-table.json``, ``data/sources.lock.json``, ``output/parts/quantum.json``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_quantum.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import math
import random
from pathlib import Path
from typing import Any

import pytest

from twoprimes import quantum

ROOT = Path(__file__).resolve().parent.parent
LOCK = ROOT / "data" / "sources.lock.json"
EXPECTED_ROWS: dict[str, tuple[int | None, str]] = {
    "vandersypen-2001": (7, "physical"),
    "martin-lopez-2012": (None, "physical"),
    "skosana-tame-2021": (5, "physical"),
    "yan-2022-demo": (10, "physical"),
    "yan-2022-estimate": (372, "physical"),
    "dwave-cjc-2024": (None, "physical"),
    "gidney-ekera-2019": (20_000_000, "physical"),
    "gidney-2025": (897_864, "physical"),
    "alice-bob-2026-rsa2048": (23_000, "physical"),
    "alice-bob-2026-secp256k1": (30_000, "physical"),
    "willow-2024": (105, "below threshold"),
    "ibm-condor-2023": (1121, "physical"),
    "atom-computing-2023": (1180, "physical"),
    "ibm-nighthawk-r2": (458, "physical"),
    "ibm-nighthawk-r3": (2034, "physical"),
}


def _lock() -> dict[str, dict[str, Any]]:
    """Load the source lock indexed by id.

    Returns
    -------
    dict
        Entry id to entry.
    """
    return {e["id"]: e for e in json.loads(LOCK.read_text(encoding="utf-8"))}


def test_shor_15_base_7_finds_period_4() -> None:
    """N = 15, a = 7: four equal peaks at 0, 64, 128, 192 and period 4 gives 3 x 5."""
    res = quantum.simulate(15, 7)
    assert (res.counting_qubits, res.work_qubits) == (8, 4)
    assert res.period == 4
    assert res.factors == (3, 5)
    assert sum(res.probabilities) == pytest.approx(1.0)
    assert [k for k, _ in res.peaks()] == [0, 64, 128, 192]
    assert all(p == pytest.approx(0.25) for _, p in res.peaks())
    assert res.success_probability == pytest.approx(0.5)


def test_shor_15_base_11_finds_period_2() -> None:
    """N = 15, a = 11: period 2, peaks at 0 and 128, factors 3 x 5."""
    res = quantum.simulate(15, 11)
    assert res.period == 2
    assert res.factors == (3, 5)
    assert [k for k, _ in res.peaks()] == [0, 128]


def test_shor_21_base_2_finds_period_6() -> None:
    """N = 21, a = 2: Q = 1024 is not a multiple of 6, yet continued fractions give r = 6."""
    res = quantum.simulate(21, 2)
    assert res.counting_qubits == 10
    assert res.period == 6
    assert res.factors == (3, 7)
    assert sum(res.probabilities) == pytest.approx(1.0)
    assert res.success_probability == pytest.approx(0.322273, abs=1e-6)
    assert quantum.period_from_outcome(171, 10, 2, 21) == 6
    assert quantum.period_from_outcome(341, 10, 2, 21) is None


def test_shor_fails_honestly_on_odd_and_trivial_periods() -> None:
    """The period is found but yields no factor: odd r (a = 4) and a**(r/2) == -1 (a = 20)."""
    odd = quantum.simulate(21, 4)
    assert odd.period == 3
    assert odd.factors is None
    trivial = quantum.simulate(21, 20)
    assert trivial.period == 2
    assert trivial.factors is None
    assert quantum.factors_from_period(20, 2, 21) is None
    assert quantum.factors_from_period(4, 3, 21) is None


@pytest.mark.parametrize("n", quantum.SUPPORTED_N)
def test_simulated_period_equals_classical_order_for_every_base(n: int) -> None:
    """For every valid base the simulated period is the multiplicative order."""
    for a in range(2, n):
        if math.gcd(a, n) == 1:
            assert quantum.simulate(n, a).period == quantum.classical_order(a, n), (n, a)


def test_seeded_measurements_are_reproducible() -> None:
    """With a fixed seed the shots needed to read the period never change."""
    res = quantum.simulate(21, 2)
    assert quantum.run_shots(res, 20, seed=1) == (6, 2)
    assert quantum.run_shots(res, 20, seed=1) == quantum.run_shots(res, 20, seed=1)
    assert quantum.run_shots(res, 0, seed=1) == (None, 0)


def test_simulation_rejects_unsupported_input() -> None:
    """Only N = 15 and N = 21 with a coprime base in range are simulated."""
    with pytest.raises(ValueError):
        quantum.simulate(35, 2)
    with pytest.raises(ValueError):
        quantum.simulate(15, 3)
    with pytest.raises(ValueError):
        quantum.simulate(15, 1)


def test_table_rows_match_published_numbers() -> None:
    """Every row id, qubit count and regime is the published one; nothing else is added."""
    rows = quantum.load_table()["rows"]
    assert {r["id"]: (r["qubits"], r["qubit_regime"]) for r in rows} == EXPECTED_ROWS
    assert len({r["id"] for r in rows}) == len(rows)
    assert {r["qubit_regime"] for r in rows} <= set(quantum.REGIMES)
    below = [r["id"] for r in rows if r["qubit_regime"] == "below threshold"]
    assert below == ["willow-2024"]


def test_table_rows_cite_the_lock_and_show_real_fragments() -> None:
    """Each row has a primary claim source, and every `shows` is a fragment of the cited entry."""
    lock = _lock()
    for row in quantum.load_table()["rows"]:
        roles = {ev["role"] for ev in row["evidence"]}
        assert "claim" in roles and roles <= {"claim", "caveat"}, row["id"]
        assert any(
            lock[ev["id"]]["class"] == "primary" for ev in row["evidence"] if ev["role"] == "claim"
        ), row["id"]
        for ev in row["evidence"]:
            entry = lock[ev["id"]]
            assert ev["shows"] in entry["value"] or ev["shows"] in entry["quote"], (row["id"], ev)
        assert row["caveat"], row["id"]
    table = quantum.load_table()
    for sid in table["algorithm_source_ids"] + table["context_source_ids"]:
        assert sid in lock


def test_estimates_state_their_assumptions() -> None:
    """Resource estimates carry duration text, and Gidney 2025 pins the 0.1% error assumption."""
    rows = {r["id"]: r for r in quantum.load_table()["rows"]}
    assert rows["gidney-2025"]["duration"] == "4.96 days"
    assert rows["gidney-ekera-2019"]["duration"] == "8 hours"
    assert rows["alice-bob-2026-rsa2048"]["duration"] == "3.14 days"
    assert "0.1%" in rows["gidney-2025"]["caveat"]
    for row in rows.values():
        if row["kind"] == "resource-estimate":
            assert row["duration"], row["id"]


def test_qubit_gap_is_a_band_with_pinned_ratios() -> None:
    """RSA-2048 needs 897,864 physical qubits: 761x the largest array, 8,551x Willow."""
    gap = quantum.qubit_gap(quantum.load_table())
    assert gap["required_physical_qubits"] == 897_864
    assert gap["existing_below_threshold_qubits"] == 105
    assert gap["existing_physical_qubits_max"] == 1180
    assert gap["ratio_vs_physical"] == 761
    assert gap["ratio_vs_below_threshold"] == 8551
    assert gap["ratio_vs_physical"] < gap["ratio_vs_below_threshold"]


def test_published_part_is_current_and_labelled() -> None:
    """output/parts/quantum.json equals a fresh build, with sorted keys and the honest label."""
    part_path = ROOT / "output" / "parts" / "quantum.json"
    fresh = json.dumps(quantum.build_part(), indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    assert part_path.read_text(encoding="utf-8") == fresh
    part = json.loads(fresh)
    assert "not a quantum computer" in part["simulation_label"]
    runs = {(s["n"], s["a"]): s for s in part["simulations"]}
    assert runs[(15, 7)]["period_found"] == 4
    assert runs[(21, 2)]["factors"] == [3, 7]
    assert runs[(21, 4)]["factors"] is None


SHOTS = 20_000
Z_P001 = 3.0902  # standard normal quantile for a 0.1 % one-sided error


def theoretical_distribution(n: int, a: int, qubits: int) -> list[float]:
    """Return the exact outcome law of Shor's counting register, from a closed form.

    For a period ``r`` and ``Q = 2**t`` the branch of the work register that starts at
    ``x0 < r`` holds ``M = ceil((Q - x0) / r)`` basis states, and the Fourier amplitude at ``k``
    is a geometric sum whose squared modulus is ``sin^2(pi M r k / Q) / sin^2(pi r k / Q)``
    (``M^2`` where the denominator vanishes). Nothing here is shared with the simulation.

    Parameters
    ----------
    n : int
        Modulus.
    a : int
        Base, coprime to ``n``.
    qubits : int
        Size ``t`` of the counting register.

    Returns
    -------
    list of float
        ``P(k)`` for ``k`` in ``range(2**t)``.
    """
    q = 2**qubits
    r = quantum.classical_order(a, n)
    law = []
    for k in range(q):
        total = 0.0
        for x0 in range(r):
            m = -(-(q - x0) // r)
            if (r * k) % q == 0:
                total += m * m
            else:
                total += (math.sin(math.pi * m * r * k / q) / math.sin(math.pi * r * k / q)) ** 2
        law.append(total / q**2)
    return law


def chi_square(counts: dict[int, int], law: list[float], shots: int) -> tuple[float, int]:
    """Pearson chi-square of observed counts against a law, pooling cells with expectation < 5.

    Parameters
    ----------
    counts : dict
        Observed count per outcome.
    law : list of float
        Probability of each outcome.
    shots : int
        Number of draws.

    Returns
    -------
    tuple
        The statistic and its degrees of freedom. An outcome the law gives probability zero
        but that was observed makes the statistic infinite.
    """
    stat, cells, pooled_e, pooled_o = 0.0, 0, 0.0, 0
    for k, p in enumerate(law):
        expected, seen = p * shots, counts.get(k, 0)
        if expected < 1e-6:  # float noise around an exact zero
            if seen:
                return math.inf, 1
            continue
        if expected < 5:
            pooled_e, pooled_o = pooled_e + expected, pooled_o + seen
        else:
            stat, cells = stat + (seen - expected) ** 2 / expected, cells + 1
    if pooled_e > 1e-6:
        stat, cells = stat + (pooled_o - pooled_e) ** 2 / pooled_e, cells + 1
    return stat, cells - 1


def critical_value(dof: int) -> float:
    """Chi-square critical value at 0.1 % by the Wilson-Hilferty approximation.

    Parameters
    ----------
    dof : int
        Degrees of freedom.

    Returns
    -------
    float
        The value exceeded with probability about 0.001 under the null.
    """
    h = 2.0 / (9.0 * dof)
    return dof * (1.0 - h + Z_P001 * math.sqrt(h)) ** 3


@pytest.mark.parametrize(("n", "a"), [(15, 7), (15, 2), (15, 11), (21, 2), (21, 4), (21, 5)])
def test_simulated_distribution_matches_the_theoretical_peaks(n: int, a: int) -> None:
    """The simulated law equals the closed form and a seeded sample passes chi-square.

    The sample is drawn with a fixed seed, so the test is deterministic. A wrong period
    (the negative control) must fail the same chi-square with a huge statistic.
    """
    result = quantum.simulate(n, a)
    law = theoretical_distribution(n, a, result.counting_qubits)
    assert sum(law) == pytest.approx(1.0, abs=1e-9)
    assert max(abs(x - y) for x, y in zip(result.probabilities, law, strict=True)) < 1e-12
    rng = random.Random(20261127)
    ks = range(len(law))
    draws = rng.choices(ks, weights=result.probabilities, k=SHOTS)
    counts: dict[int, int] = {}
    for k in draws:
        counts[k] = counts.get(k, 0) + 1
    stat, dof = chi_square(counts, law, SHOTS)
    assert dof >= 1
    assert stat < critical_value(dof), (stat, dof)
    wrong = [0.0] * len(law)  # every peak moved to a different period
    r = quantum.classical_order(a, n)
    for j in range(r + 1):
        wrong[(j * len(law)) // (r + 1)] = 1.0 / (r + 1)
    bad_stat, bad_dof = chi_square(counts, wrong, SHOTS)
    assert bad_stat > 10 * critical_value(max(bad_dof, 1))
