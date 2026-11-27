# Pre-registration — Show Me the Primes cost model

Author: Carlos Ulisses Flores (ORCID 0000-0002-6034-7765), Codex Hash Ltda.
Status: DRAFT. This file becomes immutable once its SHA-256 is recorded in a commit titled
"Freeze pre-registration". After that point, changes are only allowed as dated amendments in the
"Amendments" section at the end; earlier text is never rewritten.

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

To be completed before the freeze (not yet written).

## Amendments

None.
