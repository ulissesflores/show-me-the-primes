# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Merge every ``output/parts/*.json`` into the single ``output/results.json``.

Purpose
-------
Give the website and the tests one file with all computed results. Each part keeps its own
namespace (its file name without the suffix), so parts written by different modules cannot
collide. Before writing, the merged object is checked: every cost or energy value must be a
band, and no win may be claimed at a deployed size without a warning. The output is
deterministic (sorted keys, no timestamps).

Inputs
------
``output/parts/*.json`` (or the directory given with ``--parts``) and
``data/sources.lock.json`` (to resolve the sources of reported figures).

Outputs
-------
``output/results.json`` (or the path given with ``--out``). Exit status 1 and a message if a
guard fails; nothing is written in that case.

How to run
----------
``uv run python scripts/build_results.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import argparse
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes.crossover import unwarned_wins  # noqa: E402
from twoprimes.scale import cost_band_violations  # noqa: E402


def merge(parts_dir: Path) -> dict[str, Any]:
    """Read every part file and key it by its file stem.

    Parameters
    ----------
    parts_dir : pathlib.Path
        Directory holding ``*.json`` parts.

    Returns
    -------
    dict
        ``{stem: content}`` for each part, in sorted order.
    """
    merged: dict[str, Any] = {}
    for path in sorted(parts_dir.glob("*.json")):
        merged[path.stem] = json.loads(path.read_text(encoding="utf-8"))
    return merged


def render(merged: dict[str, Any]) -> str:
    """Serialize the merged object deterministically.

    Parameters
    ----------
    merged : dict
        Output of ``merge``.

    Returns
    -------
    str
        JSON text with sorted keys, two-space indent and a trailing newline.
    """
    return json.dumps(merged, indent=2, sort_keys=True, ensure_ascii=False) + "\n"


def main(argv: list[str] | None = None) -> int:
    """Run the merge, the guards and the write.

    Parameters
    ----------
    argv : list of str, optional
        Command-line arguments; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        0 on success, 1 if a guard reports a violation.
    """
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0] if __doc__ else "")
    parser.add_argument("--parts", type=Path, default=ROOT / "output" / "parts")
    parser.add_argument("--out", type=Path, default=ROOT / "output" / "results.json")
    args = parser.parse_args(argv)
    merged = merge(args.parts)
    lock = json.loads((ROOT / "data" / "sources.lock.json").read_text(encoding="utf-8"))
    problems = cost_band_violations(merged, known_ids={e["id"] for e in lock})
    problems += unwarned_wins(merged)
    if problems:
        sys.stderr.write("\n".join(problems) + "\n")
        return 1
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(render(merged), encoding="utf-8")
    sys.stdout.write(f"{args.out}: {', '.join(merged)}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
