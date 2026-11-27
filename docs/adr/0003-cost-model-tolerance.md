# ADR-0003: Cost model, calibration and tolerance (written before the model is run)

- Status: accepted
- Date: 2026-11-27
- Deciders: Carlos Ulisses Flores

## Context

Public discussion of RSA swings between "RSA is broken" and "RSA is safe forever". The useful
answer is an order of magnitude with honest error bars. The heuristic GNFS running time
L_N[1/3, (64/9)^(1/3)] drops an o(1) term and therefore predicts ratios between sizes, not
absolute costs. Records were run on different hardware (CPUs in 2009-2020, GPUs in 2026) and
software versions.

## Decision

1. Model: cost(b) = A x L(b), with L(b) = exp(c (b ln 2)^(1/3) (ln(b ln 2))^(2/3)),
   c = (64/9)^(1/3), o(1) = 0. A is calibrated on one published record of the same hardware class.
2. Component: total reported compute (sieving + linear algebra + filtering), the component every
   record reports. Sieving-only figures are used only when a source reports nothing else, and are
   labelled.
3. Bands, never a single number: every extrapolated cost is the [min, max] over all calibration
   anchors of the same hardware class, and over both energy methods when energy is shown. A test
   fails if any public output carries a single cost or energy number.
4. Hardware classes are never mixed inside a calibration: CPU core-years and GPU-years are
   compared across classes only in dollars and energy, each with its own band.
5. Consistency check with a known result (not a blind test): RSA-240 (795 bits) and RSA-250
   (829 bits) were factored by the same team on the same CPU model (Boudot et al. 2020). The model
   predicts a ratio of 2.713. Tolerance: the observed total-compute ratio must lie in
   [2.713 / 1.5, 2.713 x 1.5] = [1.81, 4.07]. Both values are excluded from calibration. If the
   check fails, every band is widened by the observed error factor and the failure is stated in
   `docs/findings.md`.
6. Software drift RSA-768 (2009) to RSA-240 (2019) is reported as a measurement, not used to
   correct the model.
7. The extrapolation to 1024 and 2048 bits is labelled "not validated": nothing in this
   repository tests the model at those sizes.

## Alternatives considered

- Fitting c and o(1) to the records: rejected; four to six points cannot identify the o(1) term
  and the fit would overstate precision.
- Using published extrapolations (Lenstra 2013, Lu 2026) as data: rejected; they use the same
  formula and only check our arithmetic.

## Consequences

Costs are shown as ranges spanning roughly a factor of 3 to 10. The tolerance of check 5 was
chosen knowing that the published RSA-240/RSA-250 figures exist; the check is therefore
labelled "consistency with a known result", and the only blind test is the RSA-270 prediction in
`PREREGISTRATION.md`.
