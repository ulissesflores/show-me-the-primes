# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Cost model for factoring records: order-of-magnitude bands, never a single number.

Purpose
-------
Scale the published compute cost of public factoring records with the heuristic GNFS running
time ``L(b) = exp(c (b ln 2)^(1/3) (ln(b ln 2))^(2/3))``, ``c = (64/9)^(1/3)``, ``o(1) = 0``.
The module (1) checks the model against the RSA-240 / RSA-250 pair, a known result and not a
blind test, with the tolerance written before the model was run; (2) reports the software and
hardware drift between RSA-768 and RSA-240; (3) labels the RSA-270 comparison with the
pre-registered outcome vocabulary; and (4) projects cost in GPU-years, US dollars, energy and
world-electricity-years as ``[min, max]`` bands. Extrapolation to 1024 and 2048 bits is NOT
validated: nothing in this repository tests the model at those sizes.

Inputs
------
Reported figures hard-coded below, each with the identifier of its entry in
``data/sources.lock.json``. The frozen text ``PREREGISTRATION.md`` is read only by the tests.

Outputs
-------
A dictionary (``build_part``) written as ``output/parts/scale.json``. Every cost or energy
value in it is a band object ``{"min", "max", "unit"}`` with ``min < max``; a bare number under
a ``cost*`` or ``energy*`` key is a violation reported by ``cost_band_violations``.

How to run
----------
``uv run python -m twoprimes.scale`` writes ``output/parts/scale.json``.

Status
------
Registered: the tolerance, components and labels are fixed in ``PREREGISTRATION.md`` (frozen
before this module ran); the RSA-270 search happened after the freeze.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import math
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent.parent
PART_PATH = ROOT / "output" / "parts" / "scale.json"

GNFS_C = (64.0 / 9.0) ** (1.0 / 3.0)
HOURS_PER_YEAR = 8766.0
TOLERANCE_FACTOR = 1.5
EXTRAPOLATION_STATEMENT = (
    "extrapolation, not validated: nothing in this repository tests the model at 1024 or 2048 bits"
)
ENERGY_CAVEAT = (
    "lower bound that excludes the memory and linear-algebra constraint; the run is not "
    "known to be physically realisable at 2048 bits"
)
BAND_KEYS = {"min", "max", "unit"}

# H100 SXM maximum board power (W) and market price points (US$ per GPU-hour).
H100_TDP_KW = 0.700
PRICE_USD_PER_GPU_HOUR = (2.69, 3.50, 4.39)
PRICE_SOURCE_IDS = ["h100-runpod-secure-4-39", "rsa-260-cognition-usd"]
WORLD_ELECTRICITY_KWH_2025 = 28_200e9  # 28,200 TWh (IEA), expressed in kWh
RSA768_ENERGY_KWH = 500_000.0

# Pre-registered RSA-270 prediction (frozen text, H100 GPU-year equivalents).
PREREG_TOTAL_BAND = (10.0, 90.0)
PREREG_SIEVING_BAND = (7.0, 61.0)
PREREG_CENTRE_TOTAL = 29.0
RSA270_BITS = 895

# Observed RSA-270 cost, in H100 GPU-year equivalents. None until a readable source gives one;
# setting it (and the component) flips the label without any other code change.
RSA270_OBSERVED_GPU_YEARS: float | None = None
RSA270_OBSERVED_COMPONENT = "total"


@dataclass(frozen=True)
class Anchor:
    """A published compute figure used (or deliberately excluded) as a calibration point.

    Attributes
    ----------
    name : str
        Record name, for example ``RSA-896``.
    bits : int
        Bit length of the modulus.
    value : float
        Reported total compute in ``unit``.
    unit : str
        ``core-years`` or ``GPU-years``.
    hardware : str
        Hardware class (``cpu`` or ``gpu``) and model, as reported.
    calibration : bool
        ``True`` if the anchor calibrates the model; ``False`` if it is excluded.
    source_ids : tuple of str
        Entries of ``data/sources.lock.json`` that carry the figure.
    gpu_model : str, default ""
        GPU model that produced a GPU-year figure; empty for CPU anchors.
    """

    name: str
    bits: int
    value: float
    unit: str
    hardware: str
    calibration: bool
    source_ids: tuple[str, ...]
    gpu_model: str = ""


