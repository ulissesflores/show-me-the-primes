# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Schema tests for the register of claims (data/claims.json).

Purpose
-------
Lock the register: every row has a verdict from the five-value taxonomy, separate
``claimed_by`` (author of the claim, or ``unattributed``) and ``reported_by`` (who relayed
it), sources that exist in the source lock, and ``two_primes_posted`` only on factoring
claims. Negative vectors prove the schema fails when a verdict is attached to a reporter, when
``claimed_by`` is missing, or when a real non-factoring attack is demoted. The published
counts and the pinned rows are the ones in ``output/parts/claims.json``.

Inputs
------
``data/claims.json``, ``data/sources.lock.json``, ``data/challenges.json``,
``output/parts/claims.json``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_claims.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import copy
import json
from pathlib import Path
from typing import Any

import pytest

from twoprimes import claims

ROOT = Path(__file__).resolve().parent.parent
PINNED: dict[str, tuple[str, list[str], str]] = {
    # id: (claimed_by, reported_by, verdict)
    "schnorr-2021-svp-factoring": ("Claus Schnorr", ["Bruce Schneier"], "rumor"),
    "yan-2022-48-bits": ("Yan et al.", ["Scott Aaronson"], "credible, unverified"),
    "yan-2022-372-qubits": ("Yan et al.", ["Scott Aaronson"], "asymptotic only"),
    "dwave-2024-22-bits": ("Wang Chao et al.", ["CSO Online"], "credible, unverified"),
    "dwave-2024-military-grade": (
        "unattributed",
        ["South China Morning Post", "The Register"],
        "rumor",
    ),
    "rsa-260-2026": ("Eric Lu (Cognition)", ["Wikipedia"], "verified"),
    "rsa-896-2026": ("Stephen A. Weis", [], "verified"),
    "rsa-270-2026": ("Eric Lu (Cognition)", ["Wikipedia"], "verified"),
    "shea-2026-raw-oracle-forgery": (
        "Shea, Haller, Suhl, Heninger and Thome",
        [],
        "real, not factoring",
    ),
    "deepmind-2026-estimates": (
        "Google DeepMind",
        ["NGlobe News", "edgeX news"],
        "credible, unverified",
    ),
    "openai-2026-eth": ("OpenAI", [], "asymptotic only"),
    "anthropic-2026-eth": ("Anthropic", ["Szeider", "an independent author"], "asymptotic only"),
    "ionq-2026-secp256k1": ("Häner et al. (IonQ)", [], "credible, unverified"),
    "li-2026-rsa-2048": ("Li et al.", [], "credible, unverified"),
    "mazor-pass-2026-eth": ("Mazor and Pass", [], "asymptotic only"),
    "bochum-2026-subexp-ecdlp": (
        "Akshima et al. (Bochum and MPI-SP)",
        ["Charles Guillemet", "ellipticnews"],
        "asymptotic only",
    ),
    "zhejiang-2026-ecdlp": ("Liu, Zhang and Ren (Zhejiang)", [], "asymptotic only"),
    "ic-ecdlp-2026-claim": ("an independent author", ["isogeny-labs"], "credible, unverified"),
    "cogentic-2026-unconditional-factoring": (
        "Google (Cogentic papers)",
        ["Charles Guillemet", "Scott Aaronson"],
        "asymptotic only",
    ),
    "gidney-2025-rsa-2048": ("Craig Gidney (Google Quantum AI)", [], "credible, unverified"),
    "aliceandbob-2026-secp256k1": ("Alice & Bob", ["Charles Guillemet"], "credible, unverified"),
    "rumor-2026-factoring-in-p": (
        "unattributed",
        ["Scott Aaronson", "Charles Guillemet"],
        "rumor",
    ),
    "rumor-2026-ecc-broken": ("unattributed", ["Charles Guillemet"], "rumor"),
    "rumor-2026-ring-lwe": ("unattributed", ["Charles Guillemet"], "rumor"),
    "anthropic-2026-module-lwe": (
        "Anthropic",
        ["Cryptography Incident Review Group"],
        "asymptotic only",
    ),
    "labs-2026-crypto-weaknesses": (
        "Anthropic and OpenAI",
        [],
        "credible, unverified",
    ),
    "rumor-2026-labs-hold-bombshells": ("unattributed", ["Scott Aaronson"], "rumor"),
    "rumor-2026-riemann-proven": ("unattributed", ["Charles Guillemet"], "rumor"),
}


def _doc() -> dict[str, Any]:
    """Load a fresh copy of the register.

    Returns
    -------
    dict
        The parsed ``data/claims.json``.
    """
    return claims.load_claims()


def _row(row_id: str) -> dict[str, Any]:
    """Return a deep copy of one row, safe to mutate.

    Parameters
    ----------
    row_id : str
        Id of the row.

    Returns
    -------
    dict
        The copied row.
    """
    for row in _doc()["claims"]:
        if row["id"] == row_id:
            return copy.deepcopy(row)
    raise KeyError(row_id)


