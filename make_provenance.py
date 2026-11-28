#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Seal the repository: one chain hash, a SHA256SUMS file and an in-toto statement.

Purpose
-------
Bind code, tests, declared data and derived results to a single SHA-256 ``chain_hash`` and
publish the same digests in two standard formats, so that a reviewer can check the seal with
the tools they already have. The ``chain_hash`` is the SHA-256 of a canonical JSON document
listing the digest of every sealed file; it depends on file bytes only, never on the machine,
the clock or the Python version. Everything that does vary by machine (figures, lock files,
platform, Python version, git commit) is recorded under "Informational (NOT hashed)".

Inputs
------
The files selected by ``SEALED`` below (code, tests, data, results) and, for the informational
block only, the figures, the lock files, the pre-registration ``.ots`` proof and the git state.

Outputs
-------
``output/provenance.json``   chain hash, per-file digests, informational block.
``output/hash-chain.md``     the same information for humans.
``SHA256SUMS``              one line per sealed file; ``shasum -a 256 -c SHA256SUMS`` must pass.
``output/provenance.intoto.json``  an in-toto v1 statement whose subjects are the sealed files
(a SLSA v1 provenance predicate that records ``run_all.py`` as the entry point; it is not
signed and claims no SLSA level).

How to run
----------
``python make_provenance.py``            write the four files (seal).
``python make_provenance.py --verify``   recompute and fail on any changed, missing or new
sealed file, or on a seal file that no longer matches the sealed digests.

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import argparse
import hashlib
import json
import platform
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "output"
ARTIFACT = "show-me-the-primes"
REPO_URL = "https://github.com/ulissesflores/show-me-the-primes"

#: Sealed files by category. Patterns are relative to the repository root.
SEALED: dict[str, list[str]] = {
    "code": [
        "make_provenance.py",
        "run_all.py",
        "src/twoprimes/*.py",
        "scripts/*.py",
        "scripts/*.sh",
    ],
    "tests": ["tests/*.py"],
    "data": [
        "PREREGISTRATION.md",
        "paper_numbers.json",
        "data/*.json",
        "data/n2/*/*",
        "data/certificates/*",
        "data/preregistration.sha256",
        "data/preregistration.sha256.tsq",
        "data/preregistration.sha256.tsr",
        "data/timestamps/*",
    ],
    "results": ["output/results.json", "output/parts/*.json"],
}
#: Files recorded but not hashed into the chain (they vary by machine or are upgraded later).
INFORMATIONAL = ["uv.lock", "requirements.lock", "data/preregistration.sha256.ots"]
FIGURES = "output/figures/*"
SEAL_FILES = [
    "output/provenance.json",
    "output/hash-chain.md",
    "SHA256SUMS",
    "output/provenance.intoto.json",
]


def sha256(path: Path) -> str:
    """Return the SHA-256 hex digest of a file.

    Parameters
    ----------
    path : pathlib.Path
        File to hash.

    Returns
    -------
    str
        Lowercase hex digest of the file bytes.
    """
    return hashlib.sha256(path.read_bytes()).hexdigest()


def collect(root: Path = ROOT) -> dict[str, dict[str, str]]:
    """Hash every sealed file, grouped by category.

    Parameters
    ----------
    root : pathlib.Path, optional
        Repository root.

    Returns
    -------
    dict
        ``{category: {relative_path: sha256}}`` with sorted paths.
    """
    sealed: dict[str, dict[str, str]] = {}
    for category, patterns in SEALED.items():
        paths = {p for pattern in patterns for p in root.glob(pattern) if p.is_file()}
        sealed[category] = {
            p.relative_to(root).as_posix(): sha256(p) for p in sorted(paths) if p.suffix != ".pyc"
        }
    return sealed


def chain_hash(sealed: dict[str, dict[str, str]]) -> str:
    """Compute the chain hash of a sealed-file table.

    Parameters
    ----------
    sealed : dict
        Output of ``collect``.

    Returns
    -------
    str
        SHA-256 hex digest of the canonical JSON of ``{"artifact": ..., "sealed": sealed}``.
    """
    canonical = json.dumps(
        {"artifact": ARTIFACT, "sealed": sealed}, sort_keys=True, ensure_ascii=False
    ).encode("utf-8")
    return hashlib.sha256(canonical).hexdigest()


