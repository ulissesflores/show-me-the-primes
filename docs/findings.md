# Findings

Results of the Show Me the Primes repository, one section per deliverable. The numbers of the cost
model, the crossover, the quantum table, the lab and the claims register are asserted by tests
(`tests/test_scale.py`, `tests/test_crossover.py`, `tests/test_quantum.py`, `tests/test_lab.py`,
`tests/test_claims.py`, `tests/test_results_guard.py`) against the committed parts in
`output/parts/` and the merged `output/results.json`. The numbers of the measured ladder (A1), of
E-N3 (A2), of N2 and of the table "What did not hold" are read from the frozen analysis files
`data/measure-ladder-analysis.json`, `data/en3-analysis.json` and `data/n2-analysis.json`, and
`tests/test_findings_numbers.py` checks that the text states what those files say. Source identifiers in brackets are entries of `data/sources.lock.json`.
Costs and energy are always `[min, max]` bands, never single numbers.

## What did not hold

Before the results, the predictions written down in `PREREGISTRATION.md` that came out wrong. They
are listed first on purpose, with the same weight as the ones that held. The full record, with the
numbers, is amendment A4 of the pre-registration.

| Registered prediction | What was expected | What happened | What it changes |
|---|---|---|---|
| A1, C2: shape of the cost law | The fixed-constant L[1/3] law of the model is within 2 AIC points of the best of five laws | **It is 189 points away.** The best law is L[1/2] with a free constant; the fixed-constant law predicted 10,369 s at 100 digits, the observed median is 2,357 s | The model's shape was not confirmed by our own measured ladder (60 to 100 digits). Its bands rest on the public anchors (RSA-260 and RSA-896 for GPU-years, plus RSA-768 for energy) and on theory, not on a shape check. Read them as a lower bound on the uncertainty |
| A3: H100 over B200, Total time | A ratio between 1.1 and 2.5 | **0.94 and 0.90**: the H100 took 6% and 10% less time with this program | Nothing about the GPUs themselves: on both, the program fell back to a default setting, so the test measures that fallback (section N2). With the authors' own settings the B200 was faster (1.14, exploratory) |
| A3: environment check | The authors' H100 command within 15% of their 29.18 s | **36.75 s, 26% away** | The H100 pod is flagged as not like theirs; the comparison is still reported |

Held: A1 C1 (the 100-digit median is inside the registered band, which is wide: a factor of about
34), A2 (annealing and the genetic algorithm scale worse than Pollard rho and solve fewer sizes),
A3 Linear Algebra ratio above the Sieve ratio, and the RSA-250 over RSA-240 consistency check.
RSA-270 stays **untested** (no cost found in a readable source).

One wording error was also corrected: the anchor of RSA-896 is "about 30 GPU-years" as the post says
it. The post names H100 for the nodes and for the sieving window, not for the total (details in
"Projections" below and in A4).

## Cost model and bands

**Model.** `cost(b) = A x L(b)`, `L(b) = exp(c (b ln 2)^(1/3) (ln(b ln 2))^(2/3))`,
`c = (64/9)^(1/3)`, `o(1) = 0`, calibrated per hardware class on total reported compute. The
tolerance and the labels were frozen in `PREREGISTRATION.md` before the model ran.

> [!WARNING]
> The extrapolation up to 2048 bits is NOT validated. Nothing in this repository tests the model
> at 1024 or 2048 bits. The records anchor the model between 768 and 896 bits only.

### RSA-240 x RSA-250 (consistency with a known result, not a blind test)

| Quantity | Value |
|---|---|
| Model ratio L(829) / L(795) | 2.713 |
| Reported ratio, 2700 / 1000 core-years [rsa-250-total-core-years, rsa-240-total-core-years] | 2.7 |
| Pre-registered tolerance | [1.81, 4.07] |
| Verdict | inside the tolerance; bands are not widened |
| Sensitivity, sieving only (2450 / 800) | 3.0625, inside |
| Sensitivity, matrix only (250 / 100) | 2.5, inside |

