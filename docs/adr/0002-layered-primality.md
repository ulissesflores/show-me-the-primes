# ADR-0002: Layered primality checks (Miller-Rabin + BPSW now, ECPP certificates later)

- Status: accepted
- Date: 2026-11-27
- Deciders: Carlos Ulisses Flores

## Context

"Two primes or it didn't happen" requires checking that the published factors of each record are
prime. Probabilistic tests are fast but are not proofs; primality proofs for 450-bit numbers need
external software.

## Decision

1. Layer 1: Miller-Rabin with the first 64 primes as fixed bases (deterministic, reproducible).
2. Layer 2: Baillie-PSW (strong base-2 Miller-Rabin + strong Lucas test with Selfridge
   parameters). No BPSW pseudoprime is known; this is evidence, not a proof, and the output says
   so ("probable prime, BPSW").
3. Layer 3 (phase 2): ECPP certificates produced by PARI/GP (`primecert`) and checked with
   `primecertisvalid`, stored in `data/` and re-verified in CI.
4. The verifier labels its result with the strongest layer that was run.

## Alternatives considered

- Miller-Rabin with random bases: rejected; results would not be reproducible byte for byte.
- Only ECPP: rejected for the first release; it adds a non-Python dependency before the core is
  stable.

## Consequences

Until phase 2, the repository states "probable prime (BPSW + 64-base Miller-Rabin)", never
"proven prime".

## Amendment (2026-11-27)

Layer 3 moved from phase 2 into the first release. `scripts/build_certificates.py` writes one
PARI/GP `primecert` certificate per factor of every factored record to `data/certificates/`
(52 files, SHA-256 in `index.json`); `tests/test_certificates.py` re-checks each with
`primecertisvalid` and rejects a certificate offered for a different number. For those factors
the repository may say "proven prime (ECPP)"; for any other input the verifier label is unchanged.
