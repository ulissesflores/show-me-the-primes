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

None.
