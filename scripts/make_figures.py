# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Draw the figures for the cost model and the crossover table.

Purpose
-------
No figure without a claim. Claim map (figure -> claim -> data):

- ``fig-cost-bands`` panel a: the model projects total GPU-years as a narrow band between the
  two calibration anchors (RSA-260 and RSA-896); beyond 896 bits it is extrapolation and is
  NOT validated. Data: ``twoprimes.scale.build_part()["projections"]`` and anchors.
- ``fig-cost-bands`` panel b: the RSA-250 / RSA-240 ratio predicted by the model sits inside
  the pre-registered tolerance (known result, not a blind test); the RSA-768 to RSA-240
  drift is reported as measured; the RSA-270 comparison is untested. Data:
  ``build_part()["pair_check"]``, ``["drift_rsa768_rsa240"]``, ``["rsa270"]``.
- ``fig-crossover`` panel a: the field bit-length at which each stated threshold would bite
  is many orders of magnitude above the largest deployed curve (521 bits). Data:
  ``twoprimes.crossover.build_rows()``. The hidden constant is never an axis.
- ``fig-crossover`` panel b: the explicit constant 105 of the Google factoring result implies
  a work exponent far above that of GNFS. Data: ``build_rows()[0]["work_at_2048_bits"]``.

Inputs
------
The modules ``twoprimes.scale`` and ``twoprimes.crossover`` (no files are read).

Outputs
-------
PNG and SVG files in ``output/figures/``. Matplotlib is imported only inside the drawing
functions, so this module can be imported without the ``figures`` dependency group.

How to run
----------
``uv run --group figures python scripts/make_figures.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import math
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from twoprimes import crossover, scale  # noqa: E402

OUT_DIR = ROOT / "output" / "figures"
INK, BAND, ANCHOR, WARN, REF = "#1f2933", "#3a7ca5", "#c1440e", "#8a6d00", "#6b7280"

# Plain data so the tests can read the axes without importing matplotlib.
AXIS_LABELS: dict[str, dict[str, str]] = {
    "fig-cost-bands/a": {
        "x": "Modulus size (bits)",
        "y": "Total GPU-years, log scale (unconverted across GPU models)",
    },
    "fig-cost-bands/b": {
        "x": "Ratio of costs, log scale",
        "y": "Check",
    },
    "fig-crossover/a": {
        "x": "Result",
        "y": "Size where the threshold bites, log2(b), log scale",
    },
    "fig-crossover/b": {
        "x": "Origin of the work estimate",
        "y": "Leading-term work at 2048 bits, log2\n(lower-order terms omitted)",
    },
}
CLAIM_MAP: dict[str, str] = {
    "fig-cost-bands": "bands, not numbers; extrapolation beyond 896 bits is not validated",
    "fig-crossover": "thresholds bite at sizes far above any deployed curve; no axis uses c",
}


def _style(ax: Any) -> None:
    """Apply the common axis style.

    Parameters
    ----------
    ax : matplotlib.axes.Axes
        Axis to style.
    """
    ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=INK)
    ax.xaxis.label.set_color(INK)
    ax.yaxis.label.set_color(INK)
    ax.set_facecolor("white")


def _save(fig: Any, name: str) -> list[Path]:
    """Save a figure as PNG and SVG with reproducible metadata.

    Parameters
    ----------
    fig : matplotlib.figure.Figure
        Figure to save.
    name : str
        File stem.

    Returns
    -------
    list of pathlib.Path
        The two files written.
    """
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    paths = []
    for ext, meta in (("png", {"Software": None}), ("svg", {"Date": None, "Creator": None})):
        path = OUT_DIR / f"{name}.{ext}"
        fig.savefig(path, dpi=160, facecolor="white", metadata=meta)
        paths.append(path)
    return paths


