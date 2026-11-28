#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Check that every number printed in the article ties to a script and a committed output.

Purpose
-------
``paper_numbers.json`` lists each number of the article. This script (a) recomputes the
SHA-256 of the generating script and of the output file and compares them with the recorded
values, (b) looks the value up in the output file and compares it with the printed value, and
(c) with ``--rerun`` executes the script and checks the output again. The registry is empty
until the article is written, and an empty registry passes.

Entry format (one object per number in ``numbers``)::

    {"id": "n1", "location": "Table 2", "printed": "2.713",
     "script": "src/twoprimes/scale.py", "output": "output/parts/scale.json",
     "key": "pair_check.model_ratio", "script_sha256": "...", "output_sha256": "..."}

``key`` is a dotted path into the JSON output; a numeric ``printed`` value is compared after
rounding to the number of decimals it is printed with.

Inputs
------
``paper_numbers.json`` and the files it names.

Outputs
-------
One line per problem on standard error; exit status 1 if there is any, otherwise a line
``paper numbers verified: N``.

How to run
----------
``uv run python scripts/verify_paper_numbers.py [--rerun]``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
REGISTRY = ROOT / "paper_numbers.json"
REQUIRED = (
    "id",
    "location",
    "printed",
    "script",
    "output",
    "key",
    "script_sha256",
    "output_sha256",
)


def lookup(data: Any, key: str) -> Any:
    """Follow a dotted path through nested dictionaries and lists.

    Parameters
    ----------
    data : object
        Parsed JSON.
    key : str
        Dotted path; list items are addressed by their integer index.

    Returns
    -------
    object
        The value found at the path.

    Raises
    ------
    KeyError
        If a step of the path does not exist.
    """
    for step in key.split("."):
        try:
            data = data[int(step)] if isinstance(data, list) else data[step]
        except (KeyError, IndexError, ValueError) as exc:
            raise KeyError(key) from exc
    return data


def matches(printed: str, value: Any) -> bool:
    """Compare a printed string with a value read from an output file.

    Parameters
    ----------
    printed : str
        The number as printed in the article.
    value : object
        The value found in the output file.

    Returns
    -------
    bool
        True when equal; numeric values are compared at the precision of ``printed``.
    """
    if isinstance(value, bool) or not isinstance(value, int | float):
        return str(value) == printed
    decimals = len(printed.split(".")[1]) if "." in printed else 0
    try:
        return round(float(value), decimals) == round(float(printed), decimals)
    except ValueError:
        return False


def check(entries: list[dict[str, Any]], rerun: bool = False, root: Path = ROOT) -> list[str]:
    """Check every entry of the registry.

    Parameters
    ----------
    entries : list of dict
        The ``numbers`` list of ``paper_numbers.json``.
    rerun : bool, optional
        Also execute each script and check its output again.
    root : pathlib.Path, optional
        Repository root.

    Returns
    -------
    list of str
        One message per problem; empty when everything ties.
    """
    problems: list[str] = []
    for entry in entries:
        name = str(entry.get("id", "?"))
        missing = [k for k in REQUIRED if k not in entry]
        if missing:
            problems.append(f"{name}: missing fields {missing}")
            continue
        script, output = root / entry["script"], root / entry["output"]
        if not script.is_file() or not output.is_file():
            problems.append(f"{name}: script or output file not found")
            continue
        if hashlib.sha256(script.read_bytes()).hexdigest() != entry["script_sha256"]:
            problems.append(f"{name}: script changed since it was recorded")
        if rerun:
            done = subprocess.run([sys.executable, str(script)], cwd=root, capture_output=True)
            if done.returncode != 0:
                problems.append(f"{name}: script failed on rerun")
        if hashlib.sha256(output.read_bytes()).hexdigest() != entry["output_sha256"]:
            problems.append(f"{name}: output changed since it was recorded")
        try:
            value = lookup(json.loads(output.read_text(encoding="utf-8")), entry["key"])
        except KeyError:
            problems.append(f"{name}: key {entry['key']} not found in the output")
            continue
        if not matches(str(entry["printed"]), value):
            problems.append(f"{name}: printed {entry['printed']} but the output holds {value}")
    return problems


def main(argv: list[str] | None = None) -> int:
    """Run the check on the committed registry.

    Parameters
    ----------
    argv : list of str, optional
        Command-line arguments; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        0 when every number ties, 1 otherwise.
    """
    parser = argparse.ArgumentParser(description="Verify the numbers printed in the article.")
    parser.add_argument("--rerun", action="store_true", help="re-execute every script")
    args = parser.parse_args(argv)
    registry = json.loads(REGISTRY.read_text(encoding="utf-8"))
    problems = check(registry["numbers"], rerun=args.rerun)
    if problems:
        sys.stderr.write("\n".join(problems) + "\n")
        return 1
    sys.stdout.write(f"paper numbers verified: {len(registry['numbers'])}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
