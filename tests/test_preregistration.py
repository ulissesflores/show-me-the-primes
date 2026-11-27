# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Immutability test for the pre-registration.

Purpose
-------
The pre-registration is frozen: the text above its "Amendments" heading must hash to the value
stored in ``data/preregistration.sha256``. Amendments may be appended below that heading.

Inputs
------
``PREREGISTRATION.md`` and ``data/preregistration.sha256``.

Outputs
-------
Pass or fail.

How to run
----------
``uv run pytest -q tests/test_preregistration.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_frozen_text_matches_recorded_hash() -> None:
    """The frozen part of the pre-registration has not changed since it was hashed."""
    text = (ROOT / "PREREGISTRATION.md").read_text(encoding="utf-8")
    body = text[: text.index("## Amendments")]
    recorded = (ROOT / "data" / "preregistration.sha256").read_text(encoding="utf-8").split()[0]
    assert hashlib.sha256(body.encode("utf-8")).hexdigest() == recorded
