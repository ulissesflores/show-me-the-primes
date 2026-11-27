# ADR-0001: Record architecture decisions and fix the repository layout

- Status: accepted
- Date: 2026-11-27
- Deciders: Carlos Ulisses Flores

## Context

The repository makes public, checkable statements about factoring records, cost estimates and
claims made by third parties. Readers must be able to see why each design choice was made and
re-run every number. Decisions taken only in chat or in private notes cannot be audited.

## Decision

1. Every decision that a reviewer could reasonably question is recorded as an ADR in `docs/adr/`
   (Nygard format: context, decision, alternatives, consequences), numbered and dated. ADRs are
   superseded by new ADRs, never rewritten.
2. Layout: Python package `twoprimes` in `src/`, standard-library-only at runtime; measured and
   sourced numbers in `data/*.json`; derived results in `output/`; the website in `site/`
   consumes `output/results.json` and is outside the provenance seal.
3. One entry point, `run_all.py`, regenerates results, runs the tests and builds the SHA-256
   provenance chain (`make_provenance.py --verify` re-checks it).
4. Every number that the article or the website shows is asserted by a test.

## Alternatives considered

- Notebook-only analysis: rejected; it hides state and cannot be tested in CI.
- Third-party big-integer libraries (gmpy2, sympy) at runtime: rejected for the core; Python
  integers are exact and the standard library keeps the audit surface small. They may be used in
  tests as independent cross-checks.

## Consequences

Slower primality tests on very large inputs than with GMP; acceptable for the sizes involved
(up to 2048-bit moduli and 1024-bit primes). The website cannot introduce numbers of its own.
