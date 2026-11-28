# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the cost model (``twoprimes.scale``): frozen constants, checks and bands.

Purpose
-------
Lock every published number of the cost model to an assertion: the pre-registered ratios and
tolerance (recomputed from the formula, not copied), the RSA-240 x RSA-250 verdict, the
RSA-768 to RSA-240 drift, the RSA-270 label, the projections, and the rule that no cost or
energy output is a single number.

Inputs
------
``twoprimes.scale``, ``PREREGISTRATION.md``, ``data/sources.lock.json``,
``output/parts/scale.json`` and ``docs/findings.md``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_scale.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import math
from pathlib import Path
from typing import Any

import pytest

from twoprimes import scale

ROOT = Path(__file__).resolve().parent.parent
PREREG = (ROOT / "PREREGISTRATION.md").read_text(encoding="utf-8")
LOCK = {e["id"]: e for e in json.loads((ROOT / "data" / "sources.lock.json").read_text("utf-8"))}
PART = json.loads((ROOT / "output" / "parts" / "scale.json").read_text(encoding="utf-8"))
FINDINGS = (ROOT / "docs" / "findings.md").read_text(encoding="utf-8")


def _independent_l(bits: float) -> float:
    """Recompute ``L`` from the ADR formula without using the module under test.

    Parameters
    ----------
    bits : float
        Bit length.

    Returns
    -------
    float
        ``exp(c (b ln 2)^(1/3) (ln(b ln 2))^(2/3))``.
    """
    c = (64 / 9) ** (1 / 3)
    x = bits * math.log(2)
    return math.exp(c * x ** (1 / 3) * math.log(x) ** (2 / 3))


def test_frozen_ratios_are_reproduced_from_the_formula() -> None:
    """The ratios written in the frozen text come out of the ADR formula."""
    ratio = _independent_l(829) / _independent_l(795)
    assert f"{ratio:.3f}" == "2.713" and "2.713" in PREREG
    assert f"{_independent_l(896) / _independent_l(895):.3f}" == "1.028" and "1.028" in PREREG
    assert f"{ratio / 1.5:.2f}" == "1.81" and f"{ratio * 1.5:.2f}" == "4.07"
    assert "[1.81, 4.07]" in PREREG
    assert scale.l_ratio(829, 795) == pytest.approx(ratio, rel=1e-12)


def test_prereg_bands_match_the_text_and_the_anchor() -> None:
    """The RSA-270 bands are a factor of 3 around the RSA-896 totals and match the text."""
    assert "10 to 90 H100 GPU-years" in PREREG and "7 to 61 GPU-years" in PREREG
    assert scale.PREREG_TOTAL_BAND == (round(30 / 3), round(30 * 3))
    assert scale.PREREG_SIEVING_BAND == (round(20.3 / 3), round(20.3 * 3))
    assert round(scale.SIEVING_RSA896_GPU_YEARS, 1) == 20.3


def test_anchor_values_appear_in_the_source_lock() -> None:
    """Every reported anchor value is present in the lock entry that carries it."""
    needles = {
        "RSA-768": "2000",
        "RSA-240": "1000",
        "RSA-250": "2700",
        "RSA-260": "13.5",
        "RSA-896": "30",
    }
    for a in scale.ANCHORS:
        text = " ".join(str(LOCK[i]["value"]) for i in a.source_ids)
        assert needles[a.name] in text.replace(",", ""), a.name
        assert all(i in LOCK for i in a.source_ids)
    assert "177,929" in LOCK["rsa-896-weis-sieving-gpu-hours"]["value"]


def test_pair_rsa240_rsa250_is_inside_the_tolerance() -> None:
    """RSA-250 / RSA-240 is consistent with a known result; the bands are not widened."""
    chk = scale.pair_check()
    assert chk["predicted_ratio"] == pytest.approx(2.7133, abs=1e-4)
    assert chk["observed_ratio"] == 2.7
    assert round(chk["tolerance_min"], 2) == 1.81 and round(chk["tolerance_max"], 2) == 4.07
    assert chk["passed"] is True and chk["widening_factor"] == 1.0
    assert "known result" in chk["label"] and "not a blind test" in chk["label"]
    assert chk["sensitivity_sieving_ratio"] == pytest.approx(3.0625)
    assert chk["sensitivity_matrix_ratio"] == 2.5 and chk["sensitivity_inside_tolerance"] is True


def test_pair_failure_applies_the_written_consequence(monkeypatch: pytest.MonkeyPatch) -> None:
    """If the observed ratio left the tolerance, every band would be widened and say so."""
    bad = tuple(
        scale.Anchor(a.name, a.bits, 6000.0, a.unit, a.hardware, a.calibration, a.source_ids)
        if a.name == "RSA-250"
        else a
        for a in scale.ANCHORS
    )
    monkeypatch.setattr(scale, "ANCHORS", bad)
    chk = scale.pair_check()
    assert chk["passed"] is False
    assert chk["widening_factor"] == pytest.approx(6.0 / 2.7133, rel=1e-3)
    assert "failed" in chk["consequence"]
    plain = scale.gpu_years_band(1024)
    wide = scale.gpu_years_band(1024, chk["widening_factor"])
    assert wide["min"] < plain["min"] and wide["max"] > plain["max"]