# Throughput ratios between GPU models, as {(from_model, to_model): factor}. Empty on purpose:
# no readable primary or vendor source gives a same-software ratio between B200-class and H100
# GPUs, so none is invented. Anchors of different models are therefore never pooled.
GPU_CONVERSIONS: dict[tuple[str, str], float] = {}
ANCHORS: tuple[Anchor, ...] = (
    Anchor(
        "RSA-768",
        768,
        2000.0,
        "core-years",
        "cpu: 2.2 GHz AMD Opteron",
        True,
        ("rsa-768-opteron-years",),
    ),
    Anchor(
        "RSA-240",
        795,
        1000.0,
        "core-years",
        "cpu: Intel Xeon Gold 6130 2.1 GHz",
        False,
        ("rsa-240-total-core-years", "rsa-240-hardware"),
    ),
    Anchor(
        "RSA-250",
        829,
        2700.0,
        "core-years",
        "cpu: Intel Xeon Gold 6130 2.1 GHz",
        False,
        ("rsa-250-total-core-years", "rsa-240-hardware"),
    ),
    Anchor(
        "RSA-260",
        862,
        13.5,
        "GPU-years",
        "gpu: B200, GB200, GB300",
        True,
        ("rsa-260-cognition-gpu-days", "rsa-260-cognition-gpu-models"),
        "B200/GB200/GB300",
    ),
    Anchor(
        "RSA-896",
        896,
        30.0,
        "GPU-years",
        "gpu: H100 (assumed)",
        True,
        ("rsa-896-weis-gpu-years", "rsa-896-weis-h100-nodes"),
        "H100",
    ),
)
SIEVING_RSA896_GPU_YEARS = 177_929.0 / HOURS_PER_YEAR  # 20.3, sieving only


def ln_l(bits: float) -> float:
    """Natural logarithm of the GNFS heuristic ``L`` for a modulus of ``bits`` bits.

    Parameters
    ----------
    bits : float
        Bit length of the modulus.

    Returns
    -------
    float
        ``c (b ln 2)^(1/3) (ln(b ln 2))^(2/3)`` with ``o(1) = 0``.
    """
    x = bits * math.log(2.0)
    return float(GNFS_C * x ** (1.0 / 3.0) * math.log(x) ** (2.0 / 3.0))


def l_ratio(bits_a: float, bits_b: float) -> float:
    """Return ``L(bits_a) / L(bits_b)``.

    Parameters
    ----------
    bits_a : float
        Numerator bit length.
    bits_b : float
        Denominator bit length.

    Returns
    -------
    float
        The model's predicted cost ratio between the two sizes.
    """
    return math.exp(ln_l(bits_a) - ln_l(bits_b))


def sig(x: float) -> float:
    """Round to six significant digits so the written part is stable across machines.

    Parameters
    ----------
    x : float
        Value to round.

    Returns
    -------
    float
        ``x`` with six significant digits.
    """
    return float(f"{x:.6g}")


def band(low: float, high: float, unit: str) -> dict[str, Any]:
    """Build a band object, the only legal shape for a cost or energy output.

    Parameters
    ----------
    low : float
        Lower end.
    high : float
        Upper end; must be strictly greater than ``low`` after rounding.
    unit : str
        Unit of both ends.

    Returns
    -------
    dict
        ``{"min", "max", "unit"}``.

    Raises
    ------
    ValueError
        If the two ends collapse into one number.
    """
    lo, hi = sig(min(low, high)), sig(max(low, high))
    if not lo < hi:
        raise ValueError(f"degenerate band [{lo}, {hi}] {unit}: a single number is not allowed")
    return {"min": lo, "max": hi, "unit": unit}


def anchor(name: str) -> Anchor:
    """Look up an anchor by record name.

    Parameters
    ----------
    name : str
        Record name, for example ``RSA-240``.

    Returns
    -------
    Anchor
        The matching anchor.
    """
    return next(a for a in ANCHORS if a.name == name)


