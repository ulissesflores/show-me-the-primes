# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
# README demo (light): check the two published primes of RSA-896, reject a made-up factor,
# then verify the seal of the results. Record from the repository root: vhs assets/demo/verify-light.tape
Output assets/demo/verify-light.gif
Set Theme {"name":"primes-light","background":"#f6f1e7","foreground":"#1d1b24","cursor":"#9a5b00","selection":"#d9d0bf","black":"#1d1b24","red":"#b5401f","green":"#1f6f5a","yellow":"#9a5b00","blue":"#5a5468","magenta":"#b5401f","cyan":"#1f6f5a","white":"#5a5468","brightBlack":"#5a5468","brightRed":"#b5401f","brightGreen":"#1f6f5a","brightYellow":"#9a5b00","brightBlue":"#5a5468","brightMagenta":"#b5401f","brightCyan":"#1f6f5a","brightWhite":"#1d1b24"}
Source assets/demo/_common.tape
Hide
Type `N=$(jq -r '.challenges[]|select(.name=="RSA-896").n' data/challenges.json)` Enter
Type `P=$(jq -r '.challenges[]|select(.name=="RSA-896").p' data/challenges.json)` Enter
Type "uv run python -c pass && clear" Enter
Sleep 2s
Show
Type "# RSA-896: both primes are public. Check them (N and P read from data/challenges.json)." Enter
Sleep 400ms
Type 'uv run python -m twoprimes verify "$N" "$P"' Sleep 400ms Enter
Sleep 3s
Type "# A made-up factor does not pass." Enter
Sleep 300ms
Type 'uv run python -m twoprimes verify "$N" 1234567891' Sleep 400ms Enter
Sleep 3s
Type "# Verify the sealed research inputs and results: recompute the chain hash." Enter
Sleep 300ms
Type "uv run python make_provenance.py --verify" Sleep 400ms Enter
Sleep 4s