def test_drift_768_to_240_is_reported_as_measured() -> None:
    """The RSA-768 anchor predicts about 4,500 core-years for RSA-240; 1,000 were reported."""
    d = scale.drift_768_240()
    assert d["predicted_core_years"] == pytest.approx(
        2000 * _independent_l(795) / _independent_l(768), rel=1e-5
    )
    assert round(d["predicted_core_years"]) == 4500 and d["reported_core_years"] == 1000
    assert d["observed_over_predicted"] == pytest.approx(0.2222, abs=1e-4)
    assert d["predicted_over_observed"] == pytest.approx(4.5005, abs=1e-3)
    assert "not separable" in d["label"] and "not used to correct" in d["label"]


def test_rsa270_label_vocabulary() -> None:
    """The decision rule yields exactly the pre-registered labels."""
    assert scale.classify_rsa270(None)["label"] == "untested"
    assert scale.classify_rsa270(30.0)["label"] == "consistent"
    assert scale.classify_rsa270(10.0)["label"] == "consistent"
    out = scale.classify_rsa270(150.0)
    assert out["label"] == "inconsistent" and out["observed_factor"] == pytest.approx(5.0)
    assert scale.classify_rsa270(5.0, "sieving")["label"] == "inconsistent"
    assert scale.classify_rsa270(30.0, comparable=False)["label"] == "not comparable"


def test_rsa270_today_is_untested_and_not_a_scale_validation() -> None:
    """No readable source gave a cost: untested, and the record says what it tests."""
    rec = scale.rsa270_record()
    assert scale.RSA270_OBSERVED_GPU_YEARS is None
    assert rec["label"] == "untested" and rec["found_cost"] is False
    assert "NOT a validation of the scaling law" in rec["what_it_tests"]
    assert "895 versus 896" in rec["what_it_tests"]
    assert (
        "HTTP 403" in rec["outcome_text"] and "'not blind' clause stays open" in rec["outcome_text"]
    )
    assert rec["model_band_gpu_years"]["min"] == pytest.approx(29.18, abs=0.01)
    assert rec["model_band_gpu_years"]["max"] == pytest.approx(34.02, abs=0.01)
    assert rec["size_ratio_rsa896_over_rsa895"] == pytest.approx(1.028, abs=1e-3)
    assert all(i in LOCK for i in rec["source_ids"])
    assert LOCK["rsa-270-mersenneforum-primary"]["status"] == "unarchivable"


def test_projection_bands() -> None:
    """Projected GPU-years, dollars, energy and world-electricity-years at 1024 and 2048 bits."""
    p1024 = scale.projection(1024)
    assert p1024["cost_gpu_years"]["min"] == pytest.approx(899.75, rel=1e-4)
    assert p1024["cost_gpu_years"]["max"] == pytest.approx(1048.83, rel=1e-4)
    assert p1024["cost_usd"]["min"] == pytest.approx(21.2166e6, rel=1e-4)
    assert p1024["cost_usd"]["max"] == pytest.approx(40.3619e6, rel=1e-4)
    p2048 = scale.projection(2048)
    assert p2048["cost_gpu_years"]["min"] == pytest.approx(1.04822e12, rel=1e-4)
    assert p2048["cost_gpu_years"]["max"] == pytest.approx(1.22189e12, rel=1e-4)
    assert p2048["energy_world_years"]["min"] == pytest.approx(228.09, rel=1e-4)
    assert p2048["energy_world_years"]["max"] == pytest.approx(25224, rel=1e-4)
    for p in (p1024, p2048):
        assert "extrapolation, not validated" in p["status"]
        for key in ("cost_gpu_years", "cost_usd", "energy_kwh", "energy_world_years"):
            assert scale._is_band(p[key]), key


def test_no_cpu_extrapolation_band_is_published() -> None:
    """The CPU class has one calibration anchor, so no CPU band exists and the text says why."""
    assert [a.name for a in scale.ANCHORS if a.calibration and a.hardware.startswith("cpu")] == [
        "RSA-768"
    ]
    assert "would collapse to one number" in PART["model"]["cpu_extrapolation"]
    assert not any("core" in str(p["cost_gpu_years"]["unit"]) for p in PART["projections"])


def test_band_refuses_a_single_number() -> None:
    """A band whose ends collapse is an error, not an output."""
    with pytest.raises(ValueError, match="single number"):
        scale.band(5.0, 5.0, "GPU-years")
    assert scale.band(9.0, 3.0, "u") == {"min": 3.0, "max": 9.0, "unit": "u"}


@pytest.mark.parametrize(
    "bad",
    [
        {"cost_gpu_years": 1000.0},
        {"cost_usd": "about 1e9"},
        {"energy_kwh": {"min": 5.0, "max": 5.0, "unit": "kWh"}},
        {"energy_world_years": {"min": 1.0, "max": 2.0}},
        {"cost_x": {"min": 3.0, "max": 1.0, "unit": "u"}},
        {"some_band": 4.0},
        {"nested": [{"cost_gpu_years": 7}]},
    ],
)
def test_guard_fails_a_single_number_cost_or_energy(bad: dict[str, Any]) -> None:
    """Any cost or energy value that is not a proper band is reported."""
    assert scale.cost_band_violations(bad)


