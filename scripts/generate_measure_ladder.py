# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Generate the measurement ladder: balanced semiprimes of 60 to 100 decimal digits.

Purpose
-------
Build the inputs of the measured factoring ladder pre-registered in amendment A1 of
``PREREGISTRATION.md``: five semiprimes N = p * q for each size of 60, 65, ..., 100 decimal
digits, with p and q of half the size each (both in [sqrt(10^(d-1)), sqrt(10^d)), so odd sizes
work too), drawn with ``secrets`` (no seed) and tested with Baillie-PSW in memory. Only N, its
size, its instance number and the SHA-256 of its decimal form are written, plus a random run
order (also drawn with ``secrets``) so that time-of-night drift is not confounded with size. The
factors are discarded; the measurement recovers them with CADO-NFS. The script refuses to
overwrite an existing file unless ``--force`` is given.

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
import math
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


def _random_prime_in(low: int, high: int) -> int:
    """Draw a random prime in ``[low, high)``.

    Parameters
    ----------
    low, high : int
        Bounds of the interval, ``2 < low < high``.

    Returns
    -------
    int
        A BPSW probable prime ``p`` with ``low <= p < high``.
    """
    while True:
        candidate = low + secrets.randbelow(high - low)
        if candidate < high and is_bpsw_prime(candidate):
            return candidate


def balanced_pair(digits: int) -> tuple[int, int]:
    """Draw two distinct primes whose product has exactly ``digits`` decimal digits.

    Both primes lie in ``[ceil(sqrt(10**(digits-1))), ceil(sqrt(10**digits)))``, so their product
    is in ``[10**(digits-1), 10**digits)`` for every size, odd or even, and the larger factor is
    less than sqrt(10) times the smaller one (at most two bits longer): balanced, as RSA moduli are.

    Parameters
    ----------
    digits : int
        Number of decimal digits of N, at least 4.

    Returns
    -------
    tuple of int
        ``(p, q)`` with ``p != q``.
    """
    if digits < 4:
        raise ValueError("digits must be at least 4")
    low = math.isqrt(10 ** (digits - 1) - 1) + 1  # ceil(sqrt(10**(digits-1)))
    high = math.isqrt(10**digits - 1) + 1  # ceil(sqrt(10**digits)): x < high gives x*x < 10**digits
    while True:
        p, q = _random_prime_in(low, high), _random_prime_in(low, high)
        if p != q:
            return p, q


def generate_semiprime(digits: int) -> int:
    """Generate a balanced semiprime with exactly ``digits`` digits and discard its factors.

    Parameters
    ----------
    digits : int
        Number of decimal digits of N, at least 4 (odd sizes such as 65 are allowed).

    Returns
    -------
    int
        N = p * q from :func:`balanced_pair`. The primes are not returned.
    """
    p, q = balanced_pair(digits)
    return p * q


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
