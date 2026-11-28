# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Analyse the measured factoring ladder with the checks C1-C4 of amendment A1.

Purpose
-------
Read the 45 CADO-NFS results of ``data/measure-ladder-results.json`` and apply the checks fixed
before the data in amendment A1 of ``PREREGISTRATION.md``: C1 (out-of-sample band at 100
digits) and C2 (AIC across five laws) through ``twoprimes.ladder_fit``, which was committed
before the first run; C3 (coefficient of variation of CPU time per size) and C4 (share of linear
algebra in CPU time per size) as plain descriptive statistics. Outcomes are written as they come,
including the ones that contradict the stated expectation.

Inputs
------
Optional ``--results FILE`` and ``--out FILE``.

Outputs
-------
``data/measure-ladder-analysis.json``.

How to run
----------
``uv run python scripts/analyze_measure_ladder.py``

Status
------
Written after the data (2026-11-28); C1 and C2 call code frozen before the data.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import argparse
import json
import statistics
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes.ladder_fit import Run, compare_models, holdout_check  # noqa: E402

LA_PHASE = "Linear Algebra/bwc"


def per_size(results: list[dict[str, object]]) -> dict[str, dict[str, float]]:
    """Return C3 and C4 per size: median CPU and wall time, CPU coefficient of variation, LA share.

    Parameters
    ----------
    results : list of dict
        Records written by ``scripts/run_measure_ladder.py``; censored runs are skipped.

    Returns
    -------
    dict
        Keyed by digit count (as a string), in increasing order.
    """
    groups: dict[int, list[dict[str, object]]] = {}
    for rec in results:
        if not rec["censored"]:
            groups.setdefault(int(str(rec["n_digits"])), []).append(rec)
    out: dict[str, dict[str, float]] = {}
    for digits in sorted(groups):
        recs = groups[digits]
        cpu = [float(str(r["cpu_seconds"])) for r in recs]
        wall = [float(str(r["wall_seconds"])) for r in recs]
        phases = [r["phases"] for r in recs]
        la = [
            float(p.get(LA_PHASE, 0.0)) / c  # type: ignore[union-attr]
            for p, c in zip(phases, cpu, strict=True)
        ]
        out[str(digits)] = {
            "runs": len(recs),
            "median_cpu_seconds": statistics.median(cpu),
            "cv_cpu": statistics.stdev(cpu) / statistics.mean(cpu) if len(cpu) > 1 else 0.0,
            "median_wall_seconds": statistics.median(wall),
            "median_linear_algebra_share": statistics.median(la),
        }
    return out


def main(argv: list[str] | None = None) -> int:
    """Run C1-C4 and write the analysis file.

    Parameters
    ----------
    argv : list of str, optional
        Command-line arguments.

    Returns
    -------
    int
        Always 0.
    """
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--results", type=Path, default=ROOT / "data" / "measure-ladder-results.json")
    ap.add_argument("--out", type=Path, default=ROOT / "data" / "measure-ladder-analysis.json")
    args = ap.parse_args(argv)
    results = json.loads(args.results.read_text(encoding="utf-8"))
    runs = [
        Run(
            bits=int(r["n_bits"]),
            digits=int(r["n_digits"]),
            cpu_seconds=float(r["cpu_seconds"]),
            censored=bool(r["censored"]),
        )
        for r in results
    ]
    models = compare_models(runs)
    c2_expectation_met = models["gnfs_fixed_c"]["delta_aic"] <= 2.0
    doc = {
        "note": "Checks C1-C4 of amendment A1, applied as registered; outcomes as they came.",
        "runs": len(runs),
        "censored": sum(r.censored for r in runs),
        "c1_holdout_100_digits": holdout_check(runs),
        "c2_models": models,
        "c2_expectation_fixed_constant_within_delta_aic_2": c2_expectation_met,
        "c3_c4_per_size": per_size(results),
    }
    args.out.write_text(json.dumps(doc, indent=2, default=str) + "\n", encoding="utf-8")
    sys.stdout.write(
        f"C1 {doc['c1_holdout_100_digits']['outcome']}; "
        f"C2 expectation met: {c2_expectation_met}; wrote {args.out}\n"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