The check passes, so the consequence written before the run (widen every band by the observed
error factor) was not triggered. It is labelled a consistency check because the published
figures were known when the tolerance was chosen; it is not a blind test and does not validate
extrapolation. A test also runs the failure branch on a synthetic anchor to show the
consequence is applied, never silenced.

### RSA-768 x RSA-240 drift (reported as measured)

The RSA-768 anchor (2000 core-years on a 2.2 GHz Opteron [rsa-768-opteron-years]) predicts
4500 core-years for RSA-240 with the model. The reported figure is 1000 core-years on a Xeon Gold
6130 [rsa-240-total-core-years]. Reported over predicted: 0.22 (predicted over reported: 4.50).
This ratio mixes software progress and per-core hardware (Opteron versus Xeon cores) and the two
cannot be separated with the published figures. It is not used to correct the model.

### RSA-270 (searched only after the freeze)

Pre-registered bands, in H100 GPU-year equivalents: total 10 to 90, sieving only 7 to 61. The
model's own band at 895 bits is 29.2 to 34 GPU-years. The comparison measures variance between
teams and hardware at constant size (895 versus 896 bits); it is NOT a validation of the scaling
law.

Outcome: **untested**. On 2026-11-27 no compute cost for RSA-270 was found in any readable
source: the Wikipedia section states size, date and attribution only [rsa-270-no-cost-found].
The primary announcement, a forum post cited by Wikipedia, answered HTTP 403 and was not read
[rsa-270-mersenneforum-primary]. It may contain a cost. Whether a cost was public before the
pre-registration hash was fixed cannot be evaluated without that post, so the "not blind" clause
stays open. When the post is read, setting `RSA270_OBSERVED_GPU_YEARS` in
`src/twoprimes/scale.py` changes the label with no other code change; a figure in another GPU
model is "not comparable" unless a public same-software benchmark exists. RSA-260 itself ran on
B200, GB200 and GB300 GPUs, not H100 [rsa-260-cognition-gpu-models], so GPU-years are not
converted across models anywhere in this repository.

### Projections (bands)

GPU class, two anchors kept apart by GPU model: RSA-260 (13.5 GPU-years on B200, GB200 and
GB300) and RSA-896 (about 30 GPU-years as declared; the post does not name a GPU model for that
total, it names H100 for the 8-GPU nodes and for the sieving window of 177,929 GPU-hours, so the
anchor is treated as H100 and this is an assumption, not a quote). The fleet ceiling of 2,048
GPUs for 10.07 days would be about 56 GPU-years, so 30 is not a ceiling figure. A B200-class
GPU-year is not assumed equal to an H100
GPU-year: no readable primary or vendor source gives a same-software throughput ratio between
them (the RSA-260 post reports per-model workunit times but no H100 figure), so none is invented
and `GPU_CONVERSIONS` in `src/twoprimes/scale.py` is empty. Each model is projected from its own
anchor and the band spans both projections; a test fails if anchors of different models are
pooled without a conversion factor. If a sourced ratio appears, the choice can be revisited with
a dated amendment. Dollars apply H100 market prices of US$2.69 to US$4.39 per GPU-hour
[h100-runpod-secure-4-39, rsa-260-cognition-usd] to GPU-years of unconverted models and are
indicative only.

Energy is the band over two methods: the RSA-896 run scaled by the model at the 700 W H100 board
power [h100-sxm-tdp-700w], and the RSA-768 estimate of 500,000 kWh
[rsa-768-energy-half-million-kwh] scaled by the model. Both are lower bounds that exclude the
memory and linear-algebra constraint (which dominates at large sizes), cooling and host
machines. The run is not known to be physically realisable at 2048 bits. Every energy figure,
including years of world electricity (28,200 TWh in 2025 [iea-electricity-2025]), carries this
label in its unit field in `output/parts/scale.json`.

