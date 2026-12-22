# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Crossover table for the 2026 asymptotic claims on factoring and elliptic-curve logarithms.

Purpose
-------
For each claimed result, say whether it states an explicit constant or threshold, publish the
inverted threshold per row (naming the form, the size ``b`` and the generic ``2^128``
reference, always with lower-order terms set to zero), and prove that no claimed win is made
at a deployed size (at most 521 bits) without a warning. The hidden constant ``c`` is never an
axis of any figure: thresholds live in tables only.

Inputs
------
Constants and thresholds quoted from sources, each with its identifier in
``data/sources.lock.json``. The inversion is recomputed here from the stated forms.

Outputs
-------
A dictionary (``build_part``) written as ``output/parts/crossover.json``, plus the pure
functions ``wins`` and ``unwarned_wins`` used by the tests and by the results guard.

How to run
----------
``uv run python -m twoprimes.crossover`` writes ``output/parts/crossover.json``.

Status
------
Registered: forms, deployed sizes and the generic reference are fixed in the project plan
before this module ran. Every threshold is conditional on the stated form with lower-order
terms set to zero, so it is an order-of-magnitude statement, not a proof of safety.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import math
import sys
from pathlib import Path
from typing import Any

from twoprimes.scale import GNFS_C, sig

ROOT = Path(__file__).resolve().parent.parent.parent
PART_PATH = ROOT / "output" / "parts" / "crossover.json"

DEPLOYED_SIZES = (256, 384, 521)
DEPLOYED_MAX_BITS = 521
REFERENCE_BITS = 256
GENERIC_REFERENCE = "2^128 at b = 256 (Pollard rho, 2^(b/2))"
LOWER_ORDER = "lower-order terms set to zero"
WARNING_DEPLOYED = (
    "asymptotic only: no effect at deployed sizes (at most 521 bits); the form is not a "
    "statement about P-256, P-384, P-521, secp256k1 or Ed25519"
)
LOG_BASES = ("log2", "ln")

GOOGLE_CONSTANT = 105.0
IC_ECDLP_THRESHOLDS = {"v2": 6.292e7, "v1": 5e11}
MENEZES_LOG2_B = 2.0**17
TAXONOMY_UNDETERMINED = "no win can be claimed: no explicit constant"


def inner_log(b: float, base: str) -> float:
    """Return ``log b`` in the requested base.

    Parameters
    ----------
    b : float
        Bit length of the field, positive.
    base : {"log2", "ln"}
        Logarithm used inside the stated form.

    Returns
    -------
    float
        ``log2(b)`` or ``ln(b)``.
    """
    return math.log2(b) if base == "log2" else math.log(b)


def exponent_shape(form: str, b: float, base: str) -> float:
    """Evaluate the shape of the exponent with the hidden constant set to one.

    Parameters
    ----------
    form : {"zhejiang", "bochum"}
        ``zhejiang``: ``b / sqrt(log log b)``; ``bochum``: ``b / (log b)^(1/4)``.
    b : float
        Bit length of the field.
    base : {"log2", "ln"}
        Logarithm used inside the form.

    Returns
    -------
    float
        The exponent (in bits, base-2 exponent) for ``c = 1``.

    Raises
    ------
    ValueError
        If the form is unknown.
    """
    if form == "zhejiang":
        return b / math.sqrt(inner_log(inner_log(b, base), base))
    if form == "bochum":
        return float(b / inner_log(b, base) ** 0.25)
    raise ValueError(f"unknown form: {form}")


def threshold_c(form: str, b: float, base: str) -> float:
    """Invert the form: the largest constant for which the claim beats ``2^(b/2)``.

    The claim ``2^(c * shape(b))`` beats the generic ``2^(b/2)`` if and only if
    ``c < (b / 2) / shape(b)``.

    Parameters
    ----------
    form : {"zhejiang", "bochum"}
        The stated form.
    b : float
        Bit length of the field.
    base : {"log2", "ln"}
        Logarithm used inside the form.

    Returns
    -------
    float
        The strict upper bound on ``c``; lower-order terms are zero.
    """
    return (b / 2.0) / exponent_shape(form, b, base)


def wins(form: str, c: float, b: float, base: str) -> bool:
    """Tell whether ``2^(c * shape(b))`` is below the generic ``2^(b/2)``.

    Parameters
    ----------
    form : {"zhejiang", "bochum"}
        The stated form.
    c : float
        A hypothetical constant (the sources give none).
    b : float
        Bit length of the field.
    base : {"log2", "ln"}
        Logarithm used inside the form.

    Returns
    -------
    bool
        ``True`` if the hypothetical constant would beat the generic reference at ``b``.
    """
    return c * exponent_shape(form, b, base) < b / 2.0


