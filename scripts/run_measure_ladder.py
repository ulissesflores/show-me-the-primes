# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Run the measured factoring ladder of amendment A1 with CADO-NFS, resumably.

Purpose
-------
Factor every instance of ``data/measure-ladder.json`` in its stored random order with the pinned
CADO-NFS build, record total CPU and wall time, per-phase times, peak memory and thermal state,
check that the printed factors multiply to N and pass Baillie-PSW, and append one record per
instance to the results file. Already-recorded instances are skipped, so the run can be paused
and resumed. Before each instance the runner waits while the machine is on battery.

Inputs
------
``--cado PATH`` (the ``cado-nfs.py`` of the pinned build), optional ``--ladder``, ``--results``,
``--logs DIR``, ``--threads`` (default 8), ``--cap-hours`` (default 6), ``--only ID`` (repeatable)
and ``--n N --id NAME`` for a pilot number outside the ladder.

Outputs
-------
JSON results file (``data/measure-ladder-results.json``) and one raw log per instance in
``--logs``.

How to run
----------
``uv run python scripts/run_measure_ladder.py --cado /path/to/cado-nfs.py --logs /path/to/logs``

Status
------
Registered (amendment A1, 2026-11-28), written before any instance was run.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes.primality import is_bpsw_prime  # noqa: E402

TOTAL_RE = re.compile(r"Total cpu/elapsed time for entire [^:]*?:?\s*([\d.eE+]+)/([\d.eE+]+)")
# One line per phase, e.g. "Info:Linear Algebra: Total cpu/real time for bwc: 0.39/1.27" or
# "Info:Lattice Sieving: Total time: 0.27s"; the key is "phase" or "phase/program".
PHASE_RE = re.compile(r"Info:([^:\n]+): Total (?:cpu/real time for (\w+)|time):\s*([\d.eE+]+)")
ANSI_RE = re.compile(r"\x1b\[[0-9;]*m")
RSS_RE = re.compile(r"(\d+)\s+maximum resident set size")


def on_ac_power() -> bool:
    """Return True when macOS reports mains power (``pmset -g batt``)."""
    out = subprocess.run(["pmset", "-g", "batt"], capture_output=True, text=True).stdout
    return "AC Power" in out


def thermal_state() -> str:
    """Return the first line of ``pmset -g therm`` that carries a warning level, or 'normal'."""
    out = subprocess.run(["pmset", "-g", "therm"], capture_output=True, text=True).stdout
    lines = [
        ln.strip() for ln in out.splitlines() if "level" in ln.lower() or "limit" in ln.lower()
    ]
    return "; ".join(lines) or "no warning recorded"


def parse_log(text: str) -> dict[str, object]:
    """Extract CPU/wall totals, per-phase times and peak memory from a CADO-NFS run log.

    Parameters
    ----------
    text : str
        Combined stdout and stderr of ``/usr/bin/time -l cado-nfs.py``.

    Returns
    -------
    dict
        ``cpu_seconds`` and ``wall_seconds`` (None if absent), ``phases`` and ``max_rss_bytes``.
    """
    text = ANSI_RE.sub("", text)  # CADO-NFS colours "Info" even when not on a terminal
    total = TOTAL_RE.findall(text)
    phases: dict[str, float] = {}
    for name, program, value in PHASE_RE.findall(text):
        phases[f"{name.strip()}/{program}" if program else name.strip()] = float(value)
    rss = RSS_RE.findall(text)
    return {
        "cpu_seconds": float(total[-1][0]) if total else None,
        "wall_seconds": float(total[-1][1]) if total else None,
        "phases": phases,
        "max_rss_bytes": int(rss[-1]) if rss else None,
    }


def parse_factors(stdout: str, n: int) -> list[int] | None:
    """Return the factors printed on the last non-empty stdout line if they multiply to ``n``."""
    lines = [ln for ln in stdout.splitlines() if ln.strip()]
    if not lines:
        return None
    try:
        factors = sorted(int(tok) for tok in lines[-1].split())
    except ValueError:
        return None
    prod = 1
    for f in factors:
        prod *= f
    return factors if prod == n and len(factors) >= 2 else None


