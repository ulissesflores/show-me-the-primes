# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Generate the inputs of experiment N2 (amendment A3) and analyse the GPU logs it produced.

Purpose
-------
N2 times the same CUDA-MPQS v1.0.8 command on an NVIDIA B200 and an H100 SXM and reports the
H100/B200 time ratio per phase. Two steps:

- ``generate``: writes ``data/n2-instances.json`` with RSA-100 (from ``data/challenges.json``)
  and one balanced 110-digit semiprime drawn with ``secrets`` (only N is stored), plus a
  70-digit semiprime used only for the build check (not data). Refuses to overwrite.
- ``analyse``: reads ``data/n2/<label>/`` (logs copied from the pods by ``scripts/n2_pod.sh``),
  accepts a run only if the printed factors multiply to N and pass Baillie-PSW, and writes the
  statistics fixed in amendment A3 to ``data/n2-analysis.json``.

Inputs
------
Subcommand and optional ``--instances``, ``--raw``, ``--out``.

Outputs
-------
``data/n2-instances.json`` and ``data/n2-analysis.json``.

How to run
----------
``uv run python scripts/run_n2.py generate|analyse``

Status
------
Registered (amendment A3, 2026-11-28), written before any GPU was rented.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import argparse
import json
import re
import secrets
import statistics
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes.primality import is_bpsw_prime  # noqa: E402

PHASES = ("Tuning", "Autotune", "Sieve", "Matrix", "Linear Algebra", "Sqrt", "Core", "Total")
_PHASE_RE = re.compile(
    r"(Tuning|Autotune|Sieve|Matrix|Linear Algebra|Sqrt|Core \(S\+LA\+Sq\)|Total):\s+([0-9.]+) s"
)
BAND = (1.1, 2.5)  # registered expectation for the H100/B200 ratio of total time
PINNED_H100 = 29.18  # authors' README, H100 SXM, RSA-100, v1.0.8
PINNED_TOLERANCE = 0.15


def _prime_digits(digits: int) -> int:
    """Draw a BPSW prime with exactly ``digits`` decimal digits using ``secrets``."""
    lo, hi = 10 ** (digits - 1), 10**digits
    while True:
        x = (lo + secrets.randbelow(hi - lo)) | 1
        if is_bpsw_prime(x):
            return x


