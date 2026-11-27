# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Generate the challenge ladder: semiprimes whose factors are never written anywhere.

Purpose
-------
Build a ladder of 15 semiprimes N = p * q from 64 to 512 bits in steps of 32 bits. For
each rung two primes of half the rung size are drawn with ``secrets`` (no seed), tested
with Baillie-PSW and multiplied in memory; only N, its bit length, its rung number and
the SHA-256 of its decimal form are written. The factors, and every random value drawn,
exist only in memory and are discarded. Running the script again produces a different
ladder, so it refuses to overwrite an existing file unless ``--force`` is given.

Inputs
------
Optional ``--out FILE`` (default ``data/challenge-ladder.json``) and ``--force``.

Outputs
-------
The JSON ladder file with a top-level note and one record per rung.

How to run
----------
``uv run python scripts/generate_ladder.py``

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
from collections.abc import Iterable
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes.primality import is_bpsw_prime  # noqa: E402

LADDER_BITS = tuple(range(64, 513, 32))
NOTE = (
    "Frozen evidence: generated once; factors were never written; "
    "re-running produces a different ladder."
)


def _random_prime(bits: int) -> int:
    """Draw a random prime of exactly ``bits`` bits.

    Parameters
    ----------
    bits : int
        Bit length of the prime.

    Returns
    -------
    int
        A BPSW probable prime with the top bit set.
    """
    while True:
        candidate = secrets.randbits(bits) | (1 << (bits - 1)) | 1
        if is_bpsw_prime(candidate):
            return candidate


def generate_rung(bits: int) -> int:
    """Generate the modulus of one rung and discard its factors.

    Parameters
    ----------
    bits : int
        Bit length of the modulus; must be even and at least 8.

    Returns
    -------
    int
        N with exactly ``bits`` bits, product of two distinct primes of ``bits // 2``
        bits. The primes are not returned.
    """
    if bits < 8 or bits % 2:
        raise ValueError("bits must be even and at least 8")
    half = bits // 2
    while True:
        p = _random_prime(half)
        q = _random_prime(half)
        n = p * q
        if p == q or n.bit_length() != bits:
            continue
        assert p * q == n and is_bpsw_prime(p) and is_bpsw_prime(q)
        assert p.bit_length() == half and q.bit_length() == half
        return n


def build_ladder(bit_sizes: Iterable[int]) -> dict[str, object]:
    """Generate a ladder document for the given rung sizes.

    Parameters
    ----------
    bit_sizes : iterable of int
        Bit length of each rung, in order.

    Returns
    -------
    dict
        The JSON-ready document: a note and the rung records.
    """
    rungs = []
    for index, bits in enumerate(bit_sizes, start=1):
        n = generate_rung(bits)
        assert n.bit_length() == bits
        decimal = str(n)
        rungs.append(
            {
                "rung": index,
                "bits": bits,
                "n": decimal,
                "sha256": hashlib.sha256(decimal.encode("ascii")).hexdigest(),
            }
        )
    return {"note": NOTE, "rungs": rungs}


def write_ladder(path: Path, bit_sizes: Iterable[int]) -> None:
    """Generate a ladder and write it to ``path``.

    Parameters
    ----------
    path : pathlib.Path
        Output file.
    bit_sizes : iterable of int
        Bit length of each rung.
    """
    document = build_ladder(bit_sizes)
    path.write_text(json.dumps(document, indent=2) + "\n", encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    """Run the command line interface.

    Parameters
    ----------
    argv : list of str, optional
        Arguments; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        Process exit status.
    """
    parser = argparse.ArgumentParser(description="Generate the frozen challenge ladder.")
    parser.add_argument("--out", type=Path, default=ROOT / "data" / "challenge-ladder.json")
    parser.add_argument("--force", action="store_true", help="overwrite an existing ladder")
    args = parser.parse_args(argv)
    if args.out.exists() and not args.force:
        print(f"refusing to overwrite {args.out.name}: use --force to replace the frozen ladder")
        return 1
    write_ladder(args.out, LADDER_BITS)
    print(f"wrote {len(LADDER_BITS)} rungs")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
