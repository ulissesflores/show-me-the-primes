# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Register of public claims against RSA and ECC, with a fixed verdict taxonomy.

Purpose
-------
Hold every claim of the 2021-2026 panics and results in ``data/claims.json`` and validate it
against a small schema written with the standard library only. Each row separates two
people: ``claimed_by`` (the author of the claim, or the word ``unattributed``) and
``reported_by`` (who relayed it). The verdict belongs to the claim and never to either
person: the five verdicts are ``verified``, ``real, not factoring``, ``credible, unverified``,
``asymptotic only`` and ``rumor``. Only factoring claims carry ``two_primes_posted``, and an
attack that is real but is not factoring is never downgraded for lacking factors.

Inputs
------
``data/claims.json``, ``data/sources.lock.json`` and ``data/challenges.json``.

Outputs
-------
A list of schema errors per row (empty when valid) and ``output/parts/claims.json``
(deterministic, sorted keys) when run as a script.

How to run
----------
``uv run python -m twoprimes.claims`` rewrites ``output/parts/claims.json``.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import re
from datetime import datetime
from pathlib import Path
from typing import Any

from twoprimes.verify import DATA_DIR

CLAIMS_PATH = DATA_DIR / "claims.json"
LOCK_PATH = DATA_DIR / "sources.lock.json"
CHALLENGES_PATH = DATA_DIR / "challenges.json"
PART_PATH = DATA_DIR.parent / "output" / "parts" / "claims.json"
VERDICTS = ("verified", "real, not factoring", "credible, unverified", "asymptotic only", "rumor")
CLAIM_TYPES = (
    "factoring",
    "discrete logarithm",
    "quantum",
    "complexity",
    "forgery",
    "cryptanalysis",
)
UNATTRIBUTED = "unattributed"
FIELDS = {
    "id",
    "date",
    "claim",
    "claim_type",
    "claimed_by",
    "reported_by",
    "verdict",
    "verdict_basis",
    "outcome",
    "two_primes_posted",
    "challenge",
    "primary_source",
    "source_ids",
    "verification",
    "verification_note",
    "verify_cost",
    "produce_cost",
}
VERIFICATIONS = ("two-primes", "non-trivial")
COST_FIELDS = {"text", "reason", "source_ids"}
# Words that describe a claim; they must never appear in a person or outlet name.
VERDICT_WORDS = ("rumor", "rumour", "verified", "credible", "asymptotic", "not factoring")
DATE_RE = re.compile(r"\d{4}-\d{2}(-\d{2})?")
ID_RE = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")


def load_claims(path: Path = CLAIMS_PATH) -> dict[str, Any]:
    """Load the claims file.

    Parameters
    ----------
    path : pathlib.Path
        Location of the JSON file.

    Returns
    -------
    dict
        The parsed document with its ``claims`` list.
    """
    data = json.loads(path.read_text(encoding="utf-8"))
    assert isinstance(data, dict)
    return data


def _lock_by_id() -> dict[str, dict[str, Any]]:
    """Index the source lock by entry id.

    Returns
    -------
    dict
        Entry id to entry.
    """
    return {e["id"]: e for e in json.loads(LOCK_PATH.read_text(encoding="utf-8"))}


def _challenges_by_name() -> dict[str, dict[str, Any]]:
    """Index the challenge table by name.

    Returns
    -------
    dict
        Challenge name (for example ``RSA-260``) to its record.
    """
    data = json.loads(CHALLENGES_PATH.read_text(encoding="utf-8"))
    return {c["name"]: c for c in data["challenges"]}


def _name_errors(row_id: str, field: str, value: object) -> list[str]:
    """Check that a person or outlet name is plain text without verdict vocabulary.

    Parameters
    ----------
    row_id : str
        Id of the row, for messages.
    field : str
        Field name, for messages.
    value : object
        The candidate name.

    Returns
    -------
    list of str
        Error messages; empty when the name is acceptable.
    """
    if not isinstance(value, str) or not value.strip():
        return [f"{row_id}: {field} must be a non-empty string"]
    lowered = value.lower()
    if any(word in lowered for word in VERDICT_WORDS):
        return [
            f"{row_id}: {field} {value!r} carries a verdict word; the verdict belongs to the claim"
        ]
    return []


def _valid_date(value: object) -> bool:
    """Check that a value is a real calendar date written ``YYYY-MM`` or ``YYYY-MM-DD``.

    Parameters
    ----------
    value : object
        The candidate date.

    Returns
    -------
    bool
        ``True`` when the text has the right shape and names an existing month or day.
    """
    if not isinstance(value, str) or not DATE_RE.fullmatch(value):
        return False
    try:
        datetime.strptime(value, "%Y-%m-%d" if len(value) == 10 else "%Y-%m")
    except ValueError:
        return False
    return True


