# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Verify a claimed factorization N = p * q and label the number N honestly.

Purpose
-------
Given N and a claimed factor p, divide, complete q, check that p and q are probable primes
and say what N is: a canonical RSA challenge number, a rung of the Show Me the Primes
ladder, or neither. The three labels are mutually exclusive. Primality is probable-prime
evidence (BPSW + 64-base Miller-Rabin), never a proof.

Inputs
------
Decimal strings of N and p (digits only, at most 2000 digits each). The challenge and ladder
tables are read from the ``data/`` directory of the repository, located relative to this file.

Outputs
-------
A ``VerifyResult``; the command line prints it as text or JSON.

How to run
----------
``uv run python -m twoprimes verify N p``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

from twoprimes.primality import PrimalityResult, check

MAX_DIGITS = 2000
LABEL_NOT = "NOT an RSA challenge number / NOT a ladder rung"
DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"


class InvalidInputError(ValueError):
    """Raised when an input is not a plain decimal number of acceptable size."""


@dataclass(frozen=True)
class VerifyResult:
    """Outcome of verifying a claimed factorization.

    Attributes
    ----------
    ok : bool
        ``True`` only if 1 < p < N, p divides N, and both p and N / p are probable primes.
    q : int or None
        The cofactor N / p when p divides N and 1 < p < N, otherwise ``None``.
    label : str
        What N is: ``RSA-<k>``, ``Show Me the Primes ladder, rung <k>`` or the NOT label.
    primality : tuple of PrimalityResult or None
        The checks of p and of q, or ``None`` when no cofactor was formed.
    """

    ok: bool
    q: int | None
    label: str
    primality: tuple[PrimalityResult, PrimalityResult] | None

    def to_dict(self) -> dict[str, Any]:
        """Convert to a JSON-ready dictionary (big integers as decimal strings).

        Returns
        -------
        dict
            The fields ``ok``, ``q``, ``label`` and ``primality``.
        """
        primality: dict[str, dict[str, Any]] | None = None
        if self.primality is not None:
            primality = {
                name: {
                    "probable_prime": result.probable_prime,
                    "layers": list(result.layers),
                    "label": result.label,
                }
                for name, result in zip(("p", "q"), self.primality, strict=True)
            }
        return {
            "ok": self.ok,
            "q": None if self.q is None else str(self.q),
            "label": self.label,
            "primality": primality,
        }


@lru_cache(maxsize=1)
def _labels() -> dict[int, str]:
    """Load the canonical challenge numbers and the ladder rungs from ``data/``.

    Returns
    -------
    dict
        Map from N to its label.
    """
    labels: dict[int, str] = {}
    challenges = json.loads((DATA_DIR / "challenges.json").read_text(encoding="utf-8"))
    for entry in challenges["challenges"]:
        labels[int(entry["n"])] = str(entry["name"])
    ladder = json.loads((DATA_DIR / "challenge-ladder.json").read_text(encoding="utf-8"))
    for rung in ladder["rungs"]:
        n = int(rung["n"])
        if n in labels:
            raise RuntimeError("a ladder rung coincides with a challenge number")
        labels[n] = f"Show Me the Primes ladder, rung {rung['rung']}"
    return labels


def parse_number(text: str, what: str) -> int:
    """Parse a decimal string, rejecting anything that is not plain digits.

    Parameters
    ----------
    text : str
        The input text.
    what : str
        Name of the input, used in the error message.

    Returns
    -------
    int
        The parsed value.

    Raises
    ------
    InvalidInputError
        If the text is empty, has a non-digit character or exceeds ``MAX_DIGITS``.
    """
    if not text or not (text.isascii() and text.isdigit()):
        raise InvalidInputError(f"{what} must contain only the digits 0-9")
    if len(text) > MAX_DIGITS:
        raise InvalidInputError(f"{what} has more than {MAX_DIGITS} digits")
    return int(text)


def label_for(n: int) -> str:
    """Return the exclusive label of N.

    Parameters
    ----------
    n : int
        The modulus.

    Returns
    -------
    str
        ``RSA-<k>``, ``Show Me the Primes ladder, rung <k>`` or ``LABEL_NOT``.
    """
    return _labels().get(n, LABEL_NOT)


def verify(n_text: str, p_text: str) -> VerifyResult:
    """Verify that p divides N and that p and N / p are probable primes.

    Parameters
    ----------
    n_text : str
        Decimal digits of N.
    p_text : str
        Decimal digits of the claimed factor p.

    Returns
    -------
    VerifyResult
        The verdict, the cofactor, the label of N and the primality checks.

    Raises
    ------
    InvalidInputError
        If either input is not plain digits or is longer than ``MAX_DIGITS``.
    """
    n = parse_number(n_text, "N")
    p = parse_number(p_text, "p")
    label = label_for(n)
    if p < 2 or p >= n or n % p != 0:
        return VerifyResult(False, None, label, None)
    q = n // p
    primality = (check(p), check(q))
    ok = primality[0].probable_prime and primality[1].probable_prime
    return VerifyResult(ok, q, label, primality)