def flat(sealed: dict[str, dict[str, str]]) -> dict[str, str]:
    """Merge the categories into one ``{path: sha256}`` mapping.

    Parameters
    ----------
    sealed : dict
        Output of ``collect``.

    Returns
    -------
    dict
        Sorted ``{path: sha256}``.
    """
    return dict(sorted((p, h) for files in sealed.values() for p, h in files.items()))


def git_commit(root: Path = ROOT) -> str:
    """Return the current git commit, or ``"n/a"`` when it cannot be read.

    Parameters
    ----------
    root : pathlib.Path, optional
        Repository root.

    Returns
    -------
    str
        Commit hash or ``"n/a"``.
    """
    try:
        done = subprocess.run(
            ["git", "rev-parse", "HEAD"], cwd=root, capture_output=True, text=True, timeout=10
        )
    except (OSError, subprocess.SubprocessError):
        return "n/a"
    return done.stdout.strip() if done.returncode == 0 and done.stdout.strip() else "n/a"


def informational(root: Path = ROOT) -> dict[str, Any]:
    """Collect what varies by machine or time; it is recorded but never hashed.

    Parameters
    ----------
    root : pathlib.Path, optional
        Repository root.

    Returns
    -------
    dict
        Platform, Python version, git commit, and digests of figures and lock files.
    """
    extra = {f: sha256(root / f) for f in INFORMATIONAL if (root / f).is_file()}
    figures = {
        p.relative_to(root).as_posix(): sha256(p) for p in sorted(root.glob(FIGURES)) if p.is_file()
    }
    return {
        "note": (
            "Recorded, not hashed: these values vary by machine or toolchain, or are upgraded "
            "after the seal, so folding them into chain_hash would break the guarantee."
        ),
        "platform": platform.platform(),
        "python": sys.version.split()[0],
        "git_commit": git_commit(root),
        "lock_and_proof_files_sha256": extra,
        "figures_sha256": figures,
    }


def render_sums(sealed: dict[str, dict[str, str]]) -> str:
    """Render the ``SHA256SUMS`` text for a sealed-file table.

    Parameters
    ----------
    sealed : dict
        Output of ``collect``.

    Returns
    -------
    str
        One ``<digest>  <path>`` line per file, sorted by path.
    """
    return "".join(f"{h}  {p}\n" for p, h in flat(sealed).items())


def render_intoto(record: dict[str, Any]) -> str:
    """Render the in-toto statement for a provenance record.

    Parameters
    ----------
    record : dict
        The content of ``output/provenance.json``.

    Returns
    -------
    str
        JSON text of an in-toto v1 statement with a SLSA v1 provenance predicate.
    """
    subjects = [{"name": p, "digest": {"sha256": h}} for p, h in flat(record["sealed"]).items()]
    lock = record["informational"]["lock_and_proof_files_sha256"].get("uv.lock")
    deps = [{"uri": "uv.lock", "digest": {"sha256": lock}}] if lock else []
    statement = {
        "_type": "https://in-toto.io/Statement/v1",
        "subject": subjects,
        "predicateType": "https://slsa.dev/provenance/v1",
        "predicate": {
            "buildDefinition": {
                "buildType": f"{REPO_URL}/blob/main/run_all.py",
                "externalParameters": {"entrypoint": "python run_all.py"},
                "internalParameters": {},
                "resolvedDependencies": deps,
            },
            "runDetails": {
                "builder": {"id": f"{REPO_URL}/blob/main/make_provenance.py"},
                "metadata": {"invocationId": "unsigned-local-seal"},
                "byproducts": [{"name": "chain_hash", "digest": {"sha256": record["chain_hash"]}}],
            },
        },
    }
    return json.dumps(statement, indent=2, sort_keys=True) + "\n"


