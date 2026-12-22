# Pre-registration — Show Me the Primes cost model

Author: Carlos Ulisses Flores (ORCID 0000-0002-6034-7765), Codex Hash Ltda.
Status: FROZEN on 2026-11-27. The SHA-256 of everything above the "Amendments" heading is
stored in `data/preregistration.sha256` and checked by `tests/test_preregistration.py`. From
here on, changes are only allowed as dated amendments in the "Amendments" section at the end;
earlier text is never rewritten.

## 1. RSA-270 prediction (written 2026-11-27 20:05 -03:00, before any search for its cost)

Context. RSA-270 has 270 decimal digits and 895 bits; RSA-896 has 270 decimal digits and 896 bits.
At the time of writing, the author has not seen any published compute cost for the RSA-270
factorization (attributed to Eric Lu / Cognition, reported 2026-11-12). The only RSA-270 facts
read so far are its size, date and attribution.

Anchor. RSA-896 (Weis, 2026-09-19) reported about 30 H100 GPU-years in total, of which about
20.3 GPU-years (177,929 GPU-hours) were sieving. The heuristic GNFS cost ratio
L(2^896) / L(2^895), with L[1/3, (64/9)^(1/3)] and o(1) dropped, is 1.028; size alone therefore
predicts RSA-270 to cost about 0.97 times RSA-896.

Prediction. The total compute reported for RSA-270, expressed in H100 GPU-year equivalents, lies
in the band **10 to 90 H100 GPU-years** (a factor of 3 on either side of 29). If only sieving is
reported, the band is **7 to 61 GPU-years** (the same factor of 3 around 20.3 x 0.97).

What this tests. This compares two factorizations of almost the same size by different teams,
software builds and hardware. It measures **variance between teams and hardware at constant
size (895 vs 896 bits)**. It is **NOT a validation of the scaling law** and says nothing about
extrapolation to 1024 or 2048 bits.

Unit conversion rule (fixed now, before the search). If the cost is reported in another GPU
model, it is converted to H100 equivalents only by a ratio taken from a public benchmark of the
same software (CADO-NFS or the reported tool) on both GPUs. If no such benchmark exists, the
result is reported in its original unit with the verdict "not comparable" and the prediction is
declared untested. Dollar or energy figures are never converted into GPU-years.

Decision rule. Inside the band: "consistent". Outside the band: "inconsistent", reported in
`docs/findings.md` with the observed factor. No cost published: "untested", stated as such. If
the cost turns out to have been public before the SHA-256 of this file was fixed, this test is
downgraded to "not blind" and declared.

## 2. Cost-model components, tolerance and the RSA-240 x RSA-250 consistency check

Fixed here before the cost model (`twoprimes.scale`) is run for the first time; the reasoning is
in `docs/adr/0003-cost-model-tolerance.md`.

- Model: cost(b) = A x L(b), L[1/3, (64/9)^(1/3)] with o(1) = 0; A calibrated per hardware class.
- Component: total reported compute (sieving + linear algebra + filtering). Sieving-only figures
  are labelled when no total exists.
- Output: every extrapolated cost or energy value is a [min, max] band; a single number fails a test.
- Consistency check (known result, NOT blind): predicted RSA-250 / RSA-240 ratio = 2.713.
  Tolerance: observed total-compute ratio in [1.81, 4.07]. RSA-240 and RSA-250 are excluded from
  calibration. If the observed ratio falls outside, all bands are widened by the observed error
  factor and the failure is reported in `docs/findings.md`.
- Software drift RSA-768 -> RSA-240 is reported as measured and not used as a correction.
- Statement carried by every output that reaches 1024 or 2048 bits: "extrapolation, not validated".

## 3. Decision rule for the article

The article reports, for each of the checks above, the pre-registered outcome label
("consistent", "inconsistent", "untested", "not blind") exactly as produced by the code. No
check is dropped after its result is known.

## Amendments

### A1 — Measured factoring ladder, 60 to 100 digits (2026-11-28, before any instance was run)

Added as the central validation of the cost model's shape on hardware the author controls. The
RSA-270 check of section 1 is unchanged (its outcome stays `untested`).

- Inputs: 45 balanced semiprimes, five per size of 60, 65, ..., 100 decimal digits, p and q of
  half the size each, drawn with `secrets` (no seed) by `scripts/generate_measure_ladder.py`.
  Only N is written (`data/measure-ladder.json`), committed before the first run; the factors
  are known only from the measurement. A random run order, also drawn with `secrets`, is stored
  in the same file, so night-time drift is not confounded with size.
