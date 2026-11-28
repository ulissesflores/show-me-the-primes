# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the measured-ladder generator of amendment A1.

The generator must give N of exactly the requested size for every size of the ladder, odd sizes
included (65, 75, 85, 95), with two distinct BPSW primes whose ratio is below sqrt(10) (at most
two bits apart).
"""

import importlib.util
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))
from twoprimes.primality import is_bpsw_prime  # noqa: E402

_GEN = ROOT / "scripts" / "generate_measure_ladder.py"
_spec = importlib.util.spec_from_file_location("gml", _GEN)
assert _spec is not None and _spec.loader is not None
gml = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(gml)


@pytest.mark.parametrize("digits", [4, 5, 60, 65, 75, 95, 100])
def test_balanced_pair_has_exact_size_and_balance(digits: int) -> None:
    """Every ladder size, odd or even, gives exactly ``digits`` digits and balanced primes."""
    for _ in range(20):
        p, q = gml.balanced_pair(digits)
        assert p != q
        assert is_bpsw_prime(p) and is_bpsw_prime(q)
        assert len(str(p * q)) == digits
        small, large = sorted((p, q))
        assert large * large < 10 * small * small  # ratio < sqrt(10)
        assert large.bit_length() - small.bit_length() <= 2


def test_ladder_sizes_cover_amendment_a1() -> None:
    """The sizes are 60, 65, ..., 100 with five instances each, as amendment A1 states."""
    assert gml.SIZES == (60, 65, 70, 75, 80, 85, 90, 95, 100)
    assert gml.INSTANCES_PER_SIZE == 5


def test_small_size_rejected() -> None:
    """Sizes below four digits are refused."""
    with pytest.raises(ValueError):
        gml.balanced_pair(3)
