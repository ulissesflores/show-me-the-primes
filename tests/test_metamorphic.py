# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Metamorphic tests: relations that must hold between outputs, whatever the right values are.

Purpose
-------
A pinned number only catches a change of that number. A relation catches a whole class of
bugs: the cost model must grow with size, ``l_ratio`` must be transitive, a band must contain
the projection of its own anchors and may only widen when widened, the inverted crossover
threshold substituted back must return the generic reference, a claimed win at a deployed size
must be caught, and the written results must not depend on the order of their inputs.

Inputs
------
``twoprimes.scale``, ``twoprimes.crossover``, ``twoprimes.claims`` and ``twoprimes.quantum``
(the real functions, called with transformed inputs).

Outputs
-------
Pass or fail per relation.

How to run
----------
``uv run pytest -q tests/test_metamorphic.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import copy
import itertools
import json
import random
from collections.abc import Iterator
from typing import Any

import pytest
from hypothesis import given, settings
from hypothesis import strategies as st

from twoprimes import claims, crossover, quantum, scale

SIZES = list(range(512, 4097, 64))
RTOL = 1e-12
#: Bands are written with six significant digits, so containment holds up to that rounding.
ROUNDING = 1e-5
FORM_OF_LABEL = {"b / sqrt(log log b)": "zhejiang", "b / (log b)^(1/4)": "bochum"}


def _dump(obj: Any) -> str:
    """Serialise like the part writers do (sorted keys, two-space indent).

    Parameters
    ----------
    obj : object
        JSON-like value.

    Returns
    -------
    str
        The text that would be written to a part file.
    """
    return json.dumps(obj, indent=2, sort_keys=True, ensure_ascii=False) + "\n"


def _bands(record: dict[str, Any]) -> Iterator[tuple[str, dict[str, Any]]]:
    """Yield the bands of a ``scale.projection`` record.

    Parameters
    ----------
    record : dict
        Output of ``scale.projection``.

    Yields
    ------
    tuple
        Key and band object.
    """
    for key in ("cost_gpu_years", "cost_usd", "energy_kwh", "energy_world_years"):
        yield key, record[key]


# --- scale: monotonicity, transitivity, containment, widening -----------------------------


def test_cost_is_strictly_monotone_in_bits() -> None:
    """The model, every band end and the energy and dollar bands grow with the bit length."""
    ln = [scale.ln_l(b) for b in SIZES]
    assert all(x < y for x, y in itertools.pairwise(ln))
    records = [scale.projection(b) for b in SIZES]
    for key in ("cost_gpu_years", "cost_usd", "energy_kwh", "energy_world_years"):
        for lo, hi in itertools.pairwise(records):
            assert lo[key]["min"] < hi[key]["min"], key
            assert lo[key]["max"] < hi[key]["max"], key


@settings(max_examples=300, deadline=None)
@given(
    a=st.floats(min_value=256, max_value=8192),
    b=st.floats(min_value=256, max_value=8192),
    c=st.floats(min_value=256, max_value=8192),
)
def test_l_ratio_is_transitive_and_inverts(a: float, b: float, c: float) -> None:
    """``l_ratio(a,b) * l_ratio(b,c) == l_ratio(a,c)`` and ``l_ratio(a,b) * l_ratio(b,a) == 1``."""
    assert scale.l_ratio(a, b) * scale.l_ratio(b, c) == pytest.approx(scale.l_ratio(a, c), rel=RTOL)
    assert scale.l_ratio(a, b) * scale.l_ratio(b, a) == pytest.approx(1.0, rel=RTOL)
    assert scale.l_ratio(a, a) == 1.0


@pytest.mark.parametrize("bits", [768, 862, 895, 896, 1024, 2048, 3072])
def test_band_contains_the_projection_of_each_of_its_own_anchors(bits: int) -> None:
    """Each per-model projection lies inside the published GPU-year band at the same size."""
    band = scale.gpu_years_band(bits)
    projections = scale.per_model_projection(bits)
    assert projections
    for model, value in projections.items():
        assert band["min"] * (1 - ROUNDING) <= value <= band["max"] * (1 + ROUNDING), model


def test_an_anchor_projects_to_itself_at_its_own_size() -> None:
    """At an anchor's own bit length its projection is its reported value (ratio 1)."""
    for anchor in scale.gpu_anchors():
        assert scale.per_model_projection(anchor.bits)[anchor.gpu_model] == pytest.approx(
            anchor.value, rel=RTOL
        )


@pytest.mark.parametrize("bits", [895, 1024, 2048])
def test_widening_only_widens(bits: int) -> None:
    """A larger widening factor never raises a minimum or lowers a maximum, on any band."""
    factors = [1.0, 1.25, 1.5, 2.0, 10.0]
    records = [scale.projection(bits, w) for w in factors]
    for narrow, wide in itertools.pairwise(records):
        for key, band_n in _bands(narrow):
            band_w = wide[key]
            assert band_w["min"] <= band_n["min"], key
            assert band_w["max"] >= band_n["max"], key
    for key, band_1 in _bands(records[0]):
        assert records[-1][key]["max"] / records[-1][key]["min"] > band_1["max"] / band_1["min"]