- Software: CADO-NFS commit 692ecb7e62f0f3bdab88ee44cc60b8ded0ea1a1b (2026-10-02), default
  parameter files, Apple clang 17, GMP 6.3.0, 8 threads (`-t 8`), `nice -n 19`.
- Hardware: Apple M4 Pro (10 performance + 4 efficiency cores, 48 GB), on mains power; the runner
  pauses before an instance while on battery. Thermal state is logged per instance.
- Primary measure: total CPU seconds of the whole factorization as reported by CADO-NFS. Wall
  time, per-phase times and peak resident memory are secondary. A run is accepted only if the
  printed factors multiply to N and both pass Baillie-PSW.
- Cap: 6 hours of wall time per instance. A run that fails or hits the cap is reported as
  censored, never dropped and never re-run with other settings.
- Pilot: before generating the ladder, one 60-digit and one 80-digit number (not in the ladder)
  are factored to check the pipeline and the duration estimate; they are not data.
- C1 (out-of-sample, the decision check): fit ln T = a + ln L[1/3, (64/9)^(1/3)] (o(1) = 0, only
  a free) on the uncensored runs of 60 to 95 digits; s = residual standard deviation. Predicted
  band for the median CPU time at 100 digits: exp(yhat +/- 2 s), yhat = a + ln L(mean bits of
  the 100-digit runs). Outcome "consistent" if the observed median falls inside, otherwise
  "inconsistent". Censored 100-digit runs enter the median at their cap.
- C2 (shape comparison, reported in full): Gaussian AIC on all uncensored runs for five laws:
  L[1/3] with fixed constant (1 parameter), L[1/3] with free constant, L[1/2] with free
  constant, exponential in bits, power of bits (2 parameters each). Delta-AIC of every model is
  reported. Expectation, stated so it can fail: the fixed-constant L[1/3] law is within
  delta-AIC 2 of the best model. In a range this narrow the laws may not be distinguishable;
  that is itself reported, not hidden.
- C3 (descriptive): spread of CPU time between the five instances of each size (coefficient of
  variation), the control missing from a single-number calibration.
- C4 (descriptive): share of linear algebra in total CPU time, per size.
- Code fixed before the data: `src/twoprimes/ladder_fit.py`, tested on synthetic data with known
  answers by `tests/test_ladder_fit.py`.

### A2 — E-N3: unconventional versus classic factoring, 20 to 76 bits (2026-11-28, before any instance was run)

Added after the A1 ladder finished, so the two never shared the machine. It asks one question:
do the two "unconventional" families most often proposed for factoring, simulated annealing (the
software form of the QUBO/Ising formulations) and a genetic algorithm, grow more slowly with the
size of N than Pollard rho? Nothing in sections 1 to 3 or in A1 changes.

- Inputs: 40 balanced semiprimes, five per size of 20, 28, ..., 76 bits, p and q of half the bits
  each, drawn with `secrets` (no seed) by `scripts/run_en3.py generate`. Only N is written
  (`data/en3-instances.json`), together with a random order of the 160 (instance, method) pairs,
  also drawn with `secrets`; the file is committed before the first run.
- Methods (code fixed before the data, `src/twoprimes/unconventional.py`, tested by
  `tests/test_unconventional.py`):
  - `anneal`: simulated annealing over the free bits of p and q on the energy bitlen(|N - p q|),
    2000 sweeps per restart, geometric temperature 4.0 to 0.05, restarts until solved.
  - `genetic`: genetic algorithm over candidate p with fitness N mod p, population 64, 500
    generations per restart, tournament selection, uniform crossover, bit-flip mutation 0.02.
  - `rho`: Pollard rho from `twoprimes.lab`, map constant raised when the cycle closes on N.
  - `qs`: the self-initialising quadratic sieve of SymPy 1.14.0 (`sympy.ntheory.qs`), factor-base
    bound B = max(200, exp(0.5 sqrt(ln N ln ln N))), sieve interval M = max(10 B, 5000).
- Software and hardware: CPython 3.13.9 through `uv`, one process, one core; Apple M4 Pro on mains
  power (the runner waits while on battery); nothing heavy runs in parallel.
- Measure: `time.perf_counter` seconds per solve. Each pair repeats the solve (fresh seed for the
  two heuristics) until 0.2 s have accumulated, and the mean is recorded. A single solve that
  passes 120 s, or ends without a valid factor, censors the pair, which stops there. A solve is accepted only if the two factors
  multiply to N and both pass Baillie-PSW. Censored pairs are reported, never dropped, never re-run.