def test_guard_accepts_bands_and_sourced_reported_figures() -> None:
    """Bands pass, and a published figure passes only with resolvable source ids."""
    good = {
        "cost_gpu_years": {"min": 1.0, "max": 2.0, "unit": "u"},
        "reported_total": 30.0,
        "source_ids": ["rsa-896-weis-gpu-years"],
    }
    assert scale.cost_band_violations(good, known_ids=set(LOCK)) == []
    assert scale.cost_band_violations({"reported_total": 30.0})
    assert scale.cost_band_violations(
        {"reported_total": 30.0, "source_ids": ["nope"]}, known_ids=set(LOCK)
    )


def test_committed_part_is_the_fresh_computation_and_is_clean() -> None:
    """The committed part equals ``build_part`` and carries no single-number output."""
    fresh = json.loads(json.dumps(scale.build_part(), sort_keys=True))
    assert fresh == PART
    assert scale.cost_band_violations(PART, known_ids=set(LOCK)) == []


def test_every_source_id_in_the_part_exists_in_the_lock() -> None:
    """Every identifier cited by the part resolves in the lock file."""
    ids: set[str] = set()

    def walk(o: Any) -> None:
        """Collect identifiers from ``source_ids``/``*_source_ids``/``sources_*`` lists.

        Parameters
        ----------
        o : object
            Parsed JSON node.
        """
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "source_ids" or k.endswith("_source_ids") or k.startswith("sources_"):
                    ids.update(v)
                walk(v)
        elif isinstance(o, list):
            for x in o:
                walk(x)

    walk(PART)
    assert ids and ids <= set(LOCK), ids - set(LOCK)


def test_findings_print_the_published_numbers() -> None:
    """The cost-model section of the findings quotes the numbers of the part verbatim."""
    chk, drift = PART["pair_check"], PART["drift_rsa768_rsa240"]
    must = [
        f"{chk['predicted_ratio']:.3f}",
        f"{chk['observed_ratio']:.1f}",
        f"{chk['tolerance_min']:.2f}",
        f"{chk['tolerance_max']:.2f}",
        f"{drift['predicted_core_years']:.0f}",
        f"{drift['observed_over_predicted']:.2f}",
        "untested",
        "NOT validated",
        "not a blind test",
    ]
    for item in must:
        assert item in FINDINGS, item
    for p in PART["projections"]:
        for key in ("cost_gpu_years", "cost_usd", "energy_kwh", "energy_world_years"):
            for end in ("min", "max"):
                assert f"{p[key][end]:.3g}" in FINDINGS, (p["bits"], key, end)
    assert "extrapolation up to 2048 bits is NOT validated" in FINDINGS.replace("\n", " ")


def test_gpu_models_are_never_pooled_without_a_conversion_factor() -> None:
    """Anchors of different GPU models cannot be combined unless a factor is stated."""
    anchors = scale.gpu_anchors()
    assert {a.gpu_model for a in anchors} == {"B200/GB200/GB300", "H100"}
    assert scale.GPU_CONVERSIONS == {}, "a factor needs a lock entry and a documented source"
    with pytest.raises(ValueError, match="no sourced conversion factor"):
        scale.pool_gpu_years(anchors, "H100")
    factors = {("B200/GB200/GB300", "H100"): 0.5}
    assert scale.pool_gpu_years(anchors, "H100", factors) == [13.5 * 0.5, 30.0]
    assert scale.pool_gpu_years(tuple(a for a in anchors if a.gpu_model == "H100"), "H100") == [
        30.0
    ]


def test_gpu_band_spans_the_per_model_projections() -> None:
    """The band is exactly the span of each model's own projection, not a pooled fit."""
    for bits in (895, 1024, 2048):
        values = list(scale.per_model_projection(bits).values())
        assert len(values) == 2
        got = scale.gpu_years_band(bits)
        assert got["min"] == pytest.approx(min(values), rel=1e-5)
        assert got["max"] == pytest.approx(max(values), rel=1e-5)
        assert "not converted across GPU models" in got["unit"]
    assert "no sourced throughput ratio" in PART["model"]["note_gpu_models"]


def test_every_energy_figure_carries_the_memory_wall_label() -> None:
    """Energy and world-electricity bands say what they exclude and that 2048 bits is unproven."""
    for p in PART["projections"]:
        assert p["note_energy"] == scale.ENERGY_CAVEAT
        for key in ("energy_kwh", "energy_world_years"):
            unit = p[key]["unit"]
            assert "excludes the memory and linear-algebra constraint" in unit
            assert "not known to be physically realisable at 2048 bits" in unit
    assert "memory" in PART["model"]["note_energy"]
    assert "not known to be physically realisable" in FINDINGS
    assert "excludes the memory and linear-algebra constraint" in FINDINGS
