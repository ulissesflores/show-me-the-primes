#!/usr/bin/env bash
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
#
# Exploratory, NOT registered in A3 (declared deviation, 2026-11-28): on the B200 the registered
# autotune finds 0 valid configs (numIntervals 8 x sievingBlockSize 131072 > 2M) and falls back to a
# default. To compare hardware with the same fixed parameters, run on the B200 the authors' pinned
# RSA-100 command that n2_pod.sh already runs on the H100 as its environment check.
set -euo pipefail
export PATH="/usr/local/cuda/bin:$PATH"
OUT=/workspace/n2-b200-pinned; mkdir -p "$OUT"
BIN=/workspace/cuda-mpqs/build/tests/cuda-mpqs
printf 'instance\tk\texit\twall_s\n' > "$OUT/runs.tsv"
for k in 1 2 3; do
  wd=/workspace/work-pinned-$k; rm -rf "$wd"; mkdir -p "$wd"; rc=0
  t0=$(date +%s.%N)
  (cd "$wd" && timeout 300 "$BIN" --RSA100 --fb_bound 5500000 --sieve_bound 524288 \
    --lp1_bound 1000000000000 --sieve_batch_size 8 --cuda_graph_unroll 0 \
    --params11 2048,8,4,8,512,1024,1024,1024,131072,8100,164 --sieve_hc_dim 12 \
    --lp1_max_witnesses 8388608 --bw_max_solutions 64 --matrix_mode legacy --char_mode none) \
    > "$OUT/pinned100-$k.log" 2>&1 || rc=$?
  t1=$(date +%s.%N)
  printf 'pinned100\t%s\t%s\t%s\n' "$k" "$rc" "$(python3 -c "print(round($t1-$t0,3))")" >> "$OUT/runs.tsv"
done
echo "PINNED DONE" >> "$OUT/runs.tsv"
