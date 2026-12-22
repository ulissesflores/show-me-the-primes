# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""The numbers the text states about the measured checks equal the frozen analysis files.

Purpose
-------
``docs/findings.md`` and amendment A4 of ``PREREGISTRATION.md`` report the outcome of the
registered checks A1 (measured ladder), A2 (E-N3) and A3 (N2). Those numbers are copied by hand
from ``data/measure-ladder-analysis.json``, ``data/en3-analysis.json`` and
``data/n2-analysis.json``; this test fails if the text and the files drift apart.

Inputs
------
The three analysis files, ``docs/findings.md`` and ``PREREGISTRATION.md``.

Outputs
-------
Pass or fail.

How to run
----------
``uv run pytest -q tests/test_findings_numbers.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FINDINGS = (ROOT / "docs" / "findings.md").read_text(encoding="utf-8")
PREREG = (ROOT / "PREREGISTRATION.md").read_text(encoding="utf-8")
LADDER = json.loads((ROOT / "data" / "measure-ladder-analysis.json").read_text(encoding="utf-8"))
EN3 = json.loads((ROOT / "data" / "en3-analysis.json").read_text(encoding="utf-8"))
N2 = json.loads((ROOT / "data" / "n2-analysis.json").read_text(encoding="utf-8"))


def _both(*needles: str) -> None:
    """Assert that every needle is stated in the findings and in amendment A4."""
    for n in needles:
        assert n in FINDINGS, f"findings.md lacks {n!r}"
        assert n in PREREG, f"PREREGISTRATION.md lacks {n!r}"


def test_a1_c2_failed_as_stated() -> None:
    """The fixed-constant law is 189.17 AIC points away and the expectation is recorded false."""
    c2 = LADDER["c2_models"]
    assert LADDER["c2_expectation_fixed_constant_within_delta_aic_2"] is False
    assert c2["qs_free_c"]["delta_aic"] == 0.0
    _both(
        f"{c2['gnfs_fixed_c']['delta_aic']:.2f}",
        f"{c2['exp_in_bits']['delta_aic']:.2f}",
        f"{c2['gnfs_free_c']['delta_aic']:.2f}",
        f"{c2['power_in_bits']['delta_aic']:.2f}",
    )


def test_a1_c1_numbers() -> None:
    """The 100-digit prediction, band and observation are the ones in the text."""
    c1 = LADDER["c1_holdout_100_digits"]
    assert c1["outcome"] == "consistent"
    lo, hi = c1["band_seconds"]
    _both(
        f"{c1['predicted_seconds']:,.0f}",
        f"{c1['observed_median_seconds']:,.0f}",
        f"{lo:,.0f}",
        f"{hi:,.0f}",
    )


def test_a2_slopes_and_sizes() -> None:
    """Slopes and largest fully solved sizes of E-N3 are the ones in the text."""
    pm = EN3["per_method"]
    for name in ("anneal", "genetic", "rho"):
        assert f"{pm[name]['fit']['k']:.2f}" in FINDINGS
    assert {m: v["scales_better_than_rho"] for m, v in EN3["verdicts"].items()} == {
        "anneal": False,
        "genetic": False,
    }
    for name in ("anneal", "genetic", "rho", "qs"):
        assert f"{pm[name]['largest_size_all_solved']} bits" in FINDINGS


def test_a3_ratios_and_environment_check() -> None:
    """The N2 ratios and the failed environment check are the ones in the text."""
    for key in ("rsa100", "n110"):
        assert N2["verdicts"][key]["total_ratio_in_band"] is False
        assert N2["verdicts"][key]["la_ratio_above_sieve_ratio"] is True
    assert N2["h100_pinned_check"]["within_15pct_of_29_18"] is False
    _both("0.94", "0.90", "36.75", "29.18")