def validate_row(
    row: dict[str, Any],
    lock: dict[str, dict[str, Any]],
    challenges: dict[str, dict[str, Any]],
) -> list[str]:
    """Validate one claim row against the schema and the cross-file rules.

    Parameters
    ----------
    row : dict
        The claim row.
    lock : dict
        Source lock indexed by id.
    challenges : dict
        Challenge table indexed by name.

    Returns
    -------
    list of str
        Error messages; empty when the row is valid.
    """
    rid = str(row.get("id", "?"))
    if set(row) != FIELDS:
        return [f"{rid}: fields differ from the schema: {sorted(set(row) ^ FIELDS)}"]
    errors: list[str] = []
    if not isinstance(row["id"], str) or not ID_RE.fullmatch(row["id"]):
        errors.append(f"{rid}: id must be kebab-case")
    if not _valid_date(row["date"]):
        errors.append(f"{rid}: date must be a real YYYY-MM or YYYY-MM-DD date")
    if not isinstance(row["claim"], str) or not row["claim"].strip():
        errors.append(f"{rid}: claim text is empty")
    if row["claim_type"] not in CLAIM_TYPES:
        errors.append(f"{rid}: claim_type {row['claim_type']!r} is not in {CLAIM_TYPES}")
    if row["verdict"] not in VERDICTS:
        errors.append(f"{rid}: verdict {row['verdict']!r} is not in the taxonomy")
    errors += _name_errors(rid, "claimed_by", row["claimed_by"])
    reporters = row["reported_by"]
    if not isinstance(reporters, list) or len(set(map(str, reporters))) != len(reporters):
        errors.append(f"{rid}: reported_by must be a list without repeats")
        reporters = []
    for name in reporters:
        errors += _name_errors(rid, "reported_by", name)
        if name == UNATTRIBUTED:
            errors.append(f"{rid}: 'unattributed' describes claimed_by, not a reporter")
    errors += _source_errors(row, lock, rid, bool(reporters))
    errors += _factoring_errors(row, challenges, rid)
    errors += _verification_errors(row, lock, rid)
    return errors


def _cost_errors(
    cost: object, lock: dict[str, dict[str, Any]], rid: str, name: str, needs_source: bool
) -> list[str]:
    """Check one cost description: sourced text or a null with a reason, never a bare number.

    Parameters
    ----------
    cost : object
        The ``{text, reason, source_ids}`` object.
    lock : dict
        Source lock indexed by id.
    rid : str
        Id of the row, for messages.
    name : str
        Field name, for messages.
    needs_source : bool
        Whether a non-null text must cite at least one lock entry.

    Returns
    -------
    list of str
        Error messages.
    """
    if not isinstance(cost, dict) or set(cost) != COST_FIELDS:
        return [f"{rid}: {name} must be an object with {sorted(COST_FIELDS)}"]
    text, reason, srcs = cost["text"], cost["reason"], cost["source_ids"]
    errors: list[str] = []
    if (text is None) == (reason is None):
        return [f"{rid}: {name} needs exactly one of text or a reason for null"]
    if not isinstance(srcs, list) or any(s not in lock for s in srcs):
        errors.append(f"{rid}: {name} cites a source id that is not in the lock")
    if text is not None:
        if not isinstance(text, str) or not re.search(r"[A-Za-z]{3}", text):
            errors.append(f"{rid}: {name} must be a description, not a bare number")
        if needs_source and not srcs:
            errors.append(f"{rid}: {name} needs a source")
    elif not isinstance(reason, str) or not reason.strip():
        errors.append(f"{rid}: {name} reason is empty")
    return errors


def _verification_errors(
    row: dict[str, Any], lock: dict[str, dict[str, Any]], rid: str
) -> list[str]:
    """Check the verification mode, its note and the two cost fields.

    Parameters
    ----------
    row : dict
        The claim row.
    lock : dict
        Source lock indexed by id.
    rid : str
        Id of the row, for messages.

    Returns
    -------
    list of str
        Error messages.
    """
    errors: list[str] = []
    mode, note = row["verification"], row["verification_note"]
    if mode not in VERIFICATIONS:
        errors.append(f"{rid}: verification {mode!r} is not in {VERIFICATIONS}")
    factoring = row["claim_type"] == "factoring"
    if factoring != (mode == "two-primes"):
        errors.append(f"{rid}: factoring claims are 'two-primes', all others 'non-trivial'")
    if mode == "non-trivial" and not (isinstance(note, str) and note.strip()):
        errors.append(f"{rid}: a non-trivial claim must say what would verify it")
    if mode == "two-primes" and note is not None:
        errors.append(f"{rid}: a two-primes claim has no verification_note")
    errors += _cost_errors(row["verify_cost"], lock, rid, "verify_cost", False)
    errors += _cost_errors(row["produce_cost"], lock, rid, "produce_cost", True)
    if (
        factoring
        and isinstance(row["verify_cost"], dict)
        and row["verify_cost"].get("text") is None
    ):
        errors.append(f"{rid}: a factoring row must state its verify_cost")
    return errors


