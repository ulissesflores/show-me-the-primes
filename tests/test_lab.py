# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the educational attack lab: each attack recovers its synthetic key.

Purpose
-------
Check that every attack in ``twoprimes.lab`` recovers the factors (or the message) of the
synthetic key built for it, that attacks fail where they should (no free lunch), that no
input can be an external key, certificate or path, and that the lab module neither reads
files or the network nor times anything (benchmarks live outside the seal).

Inputs
------
Keys generated in the tests from ``random.Random(SEED)``; nothing is read from disk.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_lab.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import ast
import random
from pathlib import Path

import pytest

from twoprimes import lab

SEED = 20261127
ROOT = Path(__file__).resolve().parent.parent
LAB_SOURCE = ROOT / "src" / "twoprimes" / "lab.py"


def _rng() -> random.Random:
    """Return the fixed-seed generator used by every key in this file.

    Returns
    -------
    random.Random
        A generator seeded with ``SEED``.
    """
    return random.Random(SEED)


def test_keys_are_synthetic_and_consistent() -> None:
    """Generated keys are labelled synthetic and their secrets multiply and invert correctly."""
    rng = _rng()
    keys = [
        lab.small_factor_key(rng),
        lab.balanced_key(rng),
        lab.smooth_p_minus_1_key(rng),
        lab.close_primes_key(rng),
        lab.small_d_key(rng),
        *lab.shared_prime_keys(rng),
    ]
    for key in keys:
        assert key.synthetic is True
        assert key.p * key.q == key.n
        assert key.p <= key.q
        assert key.n.bit_length() <= lab.MAX_BITS
        assert (key.e * key.d) % ((key.p - 1) * (key.q - 1)) == 1


def test_same_seed_same_key() -> None:
    """The generator is deterministic: the same seed gives the same synthetic key."""
    assert lab.close_primes_key(_rng()) == lab.close_primes_key(_rng())


def test_trial_division_recovers_small_factor() -> None:
    """Trial division finds the 20-bit prime of the small-factor key."""
    key = lab.small_factor_key(_rng())
    assert lab.trial_division(key.n) == (key.p, key.q)


def test_trial_division_fails_on_balanced_key() -> None:
    """With two 32-bit primes a bound of 10**5 is not enough: no free lunch."""
    key = lab.balanced_key(_rng())
    assert lab.trial_division(key.n, bound=100_000) is None


def test_pollard_rho_recovers_balanced_key() -> None:
    """Pollard rho breaks the 64-bit modulus of two 32-bit primes."""
    key = lab.balanced_key(_rng())
    assert lab.pollard_rho(key.n) == (key.p, key.q)


def test_pollard_p_minus_1_recovers_smooth_key() -> None:
    """Pollard p-1 breaks the key whose p - 1 is 71-smooth, and not a random key."""
    rng = _rng()
    key = lab.smooth_p_minus_1_key(rng)
    assert lab.pollard_p_minus_1(key.n, bound=1000) == (key.p, key.q)
    assert lab.pollard_p_minus_1(lab.balanced_key(rng).n, bound=1000) is None


def test_fermat_recovers_close_primes_and_fails_on_far_primes() -> None:
    """Fermat breaks two close primes in few steps and fails on a balanced random key."""
    rng = _rng()
    key = lab.close_primes_key(rng)
    assert key.q - key.p < 2**20
    assert lab.fermat(key.n, max_steps=10_000) == (key.p, key.q)
    assert lab.fermat(lab.balanced_key(rng).n, max_steps=1_000) is None


def test_shared_prime_across_keys_is_found() -> None:
    """Pairwise gcd exposes the prime shared by keys 0 and 1 and ignores the others."""
    keys = lab.shared_prime_keys(_rng(), count=5)
    found = lab.shared_factors([k.n for k in keys])
    assert found == [(0, 1, keys[0].p)]
    assert keys[0].p == keys[1].p
    assert keys[0].n // found[0][2] == keys[0].q