| Bits | GPU-years | US dollars | Energy (kWh) | Years of world electricity (excludes the memory and linear-algebra constraint) | Status |
|---|---|---|---|---|---|
| 895 | 29.2 to 34 | 6.88e+05 to 1.31e+06 | 1.79e+05 to 1.98e+07 | 6.35e-09 to 7.02e-07 | next to the anchors |
| 1024 | 900 to 1.05e+03 | 2.12e+07 to 4.04e+07 | 5.52e+06 to 6.11e+08 | 1.96e-07 to 2.17e-05 | extrapolation, not validated |
| 2048 | 1.05e+12 to 1.22e+12 | 2.47e+16 to 4.7e+16 | 6.43e+15 to 7.11e+17 | 228 to 2.52e+04 | extrapolation, not validated |

Limits of these bands. They span only the spread between the two per-model projections, so the
GPU band is narrow (about 1.2 times) and is a lower bound on the uncertainty: the throughput gap
between GPU models is unknown and both anchors come from related GNFS software lines. The energy band is wide (up to about 100 times)
because the two methods disagree by that much. No CPU band is published: with RSA-240 and RSA-250
excluded from calibration the CPU class keeps a single anchor (RSA-768) and a band would collapse
to one number. For reference, published extrapolations (about 1,050 GPU-years and US$30 million
for RSA-1024 [rsa-1024-cognition-78x, rsa-1024-cognition-usd]; two million 2 GHz core-years
[rsa-1024-lenstra-2013]) are inputs to compare with, not outputs of this model.

Figure: `output/figures/fig-cost-bands.png` (and `.svg`).

## Elliptic-curve and ETH crossover

Question per result: does it state an explicit constant or threshold? Without one, no crossover
with a deployed size can be claimed. The hidden constant `c` is never an axis of any figure.

| Result | Explicit constant or threshold? | What is stated |
|---|---|---|
| Google, unconditional factoring [cogentic-factoring-105] | yes | `L_N[1/3, 105]`; at 2048 bits the work exponent is about e^4424 against about e^81 for GNFS (2^6382 against 2^117) |
| An independent author, Semaev index calculus [ic-ecdlp-crossover-v2] | yes | bites only for log2 log2 p at least 6.292e7 (v2; 5e11 in v1), that is b above 2^62920000; unverified (Lean proof with a deliberate sorry) |
| Bochum / MPI-SP [menezes-bochum-bitlength] | labelled | threshold stated by a third party (comment by Menezes): b about 2^(2^17); the paper's own phrase is ambiguous and says nothing about P-256 or Ed25519 |
| Zhejiang [zhejiang-no-explicit-constant] | no | time `2^(O(b / sqrt(log log b)))`, no constant, no crossover in bits; conditional on the unrefereed OpenAI claim |
| OpenAI, ETH [openai-eth-abstract] | no | `2^(n / (log n)^(1/2 + o(1)))` for counting k-SAT; a third-party analysis finds a gain only for n about 10^32 with C = 2 [dias-lima-n-1e32] |

### Inverted threshold per row

A claim `2^(c x shape(b))` beats the generic `2^(b/2)` (for b = 256 that is 2^128) if and only
if `c < (b/2) / shape(b)`. Lower-order terms set to zero. Only forms that state an exponent shape
without a constant can be inverted.

| Row | Form | b | log base | Generic reference | c must be below |
|---|---|---|---|---|---|
| Zhejiang | b / sqrt(log log b) | 256 | log2 | 2^128 | 0.866 |
| Zhejiang | b / sqrt(log log b) | 256 | ln | 2^128 | 0.654 |
| Bochum | b / (log b)^(1/4) | 256 | log2 | 2^128 | 0.841 |
| Bochum | b / (log b)^(1/4) | 256 | ln | 2^128 | 0.767 |

Thresholds for 384 and 521 bits are in `output/results.json` under `crossover`. They are all
below 0.9: a constant of order one or larger gives no win at these sizes, and the sources give no
constant at all, so no win can be claimed.

### Deployed sizes

For every row and each deployed size (256, 384, 521 bits) the results file carries
`claimed_win: false`, the reason and the warning "asymptotic only: no effect at deployed sizes".
A test fails any record at 521 bits or fewer that claims a win without a warning, in the code and
in `output/results.json`.

Figure: `output/figures/fig-crossover.png` (and `.svg`).

## Quantum factoring

Dates are as of 2026-11-27.

### Shor, simulated classically

