# Algorithms

The formulas behind the numbers. Each is implemented once, in the module named in brackets, and
asserted by tests. Findings and tables are in [`findings.md`](findings.md); the reasons for the
choices are in the ADRs.

## 1. Cost model for factoring [`twoprimes.scale`, ADR-0003]

The heuristic running time of the general number field sieve (GNFS) for a modulus of `b` bits is

```text
L(b) = exp( c * (b ln 2)^(1/3) * (ln(b ln 2))^(2/3) ),   c = (64/9)^(1/3) = 1.923...
```

with the o(1) term set to zero. Because that term is dropped, `L` predicts **ratios between
sizes**, not absolute costs. The model is therefore `cost(b) = A * L(b)`, with the constant `A`
calibrated on published records of one hardware class (GPU-years and CPU core-years are never
mixed). Two consequences:

- The ratio of two costs is `L(b2) / L(b1)`. For RSA-250 over RSA-240 (829 and 795 bits) it is
  2.713, against 2.7 reported (2700 / 1000 core-years): inside the pre-registered tolerance
  `[2.713 / 1.5, 2.713 x 1.5]`. This is a consistency check with a known result, not a blind
  test.
- Every projection is a band `[min, max]` taken over all calibration anchors of the same hardware
  class (and over both energy methods when energy is shown). Beyond 896 bits the model is an
  extrapolation and is labelled "not validated".

Dollars multiply GPU-hours by a sourced price range; energy scales a measured run by the model.
Both are lower bounds and say so in their unit field.

## 2. Crossover with a generic attack [`twoprimes.crossover`]

A generic attack on a `b`-bit elliptic-curve group costs about `2^(b/2)` (Pollard rho); at
`b = 256` that is `2^128`. A claimed attack of cost `2^(c * shape(b))`, where `shape(b)` is the
exponent shape the claim states (for example `b / sqrt(log log b)`), beats the generic attack if
and only if

```text
c * shape(b) < b / 2     <=>     c < (b / 2) / shape(b).
```

The table inverts this for each claim that states a shape but no constant: it publishes the
largest `c` for which the claim would matter at a size `b`, with lower-order terms set to zero.
The deployed sizes are 256, 384 and 521 bits. A claim that only holds for a `b` astronomically
above 521 is reported as "asymptotic only: no effect at deployed sizes". The hidden constant `c`
is never an axis of any figure.

For claims that do state a constant, the work exponent is computed directly. A factoring running
time `L_N[1/3, k]` is `exp(k (ln N)^(1/3) (ln ln N)^(2/3))`; at 2048 bits this is about
`e^(81)` for GNFS (`k = 1.923`) and `e^(4424)` for `k = 105`.

## 3. Layered primality [`twoprimes.primality`, ADR-0002]

A number is reported with the strongest evidence available, never with more than it has:

1. Miller-Rabin with the first 64 primes as bases: "probable prime".
2. Baillie-PSW (strong Lucas plus Miller-Rabin base 2): "probable prime", with no known
   counterexample.
3. ECPP certificate (`primecert`, checked by `primecertisvalid`): "proven prime". Available for
   the factors of every factored record in `data/certificates/`.

## 4. Verifier [`twoprimes.verify`]

Given decimal strings `N` and `p`, the verifier checks `p` divides `N`, `1 < p < N`, computes
`q = N / p`, and runs the layered primality check on both. It then labels `N` with exactly one of
three labels: a canonical challenge number, a rung of the ladder, or "NOT RSA-xxxx / NOT a
ladder rung". A valid factorization of an unlabelled number is never presented as a break of a
named challenge.

## 5. Shor order finding, simulated [`twoprimes.quantum`]

For `N` in {15, 21} and a base `a` coprime to `N`, a classical state-vector simulation of the
quantum Fourier transform on the counting register finds the order `r` of `a` modulo `N`; the factors are
`gcd(a^(r/2) +- 1, N)` when `r` is even. This is a teaching simulation on tiny numbers. It makes
no statement about the qubits needed for real key sizes beyond the sourced literature table in
`data/quantum-table.json`.

## 6. Attack lab [`twoprimes.lab`, ADR-0005]

Educational attacks (trial division, Pollard rho, Pollard p-1, Fermat, a prime shared between
moduli, Wiener's small private exponent, a small public exponent with a short message) run only on synthetic keys of at most 256
bits generated from a seeded random generator. See ADR-0005 for the limits.