def draw_cost_bands() -> list[Path]:
    """Draw the cost-model figure (panels a and b).

    Returns
    -------
    list of pathlib.Path
        The PNG and SVG files written.
    """
    import matplotlib

    matplotlib.use("Agg")
    matplotlib.rcParams["svg.hashsalt"] = "show-me-the-primes"
    matplotlib.rcParams["svg.fonttype"] = "none"
    import matplotlib.pyplot as plt

    part = scale.build_part()
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(11.5, 4.6), gridspec_kw={"width_ratios": [3, 2]})
    sizes = list(range(862, 2049, 8))
    lows = [scale.gpu_years_band(b)["min"] for b in sizes]
    highs = [scale.gpu_years_band(b)["max"] for b in sizes]
    ax.fill_between(sizes, lows, highs, color=BAND, alpha=0.35, label="model band [min, max]")
    ax.axvspan(896, 2048, color=WARN, alpha=0.08)
    ax.text(1470, 1e1, "extrapolation, not validated", color=WARN, ha="center", fontsize=9)
    for a in scale.gpu_anchors():
        ax.scatter([a.bits], [a.value], color=ANCHOR, zorder=3)
        ax.annotate(
            f"{a.name} reported",
            (a.bits, a.value),
            textcoords="offset points",
            xytext=(12, -4 if a.name == "RSA-260" else 8),
            fontsize=8,
            color=INK,
        )
    for p in part["projections"][1:]:
        lo, hi = p["cost_gpu_years"]["min"], p["cost_gpu_years"]["max"]
        ax.scatter([p["bits"]], [hi], color=BAND, zorder=3, s=18)
        ax.annotate(
            f"{p['bits']} bits: {lo:.3g} to {hi:.3g}",
            (p["bits"], hi),
            textcoords="offset points",
            xytext=(10, -14) if p["bits"] == 1024 else (-8, 8),
            fontsize=8,
            color=INK,
            ha="left" if p["bits"] == 1024 else "right",
        )
    ax.set_yscale("log")
    ax.set_ylim(5, 3e13)
    ax.set_xlabel(AXIS_LABELS["fig-cost-bands/a"]["x"])
    ax.set_ylabel(AXIS_LABELS["fig-cost-bands/a"]["y"])
    ax.set_title(
        "Projection is a band; only the unshaded part is anchored",
        fontsize=10,
        color=INK,
        loc="left",
    )
    ax.legend(frameon=False, loc="upper left", fontsize=8)
    _style(ax)

    chk = part["pair_check"]
    drift = part["drift_rsa768_rsa240"]
    bx.set_xscale("log")
    bx.barh(
        [2],
        [chk["tolerance_max"] - chk["tolerance_min"]],
        left=[chk["tolerance_min"]],
        color=BAND,
        alpha=0.35,
        height=0.4,
        label="pre-registered tolerance",
    )
    bx.scatter([chk["predicted_ratio"]], [2], marker="|", s=300, color=INK, label="model")
    bx.scatter([chk["observed_ratio"]], [2], marker="o", color=ANCHOR, zorder=3, label="reported")
    bx.scatter([drift["observed_over_predicted"]], [1], marker="o", color=ANCHOR, zorder=3)
    bx.text(
        0.08,
        0.1,
        f"RSA-270: {part['rsa270']['label']}\n(no cost found)",
        fontsize=9,
        color=WARN,
        va="center",
        transform=bx.get_yaxis_transform(),
    )
    bx.set_xticks([0.2, 0.5, 1, 2, 4], ["0.2", "0.5", "1", "2", "4"])
    bx.minorticks_off()
    bx.set_yticks(
        [2, 1, 0], ["RSA-250 / RSA-240", "RSA-240 reported / model\nfrom RSA-768", "RSA-270"]
    )
    bx.set_ylim(-0.6, 2.6)
    bx.set_xlabel(AXIS_LABELS["fig-cost-bands/b"]["x"])
    bx.set_ylabel(AXIS_LABELS["fig-cost-bands/b"]["y"])
    bx.set_title(
        "Known-result check and drift (not a validation)", fontsize=10, color=INK, loc="left"
    )
    bx.legend(frameon=False, fontsize=8, loc="center right")
    _style(bx)
    fig.tight_layout()
    paths = _save(fig, "fig-cost-bands")
    plt.close(fig)
    return paths


def draw_crossover() -> list[Path]:
    """Draw the crossover figure (panels a and b).

    Returns
    -------
    list of pathlib.Path
        The PNG and SVG files written.
    """
    import matplotlib

    matplotlib.use("Agg")
    matplotlib.rcParams["svg.hashsalt"] = "show-me-the-primes"
    matplotlib.rcParams["svg.fonttype"] = "none"
    import matplotlib.pyplot as plt

    rows = {r["id"]: r for r in crossover.build_rows()}
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(11.5, 4.6), gridspec_kw={"width_ratios": [3, 2]})
    labels = [
        "Index calculus v2\n(independent author)",
        "Index calculus v1\n(independent author)",
        "Bochum\n(via Menezes)",
    ]
    values = [
        rows["ic-ecdlp"]["threshold_log2_log2_p"]["v2"],
        rows["ic-ecdlp"]["threshold_log2_log2_p"]["v1"],
        rows["bochum-via-menezes"]["threshold_log2_b"],
    ]
    ax.bar(labels, values, color=[BAND, BAND, WARN], alpha=0.75)
    ax.axhline(math.log2(crossover.DEPLOYED_MAX_BITS), color=ANCHOR, lw=1.5)
    ax.text(
        2.45,
        12,
        "largest deployed curve: log2(521) = 9.0",
        color=ANCHOR,
        ha="right",
        fontsize=8,
        bbox={"facecolor": "white", "edgecolor": "none", "pad": 1},
    )
    ax.text(
        0.02,
        0.97,
        "Zhejiang and OpenAI state no constant: nothing to plot",
        color=REF,
        fontsize=9,
        transform=ax.transAxes,
        va="top",
    )
    ax.set_ylim(3, 3e13)
    ax.set_yscale("log")
    ax.set_xlabel(AXIS_LABELS["fig-crossover/a"]["x"])
    ax.set_ylabel(AXIS_LABELS["fig-crossover/a"]["y"])
    ax.set_title(
        "Stated thresholds sit many orders of magnitude above deployed sizes",
        fontsize=10,
        color=INK,
        loc="left",
    )
    _style(ax)

    work = rows["google-cogentic"]["work_at_2048_bits"]
    bx.bar(
        ["GNFS\n(reference)", "Google\n(stated)"],
        [work["gnfs_bits"], work["google_bits"]],
        color=[BAND, WARN],
        alpha=0.75,
    )
    bx.set_yscale("log")
    for x, v in enumerate([work["gnfs_bits"], work["google_bits"]]):
        bx.text(x, v * 1.15, f"about 2^{v:.0f}", ha="center", fontsize=9, color=INK)
    bx.set_xlabel(AXIS_LABELS["fig-crossover/b"]["x"])
    bx.set_ylabel(AXIS_LABELS["fig-crossover/b"]["y"])
    bx.set_title(
        "Constant 105, leading terms only:\nno advantage over GNFS",
        fontsize=10,
        color=INK,
        loc="left",
    )
    _style(bx)
    fig.tight_layout()
    paths = _save(fig, "fig-crossover")
    plt.close(fig)
    return paths


def main() -> int:
    """Draw every figure and print the files written.

    Returns
    -------
    int
        Process exit status (0).
    """
    for path in draw_cost_bands() + draw_crossover():
        sys.stdout.write(f"{path}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
