# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Command line interface: ``python -m twoprimes verify N p``.

Purpose
-------
Check a claimed factorization of N by p from the terminal and print what N is. A number
that is neither a canonical RSA challenge number nor a ladder rung is flagged in capitals.

Inputs
------
The subcommand ``verify``, then N and p as decimal digits; optional ``--json``.

Outputs
-------
Text (or JSON) on standard output. Exit status 0 when the factorization holds, 1 when it
does not, 2 for invalid input.

How to run
----------
``uv run python -m twoprimes verify N p``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import argparse
import json
import sys

from twoprimes.verify import LABEL_NOT, InvalidInputError, VerifyResult, verify


def format_text(n_text: str, p_text: str, result: VerifyResult) -> str:
    """Render a result as human-readable text.

    Parameters
    ----------
    n_text : str
        The N as typed.
    p_text : str
        The p as typed.
    result : VerifyResult
        The verification result.

    Returns
    -------
    str
        Multi-line text.
    """
    lines = []
    if result.label == LABEL_NOT:
        lines.append(f"!!! {LABEL_NOT} !!!")
    else:
        lines.append(f"Label: {result.label}")
    lines.append(f"N has {len(n_text)} digits; p has {len(p_text)} digits.")
    if result.primality is None:
        lines.append("p is not a proper divisor of N: no cofactor formed.")
    else:
        lines.append(f"q = N / p has {len(str(result.q))} digits.")
        lines.append(f"p: {result.primality[0].label}")
        lines.append(f"q: {result.primality[1].label}")
    if result.ok:
        lines.append("RESULT: OK. N = p * q with p and q probable primes (not a proof).")
    else:
        lines.append("RESULT: NOT OK. The claimed factorization does not hold.")
    return "\n".join(lines)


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
    parser = argparse.ArgumentParser(prog="python -m twoprimes", description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    verify_parser = sub.add_parser("verify", help="verify N = p * q")
    verify_parser.add_argument("n", help="N as decimal digits")
    verify_parser.add_argument("p", help="claimed factor p as decimal digits")
    verify_parser.add_argument("--json", action="store_true", help="print JSON")
    args = parser.parse_args(argv)
    try:
        result = verify(args.n, args.p)
    except InvalidInputError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    if args.json:
        print(json.dumps(result.to_dict(), indent=2))
    else:
        print(format_text(args.n, args.p, result))
    return 0 if result.ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
