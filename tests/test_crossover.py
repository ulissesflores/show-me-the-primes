# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the crossover table (``twoprimes.crossover``) and its figure rules.

Purpose
-------
Lock the crossover deliverable: the explicit-constant column, the inverted thresholds (recomputed
here from the stated forms, not copied), the absence of any claimed win at a deployed size
without a warning, and the rule that no figure uses the hidden constant as an axis.

Inputs
------
``twoprimes.crossover``, ``output/parts/crossover.json``, ``data/sources.lock.json``,
``docs/findings.md`` and ``scripts/make_figures.py`` (read as plain data, no plotting).

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_crossover.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import copy
import importlib.util
import json
import math
import re
from pathlib import Path
from types import ModuleType
from typing import Any

import pytest

from twoprimes import crossover

ROOT = Path(__file__).resolve().parent.parent
LOCK = {e["id"] for e in json.loads((ROOT / "data" / "sources.lock.json").read_text("utf-8"))}
PART = json.loads((ROOT / "output" / "parts" / "crossover.json").read_text(encoding="utf-8"))
FINDINGS = (ROOT / "docs" / "findings.md").read_text(encoding="utf-8")
ROWS = {r["id"]: r for r in PART["rows"]}


def _log(x: float, base: str) -> float:
    """Logarithm in the named base, written independently of the module under test.

    Parameters
    ----------
    x : float
        Positive argument.
    base : {"log2", "ln"}
        Base.

    Returns
    -------
    float
        ``log2(x)`` or ``ln(x)``.
    """
    return math.log(x, 2) if base == "log2" else math.log(x)


def _zhejiang(b: float, base: str) -> float:
    """Threshold for ``b / sqrt(log log b)`` solved by hand: ``sqrt(loglog b) / 2``.

    Parameters
    ----------
    b : float
        Field bit-length.
    base : {"log2", "ln"}
        Logarithm base.

    Returns
    -------
    float
        Largest constant that still beats ``2^(b/2)``.
    """
    return math.sqrt(_log(_log(b, base), base)) / 2


def _bochum(b: float, base: str) -> float:
    """Threshold for ``b / (log b)^(1/4)`` solved by hand: ``(log b)^(1/4) / 2``.

    Parameters
    ----------
    b : float
        Field bit-length.
    base : {"log2", "ln"}
        Logarithm base.

    Returns
    -------
    float
        Largest constant that still beats ``2^(b/2)``.
    """
    return float(_log(b, base) ** 0.25 / 2)


def test_thresholds_at_256_bits_are_recomputed_not_copied() -> None:
    """The four thresholds named in the plan come out of the inversion, to full precision."""
    assert _zhejiang(256, "log2") == pytest.approx(math.sqrt(3) / 2, abs=1e-12)
    assert crossover.threshold_c("zhejiang", 256, "log2") == pytest.approx(
        math.sqrt(3) / 2, abs=1e-12
    )
    for form, ref in (("zhejiang", _zhejiang), ("bochum", _bochum)):
        for base in ("log2", "ln"):
            assert crossover.threshold_c(form, 256, base) == pytest.approx(
                ref(256, base), rel=1e-12
            )
    assert [round(_zhejiang(256, b), 2) for b in ("log2", "ln")] == [0.87, 0.65]
    assert [round(_bochum(256, b), 2) for b in ("log2", "ln")] == [0.84, 0.77]


def test_inversion_is_the_boundary_of_the_win() -> None:
    """A constant just below the threshold wins; just above it does not."""
    for form in ("zhejiang", "bochum"):
        for base in ("log2", "ln"):
            for b in (256, 384, 521):
                t = crossover.threshold_c(form, b, base)
                assert crossover.wins(form, t * 0.999, b, base)
                assert not crossover.wins(form, t * 1.001, b, base)
    with pytest.raises(ValueError, match="unknown form"):
        crossover.exponent_shape("other", 256, "ln")


def test_thresholds_are_published_per_row_with_form_b_and_reference() -> None:
    """Each threshold record names the form, b, the generic reference and the qualifier."""
    for rid, ref in (("zhejiang", _zhejiang), ("bochum-via-menezes", _bochum)):
        recs = ROWS[rid]["thresholds"]
        assert len(recs) == 3 * 2
        for rec in recs:
            assert rec["qualifier"] == "lower-order terms set to zero"
            assert rec["form"] in {"b / sqrt(log log b)", "b / (log b)^(1/4)"}
            assert rec["generic_reference"] == f"2^{rec['b_bits'] // 2} (2^(b/2))"
            assert rec["c_below"] == pytest.approx(ref(rec["b_bits"], rec["log_base"]), rel=1e-5)
            assert rec["c_below"] < 0.9
    b256 = [r for r in ROWS["zhejiang"]["thresholds"] if r["b_bits"] == 256]
    assert all(r["generic_reference"].startswith("2^128") for r in b256)
    assert "2^128 at b = 256" in PART["generic_reference"] and "lower-order" in PART["qualifier"]


def test_explicit_constant_column() -> None:
    """The yes / no / labelled column matches the plan, row by row."""
    assert {r: v["explicit"] for r, v in ROWS.items()} == {
        "google-cogentic": "yes",
        "kaarelson": "yes",
        "bochum-via-menezes": "labelled",
        "zhejiang": "no",
        "openai-eth": "no",
    }
    assert ROWS["google-cogentic"]["constant"] == 105.0
    assert ROWS["kaarelson"]["threshold_log2_log2_p"] == {"v2": 6.292e7, "v1": 5e11}
    assert ROWS["bochum-via-menezes"]["threshold_log2_b"] == 2.0**17
    assert "third party" in ROWS["bochum-via-menezes"]["label"]
    for rid in ("zhejiang", "openai-eth"):
        assert "constant" not in ROWS[rid] and "threshold_log2_b" not in ROWS[rid]
    for row in ROWS.values():
        assert row["source_ids"] and set(row["source_ids"]) <= LOCK


