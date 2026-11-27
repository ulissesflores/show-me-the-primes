# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Consistency tests for data/challenges.json.

Purpose
-------
Check the RSA challenge numbers against themselves: digests, factorizations, primality of
the published factors, digit and bit counts, the naming convention, duplicates, source ids
and the absence of any cost field.

Inputs
------
``data/challenges.json`` and ``data/sources.lock.json``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_challenges.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import hashlib
import json
from pathlib import Path
from typing import Any

import pytest

from twoprimes.primality import check

ROOT = Path(__file__).resolve().parent.parent
DOC = json.loads((ROOT / "data" / "challenges.json").read_text(encoding="utf-8"))
ENTRIES: list[dict[str, Any]] = DOC["challenges"]
BY_NAME = {e["name"]: e for e in ENTRIES}
LOCK_IDS = {
    e["id"] for e in json.loads((ROOT / "data" / "sources.lock.json").read_text(encoding="utf-8"))
}
BIT_NAMED = {576, 640, 704, 768, 896, 1024, 1536, 2048}
FACTORED = [e for e in ENTRIES if e["status"] == "factored"]


def test_expected_numbers_present() -> None:
    """The file holds the 54 listed numbers, including RSA-100 and RSA-2048."""
    assert len(ENTRIES) == 54
    assert {"RSA-100", "RSA-2048", "RSA-270", "RSA-896"} <= set(BY_NAME)


@pytest.mark.parametrize("entry", ENTRIES, ids=lambda e: str(e["name"]))
def test_digest_digits_and_bits(entry: dict[str, Any]) -> None:
    """The digest, digit count and bit count match the decimal string."""
    n = int(entry["n"])
    assert str(n) == entry["n"]
    assert hashlib.sha256(entry["n"].encode("ascii")).hexdigest() == entry["sha256"]
    assert len(entry["n"]) == entry["digits"]
    assert n.bit_length() == entry["bits"]


@pytest.mark.parametrize("entry", FACTORED, ids=lambda e: str(e["name"]))
def test_factors(entry: dict[str, Any]) -> None:
    """The product p * q equals N and both factors pass the layered primality check."""
    p, q = int(entry["p"]), int(entry["q"])
    assert p < q
    assert p * q == int(entry["n"])
    assert check(p).probable_prime
    assert check(q).probable_prime
    assert entry["factored_on"] is not None
    assert entry["factored_by"]


def test_unfactored_have_no_factors() -> None:
    """Unfactored entries carry no factors, date or team."""
    for entry in ENTRIES:
        if entry["status"] == "unfactored":
            assert entry["p"] is None
            assert entry["q"] is None
            assert entry["factored_on"] is None
            assert entry["factored_by"] is None
            assert entry["factor_sources"] == []


def test_naming_convention() -> None:
    """Digit-named and bit-named numbers follow the documented split."""
    assert {e["k"] for e in ENTRIES if e["name_unit"] == "bits"} == BIT_NAMED
    for entry in ENTRIES:
        assert entry["name"] == f"RSA-{entry['k']}"
        unit = "bits" if entry["k"] in BIT_NAMED else "digits"
        assert entry["name_unit"] == unit
        assert entry[unit] == entry["k"]


def test_naive_threshold_rule_is_false() -> None:
    """The rule 'k >= 500 means bits' fails for RSA-500 and RSA-617, which count digits."""
    assert BY_NAME["RSA-500"]["digits"] == 500
    assert BY_NAME["RSA-500"]["name_unit"] == "digits"
    assert BY_NAME["RSA-617"]["digits"] == 617
    assert BY_NAME["RSA-617"]["bits"] == 2048
    assert BY_NAME["RSA-617"]["name_unit"] == "digits"


def test_rsa_270_and_896() -> None:
    """RSA-270 has 270 digits and 895 bits; RSA-896 has 270 digits and 896 bits."""
    assert (BY_NAME["RSA-270"]["digits"], BY_NAME["RSA-270"]["bits"]) == (270, 895)
    assert (BY_NAME["RSA-896"]["digits"], BY_NAME["RSA-896"]["bits"]) == (270, 896)
    assert BY_NAME["RSA-270"]["n"] != BY_NAME["RSA-896"]["n"]


def test_no_duplicate_n() -> None:
    """No two entries share the same N and no two share a name."""
    assert len({e["n"] for e in ENTRIES}) == len(ENTRIES)
    assert len({e["name"] for e in ENTRIES}) == len(ENTRIES)


def test_sources_are_lock_ids() -> None:
    """Every source id exists in the source lock and two-source entries list two."""
    for entry in ENTRIES:
        for field in ("sources", "metadata_sources", "factor_sources"):
            assert set(entry[field]) <= LOCK_IDS, (entry["name"], field)
        assert entry["second_source"] == (len(entry["sources"]) == 2)
        assert len(entry["sources"]) in (1, 2)
    assert {e["name"] for e in ENTRIES if e["second_source"]} == {f"RSA-{k}" for k in BIT_NAMED}
    assert set(DOC["capture_sha256"]) <= LOCK_IDS


def test_no_cost_fields() -> None:
    """The file stores no computational cost of any record."""
    text = json.dumps(DOC).lower()
    for word in ("gpu", "cost", "core-year", "hours", "dollar", "usd"):
        assert word not in text.replace("no computational cost of any record", ""), word
    keys = {key for e in ENTRIES for key in e}
    assert not {k for k in keys if "cost" in k or "prize" in k}
