# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
# README demo (dark): check the two published primes of RSA-896, reject a made-up factor,
# then verify the seal of the results. Record from the repository root: vhs assets/demo/verify-dark.tape
Output assets/demo/verify-dark.gif
Set Theme {"name":"primes-dark","background":"#1d1b24","foreground":"#f6f1e7","cursor":"#ffb23f","selection":"#4a4558","black":"#1d1b24","red":"#ff7a59","green":"#bfe9d6","yellow":"#ffb23f","blue":"#b9b3c6","magenta":"#ff7a59","cyan":"#bfe9d6","white":"#f6f1e7","brightBlack":"#76708a","brightRed":"#ff7a59","brightGreen":"#bfe9d6","brightYellow":"#ffb23f","brightBlue":"#b9b3c6","brightMagenta":"#ff7a59","brightCyan":"#bfe9d6","brightWhite":"#ffffff"}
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
