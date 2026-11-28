# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the adversarial primality vectors (``data/primality-adversarial.json``).

Purpose
-------
Lock three properties: (1) ``twoprimes.primality`` rejects every composite of the shared vector
file (Carmichael numbers of Chernick's form, strong pseudoprimes to the first prime bases,
prime squares) and accepts the prime controls; (2) every property the file states is true
(Korselt's criterion, the strong-pseudoprime bases, the factor products), checked here by
direct arithmetic and not by trusting the file; (3) when PARI/GP is available it agrees that
the composites are composite and the Chernick factors prime (skipped locally without ``gp``,
a failure in CI). The file is the vector set the JavaScript verifier of the website must also
pass; the script that writes it is ``scripts/build_primality_vectors.py``.

How to run
----------
``uv run pytest -q tests/test_primality_adversarial.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from math import prod
from pathlib import Path
from typing import Any

import pytest

from twoprimes import primality

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build_primality_vectors as builder  # noqa: E402

DOC: dict[str, Any] = json.loads((ROOT / "data" / "primality-adversarial.json").read_text())
COMPOSITES: list[dict[str, Any]] = DOC["composites"]
CONTROLS: list[dict[str, Any]] = DOC["controls"]


def test_the_file_is_the_current_output_of_its_script() -> None:
    """Regenerating the vectors reproduces the committed file byte for byte."""
    fresh = json.dumps(builder.build(), indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    assert (ROOT / "data" / "primality-adversarial.json").read_text() == fresh


def test_the_note_says_the_file_is_shared_with_the_javascript_verifier() -> None:
    """The note documents the cross-language contract, and no Arnault composite is claimed."""
    assert "JavaScript" in DOC["note"]
    assert "Arnault" not in json.dumps(COMPOSITES)


@pytest.mark.parametrize("vector", COMPOSITES, ids=lambda v: f"{v['kind']}-{v['bits']}")
def test_every_adversarial_composite_is_rejected(vector: dict[str, Any]) -> None:
    """The layered check, Baillie-PSW alone and the 64-base Miller-Rabin all say composite."""
    n = int(vector["n"])
    assert not primality.check(n).probable_prime
    assert not primality.is_bpsw_prime(n)
    assert not primality.is_probable_prime_mr64(n)


@pytest.mark.parametrize("vector", CONTROLS, ids=lambda v: f"{v['kind']}-{v['bits']}")
def test_every_control_prime_is_accepted(vector: dict[str, Any]) -> None:
    """The controls pass every layer, so rejecting everything is not a way to pass."""
    n = int(vector["n"])
    assert primality.check(n).probable_prime
    assert primality.is_bpsw_prime(n)


@pytest.mark.parametrize("vector", COMPOSITES, ids=lambda v: f"{v['kind']}-{v['bits']}")
def test_the_stated_properties_hold(vector: dict[str, Any]) -> None:
    """Each vector's declared structure is true: factors, Korselt, bases, squares."""
    n = int(vector["n"])
    assert n.bit_length() == vector["bits"]
    if vector["kind"] == "carmichael-chernick":
        k = int(vector["k"])
        factors = tuple(int(f) for f in vector["factors"])
        assert factors == (6 * k + 1, 12 * k + 1, 18 * k + 1)
        assert prod(factors) == n
        assert builder.korselt(factors)
        assert all(primality.check(f).probable_prime for f in factors)
        assert all(pow(b, n - 1, n) == 1 for b in primality.FIRST_64_PRIMES if n % b)
    elif vector["kind"] == "strong-pseudoprime":
        bases = vector["strong_to_bases"]
        assert bases == [b for b in primality.FIRST_64_PRIMES if b <= bases[-1]]
        assert all(builder.is_strong_probable_prime(n, b) for b in bases)
        assert primality.miller_rabin(n, bases)  # fooled by exactly these bases
        assert not primality.miller_rabin(n, primality.FIRST_64_PRIMES)  # not by a fuller set
    else:
        assert vector["kind"] == "prime-square"
        assert int(vector["root"]) ** 2 == n


def test_the_vector_file_covers_every_kind_and_size_class() -> None:
    """At least four small Chernick numbers, two large ones and ten strong pseudoprimes."""
    kinds = [v["kind"] for v in COMPOSITES]
    assert kinds.count("carmichael-chernick") == 6
    assert kinds.count("strong-pseudoprime") == 10
    assert kinds.count("prime-square") == 2
    assert max(v["bits"] for v in COMPOSITES) > 512


def test_pari_agrees_with_the_vectors() -> None:
    """PARI/GP ``isprime`` says the composites are composite and the factors and controls prime."""
    gp = shutil.which("gp")
    if Path("/opt/homebrew/bin/gp").is_file():
        gp = "/opt/homebrew/bin/gp"
    if gp is None:
        if os.environ.get("CI"):
            pytest.fail("PARI/GP is required in CI to cross-check the vectors")
        pytest.skip("PARI/GP not installed")
    composites = [int(v["n"]) for v in COMPOSITES]
    primes = [int(f) for v in COMPOSITES for f in v.get("factors", [])]
    primes += [int(v["n"]) for v in CONTROLS]
    script = "".join(f"print(isprime({n}));\n" for n in composites + primes)
    run = subprocess.run(
        [gp, "-q", "-f"], input=script, capture_output=True, text=True, check=True, timeout=600
    )
    assert run.stdout.split() == ["0"] * len(composites) + ["1"] * len(primes)
