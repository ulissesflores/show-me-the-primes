# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the five READMEs: published numbers, language parity and local links.

Purpose
-------
Every number the English README states is read here from the sealed results or data and must
appear in the README as written; the four translations (pt-BR, es, it, he) must carry the same
numbers, the same sections, tables, lists, code blocks, pictures and links as the English one,
with the art of their own language; and every local file a README points to must exist.

Inputs
------
``README.md``, ``README.<lang>.md``, ``output/results.json``, ``data/sources.lock.json``,
``data/certificates/index.json``, ``output/provenance.json``, the collected test suite and
``assets/brand/findings-*.svg``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_readme.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
TRANSLATIONS = ("pt-BR", "es", "it", "he")
RESULTS = json.loads((ROOT / "output" / "results.json").read_text(encoding="utf-8"))

NUMBER = re.compile(r"\d+(?:[.,]\d+)*")
TARGET = re.compile(r'(?:src|srcset|href)="([^"]+)"|\]\(([^)\s]+)\)')
SELECTOR = re.compile(r"README(\.[\w-]+)?\.md")


def _readme(lang: str) -> str:
    """Return the text of the README of ``lang`` (``en`` is ``README.md``).

    Parameters
    ----------
    lang : str
        ``en`` or one of ``TRANSLATIONS``.

    Returns
    -------
    str
        File contents.
    """
    name = "README.md" if lang == "en" else f"README.{lang}.md"
    return (ROOT / name).read_text(encoding="utf-8")


def _band(value: float) -> str:
    """Write a cost-band end the way the README does: three significant digits.

    Parameters
    ----------
    value : float
        A band end in GPU-years.

    Returns
    -------
    str
        ``29.2``, ``1,050`` or ``1.05e12``.
    """
    text = f"{value:.3g}"
    if "e+" not in text:
        return text
    mantissa, exponent = text.split("e+")
    if int(exponent) < 6:
        return f"{float(text):,.0f}"
    return f"{mantissa}e{int(exponent)}"


def _normal(token: str) -> str:
    """Give a number one spelling across languages (no thousands separator, point decimal).

    Parameters
    ----------
    token : str
        A number as written (``897,864``, ``897.864``, ``0,1``).

    Returns
    -------
    str
        ``897864``, ``0.1``.
    """
    if re.fullmatch(r"\d{1,3}(?:[.,]\d{3})+", token):
        return re.sub(r"[.,]", "", token)
    return token.replace(",", ".")


def _targets(text: str, lang: str) -> Counter[str]:
    """Count the local and remote link targets, with the language tag of the art neutralised.

    Parameters
    ----------
    text : str
        README text.
    lang : str
        Language of the README.

    Returns
    -------
    collections.Counter
        Targets, minus the language selector.
    """
    found = (a or b for a, b in TARGET.findall(text))
    return Counter(t.replace(f"-{lang}-", "-LANG-") for t in found if not SELECTOR.fullmatch(t))


def _profile(text: str, lang: str) -> tuple[Counter[str], Counter[str], dict[str, int]]:
    """Numbers, link targets and structure of a README.

    Parameters
    ----------
    text : str
        README text.
    lang : str
        Language of the README.

    Returns
    -------
    tuple
        Number counter, target counter and structure counts.
    """
    numbers = Counter(_normal(t) for t in NUMBER.findall(TARGET.sub(" ", text)))
    lines = text.split("\n")
    structure = {
        "sections": sum(line.startswith("## ") for line in lines),
        "table rows": sum(line.startswith("|") for line in lines),
        "list items": sum(bool(re.match(r"\s*(\d+\.|-) ", line)) for line in lines),
        "code blocks": text.count("```") // 2,
        "pictures": text.count("<picture>"),
        "callouts": sum(line.startswith("> [!") for line in lines),
    }
    return numbers, _targets(text, lang), structure


def test_english_readme_states_the_sealed_numbers() -> None:
    """Each headline number is read from the results or data and appears as written."""
    text = _readme("en")
    claims = RESULTS["claims"]
    gap = RESULTS["quantum"]["gap"]
    pair = RESULTS["scale"]["pair_check"]
    sources = json.loads((ROOT / "data" / "sources.lock.json").read_text(encoding="utf-8"))
    index = json.loads((ROOT / "data" / "certificates" / "index.json").read_text(encoding="utf-8"))
    records = max(a["bits"] for a in RESULTS["scale"]["anchors"])
    cat = next(r for r in RESULTS["quantum"]["table"] if r["id"] == "alice-bob-2026-rsa2048")
    expected = [
        f"The register holds {len(claims['claims'])} public claims",
        f"**{claims['counts']['verified']} are verified**",
        f"{claims['counts']['verified']} of {len(claims['claims'])} claims since 2021 are verified",
        f"{claims['counts']['real, not factoring']} real but not factoring",
        f"{claims['counts']['credible, unverified']} credible but unverified",
        f"{claims['counts']['asymptotic only']} asymptotic only",
        f"{claims['counts']['rumor']} rumors",
        f"2021 to {claims['as_of']}",
        f"**{records} bits**",
        f"**{gap['required_physical_qubits']:,} physical qubits**",
        f"{gap['ratio_vs_physical']} times the largest array recorded here"
        f" ({gap['existing_physical_qubits_max']:,})",
        f"the only below-threshold chip in the table has {gap['existing_below_threshold_qubits']}",
        f"{gap['ratio_vs_physical']} to {gap['ratio_vs_below_threshold']:,} times",
        f"{len(sources)} source entries",
        f"{len(sources)} dated source entries",
        f"({len(index)} of them)",
        f"{len(RESULTS['scale']['anchors'])} factoring records",
        f"{len(RESULTS['quantum']['table'])} quantum rows",
        f"about {cat['qubits']:,} cat qubits",
        f"model {pair['predicted_ratio']:.3f}, reported {pair['observed_ratio']}",
        f"tolerance {pair['tolerance_min']:.2f} to {pair['tolerance_max']:.2f}",
    ]
    for row in RESULTS["scale"]["projections"]:
        cost = row["cost_gpu_years"]
        expected.append(f"| {row['bits']} | {_band(cost['min'])} to {_band(cost['max'])} |")
    missing = [s for s in expected if s not in text]
    assert not missing, f"README.md does not state: {missing}"