A classical state-vector simulation (not a quantum computer) of the order-finding step finds
the period for the only two numbers it supports:

| N | base a | counting qubits | true period | period read from the distribution | factors | chance one measurement gives the period |
|---|---|---|---|---|---|---|
| 15 | 7 | 8 | 4 | 4 | 3 x 5 | 0.5 |
| 15 | 11 | 8 | 2 | 2 | 3 x 5 | 0.5 |
| 21 | 2 | 10 | 6 | 6 | 3 x 7 | 0.322273 |
| 21 | 4 | 10 | 3 | 3 | none (odd period) | 0.65523 |
| 21 | 20 | 10 | 2 | 2 | none (a^1 = -1 mod 21) | 0.5 |

Runs that find the period and still yield no factor are kept in the table on purpose: Shor's
algorithm is randomized and some bases fail.

### The quantum gap

The quantum table (15 rows, each citing the source lock) separates two regimes in the
`qubit_regime` column: `physical` and `below threshold`. The only row below threshold is
Google's Willow (105 qubits). Gidney's 2025 design for RSA-2048 needs 897,864 physical
noisy qubits (4.96 days, assuming 0.1% gate error); the largest physical array recorded in this
table is 1,180 qubits (neutral atoms, 2023). Designs on other hardware, such as about 23,000 cat
qubits [aliceandbob-rsa2048], rest on different assumptions and are not directly comparable. The
distance is therefore a band, not a number: 761x the largest array recorded here and 8,551x the
below-threshold chip, counts only, fidelity not included. The demonstrations are tiny (15 and 21; the runs for 21 use compiled
circuits), and a compiled circuit is not evidence of scaling (Smolin, Smith and Vargo 2013).
A 2026-11-23 preprint brings the logical circuit for RSA-2048 below one billion Toffoli gates
[li-2026-rsa2048-below-billion-toffolis] but states no physical-qubit count and no runtime, so it
does not replace Gidney's 897,864 in this comparison; it is in the claims register instead.

## The attack lab


Seven attacks recover the synthetic key built for each, in milliseconds, on keys of 63 to 128
bits generated with a fixed seed: trial division (a 20-bit prime), Pollard rho (two 32-bit
primes), Pollard p-1 (p - 1 smooth below 72), Fermat (two primes less than 2^20 apart), shared
prime across keys (pairwise gcd), Wiener (a 28-bit private exponent) and the unpadded
small-exponent message (e = 3). Each also fails where it should: trial division with a small
bound on two 32-bit primes, Fermat on far primes, Wiener on e = 65537. The lab refuses any
modulus above 256 bits and any non-integer input, so it cannot be pointed at a real key
(ADR-0005). Timings are in `benchmarks/lab_scaling.py`, outside the seal.

## The claims register


28 claims from 2021 to 2026, each with a verdict from the five-value taxonomy:

| verdict | rows |
|---|---|
| verified | 3 |
| real, not factoring | 1 |
| credible, unverified | 9 |
| asymptotic only | 8 |
| rumor | 7 |

The three verified rows are the factorizations of RSA-260, RSA-270 and RSA-896: both primes
are posted and multiply back to N (checked against `data/challenges.json`). The one real
non-factoring attack is the raw-oracle signature forgery (Shea et al.). The five rumors of
November 2026 and the two older ones (Schnorr 2021, the D-Wave "military-grade" headline of 2024) have
no public evidence of the practical break they allege (Schnorr's paper posted operation counts but
no factored number); in the rumor rows the verdict qualifies the claim, and the people who relayed
them are listed separately under `reported_by`. The 2026-11-30 row is the first claim
against post-quantum cryptography with a paper: a quantum algorithm for some Ring- and Module-LWE
instances, asymptotic only, which its authors call not practical for ML-KEM and ML-DSA
[anthropic-lattices-paper1]. The newest row (2026-12-05) records the joint statement in which
Anthropic and OpenAI say their models found weaknesses in some cryptography in use today and
disclosed them to the US government; with no affected system, parameters or artifact published it
is credible but unverified [anthropic-openai-joint-crypto-statement], and the US government's own
assessment is that there is no immediate, widespread threat
[cisa-oncd-nsa-no-widespread-threat-2026-12-02]. Germany's BSI sees no immediate, large-scale
threat and France's ANSSI no immediate practical implication as far as is known; both urge a
prompt post-quantum move [bsi-no-immediate-threat-2026-12-03]
[anssi-no-immediate-implication-2026-12-04]. Three days later Anthropic's usage policy began to bar
using Claude to develop new methods to break widely used cryptography
[anthropic-usage-policy-cryptanalysis-2026-12-08]. Separately, Chrome announced that from 2027-03-15 it
will stop trusting certification-authority keys on ECDSA P-256 [chrome-p256-ca-distrust-2027-03-15]; the
announcement gives the urgency of the post-quantum move as its reason, and no source ties it to the
labs' disclosures. Neither is a claim, so neither is a row.