def _errors(row: dict[str, Any]) -> list[str]:
    """Validate one row against the real lock and challenge files.

    Parameters
    ----------
    row : dict
        A (possibly mutated) claim row.

    Returns
    -------
    list of str
        Schema errors.
    """
    return claims.validate_row(row, claims._lock_by_id(), claims._challenges_by_name())


def test_register_is_valid() -> None:
    """The shipped register has no schema error."""
    assert claims.validate_all() == []


def test_rows_match_the_published_table() -> None:
    """Claim | claimed_by | reported_by | verdict are exactly the pinned rows, sorted by date."""
    rows = _doc()["claims"]
    assert {r["id"]: (r["claimed_by"], r["reported_by"], r["verdict"]) for r in rows} == PINNED
    dates = [(r["date"], r["id"]) for r in rows]
    assert dates == sorted(dates)


def test_published_counts_and_part_are_current() -> None:
    """output/parts/claims.json equals a fresh build and carries the pinned verdict counts."""
    fresh = json.dumps(claims.build_part(), indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    assert (ROOT / "output" / "parts" / "claims.json").read_text(encoding="utf-8") == fresh
    assert json.loads(fresh)["counts"] == {
        "verified": 3,
        "real, not factoring": 1,
        "credible, unverified": 9,
        "asymptotic only": 8,
        "rumor": 7,
    }


def test_every_rumor_row_qualifies_the_claim_not_the_reporter() -> None:
    """In the shipped rows the verdict is a claim field and no name carries verdict words."""
    for row in _doc()["claims"]:
        names = [row["claimed_by"], *row["reported_by"]]
        assert not any(w in n.lower() for n in names for w in claims.VERDICT_WORDS), row["id"]
    rumors = [r for r in _doc()["claims"] if r["verdict"] == "rumor"]
    assert len(rumors) == 7


def test_rumor_attached_to_the_reporter_fails() -> None:
    """Falsification: a rumor verdict written into a reporter or author name is rejected."""
    row = _row("rumor-2026-ecc-broken")
    row["reported_by"] = ["Charles Guillemet (rumor)"]
    assert any("verdict word" in e for e in _errors(row))
    row = _row("rumor-2026-ecc-broken")
    row["claimed_by"] = "rumor"
    assert any("verdict word" in e for e in _errors(row))


def test_missing_or_empty_claimed_by_fails() -> None:
    """Falsification: claimed_by is mandatory; 'unattributed' is the only way to say unknown."""
    row = _row("rumor-2026-ecc-broken")
    del row["claimed_by"]
    assert any("fields differ" in e for e in _errors(row))
    row = _row("rumor-2026-ecc-broken")
    row["claimed_by"] = ""
    assert any("claimed_by" in e for e in _errors(row))
    row = _row("rumor-2026-ecc-broken")
    row["claimed_by"] = None
    assert any("claimed_by" in e for e in _errors(row))


def test_verdict_on_a_person_field_is_rejected_by_schema() -> None:
    """A separate reporter-verdict field is not part of the schema."""
    row = _row("rumor-2026-ecc-broken")
    row["reporter_verdict"] = "rumor"
    assert any("fields differ" in e for e in _errors(row))
    row = _row("rumor-2026-ecc-broken")
    row["reported_by"] = [{"name": "Charles Guillemet", "verdict": "rumor"}]
    assert _errors(row)


def test_verdict_must_be_in_the_taxonomy() -> None:
    """Free-text verdicts such as 'refuted' or 'fake' are rejected."""
    for bad in ("refuted", "fake", "Rumor", ""):
        row = _row("rumor-2026-ecc-broken")
        row["verdict"] = bad
        assert any("taxonomy" in e for e in _errors(row)), bad


def test_real_attack_is_never_demoted_for_lacking_factors() -> None:
    """A real attack is not a factoring claim; labelling it one is rejected."""
    row = _row("shea-2026-raw-oracle-forgery")
    assert row["two_primes_posted"] is None
    row["claim_type"] = "factoring"
    row["two_primes_posted"] = False
    assert any("cannot be a factoring claim" in e for e in _errors(row))


def test_two_primes_only_on_factoring_claims() -> None:
    """two_primes_posted is a boolean for factoring claims and null for every other type."""
    for row in _doc()["claims"]:
        assert isinstance(row["two_primes_posted"], bool) == (row["claim_type"] == "factoring")
    row = _row("rumor-2026-ecc-broken")
    row["two_primes_posted"] = False
    assert any("two_primes_posted" in e for e in _errors(row))


def test_verified_factoring_needs_posted_primes_that_multiply_back() -> None:
    """Verified factoring rows cross-check challenges.json: p * q == N."""
    for rid, name in (
        ("rsa-260-2026", "RSA-260"),
        ("rsa-896-2026", "RSA-896"),
        ("rsa-270-2026", "RSA-270"),
    ):
        row = _row(rid)
        assert row["challenge"] == name
        assert row["two_primes_posted"] is True
        assert _errors(row) == []
    row = _row("rsa-896-2026")
    row["challenge"] = "RSA-1024"  # unfactored: no primes exist to multiply back
    assert any("multiply back" in e for e in _errors(row))
    row = _row("rsa-896-2026")
    row["two_primes_posted"] = False
    assert any("verified factoring" in e for e in _errors(row))
    row = _row("schnorr-2021-svp-factoring")
    row["two_primes_posted"] = True
    assert any("posted primes" in e for e in _errors(row))


def test_sources_exist_and_primary_is_primary() -> None:
    """Every source id is in the lock; primary_source is a primary entry among source_ids."""
    lock = claims._lock_by_id()
    for row in _doc()["claims"]:
        assert row["source_ids"], row["id"]
        assert all(s in lock for s in row["source_ids"]), row["id"]
        if row["primary_source"] is not None:
            assert row["primary_source"] in row["source_ids"]
            assert lock[row["primary_source"]]["class"] == "primary"
    row = _row("rsa-896-2026")
    row["source_ids"] = ["not-in-the-lock"]
    assert any("not in sources.lock.json" in e for e in _errors(row))
    row = _row("rsa-260-2026")
    row["primary_source"] = "rsa-260-factored-date"  # secondary entry
    assert any("not a primary source" in e for e in _errors(row))


def test_unsourced_claim_must_name_its_reporter() -> None:
    """A row with neither a primary source nor a reporter is rejected."""
    row = _row("rumor-2026-ecc-broken")
    row["reported_by"] = []
    assert any("must name who reported it" in e for e in _errors(row))
    row = _row("rsa-896-2026")
    row["primary_source"] = None
    assert any("needs a primary source" in e for e in _errors(row))


def test_reporter_list_rules() -> None:
    """reported_by is a list, without repeats, and never the word 'unattributed'."""
    row = _row("rumor-2026-factoring-in-p")
    row["reported_by"] = ["Scott Aaronson", "Scott Aaronson"]
    assert any("without repeats" in e for e in _errors(row))
    row = _row("rumor-2026-ecc-broken")
    row["reported_by"] = ["unattributed"]
    assert any("not a reporter" in e for e in _errors(row))
    row = _row("rumor-2026-ecc-broken")
    row["reported_by"] = "Charles Guillemet"
    assert _errors(row)


@pytest.mark.parametrize(
    "bad_date", ["2026", "26-11-25", "2026-13", "2026-02-30", "2026-11-25T00:00", ""]
)
def test_date_format(bad_date: str) -> None:
    """Dates are YYYY-MM or YYYY-MM-DD text."""
    row = _row("rumor-2026-ecc-broken")
    row["date"] = bad_date
    assert any("date" in e for e in _errors(row)), bad_date


def test_verification_mode_on_every_row() -> None:
    """Factoring rows are 'two-primes'; the rest are 'non-trivial' with a note."""
    for row in _doc()["claims"]:
        factoring = row["claim_type"] == "factoring"
        assert row["verification"] == ("two-primes" if factoring else "non-trivial"), row["id"]
        assert bool(row["verification_note"]) != factoring, row["id"]
    row = _row("shea-2026-raw-oracle-forgery")
    row["verification"] = "two-primes"
    assert any("two-primes" in e for e in _errors(row))
    row = _row("shea-2026-raw-oracle-forgery")
    row["verification_note"] = None
    assert any("what would verify" in e for e in _errors(row))
    row = _row("deepmind-2026-estimates")
    del row["verification"]
    assert any("fields differ" in e for e in _errors(row))
    row = _row("rsa-896-2026")
    row["verification"] = "non-trivial"
    assert _errors(row)


def test_cost_asymmetry_fields_on_factoring_rows() -> None:
    """Factoring rows state verify and produce cost, sourced, never a bare number."""
    for row in _doc()["claims"]:
        for name in ("verify_cost", "produce_cost"):
            cost = row[name]
            assert (cost["text"] is None) != (cost["reason"] is None), (row["id"], name)
        if row["claim_type"] == "factoring":
            assert row["verify_cost"]["text"], row["id"]
    produced = {r["id"]: r["produce_cost"] for r in _doc()["claims"] if r["verdict"] == "verified"}
    assert produced["rsa-896-2026"]["text"] and produced["rsa-260-2026"]["text"]
    assert produced["rsa-270-2026"]["text"] is None and produced["rsa-270-2026"]["reason"]
    for bad in ("30", "13.5 ", "1e9"):
        row = _row("rsa-896-2026")
        row["produce_cost"]["text"] = bad
        assert any("bare number" in e for e in _errors(row)), bad
    row = _row("rsa-896-2026")
    row["produce_cost"]["source_ids"] = []
    assert any("needs a source" in e for e in _errors(row))
    row = _row("rsa-896-2026")
    row["produce_cost"] = {"text": None, "reason": None, "source_ids": []}
    assert any("exactly one" in e for e in _errors(row))
    row = _row("rsa-896-2026")
    row["verify_cost"] = {"text": None, "reason": "unknown", "source_ids": []}
    assert any("must state its verify_cost" in e for e in _errors(row))