def run_one(
    python: Path, cado: Path, ident: str, n: int, threads: int, cap_s: float, logs: Path
) -> dict[str, object]:
    """Factor one N and return its record.

    Parameters
    ----------
    python : Path
        Interpreter that has CADO-NFS's Python requirements (flask, requests).
    cado : Path
        Path to ``cado-nfs.py``.
    ident : str
        Instance id.
    n : int
        The number to factor.
    threads : int
        Value passed to ``-t``.
    cap_s : float
        Wall-time cap in seconds.
    logs : Path
        Directory for the raw log.

    Returns
    -------
    dict
        The result record (``censored`` True on failure or cap).
    """
    started = dt.datetime.now(dt.UTC).isoformat(timespec="seconds")
    therm_before = thermal_state()
    t0 = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="cado-") as work:
        cmd = [
            "/usr/bin/time",
            "-l",
            "nice",
            "-n",
            "19",
            str(python),
            str(cado),
            str(n),
            "-t",
            str(threads),
            "--workdir",
            work,
        ]
        try:
            # CADO-NFS launches its client with "env python3": put the interpreter's venv first.
            env = {**os.environ, "PATH": f"{python.parent}{os.pathsep}{os.environ['PATH']}"}
            # Own process group, so that hitting the cap kills CADO-NFS's sievers too, not only
            # /usr/bin/time (subprocess.run's timeout would leave them running).
            proc = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                env=env,
                start_new_session=True,
            )
            stdout, stderr = proc.communicate(timeout=cap_s)
            code, capped = proc.returncode, False
        except subprocess.TimeoutExpired:
            os.killpg(proc.pid, signal.SIGKILL)
            stdout, stderr = proc.communicate()
            code, capped = None, True
    elapsed = time.monotonic() - t0
    (logs / f"{ident}.log").write_text(stdout + "\n--- stderr ---\n" + stderr, encoding="utf-8")
    parsed = parse_log(stdout + "\n" + stderr)
    factors = None if capped else parse_factors(stdout, n)
    verified = bool(factors) and all(is_bpsw_prime(f) for f in factors or [])
    return {
        "id": ident,
        "n_digits": len(str(n)),
        "n_bits": n.bit_length(),
        "started_utc": started,
        "runner_wall_seconds": round(elapsed, 1),
        **parsed,
        "factors": [str(f) for f in factors] if factors else None,
        "verified": verified,
        "exit_code": code,
        "censored": capped or not verified or parsed["cpu_seconds"] is None,
        "thermal_before": therm_before,
        "thermal_after": thermal_state(),
    }


def main() -> int:
    """Run the pending instances (or one pilot number) and append their records.

    Returns
    -------
    int
        Process exit code.
    """
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--cado", type=Path, required=True)
    ap.add_argument("--python", type=Path, required=True)
    ap.add_argument("--ladder", type=Path, default=ROOT / "data" / "measure-ladder.json")
    ap.add_argument("--results", type=Path, default=ROOT / "data" / "measure-ladder-results.json")
    ap.add_argument("--logs", type=Path, required=True)
    ap.add_argument("--threads", type=int, default=8)
    ap.add_argument("--cap-hours", type=float, default=6.0)
    ap.add_argument("--only", action="append", default=[])
    ap.add_argument("--n", type=int, help="pilot number outside the ladder")
    ap.add_argument("--id", default="pilot")
    args = ap.parse_args()
    args.logs.mkdir(parents=True, exist_ok=True)

    if args.n is not None:
        jobs = [(args.id, args.n)]
    else:
        doc = json.loads(args.ladder.read_text(encoding="utf-8"))
        by_id = {i["id"]: int(i["n"]) for i in doc["instances"]}
        jobs = [(i, by_id[i]) for i in doc["run_order"] if not args.only or i in args.only]

    results = json.loads(args.results.read_text(encoding="utf-8")) if args.results.exists() else []
    done = {r["id"] for r in results}
    for ident, n in jobs:
        if ident in done:
            continue
        while not on_ac_power():
            print(f"{dt.datetime.now():%H:%M} on battery, waiting before {ident}", flush=True)
            time.sleep(120)
        print(f"{dt.datetime.now():%H:%M} start {ident} ({len(str(n))} digits)", flush=True)
        rec = run_one(
            args.python, args.cado, ident, n, args.threads, args.cap_hours * 3600, args.logs
        )
        print(
            f"{dt.datetime.now():%H:%M} done {ident}: cpu={rec['cpu_seconds']} "
            f"wall={rec['wall_seconds']} verified={rec['verified']}",
            flush=True,
        )
        results.append(rec)
        args.results.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