- Fit, per method: log2 T = a + k bits by least squares, 95% interval for k from Student t.
  Excluded from the fit: censored pairs; every pair of a size where 3 or more of the 5 are
  censored; means below 1e-4 s (dominated by call overhead). A method is fitted only if at least
  3 sizes remain; otherwise its fit is reported as absent.
- Verdicts, for `anneal` and for `genetic`, with the expectation stated so it can fail:
  - `scales_better_than_rho`: true if the upper end of the method's 95% interval for k is below
    rho's k. Expected: false for both.
  - `solves_fewer_sizes_than_rho`: true if the largest size with no censored pair is smaller for
    the method than for rho. Expected: true for both.
  - Reported without a verdict: rho's k (the textbook reference is 0.25, from T ~ N^(1/4)), the
    k of `qs`, censored counts per size and the largest size fully solved, for every method.
- Scope, said before the data: this is pure Python on one core, so only the slopes k are
  comparable between methods; the constants a are not, and no number here says anything about
  RSA-2048 or about quantum annealers. Statistics written by `scripts/run_en3.py analyse` to
  `data/en3-analysis.json`.

### A3 — N2: one GPU code on an NVIDIA B200 and an H100 SXM (2026-11-28, before any GPU was rented)

Added to measure, with one fixed program, how much faster a B200 is than an H100 SXM and whether
that ratio is the same in every phase. The cost model joins B200-class and H100 anchors into one
"GPU class"; this checks that assumption with data the author controls. It is the quadratic
sieve, not the number field sieve of the records: **QS, not GNFS; the ratio converts no anchor
and `GPU_CONVERSIONS` stays empty** (section 1's conversion rule needs the same software as the
anchor). Nothing in sections 1 to 3, A1 or A2 changes.

- Inputs (`data/n2-instances.json`, committed before the first rental): RSA-100, and one balanced
  110-digit semiprime drawn with `secrets` by `scripts/run_n2.py generate` (only N stored). A
  70-digit semiprime in the same file is for the build check only and is not data.
