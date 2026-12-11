# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Schema tests for the source lock file.

Purpose
-------
Every dated fact used by the repository must point to a source with its class (primary or
secondary), access date, SHA-256 of the downloaded bytes and archive status. Secondary sources
must name who relayed the fact, and the lock must not contain the RSA-270 compute cost, which
is the subject of a blind pre-registered prediction.

Inputs
------
``data/sources.lock.json`` and the captures published under ``data/captures/``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_sources_lock.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import hashlib
import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
LOCK = ROOT / "data" / "sources.lock.json"
FIELDS = {
    "id",
    "fact",
    "value",
    "quote",
    "url",
    "class",
    "accessed",
    "status",
    "wayback_url",
    "sha256",
    "capture",
    "reason",
    "open_question",
    "reported_by",
}


def _entries() -> list[dict[str, Any]]:
    """Load the lock file.

    Returns
    -------
    list of dict
        One dictionary per fact.
    """
    data = json.loads(LOCK.read_text(encoding="utf-8"))
    assert isinstance(data, list)
    return data


def test_fields_and_unique_ids() -> None:
    """Every entry has exactly the expected fields and a unique kebab-case id."""
    entries = _entries()
    ids = [e["id"] for e in entries]
    assert len(ids) == len(set(ids))
    for e in entries:
        assert set(e) == FIELDS, e["id"]
        assert re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", e["id"]), e["id"]


def test_class_status_and_dates() -> None:
    """Class, status, access date and hashes follow the declared vocabulary."""
    for e in _entries():
        assert e["class"] in {"primary", "secondary"}, e["id"]
        assert e["status"] in {"archived", "unarchivable"}, e["id"]
        assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", e["accessed"]), e["id"]
        assert re.match(r"https?://", e["url"]), e["id"]
        if e["status"] == "archived":
            assert re.fullmatch(r"[0-9a-f]{64}", e["sha256"] or ""), e["id"]
            assert e["wayback_url"] or "Wayback" in (e["open_question"] or ""), e["id"]
        else:
            assert e["reason"], e["id"]


def test_secondary_sources_name_the_relay() -> None:
    """A secondary source always records who reported the fact."""
    for e in _entries():
        if e["class"] == "secondary":
            assert e["reported_by"], e["id"]


def test_captures_are_bare_file_names() -> None:
    """Capture references are file names, never paths on the author's machine."""
    for e in _entries():
        cap = e["capture"]
        if cap is not None:
            assert "/" not in cap and "\\" not in cap, e["id"]


def test_published_captures_match_the_lock() -> None:
    """Every capture published under data/captures/ is named in the lock with its sha256."""
    by_name = {e["capture"]: e["sha256"] for e in _entries() if e["capture"] is not None}
    published = sorted((ROOT / "data" / "captures").glob("*"))
    assert published, "data/captures/ is empty"
    for path in published:
        assert path.name in by_name, path.name
        assert hashlib.sha256(path.read_bytes()).hexdigest() == by_name[path.name], path.name


def test_no_rsa270_cost_recorded() -> None:
    """The RSA-270 compute cost is absent until the pre-registered comparison runs."""
    cost = re.compile(r"gpu[- ]?(hour|day|year)|core[- ]?year|\$|usd|dollar", re.IGNORECASE)
    for e in _entries():
        if "rsa-270" in e["id"]:
            text = " ".join(str(e[k]) for k in ("fact", "value", "quote"))
            assert not cost.search(text), e["id"]
