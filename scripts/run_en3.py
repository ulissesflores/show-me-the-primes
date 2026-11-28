# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Generate, run and analyse experiment E-N3 of amendment A2 (unconventional vs classic factoring).

Purpose
-------
Measure, on the same machine and the same numbers, how the time to factor grows with the size of
N for simulated annealing and a genetic algorithm (``twoprimes.unconventional``) and for Pollard
rho (``twoprimes.lab``) and the self-initialising quadratic sieve of SymPy 1.14.0. Three steps:

- ``generate``: five balanced semiprimes per size of 20, 28, ..., 76 bits, drawn with
  ``secrets``; only N is written, with a random order of (instance, method) pairs, to
  ``data/en3-instances.json``. Refuses to overwrite.
- ``run``: every pair in the stored order, one core, ``time.perf_counter``; each pair repeats
  the solve (fresh seed each time) until 0.2 s have accumulated and records the mean; a single
  solve that passes the 120 s cap is censored. Factors are checked (product and Baillie-PSW).
  Resumable; waits while on battery.
- ``analyse``: the statistics fixed in amendment A2, written to ``data/en3-analysis.json``.

Inputs
------
Subcommand and optional ``--instances``, ``--results``, ``--out``.

Outputs
-------
``data/en3-instances.json``, ``data/en3-results.json``, ``data/en3-analysis.json``.

How to run
----------
``uv run --group experiments python scripts/run_en3.py generate|run|analyse``

Status
------
Registered (amendment A2, 2026-11-28), written before any E-N3 instance was run.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import math
import random
import secrets
import sys
import time
from collections.abc import Callable
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))
sys.path.insert(0, str(ROOT / "scripts"))

from run_measure_ladder import on_ac_power  # noqa: E402

from twoprimes.lab import pollard_rho  # noqa: E402
from twoprimes.primality import is_bpsw_prime  # noqa: E402
from twoprimes.unconventional import anneal_factor, genetic_factor, slope_with_ci  # noqa: E402

SIZES = tuple(range(20, 77, 8))
PER_SIZE = 5
METHODS = ("anneal", "genetic", "rho", "qs")
CAP_SECONDS = 120.0
MIN_ACCUMULATED = 0.2
FLOOR_SECONDS = 1e-4  # points faster than this are dominated by call overhead: not fitted
MAX_CENSORED_PER_SIZE = 2  # a size with 3 or more censored runs of 5 is left out of the fit
NOTE = "Frozen evidence for E-N3: only N is stored; re-running generate gives other numbers."


def _prime(bits: int) -> int:
    """Draw a random BPSW prime of exactly ``bits`` bits with ``secrets``."""
    while True:
        x = secrets.randbits(bits) | (1 << (bits - 1)) | 1
        if is_bpsw_prime(x):
            return x


def semiprime(bits: int) -> int:
    """Return N = p q of exactly ``bits`` bits, p != q both of ``bits // 2`` bits."""
    half = bits // 2
    while True:
        p, q = _prime(half), _prime(half)
        if p != q and (p * q).bit_length() == bits:
            return p * q


def generate(path: Path) -> None:
    """Write the instances and the shuffled (instance, method) order, refusing to overwrite."""
    if path.exists():
        raise SystemExit(f"{path} exists; refusing to overwrite")
    instances = [
        {"id": f"b{b}-{k}", "bits": b, "n": str(semiprime(b))}
        for b in SIZES
        for k in range(1, PER_SIZE + 1)
    ]
    pairs = [[i["id"], m] for i in instances for m in METHODS]
    for j in range(len(pairs) - 1, 0, -1):  # Fisher-Yates with secrets
        k = secrets.randbelow(j + 1)
        pairs[j], pairs[k] = pairs[k], pairs[j]
    doc = {"note": NOTE, "preregistration": "PREREGISTRATION.md amendment A2", "order": pairs}
    doc["instances"] = instances
    path.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")


def _rho(n: int, deadline: float) -> tuple[int, int] | None:
    """Pollard rho, retrying the map constant when the cycle closes on N."""
    c = 1
    while time.monotonic() < deadline:
        got = pollard_rho(n, c=c, max_steps=10**9)
        if got:
            return got
        c += 1
    return None


