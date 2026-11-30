# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Build ECPP primality certificates for the factors of every factored RSA record.

Purpose
-------
Layer 3 of ADR-0002: turn "probable prime (BPSW)" into "proven prime" for each published
factor ``p`` and ``q`` in ``data/challenges.json``. Certificates are produced by PARI/GP
``primecert`` (Atkin-Morain ECPP) and immediately re-checked with ``primecertisvalid``.

Inputs
------
``data/challenges.json`` (records with ``status == "factored"`` and both ``p`` and ``q``).
Requires the PARI/GP binary ``gp`` on ``PATH`` (``brew install pari`` / ``apt install pari-gp``).

Outputs
-------
``data/certificates/<record>-<p|q>.gp``: one certificate per factor, in GP's native text
syntax (a vector of ``[N, t, s, a4, [x, y]]`` steps, readable with GP ``read``), and
``data/certificates/index.json`` with the SHA-256 of each certificate file.

How to run
----------
``uv run python scripts/build_certificates.py``

Status: registered deliverable (primality certificates).
Author: Carlos Ulisses Flores (ORCID 0000-0002-6034-7765).
Repository: https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHALLENGES = ROOT / "data" / "challenges.json"
OUT = ROOT / "data" / "certificates"


def gp_binary() -> str:
    """Return the path of the PARI/GP executable.

    Returns
    -------
    str
        Absolute path of ``gp``.

    Raises
    ------
    RuntimeError
        If ``gp`` is not on ``PATH``.
    """
    found = shutil.which("gp")
    if found is None:
        raise RuntimeError("PARI/GP 'gp' not found on PATH")
    return found


def certify(n: int, gp: str) -> str:
    """Produce and self-check an ECPP certificate for ``n``.

    Parameters
    ----------
    n : int
        Integer believed to be prime.
    gp : str
        Path of the ``gp`` executable.

    Returns
    -------
    str
        The certificate in GP text syntax, one line.

    Raises
    ------
    RuntimeError
        If GP fails, or the certificate does not validate.
    """
    script = f"c=primecert({n});print(primecertisvalid(c));print(c);\n"
    run = subprocess.run(
        [gp, "-q", "-f", "--default", "parisizemax=1000000000"],
        input=script,
        capture_output=True,
        text=True,
        check=True,
        timeout=3600,
    )
    lines = run.stdout.strip().splitlines()
    if len(lines) != 2 or lines[0] != "1":
        raise RuntimeError(f"certificate for {n} did not validate: {run.stdout[:200]}")
    return lines[1].replace(" ", "")


def main() -> None:
    """Write one certificate per factor and the SHA-256 index."""
    gp = gp_binary()
    records = json.loads(CHALLENGES.read_text())["challenges"]
    OUT.mkdir(parents=True, exist_ok=True)
    index: dict[str, dict[str, str]] = {}
    for rec in records:
        if rec.get("status") != "factored" or not rec.get("p") or not rec.get("q"):
            continue
        for label in ("p", "q"):
            value = int(rec[label])
            path = OUT / f"{rec['name']}-{label}.gp"
            path.write_text(certify(value, gp) + "\n")
            index[path.name] = {
                "record": rec["name"],
                "factor": label,
                "n": str(value),
                "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
            }
            print(path.name, "ok", flush=True)
    (OUT / "index.json").write_text(json.dumps(index, indent=1, sort_keys=True) + "\n")
    print("certificates:", len(index))


if __name__ == "__main__":
    main()
