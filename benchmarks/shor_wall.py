# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Measure where the classical state-vector simulation of Shor's algorithm stops (informational).

Purpose
-------
Show why "just simulate it" does not scale. For N = 15 and base a = 7 the script simulates the
whole circuit on a dense state vector (``2^(t+4)`` amplitudes, ``t`` counting qubits and 4 work
qubits, 16 bytes per amplitude), as a general-purpose simulator does: the amplitudes of
``sum_x |x>|a^x mod N>`` are written out and the counting register is Fourier-transformed
with a radix-2 FFT per work-register value. Each ``t`` runs in its own process, so the peak
resident memory is measured per point (``ru_maxrss``). The sweep stops at the first point that
exceeds the time cap, or whose dense state would exceed the memory cap (about 2 GB), and the
record says which. The code is pure Python and a compiled simulator is faster by a constant
factor; the memory doubles with every added qubit regardless of the implementation.

Correctness is checked against the exact closed-form law of the counting register for every
size where that is cheap, and the project's own ``twoprimes.quantum.simulate`` is timed for
reference. Times depend on the machine: the output is informational, not sealed, and asserted
by no test.

Inputs
------
Optional ``--time-cap`` (seconds per point), ``--memory-cap`` (bytes) and ``--out``.

Outputs
-------
``benchmarks/results/shor_wall.json`` and a line per point on standard output.

How to run
----------
``uv run python benchmarks/shor_wall.py``  (about five minutes with the default caps)

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import argparse
import cmath
import json
import math
import platform
import resource
import subprocess
import sys
import time
from array import array
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes import quantum  # noqa: E402

N, BASE, WORK_QUBITS = 15, 7, 4
BYTES_PER_AMPLITUDE = 16
DEFAULT_TIME_CAP = 120.0
DEFAULT_MEMORY_CAP = 2 * 10**9
FIRST_T, LAST_T = 4, 26
CHECK_UP_TO = 12  # compare with the closed-form law while it is cheap


def peak_rss_bytes() -> int:
    """Return the peak resident set size of this process in bytes.

    Returns
    -------
    int
        ``ru_maxrss`` normalised (bytes on macOS, kibibytes elsewhere).
    """
    value = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    return value if sys.platform == "darwin" else value * 1024


def fft(column: list[complex], twiddle: list[complex]) -> list[complex]:
    """Fourier-transform a column in place with an iterative radix-2 FFT.

    Parameters
    ----------
    column : list of complex
        Amplitudes; the length is a power of two.
    twiddle : list of complex
        ``exp(-2 pi i j / len)`` for ``j`` below ``len / 2``.

    Returns
    -------
    list of complex
        The transformed column (the same list).
    """
    size = len(column)
    j = 0
    for i in range(1, size):
        bit = size >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            column[i], column[j] = column[j], column[i]
    length = 2
    while length <= size:
        half, step = length // 2, size // length
        for start in range(0, size, length):
            for k in range(half):
                u, v = column[start + k], column[start + k + half] * twiddle[k * step]
                column[start + k], column[start + k + half] = u + v, u - v
        length *= 2
    return column