def semiprime_digits(digits: int) -> int:
    """Return N = p q with exactly ``digits`` digits, p != q of ``digits // 2`` digits each."""
    while True:
        p, q = _prime_digits(digits // 2), _prime_digits(digits // 2)
        if p != q and len(str(p * q)) == digits:
            return p * q


def generate(path: Path) -> None:
    """Write the N2 instances, refusing to overwrite."""
    if path.exists():
        raise SystemExit(f"{path} exists; refusing to overwrite")
    challenges = json.loads((ROOT / "data" / "challenges.json").read_text(encoding="utf-8"))
    rsa100 = next(c for c in challenges["challenges"] if c["name"] == "RSA-100")["n"]
    doc = {
        "note": "Frozen inputs of N2 (amendment A3); only N is stored for the drawn numbers.",
        "instances": {"rsa100": rsa100, "n110": str(semiprime_digits(110))},
        "smoke_only_not_data": {"n70": str(semiprime_digits(70))},
    }
    path.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")


def parse_log(text: str) -> dict[str, object]:
    """Extract phase times (seconds) and the full factors from one CUDA-MPQS console log."""
    phases: dict[str, float] = {}
    for name, value in _PHASE_RE.findall(text):
        phases[name.split(" (")[0]] = float(value)
    factors: list[int] = []
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if "Factors found:" in line:
            for nxt in lines[i + 1 : i + 6]:
                last = nxt.split()[-1] if nxt.split() else ""  # log prefixes may hold digits
                if not (last.isdigit() and len(last) > 1):
                    break
                factors.append(int(last))
    return {"phases": phases, "factors": factors}


def accepted(n: int, factors: list[int]) -> bool:
    """Return True if the factors are two BPSW primes whose product is ``n``."""
    return len(factors) == 2 and factors[0] * factors[1] == n and all(map(is_bpsw_prime, factors))


def _runs(label_dir: Path) -> list[dict[str, str]]:
    """Rows of ``runs.tsv`` written by the pod script."""
    rows = (label_dir / "runs.tsv").read_text(encoding="utf-8").splitlines()
    head = rows[0].split("\t")
    # "\t" check skips marker lines such as the exploratory script's "PINNED DONE".
    return [dict(zip(head, r.split("\t"), strict=False)) for r in rows[1:] if "\t" in r]


def summarise(label_dir: Path, instances: dict[str, str]) -> dict[str, object]:
    """Per instance: medians of the accepted timed runs (k >= 1) and the censored count."""
    out: dict[str, object] = {}
    by_inst: dict[str, list[dict[str, float]]] = {}
    censored: dict[str, int] = {}
    for row in _runs(label_dir):
        inst, k = row["instance"], int(row["k"])
        if k == 0:
            continue  # discarded warm-up
        n = int(instances[inst]) if inst in instances else int(instances["rsa100"])
        log = label_dir / f"{inst}-{k}.log"
        text = log.read_text(encoding="utf-8", errors="replace") if log.exists() else ""
        parsed = parse_log(text) if text else {}
        ok = row["exit"] == "0" and bool(parsed) and accepted(n, parsed["factors"])  # type: ignore[arg-type]
        if ok:
            by_inst.setdefault(inst, []).append(parsed["phases"])  # type: ignore[arg-type]
        else:
            censored[inst] = censored.get(inst, 0) + 1
    for inst in set(by_inst) | set(censored):
        runs = by_inst.get(inst, [])
        med = {
            ph: statistics.median(r[ph] for r in runs if ph in r)
            for ph in PHASES
            if any(ph in r for r in runs)
        }
        out[inst] = {"accepted": len(runs), "censored": censored.get(inst, 0), "median_s": med}
    return out


def analyse(instances_path: Path, raw: Path, out: Path) -> dict[str, object]:
    """Apply the A3 statistics: per-phase H100/B200 ratios, the band verdict and the env check."""
    instances = json.loads(instances_path.read_text(encoding="utf-8"))["instances"]
    per = {lab: summarise(raw / lab, instances) for lab in ("b200", "h100") if (raw / lab).exists()}
    ratios: dict[str, dict[str, float]] = {}
    for inst in ("rsa100", "n110"):
        try:
            b = per["b200"][inst]["median_s"]  # type: ignore[index]
            h = per["h100"][inst]["median_s"]  # type: ignore[index]
        except KeyError:
            continue
        ratios[inst] = {ph: h[ph] / b[ph] for ph in PHASES if ph in b and ph in h and b[ph] > 0}
    pinned = per.get("h100", {}).get("pinned100")  # type: ignore[union-attr]
    pinned_total = pinned["median_s"].get("Total") if pinned else None  # type: ignore[index]
    env_ok = (
        None
        if pinned_total is None
        else abs(pinned_total - PINNED_H100) / PINNED_H100 <= PINNED_TOLERANCE
    )
    verdicts = {
        inst: {
            "total_ratio_in_band": BAND[0] <= r["Total"] <= BAND[1] if "Total" in r else None,
            "la_ratio_above_sieve_ratio": (
                r["Linear Algebra"] > r["Sieve"]
                if {"Linear Algebra", "Sieve"} <= r.keys()
                else None
            ),
        }
        for inst, r in ratios.items()
    }
    doc = {
        "note": "N2 statistics of amendment A3, as registered. QS, not GNFS; converts no anchor.",
        "per_gpu": per,
        "h100_over_b200": ratios,
        "verdicts": verdicts,
        "h100_pinned_check": {"median_total_s": pinned_total, "within_15pct_of_29_18": env_ok},
    }
    if (raw / "b200-pinned").exists() and pinned:
        # Declared deviation, not registered in A3: the authors' pinned command also run on the B200
        # because the registered autotune finds 0 valid configs there (227 KB shared memory).
        bp = summarise(raw / "b200-pinned", instances)["pinned100"]["median_s"]  # type: ignore[index]
        hp = pinned["median_s"]  # type: ignore[index]
        doc["exploratory_not_registered"] = {
            "b200_pinned": summarise(raw / "b200-pinned", instances),
            "pinned100_h100_over_b200": {
                ph: hp[ph] / bp[ph] for ph in PHASES if ph in bp and ph in hp and bp[ph] > 0
            },
        }
    out.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
    return doc


def main(argv: list[str] | None = None) -> int:
    """Dispatch ``generate`` or ``analyse``."""
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("step", choices=("generate", "analyse"))
    ap.add_argument("--instances", type=Path, default=ROOT / "data" / "n2-instances.json")
    ap.add_argument("--raw", type=Path, default=ROOT / "data" / "n2")
    ap.add_argument("--out", type=Path, default=ROOT / "data" / "n2-analysis.json")
    args = ap.parse_args(argv)
    if args.step == "generate":
        generate(args.instances)
    else:
        doc = analyse(args.instances, args.raw, args.out)
        print(json.dumps({"ratios": doc["h100_over_b200"], "verdicts": doc["verdicts"]}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