def google_work(bits: int) -> dict[str, float]:
    """Work exponents for factoring ``N = 2^bits`` under the two stated constants.

    Parameters
    ----------
    bits : int
        Bit length of the modulus.

    Returns
    -------
    dict
        Natural-log exponent of ``L_N[1/3, c]`` for ``c = 105`` (Google) and for the GNFS
        constant, with lower-order terms zero, and the same in base-2 bits.
    """
    ln_n = bits * math.log(2.0)
    shape = ln_n ** (1.0 / 3.0) * math.log(ln_n) ** (2.0 / 3.0)
    return {
        "google_ln": sig(GOOGLE_CONSTANT * shape),
        "gnfs_ln": sig(GNFS_C * shape),
        "google_bits": sig(GOOGLE_CONSTANT * shape / math.log(2.0)),
        "gnfs_bits": sig(GNFS_C * shape / math.log(2.0)),
    }


def _thresholds(form: str, label: str) -> list[dict[str, Any]]:
    """Build the per-size, per-base threshold records of one row.

    Parameters
    ----------
    form : str
        ``zhejiang`` or ``bochum``.
    label : str
        Human-readable name of the form.

    Returns
    -------
    list of dict
        One record per deployed size and logarithm base.
    """
    out: list[dict[str, Any]] = []
    for b in DEPLOYED_SIZES:
        for base in LOG_BASES:
            out.append(
                {
                    "form": label,
                    "b_bits": b,
                    "log_base": base,
                    "generic_reference": f"2^{b // 2} (2^(b/2))",
                    "c_below": sig(threshold_c(form, b, base)),
                    "qualifier": LOWER_ORDER,
                }
            )
    return out


def _deployed_checks(
    row_id: str, explicit: str, threshold_log2_b: float | None
) -> list[dict[str, Any]]:
    """Build the deployed-size win checks of one row.

    Parameters
    ----------
    row_id : str
        Row identifier.
    explicit : str
        ``yes``, ``no`` or ``labelled``.
    threshold_log2_b : float or None
        Required ``log2 b`` for the claim to bite, if the row states one.

    Returns
    -------
    list of dict
        One record per deployed size with ``claimed_win`` (always a bool) and a warning.
    """
    out: list[dict[str, Any]] = []
    for b in DEPLOYED_SIZES:
        if threshold_log2_b is not None:
            status = f"threshold not met: log2(b) = {math.log2(b):.2f} < {threshold_log2_b:.4g}"
        elif row_id == "google-cogentic":
            status = "constant 105 is above the GNFS constant: no win at any size"
        else:
            status = TAXONOMY_UNDETERMINED
        out.append(
            {
                "row": row_id,
                "b_bits": b,
                "explicit": explicit,
                "claimed_win": False,
                "status": status,
                "warning": WARNING_DEPLOYED,
            }
        )
    return out


