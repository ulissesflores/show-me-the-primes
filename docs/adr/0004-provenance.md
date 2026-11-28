# ADR-0004: Provenance and transparency: chain hash, SHA256SUMS, in-toto, timestamps, ECPP

- Status: accepted
- Date: 2026-11-27
- Deciders: Carlos Ulisses Flores

## Context

The repository asks readers to trust numbers about breaking RSA and ECC. The usual way to earn
that trust is to let them check, with tools they already have, three things: that the files they
hold are the files that were published, that the predictions were fixed before the results were
known, and that the headline arithmetic (primes of 100 to 300 digits) is proven, not only
probable. A home-made hash chain alone answers only the first, and only for someone who reads our
script.

## Decision

1. **`chain_hash`.** `make_provenance.py` computes one SHA-256 over a canonical JSON listing of
   the digest of every sealed file: code, tests, declared data (including the frozen evidence)
   and derived results. Machine-dependent values (figures, lock files, platform, Python version,
   git commit, the upgradable `.ots` proof) are recorded as "Informational (NOT hashed)". The
   hash is the short summary quoted in the README; `--verify` recomputes it and fails on any
   changed, missing or new sealed file.
2. **`SHA256SUMS`.** The same per-file digests in the format every Unix user already has:
   `shasum -a 256 -c SHA256SUMS`. `--verify` also checks that the file still matches.
3. **in-toto statement.** `output/provenance.intoto.json` lists the sealed files as subjects of a
   SLSA v1 provenance predicate whose entry point is `run_all.py`. It is unsigned and claims no
   SLSA level; its value is the standard, tool-readable format. Build attestation by the CI
   (`actions/attest-build-provenance`) is added for the website build, not here.
4. **Timestamps for the pre-registration.** The SHA-256 of the frozen `PREREGISTRATION.md` is
   in `data/preregistration.sha256`, timestamped with OpenTimestamps (Bitcoin) and with an
   RFC 3161 authority (FreeTSA). Only the hash leaves the machine. A git commit alone does not
   prove a date to a third party. A test recomputes the hash on every run.
5. **ECPP certificates for the headline arithmetic.** Each prime factor of each factored record
   carries an Atkin-Morain certificate produced by PARI/GP `primecert` and checked by
   `primecertisvalid`, locally and in CI. Probable-prime tests (ADR-0002) remain for the ladder,
   where the factors do not exist.
6. **Hygiene.** `reuse lint` in CI (every file has a licence), OpenSSF Scorecard, GitHub Actions
   pinned by full commit SHA, minimal `permissions:` on every job.

## Alternatives considered

- **`chain_hash` only** (the earlier house practice): rejected as insufficient; a bespoke format
  asks the reviewer to trust the script that wrote it.
- **A Merkle tree over all files:** rejected; it adds code to audit and a flat canonical listing
  is just as checkable.
- **Signing the seal with a key kept by the author:** deferred; commit and tag signing belongs to
  the release step and needs the author's own login.
- **Timestamping every release:** rejected; the pre-registration is the only claim whose date
  matters, and every timestamp is a permanent public act.
- **Trusting probabilistic primality for the factors:** rejected for records that have factors,
  because a certificate is cheap to produce and check.

## Consequences

- Any change to a sealed file forces a re-seal and shows up in the diff of `SHA256SUMS`.
  Corrections after the first seal are allowed and re-sealed; the seal that counts is the one of
  the released commit.
- The `.ots` proof is upgraded some hours after stamping, so it sits outside the hash; the
  digest being timestamped is inside it.
- The ladder and the timestamps cannot be re-run (see `REPRODUCIBILITY.md`); their integrity
  rests on the seal and on the external timestamp proofs.
- CI needs PARI/GP and a network connection to install tools; local verification needs neither.
