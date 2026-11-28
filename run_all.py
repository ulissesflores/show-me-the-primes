#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Single entry point: rebuild the results, run the tests, check the seal.

Purpose
-------
Reproduce the derived half of the repository from its inputs and prove that the outcome is
byte-identical to what was sealed. Three steps run in order and any failure stops the run:
(1) rebuild ``output/parts/*.json`` and ``output/results.json`` from the code and the data;
(2) run the full test suite; (3) recompute the seal (``make_provenance.py --verify``). The
run ends with the line ``provenance verified`` only if all three succeed.

The frozen evidence (the challenge ladder and the pre-registration timestamps) is never
regenerated here: the ladder generator draws fresh random primes on every run, so it is
deliberately not part of this entry point. See ``REPRODUCIBILITY.md``.

Inputs
------
The repository working tree (code, data, tests). No network access, no arguments needed.

Outputs
-------
Rebuilt ``output/parts/*.json`` and ``output/results.json`` (identical bytes when the seal
holds), test results on standard output, and the final line ``provenance verified``.
With ``--seal`` the seal files are rewritten after the rebuild and before the tests (use it
after an intended change, then commit the new seal).

How to run
----------
``python run_all.py``  or  ``uv run python run_all.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PART_MODULES = ["twoprimes.scale", "twoprimes.crossover", "twoprimes.quantum", "twoprimes.claims"]


def run(label: str, command: list[str]) -> None:
    """Run one step and stop the program with its exit status if it fails.

    Parameters
    ----------
    label : str
        Name printed before the step.
    command : list of str
        Command line, executed in the repository root with ``src`` on ``PYTHONPATH``.
    """
    sys.stdout.write(f"== {label}\n")
    sys.stdout.flush()
    env = dict(os.environ)
    env["PYTHONPATH"] = str(ROOT / "src") + os.pathsep + env.get("PYTHONPATH", "")
    done = subprocess.run(command, cwd=ROOT, env=env)
    if done.returncode != 0:
        sys.stderr.write(f"step failed: {label} (exit {done.returncode})\n")
        raise SystemExit(done.returncode)


def main(argv: list[str] | None = None) -> int:
    """Run the three steps.

    Parameters
    ----------
    argv : list of str, optional
        Command-line arguments; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        0 when everything succeeded.
    """
    parser = argparse.ArgumentParser(description="Rebuild, test and verify the seal.")
    parser.add_argument("--seal", action="store_true", help="rewrite the seal before checking it")
    args = parser.parse_args(argv)
    py = sys.executable
    for module in PART_MODULES:
        run(f"build part {module}", [py, "-m", module])
    run("merge parts into output/results.json", [py, "scripts/build_results.py"])
    if args.seal:
        # Seal before the tests: the tests check that the committed seal matches the tree.
        run("seal", [py, "make_provenance.py"])
    run("tests", [py, "-m", "pytest", "-q"])
    run("verify seal", [py, "make_provenance.py", "--verify"])
    sys.stdout.write("provenance verified\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