Three rows were added on 2026-12-09, none of them a factorization. Two quantum resource
estimates, both preprints for machines nobody has built: RSA-2048 below one billion Toffoli gates,
70.1% below Gidney 2025 in the qubit-Toffoli product [li-2026-vs-gidney-2025], and secp256k1 in
about 25.7 days on 19,397 trapped-ion qubits [ionq-2026-secp256k1]. And a second, elementary proof
that the Exponential Time Hypothesis is false, by human authors, asymptotic like the October ones
[mazor-pass-2026-eth]. The Anthropic ETH row gains a source: an independent preprint puts the point
where its algorithm starts to win at about 2^(8.6e9) variables, far beyond any key size
[eth-crossover-3sat-2026-10-30].

### Verifying a claim costs less than producing it

Every row also says how it could be checked and what checking and producing cost, as sourced
text or as an explicit reason why no figure exists (never a bare number):

| verification | rows | what checks it |
|---|---|---|
| two-primes | 8 | multiply the posted primes back to N and test both for primality |
| non-trivial | 20 | referees, a reproduction, or a machine that does not exist; `verification_note` says which |

For the three verified factorizations the asymmetry is the whole story: checking takes one
multiplication and two probable-prime tests, well under a second on a laptop, while producing
RSA-896 took about 30 GPU-years as declared by its author, without a GPU model for that total [rsa-896-weis-gpu-years]. For the
rumors, producing has no cost to state because nothing was produced. Claims the taxonomy cannot
describe on its own (Schnorr's paper was withdrawn on 2021-06-05; the reports behind the D-Wave headline
describe symmetric ciphers while the paper examined here factors an integer, and whether every
report referred to that paper is unresolved; the Ring-LWE rumor of 2026-11-25 was followed five days later by
a published asymptotic attack that no source ties to it) keep their verdict and carry the detail
in `outcome`, as ADR-0005 requires.

## Independent checks added on 2026-11-27

These additions change no published number; they add ways to check the existing ones.

- **A second primality verifier for the record factors.** `twoprimes.ecpp_verify` re-checks the
  52 PARI/GP certificates in pure Python from the Goldwasser-Kilian theorem (curve, Hasse bound,
  `m P = O`, `(m/q) P != O`, gcd checks, last prime below 2^64) and accepts all 52. A
  single-integer change to any step is rejected, with one exact exception that both
  implementations agree on: on a step with `a4 = 0` the curve is `y^2 = x^3 + b` with `b` forced
  by the point, so moving `x` or `y` lands on another twist, and about one case in ten stays a
  correct proof of the same prime.
- **Adversarial primality vectors.** `data/primality-adversarial.json` lists six Carmichael
  numbers of Chernick's form (up to 611 bits), ten strong pseudoprimes to the first prime
  bases (2047 to 3317044064679887385961981) and two prime squares, plus Mersenne primes as
  controls. Every layer of `twoprimes.primality` rejects the composites. No Arnault composite is
  included: it could not be reproduced exactly from the published construction here, and an
  unchecked number is not a vector.
- **Relations instead of values.** `tests/test_metamorphic.py` checks that cost grows with
  size, that `l_ratio` is transitive, that a band contains its own anchor projections and only
  widens when widened, that each inverted crossover threshold substituted back returns
  `2^(b/2)` to 1e-12, and that the written results do not depend on the order of their inputs.
  The last relation found a real defect: the `scale` and `claims` parts were written in input
  order; both now use a canonical order that leaves the committed bytes unchanged.