def pair_check() -> dict[str, Any]:
    """Run the RSA-240 x RSA-250 consistency check with the pre-registered tolerance.

    Returns
    -------
    dict
        Predicted and observed ratios, the tolerance interval, the label
        ``consistency with a known result`` (not a blind test), the verdict and the factor by
        which every band is widened (1.0 when the check passes).
    """
    a240, a250 = anchor("RSA-240"), anchor("RSA-250")
    predicted = l_ratio(a250.bits, a240.bits)
    observed = a250.value / a240.value
    low, high = predicted / TOLERANCE_FACTOR, predicted * TOLERANCE_FACTOR
    passed = low <= observed <= high
    widen = 1.0 if passed else max(observed / predicted, predicted / observed)
    # Sensitivity: announcement splits (sieving and matrix, physical core-years).
    sieving = 2450.0 / 800.0
    matrix = 250.0 / 100.0
    return {
        "label": "consistency with a known result (not a blind test)",
        "predicted_ratio": sig(predicted),
        "observed_ratio": sig(observed),
        "tolerance_min": sig(low),
        "tolerance_max": sig(high),
        "tolerance_factor": TOLERANCE_FACTOR,
        "passed": passed,
        "widening_factor": sig(widen),
        "consequence": (
            "none: observed ratio inside the tolerance, bands not widened"
            if passed
            else "failed: every band widened by the observed error factor; failure stated"
        ),
        "sensitivity_sieving_ratio": sig(sieving),
        "sensitivity_matrix_ratio": sig(matrix),
        "sensitivity_inside_tolerance": bool(low <= sieving <= high and low <= matrix <= high),
        "source_ids": sorted(set(a240.source_ids + a250.source_ids)),
    }


def drift_768_240() -> dict[str, Any]:
    """Report the RSA-768 to RSA-240 drift as measured, never as a correction.

    Returns
    -------
    dict
        Predicted RSA-240 cost from the RSA-768 anchor, the reported figure and their ratio.
        The ratio mixes software progress and per-core hardware (Opteron versus Xeon cores);
        the two cannot be separated with the published figures.
    """
    a768, a240 = anchor("RSA-768"), anchor("RSA-240")
    predicted = a768.value * l_ratio(a240.bits, a768.bits)
    return {
        "label": "software plus per-core hardware, not separable; reported, not used to correct",
        "predicted_core_years": sig(predicted),
        "reported_core_years": a240.value,
        "observed_over_predicted": sig(a240.value / predicted),
        "predicted_over_observed": sig(predicted / a240.value),
        "source_ids": sorted(set(a768.source_ids + a240.source_ids)),
    }


def gpu_anchors() -> tuple[Anchor, ...]:
    """Return the calibration anchors of the GPU class.

    Returns
    -------
    tuple of Anchor
        RSA-260 and RSA-896 (total compute, not converted across GPU models).
    """
    return tuple(a for a in ANCHORS if a.calibration and a.unit == "GPU-years")


def pool_gpu_years(
    anchors: tuple[Anchor, ...],
    target_model: str,
    conversions: dict[tuple[str, str], float] | None = None,
) -> list[float]:
    """Express GPU anchors in the GPU-years of one model, only with a stated conversion.

    Parameters
    ----------
    anchors : tuple of Anchor
        GPU anchors.
    target_model : str
        GPU model whose GPU-years the result is expressed in.
    conversions : dict, optional
        ``{(from_model, to_model): factor}``; defaults to ``GPU_CONVERSIONS`` (empty).

    Returns
    -------
    list of float
        Anchor values in ``target_model`` GPU-years, in the order of ``anchors``.

    Raises
    ------
    ValueError
        If an anchor of another model has no conversion factor: a B200-class GPU-year is not
        assumed equal to an H100 GPU-year.
    """
    table = GPU_CONVERSIONS if conversions is None else conversions
    out: list[float] = []
    for a in anchors:
        if a.gpu_model == target_model:
            out.append(a.value)
        elif (a.gpu_model, target_model) in table:
            out.append(a.value * table[(a.gpu_model, target_model)])
        else:
            raise ValueError(
                f"{a.name} ({a.gpu_model}) cannot be pooled with {target_model} GPU-years: "
                "no sourced conversion factor"
            )
    return out