def build_rows() -> list[dict[str, Any]]:
    """Build the table: one row per claimed result.

    Returns
    -------
    list of dict
        Rows for Google, the index-calculus author, Bochum (via Menezes), Zhejiang and
        OpenAI, each with the answer to "explicit constant or threshold?", the form, the
        threshold when it exists and the identifiers of its sources.
    """
    kaa_log10 = {k: sig(v * math.log10(2.0)) for k, v in IC_ECDLP_THRESHOLDS.items()}
    menezes_log10 = sig(MENEZES_LOG2_B * math.log10(2.0))
    return [
        {
            "id": "google-cogentic",
            "result": "Google, unconditional integer factorization",
            "problem": "factoring",
            "explicit": "yes",
            "form": "L_N[1/3, 105], Las Vegas, unconditional",
            "constant": GOOGLE_CONSTANT,
            "gnfs_constant": sig(GNFS_C),
            "work_at_2048_bits": google_work(2048),
            "reading": (
                "constant is explicit and about 55 times the GNFS constant; at 2048 bits the "
                "work exponent is about e^4424 against about e^81: impractical"
            ),
            "source_ids": ["cogentic-factoring-105"],
            "conditional_on": None,
            "deployed_checks": _deployed_checks("google-cogentic", "yes", None),
        },
        {
            "id": "ic-ecdlp",
            "result": "An independent author, Semaev index calculus on elliptic curves",
            "problem": "elliptic-curve discrete logarithm",
            "explicit": "yes",
            "form": "p^(2/m + o(1)); stated crossover on log2 log2 p",
            "threshold_log2_log2_p": IC_ECDLP_THRESHOLDS,
            "threshold_log10_b_required": kaa_log10,
            "reading": (
                "the claim bites only when log2(b) >= 6.292e7 (v2), i.e. b above 2^62920000; "
                "the author labels the work unverified (Lean proof with a deliberate sorry)"
            ),
            "source_ids": [
                "ic-ecdlp-crossover-v2",
                "ic-ecdlp-crossover-v1",
                "ic-ecdlp-lean-sorry",
                "isogeny-pr4672-unverified",
            ],
            "conditional_on": None,
            "deployed_checks": _deployed_checks("ic-ecdlp", "yes", IC_ECDLP_THRESHOLDS["v2"]),
        },
        {
            "id": "bochum-via-menezes",
            "result": "Bochum / MPI-SP, subexponential elliptic-curve discrete logarithm",
            "problem": "elliptic-curve discrete logarithm",
            "explicit": "labelled",
            "label": "threshold stated by a third party (comment by Menezes), not by the authors",
            "form": "2^(c b / (log b)^(1/4))",
            "threshold_log2_b": MENEZES_LOG2_B,
            "threshold_log10_b_required": menezes_log10,
            "thresholds": _thresholds("bochum", "b / (log b)^(1/4)"),
            "reading": (
                "reading of the Menezes comment: bitlength b about 2^(2^17); the paper's own "
                "phrase ('networks of size at least 2^(2^17)') is ambiguous; the authors write "
                "that it says nothing about P-256 or Ed25519"
            ),
            "source_ids": [
                "bochum-complexity",
                "bochum-limitation-threshold",
                "menezes-bochum-bitlength",
                "bochum-no-concrete-impact",
            ],
            "conditional_on": "OpenAI exponential-time-hypothesis claim (unrefereed)",
            "deployed_checks": _deployed_checks("bochum-via-menezes", "labelled", MENEZES_LOG2_B),
        },
        {
            "id": "zhejiang",
            "result": "Zhejiang, deterministic subexponential elliptic-curve discrete logarithm",
            "problem": "elliptic-curve discrete logarithm",
            "explicit": "no",
            "form": "2^(c b / sqrt(log log b)) time; space 2^(c' b / (log b)^(1/4))",
            "thresholds": _thresholds("zhejiang", "b / sqrt(log log b)"),
            "reading": (
                "no constant and no crossover in bits; the table gives the inverted threshold "
                "any future constant would have to meet, not a result of the paper"
            ),
            "source_ids": [
                "zhejiang-no-explicit-constant",
                "zhejiang-abstract",
                "zhejiang-conditional-openai",
            ],
            "conditional_on": "OpenAI exponential-time-hypothesis claim (unrefereed)",
            "deployed_checks": _deployed_checks("zhejiang", "no", None),
        },
        {
            "id": "openai-eth",
            "result": "OpenAI, claimed refutation of the exponential time hypothesis",
            "problem": "counting k-SAT (no elliptic-curve claim of its own)",
            "explicit": "no",
            "form": "(n+m)^(O_k(1)) 2^(n / (log n)^(1/2 + o(1)))",
            "reading": (
                "no explicit constant; a third-party analysis (Dias and Lima) finds a gain "
                "only for n about 10^32 with C = 2, for the SAT problem, not for any curve"
            ),
            "source_ids": ["openai-eth-abstract", "dias-lima-n-1e32", "szeider-thresholds"],
            "conditional_on": None,
            "deployed_checks": _deployed_checks("openai-eth", "no", None),
        },
    ]


def build_part() -> dict[str, Any]:
    """Compute the whole ``crossover`` part deterministically.

    Returns
    -------
    dict
        The table rows, the deployed sizes, the generic reference and the qualifiers.
    """
    return {
        "deployed_sizes_bits": list(DEPLOYED_SIZES),
        "generic_reference": GENERIC_REFERENCE,
        "qualifier": LOWER_ORDER,
        "figure_rule": "the hidden constant c is never an axis; thresholds appear in tables only",
        "rows": build_rows(),
    }


def unwarned_wins(obj: Any, path: str = "$") -> list[str]:
    """List every claimed win at a deployed size that has no warning, in any JSON-like object.

    A record with ``b_bits`` at most 521 and a ``claimed_win`` that is true, or not a boolean,
    must carry a non-empty ``warning`` string; otherwise it is reported.

    Parameters
    ----------
    obj : object
        Parsed JSON, for example the content of ``output/results.json``.
    path : str, default "$"
        Location prefix used in the messages.

    Returns
    -------
    list of str
        One message per violation; empty when the object is clean.
    """
    found: list[str] = []
    if isinstance(obj, dict):
        b = obj.get("b_bits")
        if isinstance(b, int | float) and b <= DEPLOYED_MAX_BITS and "claimed_win" in obj:
            win = obj["claimed_win"]
            warning = obj.get("warning")
            if win is not False and not (isinstance(warning, str) and warning.strip()):
                found.append(f"{path}: win claimed at {b} bits without a warning")
        for key, value in obj.items():
            found.extend(unwarned_wins(value, f"{path}.{key}"))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            found.extend(unwarned_wins(item, f"{path}[{i}]"))
    return found


def write_part(path: Path = PART_PATH) -> Path:
    """Write the part file (sorted keys, two-space indent, trailing newline).

    Parameters
    ----------
    path : pathlib.Path, default ``output/parts/crossover.json``
        Destination.

    Returns
    -------
    pathlib.Path
        The path written.
    """
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(build_part(), indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    path.write_text(text, encoding="utf-8")
    return path


def main() -> int:
    """Command-line entry point: write the part and print its path.

    Returns
    -------
    int
        Process exit status (0).
    """
    sys.stdout.write(f"{write_part()}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
