# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the challenge ladder and its generator.

Purpose
-------
Check the committed ladder (rungs, bit counts, digests, no small factor, not prime) and
prove by construction that the generator never writes a random value or a factor.

Inputs
------
``data/challenge-ladder.json`` and ``scripts/generate_ladder.py``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_ladder.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import hashlib
import importlib.util
import json
import secrets
from pathlib import Path
from types import ModuleType
from typing import Any

import pytest

from twoprimes.primality import check

ROOT = Path(__file__).resolve().parent.parent
LADDER = json.loads((ROOT / "data" / "challenge-ladder.json").read_text(encoding="utf-8"))
NOTE = (
    "Frozen evidence: generated once; factors were never written; "
    "re-running produces a different ladder."
)


def _load_generator() -> ModuleType:
    """Import scripts/generate_ladder.py, which is not a package.

    Returns
    -------
    types.ModuleType
        The loaded module.
    """
    spec = importlib.util.spec_from_file_location(
        "generate_ladder", ROOT / "scripts" / "generate_ladder.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_committed_ladder_shape() -> None:
    """The ladder has 15 rungs from 64 to 512 bits and the exact note."""
    assert LADDER["note"] == NOTE
    assert set(LADDER) == {"note", "rungs"}
    rungs = LADDER["rungs"]
    assert [r["rung"] for r in rungs] == list(range(1, 16))
    assert [r["bits"] for r in rungs] == list(range(64, 513, 32))
    for rung in rungs:
        assert set(rung) == {"rung", "bits", "n", "sha256"}


@pytest.mark.parametrize("rung", LADDER["rungs"], ids=lambda r: f"rung{r['rung']}")
def test_committed_rung(rung: dict[str, Any]) -> None:
    """Each rung has the right bit count and digest, is composite and has no small factor."""
    n = int(rung["n"])
    assert str(n) == rung["n"]
    assert n.bit_length() == rung["bits"]
    assert hashlib.sha256(rung["n"].encode("ascii")).hexdigest() == rung["sha256"]
    assert not check(n).probable_prime
    assert all(n % d for d in range(2, 10**5))


def test_no_duplicate_rungs() -> None:
    """All rung moduli differ."""
    values = [r["n"] for r in LADDER["rungs"]]
    assert len(set(values)) == len(values)


def test_generator_never_writes_randomness_or_factors(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    """No drawn value and no factor appears in the file; only rung, bits and N are integers."""
    module = _load_generator()
    drawn: list[tuple[int, int]] = []
    real_randbits = secrets.randbits

    def recording_randbits(k: int) -> int:
        """Record and return a random value.

        Parameters
        ----------
        k : int
            Number of bits.

        Returns
        -------
        int
            The random value.
        """
        value = real_randbits(k)
        drawn.append((k, value))
        return value

    monkeypatch.setattr(secrets, "randbits", recording_randbits)
    out = tmp_path / "ladder.json"
    module.write_ladder(out, [64, 96])
    text = out.read_text(encoding="utf-8")
    document = json.loads(text)

    assert drawn, "the generator must draw through secrets.randbits"
    assert {k for k, _ in drawn} == {32, 48}
    assert document["note"] == NOTE
    assert [r["bits"] for r in document["rungs"]] == [64, 96]
    ns = [int(r["n"]) for r in document["rungs"]]
    secrets_in_memory: set[int] = set()
    for k, value in drawn:
        secrets_in_memory.add(value)
        secrets_in_memory.add(value | (1 << (k - 1)) | 1)
    factors = {v for v in secrets_in_memory for n in ns if v > 1 and n % v == 0 and v != n}
    assert len(factors) == 4  # two distinct primes per rung were found among the draws
    for n, bits in zip(ns, [64, 96], strict=True):
        assert sum(1 for f in factors if n % f == 0) == 2, bits
    for value in secrets_in_memory | {n // f for n in ns for f in factors if n % f == 0}:
        if len(str(value)) >= 8:  # shorter strings could match digits of N by chance
            assert str(value) not in text
            assert hex(value)[2:] not in text
    assert "e+" not in text
    for rung in document["rungs"]:
        assert isinstance(rung["rung"], int) and isinstance(rung["bits"], int)
        assert isinstance(rung["n"], str) and rung["n"].isdigit()
        assert isinstance(rung["sha256"], str)
    ints = [v for r in document["rungs"] for v in r.values() if isinstance(v, int)]
    assert sorted(ints) == [1, 2, 64, 96]


def test_generate_rung_returns_only_n() -> None:
    """generate_rung returns an int of the requested bit length."""
    module = _load_generator()
    n = module.generate_rung(64)
    assert isinstance(n, int)
    assert n.bit_length() == 64


def test_refuses_to_overwrite(tmp_path: Path) -> None:
    """The command line refuses to replace an existing ladder without --force."""
    module = _load_generator()
    out = tmp_path / "ladder.json"
    out.write_text("frozen", encoding="utf-8")
    assert module.main(["--out", str(out)]) == 1
    assert out.read_text(encoding="utf-8") == "frozen"