def per_model_projection(bits: float) -> dict[str, float]:
    """Project total GPU-years at ``bits`` separately for each GPU model.

    Parameters
    ----------
    bits : float
        Target bit length.

    Returns
    -------
    dict
        ``{gpu_model: GPU-years of that model}``, each from that model's own anchor.
    """
    return {a.gpu_model: a.value * l_ratio(bits, a.bits) for a in gpu_anchors()}


def gpu_years_band(bits: float, widen: float = 1.0) -> dict[str, Any]:
    """Project total GPU-years at ``bits`` as a band that spans the per-model projections.

    Anchors of different GPU models are kept apart (no cross-model conversion exists); the
    band covers every model's own projection, so it is not a pooled calibration. The real
    throughput gap between the models is unknown, so the width is a lower bound on the
    uncertainty.

    Parameters
    ----------
    bits : float
        Target bit length.
    widen : float, default 1.0
        Factor applied to both ends (1.0 unless the pair check failed).

    Returns
    -------
    dict
        Band in GPU-years of the respective GPU models, not converted.
    """
    values = list(per_model_projection(bits).values())
    return band(
        min(values) / widen,
        max(values) * widen,
        "GPU-years, per-model anchors, not converted across GPU models",
    )


def usd_band(gpu_band: dict[str, Any]) -> dict[str, Any]:
    """Convert a GPU-year band into US dollars over the sourced price points.

    Parameters
    ----------
    gpu_band : dict
        Band in GPU-years.

    Returns
    -------
    dict
        Band in US dollars at ``min(price)`` and ``max(price)`` per GPU-hour.
    """
    low = gpu_band["min"] * HOURS_PER_YEAR * min(PRICE_USD_PER_GPU_HOUR)
    high = gpu_band["max"] * HOURS_PER_YEAR * max(PRICE_USD_PER_GPU_HOUR)
    return band(low, high, "US dollars at market GPU-hour prices")


def energy_kwh_band(bits: float, widen: float = 1.0) -> dict[str, Any]:
    """Project energy in kWh as a band over both energy methods.

    Method A scales the RSA-896 run (30 GPU-years, taken as H100) by the model and multiplies by the
    H100 board power. Method B scales the RSA-768 energy estimate by the model. Both are lower
    bounds: they ignore cooling, host machines and the memory wall of the linear algebra.

    Parameters
    ----------
    bits : float
        Target bit length.
    widen : float, default 1.0
        Factor applied to both ends.

    Returns
    -------
    dict
        Band in kWh.
    """
    method_a = 30.0 * l_ratio(bits, 896) * HOURS_PER_YEAR * H100_TDP_KW
    method_b = RSA768_ENERGY_KWH * l_ratio(bits, 768)
    return band(
        min(method_a, method_b) / widen, max(method_a, method_b) * widen, "kWh, " + ENERGY_CAVEAT
    )


def world_years_band(kwh: dict[str, Any]) -> dict[str, Any]:
    """Express an energy band as years of the world's 2025 electricity consumption.

    Parameters
    ----------
    kwh : dict
        Energy band in kWh.

    Returns
    -------
    dict
        Band in years of world electricity (28,200 TWh per year).
    """
    return band(
        kwh["min"] / WORLD_ELECTRICITY_KWH_2025,
        kwh["max"] / WORLD_ELECTRICITY_KWH_2025,
        "years of 2025 world electricity, " + ENERGY_CAVEAT,
    )


def projection(bits: int, widen: float = 1.0) -> dict[str, Any]:
    """Build the projection record for one bit length.

    Parameters
    ----------
    bits : int
        Target bit length.
    widen : float, default 1.0
        Band widening factor from the pair check.

    Returns
    -------
    dict
        Bands for GPU-years, US dollars, kWh and world-electricity-years plus the status.
    """
    gpu = gpu_years_band(bits, widen)
    kwh = energy_kwh_band(bits, widen)
    status = "near calibration anchor" if bits <= 896 else EXTRAPOLATION_STATEMENT
    return {
        "bits": bits,
        "status": status,
        "cost_gpu_years": gpu,
        "note_energy": ENERGY_CAVEAT,
        "note_usd": "H100 market prices applied to GPU-years of unconverted models; indicative",
        "cost_usd": usd_band(gpu),
        "energy_kwh": kwh,
        "energy_world_years": world_years_band(kwh),
    }