- **The Shor simulation matches theory.** A seeded sample of 20,000 shots passes a chi-square
  test against the closed-form law of the counting register for six (N, a) pairs, and a
  deliberately wrong period fails it.
- **Pi-derived composites.** `data/nums-series.json` (ADR-0005, section 2, amendment of
  2026-11-27) holds six composites of 256 to 2048 bits derived from the digits of pi. They are
  composites of unknown factorization, not RSA-style semiprimes.
- **Verifying versus producing, measured** (informational, outside the seal, in
  `benchmarks/results/`): see `benchmarks/README.md`.


## A1. A measured factoring ladder, 60 to 100 digits (amendment A1)

Forty-five balanced semiprimes, five at each of 60, 65, ..., 100 decimal digits, factored with
CADO-NFS (commit 692ecb7e62f0f3bdab88ee44cc60b8ded0ea1a1b, default parameters, 8 threads) on an
Apple M4 Pro, in random order. All 45 runs finished and every printed factor pair multiplies back
to N; none was censored. Statistics: `data/measure-ladder-analysis.json`
(`scripts/run_measure_ladder.py analyse`).

| Digits | Median CPU time (s) | Spread between the 5 instances (CV) | Linear algebra share |
|---|---|---|---|
| 60 | 20.7 | 4.2% | 3.8% |
| 70 | 58.6 | 3.7% | 3.3% |
| 80 | 245.5 | 2.3% | 2.8% |
| 90 | 887.6 | 9.8% | 3.4% |
| 95 | 1,249.5 | 13.9% | 9.8% |
| 100 | 2,357.3 | 9.8% | 8.9% |

- **C1 (the decision check) held.** The law is fitted on 60 to 95 digits with only its scale free;
  it predicts a 100-digit median of 10,369 s with the registered band 1,771 to 60,719 s. The
  observed 2,357 s is inside, so the registered outcome is "consistent". The band is wide (about a
  factor of 34) and the observation sits near its low end, so this is a weak confirmation.