def _source_errors(
    row: dict[str, Any], lock: dict[str, dict[str, Any]], rid: str, has_reporters: bool
) -> list[str]:
    """Check the source ids, the primary source and the verdict-specific source rules.

    Parameters
    ----------
    row : dict
        The claim row.
    lock : dict
        Source lock indexed by id.
    rid : str
        Id of the row, for messages.
    has_reporters : bool
        Whether the row names at least one reporter.

    Returns
    -------
    list of str
        Error messages.
    """
    errors: list[str] = []
    sources = row["source_ids"]
    if not isinstance(sources, list) or not sources:
        return [f"{rid}: source_ids must be a non-empty list"]
    for sid in sources:
        if sid not in lock:
            errors.append(f"{rid}: source id {sid!r} is not in sources.lock.json")
    primary = row["primary_source"]
    if primary is not None:
        if primary not in sources:
            errors.append(f"{rid}: primary_source must be one of source_ids")
        elif primary in lock and lock[primary]["class"] != "primary":
            errors.append(f"{rid}: primary_source {primary!r} is not a primary source")
    if row["verdict"] == "verified" and primary is None:
        errors.append(f"{rid}: a verified claim needs a primary source")
    if primary is None and not has_reporters:
        errors.append(f"{rid}: a claim with no primary source must name who reported it")
    return errors


def _factoring_errors(
    row: dict[str, Any], challenges: dict[str, dict[str, Any]], rid: str
) -> list[str]:
    """Check ``two_primes_posted`` and the challenge cross-check.

    Parameters
    ----------
    row : dict
        The claim row.
    challenges : dict
        Challenge table indexed by name.
    rid : str
        Id of the row, for messages.

    Returns
    -------
    list of str
        Error messages.
    """
    errors: list[str] = []
    posted = row["two_primes_posted"]
    is_factoring = row["claim_type"] == "factoring"
    if is_factoring != isinstance(posted, bool):
        errors.append(
            f"{rid}: two_primes_posted is a boolean for factoring claims and null otherwise"
        )
    if row["verdict"] == "real, not factoring" and is_factoring:
        errors.append(f"{rid}: 'real, not factoring' cannot be a factoring claim")
    if row["verdict"] == "verified" and is_factoring and posted is not True:
        errors.append(f"{rid}: a verified factoring claim must have posted both primes")
    if posted is True and row["verdict"] != "verified":
        errors.append(f"{rid}: posted primes make the claim verified")
    chal = row["challenge"]
    if chal is not None:
        rec = challenges.get(chal)
        if rec is None:
            errors.append(f"{rid}: challenge {chal!r} is not in challenges.json")
        elif posted is True and not (
            rec["p"] and rec["q"] and int(rec["p"]) * int(rec["q"]) == int(rec["n"])
        ):
            errors.append(f"{rid}: challenge {chal} has no primes that multiply back to N")
    elif posted is True:
        errors.append(f"{rid}: posted primes need a challenge name")
    return errors


def validate_all(data: dict[str, Any] | None = None) -> list[str]:
    """Validate the whole register.

    Parameters
    ----------
    data : dict or None
        The document to validate; the repository file when ``None``.

    Returns
    -------
    list of str
        All error messages; empty when the register is valid.
    """
    doc = load_claims() if data is None else data
    lock, challenges = _lock_by_id(), _challenges_by_name()
    errors: list[str] = []
    if list(doc.get("verdicts", [])) != list(VERDICTS):
        errors.append("verdict list in the file differs from the taxonomy")
    rows = doc["claims"]
    ids = [r.get("id") for r in rows]
    if len(ids) != len(set(ids)):
        errors.append("duplicate claim ids")
    for row in rows:
        errors += validate_row(row, lock, challenges)
    return errors


def build_part() -> dict[str, Any]:
    """Assemble the machine-readable part for the site.

    Returns
    -------
    dict
        The taxonomy, counts per verdict and every claim row, ordered by date then id.
    """
    doc = load_claims()
    # Canonical order (date, id) so the written part does not depend on the order of the input file.
    rows = sorted(doc["claims"], key=lambda r: (r["date"], r["id"]))
    counts = {v: sum(1 for r in rows if r["verdict"] == v) for v in VERDICTS}
    return {"as_of": doc["as_of"], "counts": counts, "claims": rows, "verdicts": list(VERDICTS)}


def main() -> None:
    """Validate the register and write ``output/parts/claims.json`` with sorted keys."""
    errors = validate_all()
    if errors:
        raise SystemExit("\n".join(errors))
    PART_PATH.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(build_part(), indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    PART_PATH.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