# --- crossover: double inversion and the deployed-size guard ------------------------------


def _threshold_records() -> list[tuple[str, dict[str, Any]]]:
    """Collect every published threshold record with its form key.

    Returns
    -------
    list of tuple
        ``(form, record)`` for every row and size and logarithm base.
    """
    out: list[tuple[str, dict[str, Any]]] = []
    for row in crossover.build_rows():
        for rec in row.get("thresholds", []):
            out.append((FORM_OF_LABEL[rec["form"]], rec))
    return out


def test_every_published_threshold_inverts_back_to_the_generic_reference() -> None:
    """Substituting the inverted constant gives ``2^(b/2)``; just below it wins, just above not."""
    records = _threshold_records()
    assert len(records) == 2 * len(crossover.DEPLOYED_SIZES) * len(crossover.LOG_BASES)
    for form, rec in records:
        b, base = float(rec["b_bits"]), rec["log_base"]
        c = crossover.threshold_c(form, b, base)
        recovered = 2.0 ** (c * crossover.exponent_shape(form, b, base))
        assert recovered == pytest.approx(2.0 ** (b / 2.0), rel=RTOL), (form, b, base)
        published = rec["c_below"]
        assert published == pytest.approx(c, rel=ROUNDING)
        assert crossover.wins(form, c * (1 - 1e-9), b, base)
        assert not crossover.wins(form, c * (1 + 1e-9), b, base)


def _deployed_records(obj: Any) -> Iterator[dict[str, Any]]:
    """Yield every dict with ``b_bits <= 521`` and a ``claimed_win``, anywhere in ``obj``.

    Parameters
    ----------
    obj : object
        JSON-like value.

    Yields
    ------
    dict
        The record, by reference.
    """
    if isinstance(obj, dict):
        if "claimed_win" in obj and obj.get("b_bits", 10**9) <= crossover.DEPLOYED_MAX_BITS:
            yield obj
        for value in obj.values():
            yield from _deployed_records(value)
    elif isinstance(obj, list):
        for item in obj:
            yield from _deployed_records(item)


def test_an_injected_win_at_a_deployed_size_is_caught_wherever_it_sits() -> None:
    """Flipping any single deployed-size record to a win without a warning is reported."""
    part = crossover.build_part()
    assert crossover.unwarned_wins(part) == []
    count = sum(1 for _ in _deployed_records(part))
    assert count == 5 * len(crossover.DEPLOYED_SIZES)
    for index in range(count):
        mutated = copy.deepcopy(part)
        target = list(_deployed_records(mutated))[index]
        target["claimed_win"] = True
        target.pop("warning")
        found = crossover.unwarned_wins(mutated)
        assert len(found) == 1, (index, found)
        assert f"win claimed at {target['b_bits']} bits" in found[0]
    for value in (None, "yes", 1):  # a non-boolean is as bad as a True
        mutated = copy.deepcopy(part)
        target = next(_deployed_records(mutated))
        target["claimed_win"] = value
        target["warning"] = ""
        assert len(crossover.unwarned_wins(mutated)) == 1


# --- results: invariance to the order of the inputs ---------------------------------------


@pytest.mark.parametrize("seed", range(5))
def test_claims_part_is_byte_identical_under_shuffled_input(
    seed: int, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Shuffling the claims of the input file does not change one byte of the written part."""
    doc = claims.load_claims()
    baseline = _dump(claims.build_part())
    shuffled = copy.deepcopy(doc)
    random.Random(seed).shuffle(shuffled["claims"])
    assert [r["id"] for r in shuffled["claims"]] != [r["id"] for r in doc["claims"]]
    monkeypatch.setattr(claims, "load_claims", lambda: shuffled)
    assert _dump(claims.build_part()) == baseline
    assert claims.validate_all(shuffled) == []


@pytest.mark.parametrize("seed", range(5))
def test_scale_part_is_byte_identical_under_shuffled_anchors(
    seed: int, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Shuffling the order of the calibration anchors does not change one byte of the part."""
    baseline = _dump(scale.build_part())
    anchors = list(scale.ANCHORS)
    random.Random(seed).shuffle(anchors)
    monkeypatch.setattr(scale, "ANCHORS", tuple(anchors))
    assert _dump(scale.build_part()) == baseline


@pytest.mark.parametrize("seed", range(5))
def test_quantum_gap_does_not_depend_on_the_order_of_table_rows(seed: int) -> None:
    """The qubit gap is looked up by row id, so shuffling the table rows leaves it unchanged."""
    table = quantum.load_table()
    baseline = _dump(quantum.qubit_gap(table))
    shuffled = copy.deepcopy(table)
    random.Random(seed).shuffle(shuffled["rows"])
    assert _dump(quantum.qubit_gap(shuffled)) == baseline


def test_crossover_part_is_a_pure_function() -> None:
    """Two builds of the crossover part are byte-identical (no clock, no randomness)."""
    assert _dump(crossover.build_part()) == _dump(crossover.build_part())
