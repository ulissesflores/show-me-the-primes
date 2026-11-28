# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Guard tests applied to ``output/results.json``, the file the website consumes.

Purpose
-------
Fail the build if any cost or energy output is a single number rather than a band, or if any
claimed win at a deployed size (at most 521 bits) has no warning, in the merged results as
written on disk. Also check that the file is the deterministic merge of ``output/parts``.

Inputs
------
``output/results.json``, ``output/parts/*.json``, ``data/sources.lock.json`` and
``scripts/build_results.py``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_results_guard.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import copy
import importlib.util
import json
from pathlib import Path
from types import ModuleType
from typing import Any

from twoprimes.crossover import unwarned_wins
from twoprimes.scale import cost_band_violations

ROOT = Path(__file__).resolve().parent.parent
RESULTS_PATH = ROOT / "output" / "results.json"
LOCK_IDS = {e["id"] for e in json.loads((ROOT / "data" / "sources.lock.json").read_text("utf-8"))}


def _builder() -> ModuleType:
    """Import ``scripts/build_results.py`` (not a package).

    Returns
    -------
    types.ModuleType
        The loaded module.
    """
    spec = importlib.util.spec_from_file_location(
        "build_results", ROOT / "scripts" / "build_results.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _results() -> Any:
    """Load ``output/results.json`` from disk.

    Returns
    -------
    object
        Parsed JSON.
    """
    return json.loads(RESULTS_PATH.read_text(encoding="utf-8"))


def test_results_file_is_the_fresh_merge_of_the_parts() -> None:
    """The file on disk equals a new deterministic merge of ``output/parts``."""
    build = _builder()
    expected = build.render(build.merge(ROOT / "output" / "parts"))
    assert RESULTS_PATH.read_text(encoding="utf-8") == expected
    assert {"scale", "crossover"} <= set(_results())


def test_results_have_no_single_number_cost_or_energy() -> None:
    """Every cost or energy value in the merged results is a band."""
    assert cost_band_violations(_results(), known_ids=LOCK_IDS) == []


def test_results_have_no_unwarned_win_at_a_deployed_size() -> None:
    """No record at 521 bits or fewer claims a win without a warning."""
    assert unwarned_wins(_results()) == []


def test_extrapolated_bands_say_not_validated() -> None:
    """Every projection at 1024 bits or more carries the "not validated" status."""
    projections = _results()["scale"]["projections"]
    assert [p["bits"] for p in projections] == [895, 1024, 2048]
    for p in projections:
        if p["bits"] >= 1024:
            assert "not validated" in p["status"]
    assert "NOT" not in _results()["scale"]["model"]["extrapolation"]
    assert "not validated" in _results()["scale"]["model"]["extrapolation"]


def test_build_gate_rejects_a_single_number_cost(tmp_path: Path) -> None:
    """The build refuses to write results when a part carries a single-number cost."""
    build = _builder()
    parts = tmp_path / "parts"
    parts.mkdir()
    for src in (ROOT / "output" / "parts").glob("*.json"):
        data = json.loads(src.read_text(encoding="utf-8"))
        if src.stem == "scale":
            data["projections"][1]["cost_usd"] = 3.0e7
        (parts / src.name).write_text(json.dumps(data), encoding="utf-8")
    out = tmp_path / "results.json"
    assert build.main(["--parts", str(parts), "--out", str(out)]) == 1
    assert not out.exists()


def test_build_gate_rejects_an_unwarned_win(tmp_path: Path) -> None:
    """The build refuses to write results when a deployed-size win has no warning."""
    build = _builder()
    parts = tmp_path / "parts"
    parts.mkdir()
    for src in (ROOT / "output" / "parts").glob("*.json"):
        data = json.loads(src.read_text(encoding="utf-8"))
        if src.stem == "crossover":
            rec = data["rows"][3]["deployed_checks"][0]
            rec["claimed_win"] = True
            rec.pop("warning")
        (parts / src.name).write_text(json.dumps(data), encoding="utf-8")
    out = tmp_path / "results.json"
    assert build.main(["--parts", str(parts), "--out", str(out)]) == 1
    assert not out.exists()


def test_guards_fail_on_mutated_copies_of_the_real_results() -> None:
    """Mutating the loaded results (in memory) trips both guards."""
    mutated = copy.deepcopy(_results())
    mutated["scale"]["projections"][2]["cost_gpu_years"] = 1.0e12
    assert cost_band_violations(mutated)
    mutated = copy.deepcopy(_results())
    rec = mutated["crossover"]["rows"][1]["deployed_checks"][2]
    rec["claimed_win"] = True
    rec["warning"] = None
    assert unwarned_wins(mutated)
