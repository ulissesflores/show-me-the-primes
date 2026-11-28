# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Tests for the seal (``make_provenance.py``) and the entry point (``run_all.py``).

Purpose
-------
Prove that the seal detects tampering and that the entry point never regenerates the frozen
challenge ladder. Every tampering test works on a temporary copy of the tree; the real
files are never modified.

Inputs
------
The working tree (copied into a temporary directory) and ``run_all.py``.

Outputs
-------
Pass or fail per check.

How to run
----------
``uv run pytest -q tests/test_provenance.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

import ast
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LADDER_GENERATOR = "generate" + "_ladder"
IGNORE = shutil.ignore_patterns(
    ".venv", ".git", "node_modules", "__pycache__", ".*_cache", ".hypothesis", "site"
)


def _copy_tree(dest: Path) -> Path:
    """Copy the working tree (without environments and caches) into ``dest``.

    Parameters
    ----------
    dest : pathlib.Path
        Existing empty directory.

    Returns
    -------
    pathlib.Path
        Root of the copy.
    """
    target = dest / "copy"
    shutil.copytree(ROOT, target, ignore=IGNORE)
    return target


def _verify(root: Path) -> subprocess.CompletedProcess[str]:
    """Run ``make_provenance.py --verify`` of a copy.

    Parameters
    ----------
    root : pathlib.Path
        Root of the copy.

    Returns
    -------
    subprocess.CompletedProcess
        The finished process with captured text output.
    """
    return subprocess.run(
        [sys.executable, "make_provenance.py", "--verify"],
        cwd=root,
        capture_output=True,
        text=True,
        timeout=120,
    )


def test_verify_passes_on_an_untouched_copy(tmp_path: Path) -> None:
    """An exact copy of the committed tree verifies and prints the chain hash."""
    result = _verify(_copy_tree(tmp_path))
    assert result.returncode == 0, result.stderr
    stored = json.loads((ROOT / "output" / "provenance.json").read_text(encoding="utf-8"))
    assert stored["chain_hash"] in result.stdout


def test_verify_fails_when_a_sealed_file_is_altered(tmp_path: Path) -> None:
    """Changing one byte of a sealed file, in each category, makes ``--verify`` fail."""
    for name in (
        "src/twoprimes/primality.py",
        "tests/test_primality.py",
        "data/challenges.json",
        "output/results.json",
    ):
        copy = _copy_tree(tmp_path)
        target = copy / name
        target.write_bytes(target.read_bytes() + b" ")
        result = _verify(copy)
        assert result.returncode == 1, name
        assert name in result.stderr
        shutil.rmtree(copy)


def test_verify_fails_on_added_or_removed_sealed_file(tmp_path: Path) -> None:
    """A new file in a sealed folder, or a deleted sealed file, breaks the seal."""
    copy = _copy_tree(tmp_path)
    (copy / "tests" / "test_extra.py").write_text("x = 1\n", encoding="utf-8")
    assert _verify(copy).returncode == 1
    (copy / "tests" / "test_extra.py").unlink()
    (copy / "data" / "claims.json").unlink()
    assert _verify(copy).returncode == 1


def test_verify_fails_when_a_seal_file_is_edited(tmp_path: Path) -> None:
    """Editing SHA256SUMS (the seal itself) is also detected."""
    copy = _copy_tree(tmp_path)
    sums = copy / "SHA256SUMS"
    sums.write_text(sums.read_text(encoding="utf-8").replace("a", "b", 1), encoding="utf-8")
    assert _verify(copy).returncode == 1


def test_sha256sums_and_intoto_match_the_files() -> None:
    """Every SHA256SUMS line and every in-toto subject equals the file's real digest."""
    lines = (ROOT / "SHA256SUMS").read_text(encoding="utf-8").splitlines()
    assert lines
    for line in lines:
        digest, path = line.split("  ", 1)
        assert hashlib.sha256((ROOT / path).read_bytes()).hexdigest() == digest, path
    statement = json.loads((ROOT / "output" / "provenance.intoto.json").read_text(encoding="utf-8"))
    assert statement["_type"] == "https://in-toto.io/Statement/v1"
    subjects = {s["name"]: s["digest"]["sha256"] for s in statement["subject"]}
    assert subjects == {line.split("  ", 1)[1]: line.split("  ", 1)[0] for line in lines}


def test_frozen_evidence_is_sealed() -> None:
    """The ladder and the pre-registration proofs are inside the seal, never regenerated."""
    sums = (ROOT / "SHA256SUMS").read_text(encoding="utf-8")
    for name in (
        "data/challenge-ladder.json",
        "PREREGISTRATION.md",
        "data/preregistration.sha256",
        "data/preregistration.sha256.tsr",
    ):
        assert f"  {name}\n" in sums, name


def test_run_all_does_not_touch_the_ladder_generator() -> None:
    """``run_all.py`` neither imports nor names the ladder generator."""
    source = (ROOT / "run_all.py").read_text(encoding="utf-8")
    assert LADDER_GENERATOR not in source
    tree = ast.parse(source)
    imported = {
        alias.name
        for node in ast.walk(tree)
        if isinstance(node, ast.Import | ast.ImportFrom)
        for alias in node.names
    } | {node.module or "" for node in ast.walk(tree) if isinstance(node, ast.ImportFrom)}
    assert not any(LADDER_GENERATOR in name for name in imported)