def classify_rsa270(
    observed: float | None, component: str = "total", comparable: bool = True
) -> dict[str, Any]:
    """Apply the pre-registered decision rule to an observed RSA-270 cost.

    Parameters
    ----------
    observed : float or None
        Reported cost in H100 GPU-year equivalents, or ``None`` if no cost was found.
    component : {"total", "sieving"}, default "total"
        Which component the figure covers; selects the pre-registered band.
    comparable : bool, default True
        ``False`` if the figure is in another GPU model with no public same-software benchmark.

    Returns
    -------
    dict
        ``label`` among ``consistent``, ``inconsistent``, ``untested``, ``not comparable``,
        plus the observed factor (observed over the band centre) when a label needs it.
    """
    lo, hi = PREREG_TOTAL_BAND if component == "total" else PREREG_SIEVING_BAND
    if observed is None:
        return {"label": "untested", "observed_factor": None}
    if not comparable:
        return {"label": "not comparable", "observed_factor": None}
    centre = math.sqrt(lo * hi)
    inside = lo <= observed <= hi
    return {
        "label": "consistent" if inside else "inconsistent",
        "observed_factor": None if inside else sig(observed / centre),
    }


def rsa270_record() -> dict[str, Any]:
    """Build the RSA-270 comparison record.

    Returns
    -------
    dict
        Pre-registered bands, the model's own band at 895 bits, the search outcome and the
        label. The test measures variance between teams and hardware at constant size
        (895 versus 896 bits); it is NOT a validation of the scaling law.
    """
    verdict = classify_rsa270(RSA270_OBSERVED_GPU_YEARS, RSA270_OBSERVED_COMPONENT)
    found = RSA270_OBSERVED_GPU_YEARS is not None
    return {
        "bits": RSA270_BITS,
        "what_it_tests": (
            "variance between teams and hardware at constant size (895 versus 896 bits); "
            "NOT a validation of the scaling law"
        ),
        "prediction_total_gpu_years": band(*PREREG_TOTAL_BAND, "H100 GPU-year equivalents"),
        "prediction_sieving_gpu_years": band(*PREREG_SIEVING_BAND, "H100 GPU-year equivalents"),
        "model_band_gpu_years": gpu_years_band(RSA270_BITS),
        "size_ratio_rsa896_over_rsa895": sig(l_ratio(896, 895)),
        "search_date": "2026-11-27",
        "found_cost": found,
        "label": verdict["label"],
        "observed_factor": verdict["observed_factor"],
        "outcome_text": (
            "No compute cost was found in any readable source; the primary announcement "
            "(a forum post cited by Wikipedia) could not be read (HTTP 403), so the "
            "comparison is untested. Whether the cost was already public before the "
            "pre-registration hash was fixed cannot be evaluated without that post; the "
            "'not blind' clause stays open."
            if not found
            else "A cost was found; see label."
        ),
        "source_ids": ["rsa-270-no-cost-found", "rsa-270-mersenneforum-primary"],
    }


