#!/usr/bin/env bash
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
#
# Purpose: run experiment N2 (amendment A3) on one rented GPU: build CUDA-MPQS v1.0.8 for this
#   GPU, record the environment, then time the registered runs. Nothing here is tuned per GPU:
#   the same command runs on every device; only the build target follows the device.
# Inputs: N2_RSA100, N2_N110 and (smoke only) N2_N70 (decimal), N2_LABEL (b200|h100|smoke), N2_BUDGET_S (seconds
#   after which remaining runs are skipped and recorded as not run), optional N2_SMOKE=1
#   (build check only: also compiles for sm_100 without running it, then a 70-digit run).
# Outputs: /workspace/n2-$N2_LABEL/ with env.txt, build.log, sha256 of the binary, one log per
#   run (<instance>-<k>.log, k = 0 is the discarded warm-up) and runs.tsv
#   (instance, k, exit code, wall seconds).
# How to run (on the pod): bash n2_pod.sh   (copied there by scp)
# Status: registered with amendment A3 (2026-11-28), written before any GPU was rented.
# Author: Carlos Ulisses Flores (ORCID 0000-0002-6034-7765)
set -euo pipefail

COMMIT=99c61967585b97a71b28fbaf19690af83ac88c17  # tag v1.0.8
OUT=/workspace/n2-${N2_LABEL:?}
# Non-interactive ssh does not load the image profile: put nvcc and pip-installed cmake on PATH.
export PATH="/usr/local/cuda/bin:$HOME/.local/bin:/usr/local/bin:$PATH"
START=$(date +%s)
mkdir -p "$OUT"
cd /workspace

{
  date -u +%FT%TZ
  # Allow-list of device fields: never the full dump, which carries serial, UUID and PDI of the
  # rented board. The 2026-11-28 runs used the full dump; those identifiers were removed from
  # data/n2/*/env.txt afterwards (docs/privacy-removals.md).
  nvidia-smi -q | grep -E '^(Driver Version|CUDA Version)|Product (Name|Architecture)|VBIOS Version'
  nvidia-smi --query-gpu=name,compute_cap,driver_version,memory.total,clocks.max.sm --format=csv
  nvcc --version | tail -2
  lscpu | grep -E 'Model name|^CPU\(s\)|Thread|Socket'
  nproc
  free -g | head -2
  cmake --version | head -1 || true
} > "$OUT/env.txt" 2>&1

need_cmake() { python3 - <<'EOF'
import re, subprocess, sys
try:
    v = re.search(r"(\d+)\.(\d+)", subprocess.run(["cmake", "--version"], capture_output=True, text=True).stdout)
    sys.exit(0 if v and (int(v[1]), int(v[2])) >= (3, 24) else 1)
except FileNotFoundError:
    sys.exit(1)
EOF
}
need_cmake || pip install -q 'cmake>=3.24' >> "$OUT/build.log" 2>&1

[ -d cuda-mpqs ] || git clone -q https://github.com/drjanosch42/cuda-mpqs.git
git -C cuda-mpqs checkout -q "$COMMIT"
SM=$(nvidia-smi --query-gpu=compute_cap --format=csv,noheader | head -1 | tr -d '.')
echo "GPU_TARGET=$SM" >> "$OUT/env.txt"
(cd cuda-mpqs && cmake -B build -DGPU_TARGET="$SM" -DCMAKE_BUILD_TYPE=Release \
   && cmake --build build -j"$(nproc)") >> "$OUT/build.log" 2>&1
BIN=/workspace/cuda-mpqs/build/tests/cuda-mpqs
sha256sum "$BIN" > "$OUT/binary.sha256"

if [ "${N2_SMOKE:-0}" = 1 ]; then
  (cd cuda-mpqs && cmake -B build100 -DGPU_TARGET=100 -DCMAKE_BUILD_TYPE=Release \
     && cmake --build build100 -j"$(nproc)") >> "$OUT/build100.log" 2>&1 \
     && echo "sm_100 build OK" >> "$OUT/env.txt" || echo "sm_100 build FAILED" >> "$OUT/env.txt"
fi

printf 'instance\tk\texit\twall_s\n' > "$OUT/runs.tsv"
run() {  # run <instance> <k> <cap seconds> <args...>
  local inst=$1 k=$2 cap=$3; shift 3
  if [ $(( $(date +%s) - START )) -ge "${N2_BUDGET_S:?}" ]; then
    printf '%s\t%s\tnot_run_budget\t\n' "$inst" "$k" >> "$OUT/runs.tsv"; return 0
  fi
  local wd="/workspace/work-$inst-$k"; rm -rf "$wd"; mkdir -p "$wd"
  local t0 t1 rc=0
  t0=$(date +%s.%N)
  (cd "$wd" && timeout "$cap" "$BIN" "$@") > "$OUT/$inst-$k.log" 2>&1 || rc=$?
  t1=$(date +%s.%N)
  printf '%s\t%s\t%s\t%s\n' "$inst" "$k" "$rc" "$(python3 -c "print(round($t1-$t0,3))")" >> "$OUT/runs.tsv"
}

COMMON=(--autotune --autotune_stage1 --autotune_no_history --lp1_bound 1000000000000)
if [ "${N2_SMOKE:-0}" = 1 ]; then
  # 70-digit check of the pipeline only (no large prime below ~85 digits, per the README).
  run smoke70 1 900 --N "${N2_N70:?}" \
    --autotune --autotune_stage1 --autotune_no_history --lp1_bound 0
  run rsa100 1 1800 --N "${N2_RSA100:?}" "${COMMON[@]}"
else
  for k in 0 1 2 3; do run rsa100 "$k" 900 --N "${N2_RSA100:?}" "${COMMON[@]}"; done
  if [ "$N2_LABEL" = h100 ]; then
    # Environment check against the authors' pinned H100 command (README, 29.18 s).
    for k in 1 2 3; do run pinned100 "$k" 300 --RSA100 --fb_bound 5500000 --sieve_bound 524288 \
      --lp1_bound 1000000000000 --sieve_batch_size 8 --cuda_graph_unroll 0 \
      --params11 2048,8,4,8,512,1024,1024,1024,131072,8100,164 --sieve_hc_dim 12 \
      --lp1_max_witnesses 8388608 --bw_max_solutions 64 --matrix_mode legacy --char_mode none; done
  fi
  for k in 1 2 3; do run n110 "$k" 1500 --N "${N2_N110:?}" "${COMMON[@]}" --cuda_graph_lp_stride 4; done
fi
nvidia-smi --query-gpu=name,temperature.gpu,clocks.sm --format=csv >> "$OUT/env.txt"
echo "DONE $(( $(date +%s) - START )) s" | tee -a "$OUT/env.txt"