def simulate_dense(t: int) -> tuple[list[float], int]:
    """Run the order-finding circuit on a dense state vector.

    Parameters
    ----------
    t : int
        Counting qubits.

    Returns
    -------
    tuple
        The probability of every counting outcome and the number of amplitudes held.
    """
    q, work = 2**t, 2**WORK_QUBITS
    re = array("d", bytes(8 * q * work))
    im = array("d", bytes(8 * q * work))
    amplitude = 1.0 / math.sqrt(q)
    for x in range(q):
        re[x * work + pow(BASE, x, N)] = amplitude
    twiddle = [cmath.exp(-2j * math.pi * j / q) for j in range(q // 2)]
    probs = [0.0] * q
    for v in range(work):
        column = [complex(a, b) for a, b in zip(re[v::work], im[v::work], strict=True)]
        for k, amp in enumerate(fft(column, twiddle)):
            probs[k] += abs(amp) ** 2 / q
    return probs, q * work


def closed_form(t: int) -> list[float]:
    """Return the exact counting-register law for period 4 (``N = 15``, ``a = 7``).

    Parameters
    ----------
    t : int
        Counting qubits (at least 2).

    Returns
    -------
    list of float
        ``1/4`` at each multiple of ``2^t / 4`` and ``0`` elsewhere.
    """
    q = 2**t
    return [0.25 if k % (q // 4) == 0 else 0.0 for k in range(q)]


def child(t: int) -> int:
    """Simulate one size and print one JSON line (used by the parent in its own process).

    Parameters
    ----------
    t : int
        Counting qubits.

    Returns
    -------
    int
        Exit status (0).
    """
    start = time.perf_counter()
    probs, amplitudes = simulate_dense(t)
    seconds = time.perf_counter() - start
    record: dict[str, Any] = {
        "counting_qubits": t,
        "state_vector_qubits": t + WORK_QUBITS,
        "amplitudes": amplitudes,
        "dense_state_bytes": amplitudes * BYTES_PER_AMPLITUDE,
        "seconds": seconds,
        "peak_rss_bytes": peak_rss_bytes(),
        "matches_closed_form": None,
    }
    if t <= CHECK_UP_TO:
        law = closed_form(t)
        record["matches_closed_form"] = (
            max(abs(a - b) for a, b in zip(probs, law, strict=True)) < 1e-9
        )
    sys.stdout.write(json.dumps(record) + "\n")
    return 0


def sweep(time_cap: float, memory_cap: int) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Run increasing sizes until a cap is hit.

    Parameters
    ----------
    time_cap : float
        Seconds allowed per point.
    memory_cap : int
        Bytes the dense state may take.

    Returns
    -------
    tuple
        The measured points and a record of why and where the sweep stopped.
    """
    points: list[dict[str, Any]] = []
    for t in range(FIRST_T, LAST_T + 1):
        predicted = 2 ** (t + WORK_QUBITS) * BYTES_PER_AMPLITUDE
        if predicted > memory_cap:
            return points, {
                "reason": "memory cap",
                "at_counting_qubits": t,
                "predicted_bytes": predicted,
            }
        try:
            done = subprocess.run(
                [sys.executable, str(Path(__file__).resolve()), "--child", str(t)],
                capture_output=True,
                text=True,
                check=True,
                timeout=time_cap,
            )
        except subprocess.TimeoutExpired:
            return points, {"reason": "time cap", "at_counting_qubits": t, "cap_seconds": time_cap}
        point = json.loads(done.stdout.splitlines()[-1])
        points.append(point)
        sys.stdout.write(
            f"t={t}: {point['seconds']:.2f} s, peak {point['peak_rss_bytes'] / 1e6:.0f} MB\n"
        )
        sys.stdout.flush()
    return points, {"reason": "last size reached", "at_counting_qubits": LAST_T}


def reference_timings() -> dict[str, float]:
    """Time the project's own explicit-sum simulation for N = 15 and N = 21.

    Returns
    -------
    dict
        Seconds for ``quantum.simulate(15, 7)`` and ``quantum.simulate(21, 2)``.
    """
    out = {}
    for n, a in ((15, 7), (21, 2)):
        start = time.perf_counter()
        quantum.simulate(n, a)
        out[f"simulate_{n}_base_{a}_seconds"] = time.perf_counter() - start
    return out


def main(argv: list[str] | None = None) -> int:
    """Run the sweep (or one child point) and write the result file.

    Parameters
    ----------
    argv : list of str, optional
        Command-line arguments; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        Process exit status (0).
    """
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0] if __doc__ else "")
    parser.add_argument("--child", type=int, help="internal: simulate one size and print it")
    parser.add_argument("--time-cap", type=float, default=DEFAULT_TIME_CAP)
    parser.add_argument("--memory-cap", type=int, default=DEFAULT_MEMORY_CAP)
    parser.add_argument(
        "--out", type=Path, default=ROOT / "benchmarks" / "results" / "shor_wall.json"
    )
    args = parser.parse_args(argv)
    if args.child is not None:
        return child(args.child)
    points, stop = sweep(args.time_cap, args.memory_cap)
    rsa_qubits = 3 * 2048  # textbook order finding: 2n counting + n work qubits
    result = {
        "benchmark": "shor-simulation-wall",
        "informational": "machine dependent; not sealed; asserted by no test",
        "machine": f"{platform.machine()}, {platform.system()}",
        "python": platform.python_version(),
        "method": (
            "dense state vector of 2^(t+4) complex amplitudes (N = 15, a = 7), pure Python, "
            "one process per size, peak resident memory from ru_maxrss"
        ),
        "time_cap_seconds": args.time_cap,
        "memory_cap_bytes": args.memory_cap,
        "points": points,
        "stopped": stop,
        "project_simulator": reference_timings(),
        "rsa_2048_for_scale": {
            "state_vector_qubits_textbook": rsa_qubits,
            "dense_state_bytes_log10": rsa_qubits * math.log10(2) + math.log10(BYTES_PER_AMPLITUDE),
            "reading": "the dense state would take 10^(dense_state_bytes_log10) bytes",
        },
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    sys.stdout.write(f"{args.out}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