@pytest.mark.parametrize("lang", TRANSLATIONS)
def test_translation_has_parity_with_english(lang: str) -> None:
    """Same numbers, links (art of its own language) and structure as the English README."""
    numbers, targets, structure = _profile(_readme("en"), "en")
    t_numbers, t_targets, t_structure = _profile(_readme(lang), lang)
    assert t_numbers == numbers, {"missing": numbers - t_numbers, "extra": t_numbers - numbers}
    assert t_targets == targets, {"missing": targets - t_targets, "extra": t_targets - targets}
    assert t_structure == structure


@pytest.mark.parametrize("lang", ("en", *TRANSLATIONS))
def test_local_links_resolve(lang: str) -> None:
    """Every local file a README points to exists, the art of its language included."""
    text = _readme(lang)
    local = [
        (a or b).split("#")[0]
        for a, b in TARGET.findall(text)
        if not re.match(r"[a-z]+:", a or b) and not (a or b).startswith("#")
    ]
    assert local
    missing = sorted({p for p in local if not (ROOT / p).exists()})
    assert not missing, f"README of {lang} points to missing files: {missing}"
    assert f"assets/brand/banner-{lang}-light.svg" in text


@pytest.mark.parametrize("lang", ("en", *TRANSLATIONS))
def test_language_selector_marks_the_current_language(lang: str) -> None:
    """The selector links the four other READMEs and not the current one."""
    text = _readme(lang)
    for other in ("en", *TRANSLATIONS):
        link = "README.md" if other == "en" else f"README.{other}.md"
        assert (f"]({link})" in text) == (other != lang), (lang, other)


def test_stated_test_count_matches_the_suite() -> None:
    """The badge and the expected output state the number of tests pytest collects."""
    out = subprocess.run(
        [sys.executable, "-m", "pytest", "--collect-only", "-q", "-p", "no:cacheprovider"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    found = re.search(r"^(\d+) tests? collected", out, re.MULTILINE)
    assert found, out[-500:]
    count = int(found.group(1))
    text = _readme("en")
    assert f"tests-{count}%20passing" in text
    assert f"Tests: {count} passing" in text
    assert f"\n{count} passed" in text


def test_stated_chain_hash_is_the_seal() -> None:
    """Every chain hash the README prints, in full or shortened, is the committed seal."""
    seal = json.loads((ROOT / "output" / "provenance.json").read_text(encoding="utf-8"))
    chain = seal["chain_hash"]
    text = _readme("en")
    full = re.findall(r"\b[0-9a-f]{64}\b", text)
    short = re.findall(r"\b([0-9a-f]{8})\.\.\.([0-9a-f]{5})\b", text)
    assert full and short, "the README states the seal in full and shortened"
    assert set(full) == {chain}
    assert set(short) == {(chain[:8], chain[-5:])}


@pytest.mark.parametrize("theme", ("light", "dark"))
@pytest.mark.parametrize("lang", ("en", *TRANSLATIONS))
def test_findings_card_draws_the_sealed_numbers(lang: str, theme: str) -> None:
    """The numbers each findings card drew (SVG metadata) equal the sealed results."""
    svg = (ROOT / "assets" / "brand" / f"findings-{lang}-{theme}.svg").read_text(encoding="utf-8")
    found = re.search(r"<dc:description>(.*?)</dc:description>", svg, re.DOTALL)
    assert found, "card has no drawn-numbers metadata: run assets/brand/make_brand.py"
    gap = RESULTS["quantum"]["gap"]
    anchors = sorted(RESULTS["scale"]["anchors"], key=lambda a: a["bits"])
    keys = (
        "ratio_vs_physical",
        "required_physical_qubits",
        "existing_physical_qubits_max",
        "existing_below_threshold_qubits",
    )
    assert json.loads(found.group(1)) == {
        "verdicts": dict(Counter(c["verdict"] for c in RESULTS["claims"]["claims"])),
        "claims": len(RESULTS["claims"]["claims"]),
        "records": [[a["name"], a["bits"]] for a in anchors],
        "gap": {k: gap[k] for k in keys},
    }
