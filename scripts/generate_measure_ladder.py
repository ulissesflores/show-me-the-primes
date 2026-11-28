# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Generate the measurement ladder: balanced semiprimes of 60 to 100 decimal digits.

Purpose
-------
Build the inputs of the measured factoring ladder pre-registered in amendment A1 of
``PREREGISTRATION.md``: five semiprimes N = p * q for each size of 60, 65, ..., 100 decimal
digits, with p and q of half the size each, drawn with ``secrets`` (no seed) and tested with
Baillie-PSW in memory. Only N, its size, its instance number and the SHA-256 of its decimal
form are written, plus a random run order (also drawn with ``secrets``) so that time-of-night
drift is not confounded with size. The factors are discarded; the measurement recovers them
with CADO-NFS. The script refuses to overwrite an existing file unless ``--force`` is given.

Inputs
------
Optional ``--out FILE`` (default ``data/measure-ladder.json``) and ``--force``.

Outputs
-------
The JSON file with a note, the CADO-NFS commit, the run order and one record per instance.

How to run
----------
``uv run python scripts/generate_measure_ladder.py``

Status
------
Registered (amendment A1, 2026-11-28), written before any instance was run.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import argparse
import hashlib
import json
import secrets
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes.primality import is_bpsw_prime  # noqa: E402

SIZES = tuple(range(60, 101, 5))
INSTANCES_PER_SIZE = 5
CADO_COMMIT = "692ecb7e62f0f3bdab88ee44cc60b8ded0ea1a1b"
NOTE = (
    "Frozen evidence: generated once before any run; factors were never written; "
    "re-running produces different numbers."
)


def _random_prime(digits: int) -> int:
    """Draw a random prime with exactly ``digits`` decimal digits.

    Parameters
    ----------
    digits : int
        Number of decimal digits of the prime.

    Returns
    -------
    int
        A BPSW probable prime in ``[10**(digits-1), 10**digits)``.
    """
    low = 10 ** (digits - 1)
    while True:
        candidate = (low + secrets.randbelow(9 * low)) | 1
        if is_bpsw_prime(candidate):
            return candidate


def generate_semiprime(digits: int) -> int:
    """Generate a balanced semiprime with exactly ``digits`` digits and discard its factors.

    Parameters
    ----------
    digits : int
        Number of decimal digits of N; must be even and at least 4.

    Returns
    -------
    int
        N = p * q with p != q, both of ``digits // 2`` digits. The primes are not returned.
    """
    if digits < 4 or digits % 2:
        raise ValueError("digits must be even and at least 4")
    half = digits // 2
    while True:
        p = _random_prime(half)
        q = _random_prime(half)
        n = p * q
        if p != q and len(str(n)) == digits:
            return n


def build(sizes: tuple[int, ...] = SIZES, per_size: int = INSTANCES_PER_SIZE) -> dict[str, object]:
    """Generate the ladder document.

    Parameters
    ----------
    sizes : tuple of int
        Decimal sizes of N, in increasing order.
    per_size : int
        Number of independent instances per size.

    Returns
    -------
    dict
        JSON-ready document with note, software pin, run order and instance records.
    """
    instances = []
    for digits in sizes:
        for k in range(1, per_size + 1):
            n = generate_semiprime(digits)
            decimal = str(n)
            instances.append(
                {
                    "id": f"d{digits}-{k}",
                    "digits": digits,
                    "bits": n.bit_length(),
                    "n": decimal,
                    "sha256": hashlib.sha256(decimal.encode()).hexdigest(),
                }
            )
    order = [inst["id"] for inst in instances]
    rng = secrets.SystemRandom()
    rng.shuffle(order)
    return {
        "note": NOTE,
        "preregistration": "PREREGISTRATION.md, amendment A1",
        "cado_nfs_commit": CADO_COMMIT,
        "run_order": order,
        "instances": instances,
    }


def main() -> int:
    """Write the ladder file, refusing to overwrite without ``--force``.

    Returns
    -------
    int
        Process exit code.
    """
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out", type=Path, default=ROOT / "data" / "measure-ladder.json")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    if args.out.exists() and not args.force:
        print(f"refusing to overwrite {args.out} (frozen evidence)", file=sys.stderr)
        return 1
    doc = build()
    args.out.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(doc['instances'])} instances to {args.out}")  # type: ignore[arg-type]
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