- **C2 (the shape comparison) failed its expectation.** Registered expectation: the fixed-constant
  L[1/3] law is within delta-AIC 2 of the best law. Result:

  | Law | Delta-AIC |
  |---|---|
  | L[1/2], free constant (best) | 0.00 |
  | Exponential in bits | 1.09 |
  | L[1/3], free constant (c = 1.19) | 3.71 |
  | Power of bits | 19.61 |
  | L[1/3], fixed constant (c = 1.923, the model's law) | **189.17** |

  The fixed-constant law is the worst of the five by a wide margin: across this range CADO-NFS time
  grows more slowly than the model's constant says. Three laws are within about 4 points of each
  other, so the range cannot tell them apart; that the fixed-constant one is far outside is not
  ambiguous. Likely reading, not tested here: at 60 to 100 digits the o(1) term of the asymptotic
  law is not negligible, so a law with o(1) = 0 does not describe small sizes.
- **What this does not show.** It does not show that the model is wrong at 768 to 896 bits, where
  it is anchored on public records; and it does not show it is right at 1024 or 2048 bits. It
  removes the argument "the shape was checked on a measured ladder": it was, and it did not hold.
- **C3 and C4 (descriptive).** The spread between instances of one size is 2.3% to 13.9% (CV of CPU
  time); the linear-algebra share is below 4% up to 90 digits and about 9% to 10% at 95 and 100.

## A2. Unconventional factoring against Pollard rho, 20 to 76 bits (amendment A2)

Forty semiprimes, five per size of 20, 28, ..., 76 bits, four methods in pure Python on one core:
simulated annealing, a genetic algorithm, Pollard rho and the SymPy quadratic sieve. Statistics:
`data/en3-analysis.json`. Fit: log2 T = a + k bits; only the slopes k are comparable.

| Method | k (95% interval) | Largest size with all 5 solved |
|---|---|---|
| Simulated annealing | 0.67 (0.56 to 0.78) | 36 bits |
| Genetic algorithm | 0.41 (0.36 to 0.46) | 52 bits |
| Pollard rho | 0.26 (0.23 to 0.28) | 76 bits |
| Quadratic sieve (SymPy) | 0.02 (-0.01 to 0.04) | 68 bits |

Both registered verdicts came out as expected (this is a prediction that held; the quadratic
sieve had one censored pair at 60 bits and one at 76 bits, which is why its largest fully solved
size is 68): neither
annealing nor the genetic algorithm scales better than rho, and both solve fewer sizes. The result
says nothing about quantum annealers or about RSA-2048.

## N2. One GPU code on an NVIDIA B200 and an H100 SXM (amendment A3)

CUDA-MPQS v1.0.8 (quadratic sieve, not GNFS) run with the registered command on two RunPod
on-demand pods, 2026-11-28: B200 (sm_100, host AMD EPYC 9554) and H100 SXM 80 GB HBM3 (sm_90,
host Intel Xeon 6972P), same image, driver 595.112.07, CUDA 13.2. Raw logs, `env.txt`, the
binary's sha256 and `runs.tsv` per GPU are in `data/n2/<gpu>/`; statistics in
`data/n2-analysis.json` (`scripts/run_n2.py analyse`). The ratio converts no anchor and
`GPU_CONVERSIONS` stays empty.

| Instance | GPU | Accepted / censored | Sieve (s) | Linear algebra (s) | Total (s) |
|---|---|---|---|---|---|
| RSA-100 | B200 | 3 / 0 | 94.26 | 23.49 | 118.49 |
| RSA-100 | H100 | 3 / 0 | 85.39 | 25.97 | 111.92 |
| 110 digits | B200 | 1 / 2 | 1052.42 | 25.19 | 1078.19 |
| 110 digits | H100 | 2 / 1 | 942.59 | 26.58 | 969.95 |

Medians per phase. H100 / B200 ratios: Total 0.94 (RSA-100) and 0.90 (110 digits); Sieve 0.91
and 0.90; Linear Algebra 1.11 and 1.06.

Registered verdicts, as they came out:

- **Total ratio in [1.1, 2.5]: refuted on both sizes.** With this command the H100 took 6% and
  10% less time than the B200.
- **Linear Algebra ratio larger than the Sieve ratio: holds on both sizes** (1.11 > 0.91; 1.06 >
  0.90).
- **Environment check: failed.** The authors' pinned H100 command took a median of 36.75 s here
  against 29.18 s in their README (26% away, the limit was 15%), so this H100 pod is flagged as
  not like theirs; the comparison is still reported, as registered.

What explains the inversion, observed in the logs and not a guess: on both GPUs the registered
autotune finds no valid kernel configuration (`VALIDATION ERROR: NARROW interval coverage must
equal 2M. numIntervals(8) * sievingBlockSize(131072) = 1048576 > 2M(524288)`; the block size
follows the 227 KB of shared memory, the same on both) and falls back to a default. The
registered result therefore measures this program's fallback path, not either GPU at its best.

Deviations, declared:

- **B200, 110 digits:** run k2 was stopped by the operator at the registered 40-minute cap of
  the B200 pod and k3 was not run (`runs.tsv`: `killed_operator_ceiling`, `not_run_ceiling`);
  both count as censored, so the B200 median for 110 digits is a single run.
- **H100, 110 digits:** k3 was skipped by the script's own time budget (`not_run_budget`).
- **Exploratory, not registered:** because of the autotune fallback, the authors' pinned
  RSA-100 command (the H100 environment check) was also run three times on the B200
  (`data/n2/b200-pinned/`, `scripts/n2_pinned_b200.sh`). Medians: B200
  32.17 s, H100 36.75 s, so H100 / B200 = 1.14 in Total (Sieve 1.21, Linear Algebra 1.07). Those
  parameters were tuned by the authors for an H100, so this ratio is not the B200 at its best
  either. It is reported under `exploratory_not_registered` in `data/n2-analysis.json` and is
  not used for any verdict.

Spend: US$ 8.14 of the US$ 12 authorised (test A40, B200, H100); every pod terminated.
