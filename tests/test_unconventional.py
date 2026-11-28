# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the E-N3 heuristics and slope fit (amendment A2), on small known numbers."""

import math
import random
import time

import pytest

from twoprimes.unconventional import anneal_factor, genetic_factor, slope_with_ci

P, Q = 1009, 1013  # 10-bit primes; N has 20 bits
N = P * Q


def test_anneal_finds_small_factors() -> None:
    """Simulated annealing recovers both 10-bit factors well inside a 20 s deadline."""
    got = anneal_factor(N, 10, random.Random(1), time.monotonic() + 20)
    assert got == (P, Q)


def test_genetic_finds_small_factors() -> None:
    """The genetic algorithm recovers both 10-bit factors well inside a 20 s deadline."""
    got = genetic_factor(N, 10, random.Random(1), time.monotonic() + 20)
    assert got == (P, Q)


def test_deadline_in_the_past_gives_none() -> None:
    """With no time left, both searches return None instead of a wrong answer."""
    past = time.monotonic() - 1
    assert anneal_factor(N, 10, random.Random(2), past) is None
    assert genetic_factor(N, 10, random.Random(2), past) is None


def test_half_bits_too_small_rejected() -> None:
    """Fewer than three bits leaves nothing to search and is refused."""
    with pytest.raises(ValueError):
        anneal_factor(15, 2, random.Random(0), time.monotonic() + 1)
    with pytest.raises(ValueError):
        genetic_factor(15, 2, random.Random(0), time.monotonic() + 1)


def test_slope_exact_on_noiseless_data() -> None:
    """T = 2^(0.25 bits - 3) gives k = 0.25 and a = -3 exactly, with a zero-width interval."""
    bits = [20.0, 28.0, 36.0, 44.0]
    fit = slope_with_ci(bits, [2 ** (0.25 * b - 3) for b in bits])
    assert math.isclose(fit["k"], 0.25, abs_tol=1e-12)
    assert math.isclose(fit["a"], -3.0, abs_tol=1e-9)
    assert math.isclose(fit["k_low"], fit["k_high"], abs_tol=1e-9)


def test_slope_interval_covers_truth_with_noise() -> None:
    """With multiplicative noise the 95% interval contains the true slope in most draws."""
    rng = random.Random(7)
    bits = [float(b) for b in range(20, 81, 8) for _ in range(5)]
    hits = 0
    for _ in range(200):
        secs = [2 ** (0.5 * b - 10 + rng.gauss(0, 0.5)) for b in bits]
        fit = slope_with_ci(bits, secs)
        hits += fit["k_low"] <= 0.5 <= fit["k_high"]
    assert hits >= 180  # nominal 95%; 90% leaves room for sampling error


def test_slope_needs_three_points_and_two_sizes() -> None:
    """Degenerate inputs are refused."""
    with pytest.raises(ValueError):
        slope_with_ci([20.0, 28.0], [1.0, 2.0])
    with pytest.raises(ValueError):
        slope_with_ci([20.0, 20.0, 20.0], [1.0, 2.0, 3.0])