def build_part() -> dict[str, Any]:
    """Compute the whole ``scale`` part deterministically.

    Returns
    -------
    dict
        Model description, anchors, pair check, drift, RSA-270 record and projections.
    """
    check = pair_check()
    widen = float(check["widening_factor"])
    anchors = [
        {
            "name": a.name,
            "bits": a.bits,
            "reported_total": a.value,
            "unit": a.unit,
            "hardware": a.hardware,
            "calibration": a.calibration,
            "source_ids": list(a.source_ids),
        }
        for a in sorted(ANCHORS, key=lambda a: (a.bits, a.name))  # canonical, input-order free
    ]
    return {
        "model": {
            "formula": "cost(b) = A * L(b), L(b) = exp(c (b ln 2)^(1/3) (ln(b ln 2))^(2/3))",
            "c": sig(GNFS_C),
            "o1": 0,
            "component": "total reported compute (sieving + linear algebra + filtering)",
            "extrapolation": EXTRAPOLATION_STATEMENT,
            "validated_bits": [768, 896],
            "cpu_extrapolation": (
                "not published: the CPU class keeps one calibration anchor (RSA-768) because "
                "RSA-240 and RSA-250 are excluded, so a CPU band would collapse to one number"
            ),
            "note_energy": (
                "lower bound: nominal board power and a 2009 energy estimate; it excludes the "
                "memory and linear-algebra constraint, which dominates at large sizes, as well "
                "as cooling and host machines; the run is not known to be physically "
                "realisable at 2048 bits"
            ),
            "note_gpu_models": (
                "RSA-260 ran on B200/GB200/GB300; RSA-896 is taken as H100 (its source names H100 "
                "for the nodes and the sieving, not for the 30 GPU-years total); no sourced "
                "throughput ratio exists, so anchors are kept per model and the band spans both"
            ),
            "price_usd_per_gpu_hour": list(PRICE_USD_PER_GPU_HOUR),
            "price_source_ids": PRICE_SOURCE_IDS,
            "sources_energy": [
                "h100-sxm-tdp-700w",
                "rsa-768-energy-half-million-kwh",
                "iea-electricity-2025",
            ],
        },
        "anchors": anchors,
        "pair_check": check,
        "drift_rsa768_rsa240": drift_768_240(),
        "rsa270": rsa270_record(),
        "projections": [projection(b, widen) for b in (895, 1024, 2048)],
    }


def _is_band(value: Any) -> bool:
    """Tell whether ``value`` is a legal band object.

    Parameters
    ----------
    value : object
        Candidate.

    Returns
    -------
    bool
        ``True`` for ``{"min", "max", "unit"}`` with numeric ``min < max`` and a unit string.
    """
    if not isinstance(value, dict) or set(value) != BAND_KEYS:
        return False
    lo, hi, unit = value["min"], value["max"], value["unit"]
    nums = all(isinstance(v, int | float) and not isinstance(v, bool) for v in (lo, hi))
    return bool(nums and isinstance(unit, str) and unit and lo < hi)


def cost_band_violations(obj: Any, path: str = "$", known_ids: set[str] | None = None) -> list[str]:
    """List every cost or energy value that is not a band, anywhere in a JSON-like object.

    A key is a cost/energy key if it starts with ``cost`` or ``energy`` or ends with
    ``_band``; its value must be a band object. The one exemption is a bare number under a
    key starting with ``reported_`` (a published figure, not a model output), which must sit
    next to a non-empty ``source_ids`` list resolving in ``known_ids`` when that set is given.

    Parameters
    ----------
    obj : object
        Parsed JSON.
    path : str, default "$"
        Location prefix used in the messages.
    known_ids : set of str, optional
        Identifiers present in ``data/sources.lock.json``.

    Returns
    -------
    list of str
        One message per violation; empty when the object is clean.
    """
    found: list[str] = []
    if isinstance(obj, dict):
        for key, value in obj.items():
            here = f"{path}.{key}"
            if key.startswith("cost") or key.startswith("energy") or key.endswith("_band"):
                if not _is_band(value):
                    found.append(f"{here}: not a band object ({value!r})")
                continue
            if key.startswith("reported_") and isinstance(value, int | float):
                ids = obj.get("source_ids")
                if not ids or not isinstance(ids, list):
                    found.append(f"{here}: reported figure without source_ids")
                elif known_ids is not None and not set(ids) <= known_ids:
                    found.append(f"{here}: source_ids not in the lock file")
                continue
            found.extend(cost_band_violations(value, here, known_ids))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            found.extend(cost_band_violations(item, f"{path}[{i}]", known_ids))
    return found


def write_part(path: Path = PART_PATH) -> Path:
    """Write the part file (sorted keys, two-space indent, trailing newline).

    Parameters
    ----------
    path : pathlib.Path, default ``output/parts/scale.json``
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