def _qs(n: int, deadline: float) -> tuple[int, int] | None:
    """SymPy's quadratic sieve with an L[1/2]-shaped factor base (fixed rule, see A2)."""
    from sympy.ntheory import qs  # optional dependency group "experiments"

    ln = n.bit_length() * math.log(2)
    bound = max(200, int(math.exp(0.5 * math.sqrt(ln * math.log(ln)))))
    for p in sorted(qs(n, bound, max(10 * bound, 5000))):
        if 1 < p < n and n % p == 0:
            return (min(p, n // p), max(p, n // p))
    return None


def solver(method: str, n: int, bits: int) -> Callable[[float], tuple[int, int] | None]:
    """Return ``f(deadline)`` that runs ``method`` on ``n`` with a fresh seed per call."""
    half = bits // 2
    if method == "anneal":
        return lambda dl: anneal_factor(n, half, random.Random(secrets.randbits(64)), dl)
    if method == "genetic":
        return lambda dl: genetic_factor(n, half, random.Random(secrets.randbits(64)), dl)
    if method == "rho":
        return lambda dl: _rho(n, dl)
    if method == "qs":
        return lambda dl: _qs(n, dl)
    raise ValueError(method)


def measure(method: str, n: int, bits: int) -> dict[str, object]:
    """Time one (instance, method) pair: mean over repetitions, or censored at the cap."""
    solve = solver(method, n, bits)
    total, reps = 0.0, 0
    while total < MIN_ACCUMULATED:
        t0 = time.perf_counter()
        got = solve(time.monotonic() + CAP_SECONDS)
        dt_s = time.perf_counter() - t0
        ok = bool(got) and got[0] * got[1] == n and all(is_bpsw_prime(f) for f in got or ())
        if not ok:
            return {"censored": True, "seconds": None, "reps": reps, "cap_seconds": CAP_SECONDS}
        total += dt_s
        reps += 1
    return {"censored": False, "seconds": total / reps, "reps": reps}


def run(inst_path: Path, res_path: Path) -> None:
    """Measure every pair in the stored order, skipping pairs already in the results file."""
    doc = json.loads(inst_path.read_text(encoding="utf-8"))
    by_id = {i["id"]: i for i in doc["instances"]}
    results = json.loads(res_path.read_text(encoding="utf-8")) if res_path.exists() else []
    done = {(r["id"], r["method"]) for r in results}
    for ident, method in doc["order"]:
        if (ident, method) in done:
            continue
        while not on_ac_power():
            print(f"{dt.datetime.now():%H:%M} on battery, waiting", flush=True)
            time.sleep(120)
        inst = by_id[ident]
        rec = {"id": ident, "method": method, "bits": inst["bits"]}
        rec["started_utc"] = dt.datetime.now(dt.UTC).isoformat(timespec="seconds")
        rec.update(measure(method, int(inst["n"]), inst["bits"]))
        results.append(rec)
        res_path.write_text(json.dumps(results, indent=1) + "\n", encoding="utf-8")
        print(f"{dt.datetime.now():%H:%M} {ident} {method} {rec['seconds']}", flush=True)


def analyse(res_path: Path, out: Path) -> dict[str, object]:
    """Apply the A2 statistics: per-method slope k of log2 T on bits, and the two expectations."""
    results = json.loads(res_path.read_text(encoding="utf-8"))
    per: dict[str, object] = {}
    for method in METHODS:
        rows = [r for r in results if r["method"] == method]
        censored = {b: sum(r["censored"] for r in rows if r["bits"] == b) for b in SIZES}
        usable = [
            r
            for r in rows
            if not r["censored"]
            and censored[r["bits"]] <= MAX_CENSORED_PER_SIZE
            and r["seconds"] >= FLOOR_SECONDS
        ]
        sizes = sorted({r["bits"] for r in usable})
        fit = (
            slope_with_ci([float(r["bits"]) for r in usable], [r["seconds"] for r in usable])
            if len(sizes) >= 3
            else None
        )
        all_solved = [b for b in SIZES if censored[b] == 0 and any(r["bits"] == b for r in rows)]
        per[method] = {
            "fit": fit,
            "fitted_sizes": sizes,
            "censored_per_size": censored,
            "largest_size_all_solved": max(all_solved) if all_solved else None,
        }
    rho_fit = per["rho"]["fit"]  # type: ignore[index]
    verdicts = {}
    for method in ("anneal", "genetic"):
        fit = per[method]["fit"]  # type: ignore[index]
        verdicts[method] = {
            "scales_better_than_rho": (
                None if fit is None or rho_fit is None else fit["k_high"] < rho_fit["k"]
            ),
            "solves_fewer_sizes_than_rho": (
                (per[method]["largest_size_all_solved"] or 0)  # type: ignore[index]
                < (per["rho"]["largest_size_all_solved"] or 0)  # type: ignore[index]
            ),
        }
    doc = {"note": "E-N3 statistics of amendment A2, as registered.", "per_method": per}
    doc["verdicts"] = verdicts
    out.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
    return doc


def main(argv: list[str] | None = None) -> int:
    """Dispatch ``generate``, ``run`` or ``analyse``."""
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("step", choices=("generate", "run", "analyse"))
    ap.add_argument("--instances", type=Path, default=ROOT / "data" / "en3-instances.json")
    ap.add_argument("--results", type=Path, default=ROOT / "data" / "en3-results.json")
    ap.add_argument("--out", type=Path, default=ROOT / "data" / "en3-analysis.json")
    args = ap.parse_args(argv)
    if args.step == "generate":
        generate(args.instances)
    elif args.step == "run":
        run(args.instances, args.results)
    else:
        print(json.dumps(analyse(args.results, args.out)["verdicts"]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