def test_google_constant_is_impractical() -> None:
    """Constant 105 gives a work exponent near e^4424 at 2048 bits, against e^81 for GNFS."""
    w = crossover.google_work(2048)
    ln_n = 2048 * math.log(2)
    shape = ln_n ** (1 / 3) * math.log(ln_n) ** (2 / 3)
    assert w["google_ln"] == pytest.approx(105 * shape, rel=1e-5)
    assert 4400 < w["google_ln"] < 4450 and 80 < w["gnfs_ln"] < 82
    assert w["google_bits"] == pytest.approx(w["google_ln"] / math.log(2), rel=1e-5)
    assert round(w["google_bits"]) == 6382 and round(w["gnfs_bits"]) == 117
    assert ROWS["google-cogentic"]["gnfs_constant"] == pytest.approx(1.923, abs=1e-3)


def test_required_sizes_are_far_above_deployed_curves() -> None:
    """Every stated threshold needs a field far beyond 521 bits."""
    assert math.log2(521) < 9.03
    assert ROWS["kaarelson"]["threshold_log10_b_required"]["v2"] == pytest.approx(
        1.89408e7, rel=1e-5
    )
    assert ROWS["bochum-via-menezes"]["threshold_log10_b_required"] == pytest.approx(
        39456.6, rel=1e-6
    )
    assert crossover.KAARELSON_THRESHOLDS["v2"] > math.log2(521) * 1e6
    assert crossover.MENEZES_LOG2_B > math.log2(521) * 1e3


def test_no_claimed_win_at_deployed_sizes_and_every_record_warns() -> None:
    """All deployed-size records say ``claimed_win`` false and carry a warning."""
    count = 0
    for row in ROWS.values():
        for rec in row["deployed_checks"]:
            count += 1
            assert rec["b_bits"] in (256, 384, 521) and rec["claimed_win"] is False
            assert rec["warning"] and "asymptotic only" in rec["warning"]
            assert rec["explicit"] == row["explicit"]
    assert count == 5 * 3
    assert crossover.unwarned_wins(PART) == []


def test_guard_fails_an_unwarned_win_at_a_deployed_size() -> None:
    """Flipping one record to a win without a warning is reported; a warning clears it."""
    mutated = copy.deepcopy(PART)
    rec = mutated["rows"][0]["deployed_checks"][0]
    rec["claimed_win"] = True
    del rec["warning"]
    assert len(crossover.unwarned_wins(mutated)) == 1
    rec["warning"] = "   "
    assert crossover.unwarned_wins(mutated)
    rec["warning"] = "asymptotic only"
    assert crossover.unwarned_wins(mutated) == []
    rec["claimed_win"] = "yes"
    rec["warning"] = ""
    assert crossover.unwarned_wins(mutated)


def test_guard_ignores_sizes_above_521_bits() -> None:
    """A win at 522 bits or more is outside the deployed range and is not flagged here."""
    assert crossover.unwarned_wins({"b_bits": 522, "claimed_win": True}) == []
    assert crossover.unwarned_wins({"b_bits": 521, "claimed_win": True})
    assert crossover.unwarned_wins([{"b_bits": 256, "claimed_win": False}]) == []


def test_part_is_the_fresh_computation() -> None:
    """The committed part equals ``build_part``."""
    assert json.loads(json.dumps(crossover.build_part(), sort_keys=True)) == PART


def test_findings_quote_the_thresholds_and_rows() -> None:
    """The findings print the four thresholds and the per-row answers."""
    for value in ("0.866", "0.654", "0.841", "0.767", "2^6382", "2^117", "6.292e7", "2^128"):
        assert value in FINDINGS, value
    for label in ("| yes |", "| labelled |", "| no |"):
        assert label in FINDINGS
    assert "never an axis" in FINDINGS


def _figures() -> ModuleType:
    """Import ``scripts/make_figures.py`` (not a package; matplotlib is imported lazily).

    Returns
    -------
    types.ModuleType
        The loaded module.
    """
    spec = importlib.util.spec_from_file_location(
        "make_figures", ROOT / "scripts" / "make_figures.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_no_figure_axis_is_the_hidden_constant() -> None:
    """Axis titles never name the constant ``c``; every figure has a claim."""
    fig = _figures()
    for name, axes in fig.AXIS_LABELS.items():
        for label in axes.values():
            assert not re.search(r"\bc\b|constant|coefficient", label, re.IGNORECASE), (name, label)
    assert {k.split("/")[0] for k in fig.AXIS_LABELS} == set(fig.CLAIM_MAP)
    source = (ROOT / "scripts" / "make_figures.py").read_text(encoding="utf-8")
    assert "threshold_c(" not in source, "thresholds belong in tables, not on an axis"


def test_committed_figures_exist() -> None:
    """PNG and SVG of both figures are committed."""
    for stem in ("fig-cost-bands", "fig-crossover"):
        for ext in ("png", "svg"):
            assert (ROOT / "output" / "figures" / f"{stem}.{ext}").stat().st_size > 1000


def test_rows_survive_json_round_trip() -> None:
    """Rows contain only JSON types (the site consumes them)."""
    data: Any = crossover.build_part()
    assert json.loads(json.dumps(data)) == data
