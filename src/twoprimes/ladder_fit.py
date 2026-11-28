# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Pre-registered analysis of the measured factoring ladder (amendment A1).

Purpose
-------
Fit the five candidate scaling laws of amendment A1 of ``PREREGISTRATION.md`` to measured
CADO-NFS CPU times, compare them by AIC (check C2), and run the out-of-sample check C1:
fit the fixed-constant GNFS law on sizes up to 95 digits and test whether the median at 100
digits falls inside the pre-registered band. Pure Python, no third-party dependency, so the
analysis code was fixed before any measurement existed.

Inputs
------
A list of ``Run`` records (bits, digits, CPU seconds, censored flag).

Outputs
-------
Plain dictionaries: per-model parameters, residual sum of squares, AIC and delta-AIC; and
the C1 prediction band with its outcome label ("consistent" or "inconsistent").

How to run
----------
Imported by the ladder results builder; tested by ``tests/test_ladder_fit.py``.

Status
------
Registered (amendment A1, 2026-11-28), written before any instance was run.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import math
import statistics
from collections.abc import Callable, Sequence
from dataclasses import dataclass

from twoprimes.scale import GNFS_C, ln_l

HOLDOUT_DIGITS = 100
BAND_SIGMAS = 2.0


@dataclass(frozen=True)
class Run:
    """One measured factorization.

    Attributes
    ----------
    bits : int
        Bit length of N.
    digits : int
        Decimal digits of N.
    cpu_seconds : float
        Total CPU time reported by CADO-NFS for the whole factorization.
    censored : bool
        True when the run hit the time cap or failed; excluded from fits.
    """

    bits: int
    digits: int
    cpu_seconds: float
    censored: bool = False


def _x(bits: float) -> float:
    """Return ``ln N`` for a modulus of ``bits`` bits."""
    return bits * math.log(2.0)


def _gnfs_shape(bits: float) -> float:
    """Return ``(ln N)^(1/3) (ln ln N)^(2/3)``, the L[1/3] exponent without its constant."""
    x = _x(bits)
    return float(x ** (1.0 / 3.0) * math.log(x) ** (2.0 / 3.0))


def _qs_shape(bits: float) -> float:
    """Return ``(ln N)^(1/2) (ln ln N)^(1/2)``, the L[1/2] exponent without its constant."""
    x = _x(bits)
    return math.sqrt(x * math.log(x))


#: Two-parameter models: name -> regressor g(bits); fit is ln T = a + c * g(bits).
LINEAR_MODELS: dict[str, Callable[[float], float]] = {
    "gnfs_free_c": _gnfs_shape,
    "qs_free_c": _qs_shape,
    "exp_in_bits": float,
    "power_in_bits": math.log,
}


def _aic(rss: float, n: int, params: int) -> float:
    """Gaussian AIC: ``n ln(RSS/n) + 2 (params + 1)``, the +1 being the error variance."""
    return n * math.log(rss / n) + 2 * (params + 1)


def fit_fixed_gnfs(runs: Sequence[Run]) -> dict[str, float]:
    """Fit ``ln T = a + ln L[1/3, (64/9)^(1/3)]`` (one free parameter).

    Parameters
    ----------
    runs : sequence of Run
        Uncensored runs.

    Returns
    -------
    dict
        ``a``, ``rss``, ``s`` (residual standard deviation, n - 1 degrees of freedom), ``n``.
    """
    ys = [math.log(r.cpu_seconds) - ln_l(r.bits) for r in runs]
    a = statistics.fmean(ys)
    rss = sum((y - a) ** 2 for y in ys)
    s = math.sqrt(rss / (len(ys) - 1)) if len(ys) > 1 else float("nan")
    return {"a": a, "rss": rss, "s": s, "n": float(len(ys))}


def fit_linear(runs: Sequence[Run], g: Callable[[float], float]) -> dict[str, float]:
    """Least-squares fit of ``ln T = a + c g(bits)``.

    Parameters
    ----------
    runs : sequence of Run
        Uncensored runs, at least three with two distinct sizes.
    g : callable
        Regressor as a function of bit length.

    Returns
    -------
    dict
        ``a``, ``c``, ``rss``, ``n``.
    """
    xs = [g(r.bits) for r in runs]
    ys = [math.log(r.cpu_seconds) for r in runs]
    mx, my = statistics.fmean(xs), statistics.fmean(ys)
    sxx = sum((x - mx) ** 2 for x in xs)
    if sxx == 0:
        raise ValueError("need at least two distinct sizes")
    c = sum((x - mx) * (y - my) for x, y in zip(xs, ys, strict=True)) / sxx
    a = my - c * mx
    rss = sum((y - a - c * x) ** 2 for x, y in zip(xs, ys, strict=True))
    return {"a": a, "c": c, "rss": rss, "n": float(len(ys))}


def compare_models(runs: Sequence[Run]) -> dict[str, dict[str, float]]:
    """Check C2: fit all five models on every uncensored run and rank them by AIC.

    Parameters
    ----------
    runs : sequence of Run
        All runs; censored ones are dropped here.

    Returns
    -------
    dict
        Model name -> fit dictionary extended with ``aic`` and ``delta_aic``.
    """
    ok = [r for r in runs if not r.censored]
    fits: dict[str, dict[str, float]] = {"gnfs_fixed_c": fit_fixed_gnfs(ok)}
    fits["gnfs_fixed_c"]["aic"] = _aic(fits["gnfs_fixed_c"]["rss"], len(ok), 1)
    for name, g in LINEAR_MODELS.items():
        f = fit_linear(ok, g)
        f["aic"] = _aic(f["rss"], len(ok), 2)
        fits[name] = f
    best = min(f["aic"] for f in fits.values())
    for f in fits.values():
        f["delta_aic"] = f["aic"] - best
    fits["gnfs_fixed_c"]["c"] = GNFS_C
    return fits


def holdout_check(runs: Sequence[Run], holdout_digits: int = HOLDOUT_DIGITS) -> dict[str, object]:
    """Check C1: out-of-sample prediction of the median CPU time at ``holdout_digits``.

    The fixed-constant GNFS law is fitted on uncensored runs below ``holdout_digits``; the
    band is ``exp(yhat +/- 2 s)`` where ``yhat = a + ln L(mean bits of the holdout runs)``.

    Parameters
    ----------
    runs : sequence of Run
        All runs.
    holdout_digits : int
        Size held out of the fit.

    Returns
    -------
    dict
        Fit, band (seconds), observed median (seconds, censored runs counted as their cap)
        and ``outcome`` ("consistent", "inconsistent" or "untested" when no holdout run).
    """
    train = [r for r in runs if r.digits < holdout_digits and not r.censored]
    hold = [r for r in runs if r.digits == holdout_digits]
    fit = fit_fixed_gnfs(train)
    if not hold:
        return {"fit": fit, "outcome": "untested"}
    yhat = fit["a"] + ln_l(statistics.fmean(r.bits for r in hold))
    low = math.exp(yhat - BAND_SIGMAS * fit["s"])
    high = math.exp(yhat + BAND_SIGMAS * fit["s"])
    observed = statistics.median(r.cpu_seconds for r in hold)
    outcome = "consistent" if low <= observed <= high else "inconsistent"
    return {
        "fit": fit,
        "band_seconds": [low, high],
        "predicted_seconds": math.exp(yhat),
        "observed_median_seconds": observed,
        "censored_in_holdout": sum(r.censored for r in hold),
        "outcome": outcome,
    }
