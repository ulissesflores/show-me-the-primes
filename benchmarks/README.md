# Benchmarks (informational, outside the seal)

Nothing here is sealed, hashed into the `chain_hash` or asserted by a test: times depend on
the machine. Results live in `benchmarks/results/*.json` and were measured on one Apple-silicon
laptop (Python 3.15) on 2026-11-27.

| Script | Question | Result file |
|---|---|---|
| `benchmarks/verify_vs_produce.py` | How much cheaper is checking `N = p * q` than finding p? | `benchmarks/results/verify_vs_produce.json` |
| `benchmarks/shor_wall.py` | Where does a classical dense state-vector simulation of Shor stop? | `benchmarks/results/shor_wall.json` |
| `benchmarks/lab_scaling.py` | How do the lab attacks scale with size? | prints a table |

## Verify versus produce

Pollard rho from `twoprimes.lab` against `twoprimes.verify.verify` on balanced moduli
(median over 5 to 9 fresh moduli; the spread is large because rho is a random walk):

| modulus bits | produce, median (s) | produce, IQR (s) | verify, median (ms) | ratio |
|---|---|---|---|---|
| 64 | 0.016 | 0.006 | 0.33 | 50 |
| 80 | 0.34 | 0.15 | 0.37 | 930 |
| 96 | 5.9 | 4.4 | 0.47 | 12,600 |
| 112 | 35 | 42 | 0.55 | 64,000 |

Producing grows by about 2^0.249 per modulus bit (the fit; square-root work predicts 2^0.25) and
verification barely moves. Extrapolations in the file are marked NOT_MEASURED. Verifying the 26
real factored RSA challenge numbers takes 3 ms (RSA-100) to 39 ms (RSA-896).

## Shor simulation wall

Dense state vector of `2^(t+4)` amplitudes for N = 15, a = 7, one process per size. Time roughly
doubles per counting qubit and the dense state's memory doubles with it. The sweep stopped at the
time cap after t = 21 (111 s, 1.2 GB peak); the dense state would reach the 2 GB cap at
t = 23. A compiled simulator would be faster by a constant factor but needs the same memory.
