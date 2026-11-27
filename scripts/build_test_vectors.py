# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Build data/test-vectors.json, the parity vectors for the verifier.

Purpose
-------
Write verification vectors that the Python verifier and the JavaScript verifier of the
website must both reproduce. Inputs and the expected verdict and label are stated here by
hand; the cofactor q is computed by integer division and the primality results come from
``twoprimes.primality.check``, so the file does not depend on ``twoprimes.verify``. Big
integers are decimal strings.

Inputs
------
``data/challenges.json`` and ``data/challenge-ladder.json``.

Outputs
-------
``data/test-vectors.json`` (or the path given with ``--out``).

How to run
----------
``uv run python scripts/build_test_vectors.py``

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

from twoprimes.primality import check  # noqa: E402

NOT_LABEL = "NOT an RSA challenge number / NOT a ladder rung"


def _primality(p: int, q: int) -> dict[str, Any]:
    """Describe the primality checks of p and q.

    Parameters
    ----------
    p : int
        First number.
    q : int
        Second number.

    Returns
    -------
    dict
        The expected ``primality`` object.
    """
    out: dict[str, Any] = {}
    for name, value in (("p", p), ("q", q)):
        result = check(value)
        out[name] = {
            "probable_prime": result.probable_prime,
            "layers": list(result.layers),
            "label": result.label,
        }
    return out


def vector(
    vector_id: str, description: str, n: int, p: int, label: str, ok: bool
) -> dict[str, Any]:
    """Assemble one verification vector with its expected result.

    Parameters
    ----------
    vector_id : str
        Stable identifier.
    description : str
        What the vector exercises.
    n : int
        The modulus.
    p : int
        The claimed factor.
    label : str
        Expected label of N (stated by hand).
    ok : bool
        Expected verdict (stated by hand).

    Returns
    -------
    dict
        The vector.
    """
    q: int | None = None
    primality: dict[str, Any] | None = None
    if 2 <= p < n and n % p == 0:
        q = n // p
        primality = _primality(p, q)
        assert ok == (primality["p"]["probable_prime"] and primality["q"]["probable_prime"])
    else:
        assert not ok
    return {
        "id": vector_id,
        "description": description,
        "n": str(n),
        "p": str(p),
        "expected": {
            "ok": ok,
            "q": None if q is None else str(q),
            "label": label,
            "primality": primality,
        },
    }


def mutate(n: int) -> int:
    """Change one middle digit of N, keeping its length.

    Parameters
    ----------
    n : int
        The number.

    Returns
    -------
    int
        N with one digit changed.
    """
    digits = list(str(n))
    middle = len(digits) // 2
    digits[middle] = "1" if digits[middle] != "1" else "2"
    return int("".join(digits))


def build() -> dict[str, Any]:
    """Build the whole vector document.

    Returns
    -------
    dict
        The JSON-ready document.
    """
    challenges = {
        e["name"]: e
        for e in json.loads((ROOT / "data" / "challenges.json").read_text(encoding="utf-8"))[
            "challenges"
        ]
    }
    ladder = json.loads((ROOT / "data" / "challenge-ladder.json").read_text(encoding="utf-8"))
    rung5 = ladder["rungs"][4]
    rung5_n = int(rung5["n"])
    rung5_label = f"Show Me the Primes ladder, rung {rung5['rung']}"
    r100, r270, r896 = (challenges[k] for k in ("RSA-100", "RSA-270", "RSA-896"))
    n100, p100 = int(r100["n"]), int(r100["p"])
    n896, p896 = int(r896["n"]), int(r896["p"])
    mutated_ladder = mutate(rung5_n)
    assert str(mutated_ladder) not in {r["n"] for r in ladder["rungs"]}
    vectors = [
        vector("pos-rsa-100", "RSA-100 with its published p", n100, p100, "RSA-100", True),
        vector("pos-rsa-896", "RSA-896 with its published p", n896, p896, "RSA-896", True),
        vector(
            "pos-rsa-270",
            "RSA-270 with its published p",
            int(r270["n"]),
            int(r270["p"]),
            "RSA-270",
            True,
        ),
        vector("pos-rsa-896-q", "RSA-896 with q given as p", n896, int(r896["q"]), "RSA-896", True),
        vector(
            "pos-small-not-challenge",
            "15 = 3 * 5 is valid but not a challenge",
            15,
            3,
            NOT_LABEL,
            True,
        ),
        vector("neg-wrong-p", "RSA-100 with p + 2", n100, p100 + 2, "RSA-100", False),
        vector(
            "neg-rsa-896-mutated",
            "RSA-896 with one digit changed, true p",
            mutate(n896),
            p896,
            NOT_LABEL,
            False,
        ),
        vector(
            "neg-ladder-mutated",
            "ladder rung 5 with one digit changed, p = 65537",
            mutated_ladder,
            65537,
            NOT_LABEL,
            False,
        ),
        vector("neg-p-one", "RSA-100 with p = 1", n100, 1, "RSA-100", False),
        vector("neg-p-equals-n", "RSA-100 with p = N", n100, n100, "RSA-100", False),
        vector("neg-p-zero", "RSA-100 with p = 0", n100, 0, "RSA-100", False),
        vector(
            "neg-composite-p", "105 = 15 * 7 where p = 15 is composite", 105, 15, NOT_LABEL, False
        ),
        vector("neg-ladder-wrong-p", "ladder rung 5 with p = 3", rung5_n, 3, rung5_label, False),
    ]
    invalid = [
        {"id": "invalid-letters", "n": "12a", "p": "3", "error": "invalid_input"},
        {"id": "invalid-empty-p", "n": "15", "p": "", "error": "invalid_input"},
        {"id": "invalid-sign", "n": "-15", "p": "3", "error": "invalid_input"},
        {"id": "invalid-space", "n": "15 ", "p": "3", "error": "invalid_input"},
        {"id": "invalid-too-long", "n": "1" * 2001, "p": "3", "error": "invalid_input"},
    ]
    return {
        "note": "Parity vectors for the Python and JavaScript verifiers; big integers are strings.",
        "labels": {
            "canonical": "RSA-<k>",
            "ladder": "Show Me the Primes ladder, rung <k>",
            "other": NOT_LABEL,
        },
        "max_digits": 2000,
        "vectors": vectors,
        "invalid": invalid,
    }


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
    parser = argparse.ArgumentParser(description="Build data/test-vectors.json.")
    parser.add_argument("--out", type=Path, default=ROOT / "data" / "test-vectors.json")
    args = parser.parse_args(argv)
    document = build()
    args.out.write_text(json.dumps(document, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(document['vectors'])} vectors and {len(document['invalid'])} invalid inputs")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
