# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Measure the asymmetry between checking a factorization and producing it (informational).

Purpose
-------
Turn the central claim of the project into numbers: verifying ``N = p * q`` (one division, one
multiplication and two probable-prime tests) is cheap, producing the factors is not. For
balanced synthetic moduli of 64 to 112 bits the script times Pollard rho from ``twoprimes.lab``
(the lab's own best method) against ``twoprimes.verify.verify`` on the same numbers, repeated,
and reports the median and the interquartile range. It also times the verification of every
real, factored RSA challenge number in ``data/challenges.json`` (up to 896 bits). Sizes beyond
what the lab can factor in a few minutes are verified but not produced; for them the table
carries only the verification time and a fit-based extrapolation, labelled as such.

Times depend on the machine, so the output is informational: it is written to
``benchmarks/results/verify_vs_produce.json``, is not sealed and is asserted by no test.

Inputs
------
Optional ``--seed`` and ``--out``. Reads ``data/challenges.json``.

Outputs
-------
``benchmarks/results/verify_vs_produce.json`` and a one-line summary per size on standard output.

How to run
----------
``uv run python benchmarks/verify_vs_produce.py``  (about six minutes)

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import argparse
import json
import math
import platform
import random
import statistics
import sys
import time
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes import lab, verify  # noqa: E402

#: Modulus bit length -> number of repeated factorizations (more repeats where it is cheap).
PRODUCE_RUNS = {64: 9, 72: 9, 80: 9, 88: 9, 96: 9, 104: 7, 112: 5}
VERIFY_ONLY = (120, 128)
VERIFY_BATCH = 200
VERIFY_SAMPLES = 31
RHO_CONSTANTS = (1, 2, 3, 5, 7, 11)


def summary(values: list[float]) -> dict[str, float]:
    """Summarise repeated timings.

    Parameters
    ----------
    values : list of float
        Seconds, at least two.

    Returns
    -------
    dict
        Median, first and third quartile, interquartile range, minimum, maximum and count.
    """
    q1, _median, q3 = statistics.quantiles(values, n=4, method="inclusive")
    return {
        "median": statistics.median(values),
        "q1": q1,
        "q3": q3,
        "iqr": q3 - q1,
        "min": min(values),
        "max": max(values),
        "runs": len(values),
    }


def produce_seconds(n: int) -> float:
    """Time Pollard rho on ``n``, retrying other map constants if a cycle closes on ``n``.

    Parameters
    ----------
    n : int
        Balanced synthetic modulus.

    Returns
    -------
    float
        Elapsed wall-clock seconds until a non-trivial factor is found.

    Raises
    ------
    RuntimeError
        If no constant works.
    """
    start = time.perf_counter()
    for c in RHO_CONSTANTS:
        if lab.pollard_rho(n, c=c, max_steps=10**10) is not None:
            return time.perf_counter() - start
    raise RuntimeError("pollard rho failed for every constant")


def verify_seconds(n: int, p: int) -> list[float]:
    """Time ``verify`` as seconds per call, from batches so that microseconds are measurable.

    Parameters
    ----------
    n : int
        Modulus.
    p : int
        A factor.

    Returns
    -------
    list of float
        One per-call time per batch.
    """
    n_text, p_text = str(n), str(p)
    assert verify.verify(n_text, p_text).ok
    samples = []
    for _ in range(VERIFY_SAMPLES):
        start = time.perf_counter()
        for _ in range(VERIFY_BATCH):
            verify.verify(n_text, p_text)
        samples.append((time.perf_counter() - start) / VERIFY_BATCH)
    return samples


def synthetic(bits: int, index: int, seed: int) -> tuple[int, int]:
    """Draw a balanced modulus of ``bits`` bits from a seeded generator.

    Parameters
    ----------
    bits : int
        Bit length of the modulus (even).
    index : int
        Repetition number, mixed into the seed.
    seed : int
        Base seed.

    Returns
    -------
    tuple of int
        ``(n, p)``.
    """
    rng = random.Random(f"{seed}/{bits}/{index}")
    while True:
        p = lab.random_prime(bits // 2, rng)
        q = lab.random_prime(bits // 2, rng)
        if p != q:
            return p * q, p


def small_sizes(seed: int) -> list[dict[str, Any]]:
    """Measure produce and verify on synthetic moduli.

    Parameters
    ----------
    seed : int
        Base seed.

    Returns
    -------
    list of dict
        One record per modulus size.
    """
    rows: list[dict[str, Any]] = []
    for bits in (*PRODUCE_RUNS, *VERIFY_ONLY):
        runs = PRODUCE_RUNS.get(bits, 0)
        moduli = [synthetic(bits, i, seed) for i in range(max(runs, 1))]
        produce = [produce_seconds(n) for n, _ in moduli[:runs]]
        check = verify_seconds(*moduli[0])
        row: dict[str, Any] = {
            "modulus_bits": bits,
            "produce_seconds": summary(produce) if produce else None,
            "verify_seconds": summary(check),
        }
        if produce:
            row["ratio_produce_over_verify_median"] = (
                row["produce_seconds"]["median"] / row["verify_seconds"]["median"]
            )
        rows.append(row)
        sys.stdout.write(f"{bits} bits: {json.dumps(row['verify_seconds']['median'])} s verify\n")
        sys.stdout.flush()
    return rows


def fit_and_extrapolate(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """Fit ``log2(median produce time)`` against the modulus size and extrapolate.

    Pollard rho needs about ``sqrt(p)`` steps, so the time should grow by a factor 2^(1/4) per
    modulus bit; the fit reports the measured slope next to that expectation. The extrapolated
    values are NOT measurements.

    Parameters
    ----------
    rows : list of dict
        Output of ``small_sizes``.

    Returns
    -------
    dict
        Slope, expected slope, and extrapolated seconds for 128 and 256 bits.
    """
    xs = [float(r["modulus_bits"]) for r in rows if r["produce_seconds"]]
    ys = [math.log2(r["produce_seconds"]["median"]) for r in rows if r["produce_seconds"]]
    slope, intercept = statistics.linear_regression(xs, ys)
    return {
        "measured_log2_seconds_per_modulus_bit": slope,
        "expected_log2_seconds_per_modulus_bit": 0.25,
        "extrapolated_seconds_NOT_MEASURED": {
            str(b): 2.0 ** (intercept + slope * b) for b in (128, 256)
        },
        "fit_over_modulus_bits": [min(xs), max(xs)],
    }


def real_challenges() -> list[dict[str, Any]]:
    """Time the verification of every factored RSA challenge number.

    Returns
    -------
    list of dict
        Name, bit length and verification time summary per record.
    """
    data = json.loads((ROOT / "data" / "challenges.json").read_text(encoding="utf-8"))
    out = []
    for rec in data["challenges"]:
        if rec.get("status") == "factored" and rec.get("p") and rec.get("q"):
            n, p = int(rec["n"]), int(rec["p"])
            out.append(
                {
                    "name": rec["name"],
                    "modulus_bits": n.bit_length(),
                    "verify_seconds": summary(verify_seconds(n, p)),
                }
            )
    return out


def main(argv: list[str] | None = None) -> int:
    """Run the benchmark and write the result file.

    Parameters
    ----------
    argv : list of str, optional
        Command-line arguments; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        Process exit status (0).
    """
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0] if __doc__ else "")
    parser.add_argument("--seed", type=int, default=20261127)
    parser.add_argument(
        "--out", type=Path, default=ROOT / "benchmarks" / "results" / "verify_vs_produce.json"
    )
    args = parser.parse_args(argv)
    rows = small_sizes(args.seed)
    result = {
        "benchmark": "verify-vs-produce",
        "informational": "machine dependent; not sealed; asserted by no test",
        "machine": f"{platform.machine()}, {platform.system()}",
        "python": platform.python_version(),
        "method": (
            "produce = twoprimes.lab.pollard_rho (Floyd cycle, map x^2 + c, constants retried), "
            "wall-clock, one fresh modulus per run; verify = twoprimes.verify.verify "
            "(division, multiplication, 64-base Miller-Rabin and Baillie-PSW on p and q), "
            f"per-call time from {VERIFY_SAMPLES} batches of {VERIFY_BATCH}. Quartiles use the "
            "inclusive method."
        ),
        "seed": args.seed,
        "synthetic_moduli": rows,
        "produce_scaling": fit_and_extrapolate(rows),
        "real_rsa_challenges": real_challenges(),
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    sys.stdout.write(f"{args.out}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
