# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Runtime proof that the attack lab touches no file, network, process or native code (PEP 578).

Purpose
-------
``tests/test_lab.py`` checks the lab's source tree for forbidden imports. This file checks the
running program: a ``sys.addaudithook`` hook fails the moment the interpreter raises an
``open``, ``socket``, ``subprocess``, ``os.system``, ``exec``, ``ctypes`` or process-spawning
event while lab functions execute. An audit hook cannot be removed once installed, so the hook
is inert unless a ``guard()`` block is active; pytest itself, which opens files all the time,
runs outside the guard. The hook is also tested against deliberate violations so that a silent
hook cannot pass.

How to run
----------
``uv run pytest -q tests/test_lab_audit.py``

Author
------
Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
https://github.com/ulissesflores/show-me-the-primes
"""

from __future__ import annotations

import random
import socket
import subprocess
import sys
from collections.abc import Callable, Iterator
from contextlib import contextmanager

from twoprimes import lab

SEED = 20261127
#: Events that are forbidden while a guard is active, by exact name.
FORBIDDEN_EVENTS = frozenset(
    {
        "open",
        "exec",
        "os.system",
        "os.exec",
        "os.posix_spawn",
        "os.spawn",
        "os.fork",
        "os.forkpty",
        "subprocess.Popen",
    }
)
#: Event-name prefixes that are forbidden while a guard is active.
FORBIDDEN_PREFIXES = ("socket.", "ctypes.", "urllib.", "http.client.")
_STATE: dict[str, object] = {"active": False, "seen": []}


class AuditViolationError(RuntimeError):
    """Raised by the hook inside a guard when a forbidden event fires."""


def _hook(event: str, args: tuple[object, ...]) -> None:
    """Fail on a forbidden event while a guard is active.

    Parameters
    ----------
    event : str
        Name of the audit event.
    args : tuple
        Event arguments (unused).
    """
    if _STATE["active"] and (event in FORBIDDEN_EVENTS or event.startswith(FORBIDDEN_PREFIXES)):
        seen = _STATE["seen"]
        assert isinstance(seen, list)
        seen.append(event)
        raise AuditViolationError(event)


sys.addaudithook(_hook)


@contextmanager
def guard() -> Iterator[list[str]]:
    """Activate the hook for the duration of a ``with`` block.

    Yields
    ------
    list of str
        The forbidden events seen so far; it stays non-empty even if the code under test
        swallows the exception.
    """
    seen: list[str] = []
    _STATE["seen"] = seen
    _STATE["active"] = True
    try:
        yield seen
    finally:
        _STATE["active"] = False


def lab_battery() -> list[object]:
    """Call every public lab function on synthetic keys and return their results.

    Returns
    -------
    list
        The results, only so that the caller can check that the battery really ran.
    """
    rng = random.Random(SEED)
    out: list[object] = []
    small = lab.small_factor_key(rng)
    balanced = lab.balanced_key(rng)
    smooth = lab.smooth_p_minus_1_key(rng)
    close = lab.close_primes_key(rng)
    shared = lab.shared_prime_keys(rng)
    wiener_key = lab.small_d_key(rng)
    e3_key, _message, cipher = lab.small_e_message(rng)
    out += [small, balanced, smooth, close, wiener_key, e3_key]
    out.append(lab.trial_division(small.n))
    out.append(lab.pollard_rho(balanced.n, max_steps=200_000))
    out.append(lab.pollard_p_minus_1(smooth.n, bound=1000))
    out.append(lab.fermat(close.n, max_steps=10_000))
    out.append(lab.shared_factors([k.n for k in shared]))
    out.append(lab.wiener(wiener_key.n, wiener_key.e))
    out.append(lab.small_exponent_message(cipher, 3))
    out.append(lab.integer_root(10**30, 3))
    out.append(lab.private_exponent(wiener_key.e, wiener_key.p, wiener_key.q))
    out.append(lab.random_prime(64, rng))
    return out


def test_lab_runs_without_file_network_process_or_native_events() -> None:
    """A full pass over the lab raises no forbidden audit event."""
    with guard() as seen:
        results = lab_battery()
    assert seen == []
    assert len(results) == 16
    small = results[0]
    assert isinstance(small, lab.SyntheticKey)
    assert results[6] == (small.p, small.q)  # the battery produced real output


def _attempt(action: Callable[[], object]) -> list[str]:
    """Run ``action`` inside a guard and return the forbidden events it triggered.

    Parameters
    ----------
    action : callable
        Code that should violate the policy.

    Returns
    -------
    list of str
        The events seen.
    """
    with guard() as seen:
        try:
            action()
        except AuditViolationError:
            pass
    return seen


def test_the_hook_really_fires_on_each_forbidden_category() -> None:
    """Opening a file, a socket, a process, a shell, ``exec`` and ctypes are all caught."""
    import ctypes

    assert _attempt(lambda: open(__file__, "rb")) == ["open"]
    assert _attempt(lambda: socket.socket()) == ["socket.__new__"]
    assert _attempt(lambda: subprocess.run(["true"], check=False)) == ["subprocess.Popen"]
    assert _attempt(lambda: __import__("os").system("true")) == ["os.system"]
    assert _attempt(lambda: exec("1 + 1")) == ["exec"]
    assert _attempt(lambda: ctypes.CDLL(None)) == ["ctypes.dlopen"]


def test_the_guard_is_scoped_and_the_lab_rejects_paths_before_any_io() -> None:
    """Outside a guard the same calls work; inside, path-like lab inputs raise TypeError."""
    with open(__file__, "rb") as handle:
        assert handle.read(1)
    with guard() as seen:
        try:
            lab.trial_division("/etc/passwd")  # type: ignore[arg-type]
        except TypeError:
            pass
    assert seen == []
