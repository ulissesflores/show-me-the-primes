# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the N2 log parser and statistics (amendment A3), on synthetic logs.

Purpose
-------
Fix the parsing and the A3 statistics before any GPU log exists: phase lines in the
``%-17s %8.2f s`` format of CUDA-MPQS, full factors after "Factors found:", acceptance by product
and Baillie-PSW, discarded warm-up, medians and H100/B200 ratios.

How to run
----------
``uv run pytest -q tests/test_run_n2.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("run_n2", ROOT / "scripts" / "run_n2.py")
assert _spec and _spec.loader
run_n2 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(run_n2)

P, Q = 1000000007, 998244353  # two primes; N = P * Q


def _log(sieve: float, la: float, total: float, factors: tuple[int, ...] = (P, Q)) -> str:
    """Build a console log shaped like the CUDA-MPQS v1.0.8 timing summary (labels end in ":")."""
    rows = [
        "[12:00:01.5] [INFO]   Pipeline Timing Summary",
        f"[12:00:01.5] [INFO]   {'Tuning:':<17s} {0.5:8.2f} s",
        f"[12:00:01.5] [INFO]   {'Sieve:':<17s} {sieve:8.2f} s    (1,234 relations; LP: 56)",
        f"[12:00:01.5] [INFO]   {'Matrix:':<17s} {1.0:8.2f} s    (10 x 12; 0.500% density)",
        f"[12:00:01.5] [INFO]   {'Linear Algebra:':<17s} {la:8.2f} s",
        f"[12:00:01.5] [INFO]   {'Sqrt:':<17s} {0.25:8.2f} s",
        f"[12:00:01.5] [INFO]   {'Core (S+LA+Sq):':<17s} {sieve + la + 0.25:8.2f} s",
        f"[12:00:01.5] [INFO]   {'Total:':<17s} {total:8.2f} s",
        "[12:00:01.5] [RESULT] Factors found:",
        *(f"[12:00:01.5] [RESULT]  {f}" for f in factors),
    ]
    return "\n".join(rows) + "\n"


def test_parse_log_reads_phases_and_full_factors() -> None:
    """Every phase line and both factors are read; digits in the prefix are ignored."""
    got = run_n2.parse_log(_log(10.0, 2.0, 14.0))
    assert got["phases"]["Sieve"] == 10.0 and got["phases"]["Core"] == 12.25
    assert got["phases"]["Linear Algebra"] == 2.0 and got["phases"]["Total"] == 14.0
    assert got["factors"] == [P, Q]


def test_accepted_requires_product_and_primes() -> None:
    """A wrong product or a composite factor is rejected."""
    assert run_n2.accepted(P * Q, [P, Q])
    assert not run_n2.accepted(P * Q + 2, [P, Q])
    assert not run_n2.accepted(P * 4, [P, 4])


def _pod(tmp: Path, label: str, scale: float, bad_k: int | None = None) -> None:
    """Write a fake pod output: warm-up plus three timed runs, optionally one wrong."""
    d = tmp / label
    d.mkdir(parents=True)
    rows = ["instance\tk\texit\twall_s"]
    for k in range(4):
        fac = (P, Q + 2) if k == bad_k else (P, Q)
        warm = 100.0 if k == 0 else 1.0  # a slow warm-up must not move the median
        (d / f"rsa100-{k}.log").write_text(
            _log(10 * scale * warm, 2 * scale, 14 * scale * warm + k * 0.01, fac), encoding="utf-8"
        )
        rows.append(f"rsa100\t{k}\t0\t1.0")
    (d / "runs.tsv").write_text("\n".join(rows) + "\n", encoding="utf-8")


def test_analyse_ratios_warmup_and_censoring(tmp_path: Path) -> None:
    """H100 twice as slow gives ratio 2 per phase; warm-up ignored; wrong factors censored."""
    inst = tmp_path / "inst.json"
    inst.write_text(json.dumps({"instances": {"rsa100": str(P * Q)}}), encoding="utf-8")
    _pod(tmp_path / "raw", "b200", 1.0)
    _pod(tmp_path / "raw", "h100", 2.0, bad_k=3)
    doc = run_n2.analyse(inst, tmp_path / "raw", tmp_path / "out.json")
    h = doc["per_gpu"]["h100"]["rsa100"]
    assert h["accepted"] == 2 and h["censored"] == 1
    r = doc["h100_over_b200"]["rsa100"]
    assert abs(r["Sieve"] - 2.0) < 1e-9 and abs(r["Linear Algebra"] - 2.0) < 1e-9
    assert doc["verdicts"]["rsa100"]["total_ratio_in_band"] is True
    assert doc["verdicts"]["rsa100"]["la_ratio_above_sieve_ratio"] is False
    assert doc["h100_pinned_check"]["within_15pct_of_29_18"] is None


def _pinned(d: Path, scale: float, marker: bool = False) -> None:
    """Append three pinned RSA-100 runs to a fake pod directory (optional end marker line)."""
    d.mkdir(parents=True, exist_ok=True)
    tsv = d / "runs.tsv"
    rows = (
        tsv.read_text(encoding="utf-8").splitlines()
        if tsv.exists()
        else ["instance\tk\texit\twall_s"]
    )
    for k in (1, 2, 3):
        (d / f"pinned100-{k}.log").write_text(
            _log(10 * scale, 2 * scale, 14 * scale), encoding="utf-8"
        )
        rows.append(f"pinned100\t{k}\t0\t1.0")
    tsv.write_text("\n".join(rows + (["PINNED DONE"] if marker else [])) + "\n", encoding="utf-8")


def test_analyse_exploratory_pinned_ratio_is_separate(tmp_path: Path) -> None:
    """The B200 pinned runs give a separate, labelled ratio; the marker line is skipped."""
    inst = tmp_path / "inst.json"
    inst.write_text(json.dumps({"instances": {"rsa100": str(P * Q)}}), encoding="utf-8")
    _pod(tmp_path / "raw", "b200", 1.0)
    _pod(tmp_path / "raw", "h100", 2.0)
    _pinned(tmp_path / "raw" / "h100", 1.5)
    _pinned(tmp_path / "raw" / "b200-pinned", 1.0, marker=True)
    doc = run_n2.analyse(inst, tmp_path / "raw", tmp_path / "out.json")
    ex = doc["exploratory_not_registered"]
    assert ex["b200_pinned"]["pinned100"]["accepted"] == 3
    assert abs(ex["pinned100_h100_over_b200"]["Total"] - 1.5) < 1e-9
    assert abs(doc["h100_over_b200"]["rsa100"]["Total"] - 2.0) < 1e-2  # registered ratio untouched