- Software: CUDA-MPQS v1.0.8 (commit 99c61967585b97a71b28fbaf19690af83ac88c17,
  https://github.com/drjanosch42/cuda-mpqs), built on each machine for its own compute capability
  (sm_100 on the B200, sm_90 on the H100; the project's documentation maps "Blackwell" to sm_120,
  which is not the B200). The build, environment record (`nvidia-smi -q`, driver, `nvcc`, host
  CPU and vCPU count) and the runs are done by `scripts/n2_pod.sh`; the binary's sha256 is kept.
- Hardware: RunPod on-demand pods, one GPU each, the same image (CUDA 12.8 or newer). If the
  B200 is not offered on secure cloud, both GPUs move to community cloud, so the two stay alike.
  The B200 pod has 24 vCPU and the H100 pod 8; the matrix step runs on the CPU, so the Matrix
  ratio is reported but not read as a GPU ratio.
- Command, identical on both GPUs (the authors' own protocol for their input-size series):
  `--autotune --autotune_stage1 --autotune_no_history --lp1_bound 1000000000000`, plus
  `--cuda_graph_lp_stride 4` for the 110-digit number (the README's setting for RSA-110). Each
  run gets an empty working directory, so no tuning history carries over.
- Repetitions: per GPU one RSA-100 warm-up run, discarded, then three timed runs of RSA-100 and
  three of the 110-digit number. Statistic: median per phase (Tuning, Autotune, Sieve, Matrix,
  Linear Algebra, Sqrt, Core, Total) as printed by the program's timing summary.
- Acceptance: a run counts only if the printed factors multiply to N and both pass Baillie-PSW. A
  run that fails, prints no factors, or passes its cap (900 s for RSA-100, 1500 s for the
  110-digit number) is censored, reported, never re-run with other settings.
- Environment check (H100 only): three runs of the authors' pinned H100 command for RSA-100 (the
  README's v1.0.8 record, median 29.18 s). A median more than 15% away flags the H100 setup as
  not like theirs; the comparison is still reported, with that flag.
- Ratios: H100 time / B200 time per phase and per instance. Expectations, stated so they can
  fail: the Total ratio falls in [1.1, 2.5] (1.1 if the work tracks the number of multiprocessors,
  148 / 132; up to about 2.4 if it tracks memory bandwidth, 8 / 3.35 TB/s); and the Linear Algebra
  ratio is larger than the Sieve ratio (the hypothesis that "GPU-year" is not one unit along the
  pipeline). Statistics written by `scripts/run_n2.py analyse` to `data/n2-analysis.json`.
- Spending and order: a build check on a cheap GPU first (also compiles for sm_100 without
  running it); then the B200, capped at 40 minutes from creation; then the H100. If the B200 build
  fails within 15 minutes, the B200 is deleted, N2 is reported as not executable and the H100 is
  not rented. Total spend stops before US$ 12; every pod is terminated (not stopped) at the end.
- Scope: one program, two sizes, two rented machines. The numbers describe this code on these
  pods; they do not say how a GNFS campaign would scale, nor anything about RSA-2048 by
  themselves.

### A4 — Outcomes against prediction, and one wording error in the anchor (2026-12-22, after all the data)

Written after every registered check had been run. It changes nothing above the "Amendments"
heading (the hash in `data/preregistration.sha256` still matches that text) and no result; it
records, in one place, which registered predictions held and which did not, and corrects the wording
of the anchor in section 1.

- **A1, C2 did not hold.** The registered expectation was that the fixed-constant L[1/3] law (the
  law of the cost model, with its theoretical constant and o(1) = 0) lies within delta-AIC 2 of the
  best of the five laws. On the 45 measured runs it is 189.17 away (`c2_expectation_fixed_constant_within_delta_aic_2`
  is `false` in `data/measure-ladder-analysis.json`). The best law is L[1/2] with a free constant;
  the exponential in bits is 1.09 away, L[1/3] with a free constant 3.71, the power of bits 19.61.
  Across 60 to 100 digits, CADO-NFS time grows more slowly than the fixed-constant law says: that
  law predicted a median of 10,369 s at 100 digits, the observed median is 2,357 s.
- **A1, C1 held, with a wide band.** The observed 100-digit median (2,357 s) is inside the
  registered band of 1,771 to 60,719 s, so the registered outcome is "consistent". The band spans a
  factor of about 34, and the observed value sits at the low end of it.
- **A1, C3 and C4 (descriptive, no expectation).** The spread between instances of one size has a
  coefficient of variation of 2.3% to 13.9%. The share of linear algebra in CPU time is 2.8% to
  3.8% up to 90 digits and about 9% to 10% at 95 and 100 digits.
- **A2 held.** For `anneal` and for `genetic` both registered verdicts came out as expected:
  neither scales better than Pollard rho (k = 0.67 and 0.41 against 0.26) and both solve fewer
  sizes (36 and 52 bits against 76).
- **A3 did not hold on two of its three checks.** The H100 / B200 Total ratio was expected in
  [1.1, 2.5]; it came out 0.94 (RSA-100) and 0.90 (110 digits), so the H100 took 6% and 10% less
  time with this program. On both GPUs the program's autotune found no valid configuration and
  fell back to a default, so the test measures that fallback and not either GPU at its best; with
  the authors' own pinned command the exploratory ratio is 1.14 (B200 faster). The Linear Algebra ratio larger than the Sieve ratio did hold, on both sizes. The H100
  environment check failed: median 36.75 s against 29.18 s (26% away, the limit was 15%).
- **Section 1, RSA-270:** still `untested` (no compute cost found in a readable source at the last
  check, 2026-11-27). **Section 2, RSA-250 over RSA-240:** inside the registered tolerance, labelled
  a consistency check and not a blind test, as registered.
- **Wording error in the anchor of section 1.** The text says RSA-896 "reported about 30 H100
  GPU-years in total". Checked against the source on 2026-12-22 (`saweis.net/posts/rsa-896.html`):
  the post says "about 30 GPU-years of compute time" and does not name a GPU model for that total.
  It names H100 for the nodes ("up to 256 preemptible nodes of 8 H100 each", 10.07 days) and gives
  the sieving window as 177,929 GPU-hours (20.3 GPU-years). The anchor is therefore "about 30
  GPU-years, GPU model not named for the total, H100 named for the fleet and for the sieving".
  The fleet ceiling (2,048 GPUs for 10.07 days) is about 56 GPU-years, so 30 is not a ceiling
  figure. Nothing in the frozen text is edited; the corrected wording is the one used in
  `README.md`, `docs/findings.md` and the site.
- **Consequence for the conclusions.** The 2048-bit extrapolation was already labelled "not
  validated"; A1 adds a direct reason: the fixed-constant shape did not describe a measured
  factoring ladder, so the bands rest on the public anchors (RSA-260 and RSA-896 for GPU-years, and RSA-768 for
  energy) and on theory, not on a shape check of the model itself. The bands are read as a lower bound on the
  uncertainty, as they already were.