def test_wiener_recovers_small_private_exponent() -> None:
    """Wiener's attack returns the factors, and the private exponent follows from them."""
    key = lab.small_d_key(_rng())
    assert 81 * key.d**4 < key.n
    assert lab.wiener(key.n, key.e) == (key.p, key.q)
    assert lab.private_exponent(key.e, key.p, key.q) == key.d


def test_wiener_fails_on_normal_exponent() -> None:
    """A key with e = 65537 and a full-size d is out of Wiener's reach."""
    key = lab.balanced_key(_rng())
    assert lab.wiener(key.n, key.e) is None


def test_small_exponent_message_is_recovered_without_factoring() -> None:
    """An unpadded message with e = 3 and m**3 < n is the integer cube root of the ciphertext."""
    key, message, cipher = lab.small_e_message(_rng())
    assert key.e == 3
    assert message**3 < key.n
    assert lab.small_exponent_message(cipher, 3) == message
    wrapped = pow(key.n - 1, 3, key.n)
    assert lab.small_exponent_message(wrapped, 3) is None


def test_integer_root_edge_cases() -> None:
    """The integer root is exact on perfect powers and floors otherwise."""
    assert lab.integer_root(0, 3) == 0
    assert lab.integer_root(27, 3) == 3
    assert lab.integer_root(26, 3) == 2
    assert lab.integer_root(10**40, 2) == 10**20


@pytest.mark.parametrize("bad", ["server.pem", Path("key.pem"), b"-----BEGIN", None, 3.5, True])
def test_external_key_inputs_are_rejected(bad: object) -> None:
    """A path, a PEM string, bytes or any non-integer is refused by every entry point."""
    for attack in (
        lab.trial_division,
        lab.pollard_rho,
        lab.pollard_p_minus_1,
        lab.fermat,
    ):
        with pytest.raises(TypeError):
            attack(bad)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        lab.wiener(bad, 65537)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        lab.wiener(2**64 + 13, bad)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        lab.shared_factors([2**64 + 13, bad])  # type: ignore[list-item]
    with pytest.raises(TypeError):
        lab.small_exponent_message(bad, 3)  # type: ignore[arg-type]


def test_real_size_moduli_are_refused() -> None:
    """A 1024-bit modulus (the size of real keys) is refused before any work is done."""
    big = (1 << 1023) + 1
    with pytest.raises(ValueError):
        lab.trial_division(big)
    with pytest.raises(ValueError):
        lab.fermat(big)
    with pytest.raises(ValueError):
        lab.shared_factors([big, big + 2])
    with pytest.raises(ValueError):
        lab.trial_division(3)


def test_lab_source_has_no_io_network_or_clock() -> None:
    """The lab module imports nothing that reads files, the network, the environment or time."""
    tree = ast.parse(LAB_SOURCE.read_text(encoding="utf-8"))
    forbidden = {
        "os",
        "sys",
        "pathlib",
        "io",
        "socket",
        "ssl",
        "http",
        "urllib",
        "subprocess",
        "requests",
        "time",
        "timeit",
        "shutil",
        "tempfile",
        "glob",
    }
    imported: set[str] = set()
    calls: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            imported |= {a.name.split(".")[0] for a in node.names}
        elif isinstance(node, ast.ImportFrom) and node.module:
            imported.add(node.module.split(".")[0])
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            calls.add(node.func.id)
    assert not imported & forbidden, imported & forbidden
    assert not calls & {"open", "input", "exec", "eval", "__import__"}, calls


def test_benchmarks_are_outside_the_package_and_the_tests() -> None:
    """Nothing under src/ or tests/ imports the benchmarks folder."""
    for folder in ("src", "tests"):
        for path in (ROOT / folder).rglob("*.py"):
            tree = ast.parse(path.read_text(encoding="utf-8"))
            for node in ast.walk(tree):
                names: list[str] = []
                if isinstance(node, ast.Import):
                    names = [a.name for a in node.names]
                elif isinstance(node, ast.ImportFrom) and node.module:
                    names = [node.module]
                assert not any(n.split(".")[0] == "benchmarks" for n in names), path