def render_markdown(record: dict[str, Any]) -> str:
    """Render ``output/hash-chain.md`` for a provenance record.

    Parameters
    ----------
    record : dict
        The content of ``output/provenance.json``.

    Returns
    -------
    str
        Markdown text for humans.
    """
    lines = [
        "# Hash chain",
        "",
        f"- **chain_hash** (SHA-256 over code, tests, declared data and derived results): "
        f"`{record['chain_hash']}`",
        "- Recompute with `python make_provenance.py --verify`; cross-check with "
        "`shasum -a 256 -c SHA256SUMS`.",
        "- The chain depends on file bytes only. Running `python run_all.py` on any machine "
        "rebuilds the derived results and must reproduce this value.",
        "",
    ]
    titles = {
        "code": "Code (hashed)",
        "tests": "Tests (hashed)",
        "data": "Declared data and frozen evidence (hashed)",
        "results": "Derived results (hashed)",
    }
    for category in SEALED:  # fixed order, independent of how the JSON was read back
        lines += [f"## {titles[category]}", ""]
        lines += [f"- `{h}`  {p}" for p, h in sorted(record["sealed"][category].items())]
        lines.append("")
    info = record["informational"]
    lines += [
        "## Informational (NOT hashed)",
        "",
        f"- {info['note']}",
        f"- platform: `{info['platform']}`",
        f"- python: `{info['python']}`",
        f"- git_commit: `{info['git_commit']}`",
    ]
    lines += [f"- `{h}`  {p}" for p, h in sorted(info["lock_and_proof_files_sha256"].items())]
    lines += [f"- `{h}`  {p}" for p, h in sorted(info["figures_sha256"].items())]
    return "\n".join(lines) + "\n"


def seal(root: Path = ROOT) -> dict[str, Any]:
    """Write the four seal files.

    Parameters
    ----------
    root : pathlib.Path, optional
        Repository root.

    Returns
    -------
    dict
        The provenance record that was written.
    """
    sealed = collect(root)
    record: dict[str, Any] = {
        "artifact": ARTIFACT,
        "chain_hash": chain_hash(sealed),
        "sealed": sealed,
        "informational": informational(root),
    }
    out = root / "output"
    out.mkdir(exist_ok=True)
    (out / "provenance.json").write_text(
        json.dumps(record, indent=2, sort_keys=True, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    (out / "hash-chain.md").write_text(render_markdown(record), encoding="utf-8")
    (root / "SHA256SUMS").write_text(render_sums(sealed), encoding="utf-8")
    (out / "provenance.intoto.json").write_text(render_intoto(record), encoding="utf-8")
    return record


def verify(root: Path = ROOT) -> list[str]:
    """Recompute the seal and list every discrepancy.

    Parameters
    ----------
    root : pathlib.Path, optional
        Repository root.

    Returns
    -------
    list of str
        One message per changed, missing or new sealed file and per seal file that does not
        match; empty when the seal holds.
    """
    stored_path = root / "output" / "provenance.json"
    if not stored_path.is_file():
        return ["output/provenance.json is missing"]
    stored = json.loads(stored_path.read_text(encoding="utf-8"))
    problems: list[str] = []
    for name in SEAL_FILES:
        if not (root / name).is_file():
            problems.append(f"{name}: missing")
    current = collect(root)
    old, new = flat(stored["sealed"]), flat(current)
    for path in sorted(old.keys() | new.keys()):
        if path not in new:
            problems.append(f"{path}: sealed file is missing")
        elif path not in old:
            problems.append(f"{path}: file is not in the seal (new)")
        elif old[path] != new[path]:
            problems.append(f"{path}: content changed since the seal")
    if chain_hash(current) != stored["chain_hash"]:
        problems.append("chain_hash differs from output/provenance.json")
    expected = {
        "SHA256SUMS": render_sums(stored["sealed"]),
        "output/provenance.intoto.json": render_intoto(stored),
        "output/hash-chain.md": render_markdown(stored),
    }
    for rel, text in expected.items():
        target = root / rel
        if target.is_file() and target.read_text(encoding="utf-8") != text:
            problems.append(f"{rel}: does not match output/provenance.json")
    return problems


def main(argv: list[str] | None = None) -> int:
    """Seal or verify according to the command line.

    Parameters
    ----------
    argv : list of str, optional
        Command-line arguments; defaults to ``sys.argv[1:]``.

    Returns
    -------
    int
        0 on success, 1 when ``--verify`` finds a discrepancy.
    """
    parser = argparse.ArgumentParser(description="Seal or verify the repository provenance.")
    parser.add_argument("--verify", action="store_true", help="recompute and compare, no writes")
    args = parser.parse_args(argv)
    if args.verify:
        problems = verify()
        if problems:
            sys.stderr.write("\n".join(problems) + "\nseal broken\n")
            return 1
        stored = json.loads((OUT / "provenance.json").read_text(encoding="utf-8"))
        sys.stdout.write(f"seal holds. chain_hash: {stored['chain_hash']}\n")
        return 0
    record = seal()
    sys.stdout.write(f"chain_hash: {record['chain_hash']}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
