# ADR-0005: Ethics of the lab, the challenges, the verifier and the claims register

- Status: accepted
- Date: 2026-11-27
- Deciders: Carlos Ulisses Flores

(ADR-0004 is reserved for the transparency and provenance decision.)

## Context

This repository teaches how factoring attacks work, publishes numbers that people may try to
factor, tells the public whether a claimed factorization is real, and keeps a register of
public claims about breaking RSA and ECC. Each of these can be misused: an attack lab can be
pointed at real keys, a challenge whose answer the author holds is a trap or a rigged game,
a verifier that only says "verified" can be used to dress up a rumor, and a claims register
can smear people. The decisions below are made before the code that depends on them.

## Decision

### 1. The attack lab (`twoprimes.lab`)

1. **Synthetic keys only.** Every key the lab attacks is generated inside the lab from a
   seeded `random.Random` and carries `synthetic = True`. Nothing in the package reads a
   key, certificate, file path, socket or environment variable: the attack functions accept
   plain Python integers and raise `TypeError` for anything else (a path, a PEM string,
   bytes, a float, a boolean).
2. **Size ceiling.** The lab refuses moduli above 256 bits (`MAX_BITS`). Real keys start at
   1024 bits, so the lab cannot even be handed one.
3. **No scanning.** There is no command line that takes keys from a network or a directory,
   and no batch mode over public keys. The shared-prime attack works on a list of integers
   the caller already holds.
4. **Published, decades-old methods.** Trial division, Pollard rho and p-1, Fermat, shared-prime
   gcd, Wiener and the small-exponent message are textbook material; the lab adds no new
   attack and no optimization against real implementations.
5. **Tests enforce it.** A test parses the module source and fails if it imports
   `os`, `pathlib`, `socket`, `ssl`, `urllib`, `subprocess`, `time` or similar, or calls
   `open`. Timing benchmarks live in `benchmarks/`, outside the package, outside the tests
   and outside the sealed files; nothing under `src/` or `tests/` may import them.
6. **Real weak keys are a disclosure matter, not a lab matter.** Studying keys found in the
   wild is out of scope; a vulnerability in a real system goes to its owner through a
   private channel, never into this repository.

### 2. The challenge ladder (`scripts/generate_ladder.py`, `data/challenge-ladder.json`)

1. **Primes from the operating system.** Each rung is a product of two primes drawn with
   `secrets`, which reads `os.urandom`. **There is no seed.** A seed would be the secret of
   the whole ladder and anyone who learned it could factor every rung.
2. **Factors are never written.** The script keeps p and q in memory only, tests them with
   Baillie-PSW, multiplies, and writes N, its bit length, its rung number and the SHA-256 of
   N. A test intercepts every write and fails if anything else leaves the process.
3. **Frozen evidence, not re-runnable.** Running the script again produces a different
   ladder, so the committed file is declared frozen evidence; the script refuses to
   overwrite it without `--force`.
4. **No money, no backend.** There is no prize and no account. A solution is the factor p
   itself, checked automatically by division; nobody, including the author, can claim to
   know it beforehand, because it never existed outside the process that threw it away.
5. **The lesson is stated.** The site says the smallest rungs fall in a blink and that a
   512-bit semiprime falls in hours with CADO-NFS for a few dollars; the point is the
   distance to 2048 bits, not the prize.
6. **Amendment 2026-11-27: a second series that needs no trust in the author.** The ladder
   above asks the reader to believe that the author never kept p and q. A second series,
   `data/nums-series.json` (`scripts/generate_nums_series.py`), removes that assumption for
   six sizes (256 to 2048 bits): each number is a deterministic function of the binary digits
   of pi, `N(b) = (floor(pi * 2^(b-2)) | 1) + 2k` with the smallest `k` that gives exactly `b`
   bits, no prime factor below 10^7 and a Baillie-PSW composite, so the author had no freedom
   to pick a number he could factor. The series is **not** a set of RSA-style semiprimes: the
   factors are unknown to the author by construction and may be unbalanced or more than two
   primes, and the file says so. It sits beside the ladder, does not replace it, and the frozen
   `data/challenge-ladder.json` is not touched. The same rules apply: no prize, no backend, a
   solution is a factor checked by division.

### 3. The verifier (`twoprimes.verify`)

1. **Three exclusive labels.** N is either a canonical RSA challenge number (`RSA-<k>`), a
   rung of the ladder, or neither. For anything else the output says
   **"NOT an RSA challenge number / NOT a ladder rung"** (shown as "NOT RSA-xxxx" in the
   interface), in the machine-readable result and in the copyable text, so that a
   screenshot cannot be used to present an arbitrary factorization as a record.
2. **A true statement is not a record.** A correct factorization of an unlabelled N proves
   multiplication, nothing more. Primality of the factors is reported as "probable prime"
   (ADR-0002), never as a proof.
3. **Input is data.** Digits only, bounded length, no evaluation, no network. Negative
   vectors (zero, one, N itself, a non-divisor, a Carmichael number) must fail.

### 4. The claims register (`data/claims.json`)

1. **The verdict belongs to the claim.** Each row has a verdict from a fixed taxonomy
   (`verified`, `real, not factoring`, `credible, unverified`, `asymptotic only`, `rumor`).
   `claimed_by` names who made the claim (or `unattributed`); `reported_by` names who relayed
   it. A verdict word in either field fails the schema test: calling a person a "rumor" is
   a different statement from saying a claim has no artifact.
2. **Reporters are not blamed.** People who relay a rumor in order to doubt it (the
   register holds such cases) are recorded as reporters, with the source of what they said.
3. **A real attack is not a rumor.** An attack that works but is not factoring (for example
   forging signatures through a raw oracle) is never downgraded for lacking factors; the
   "two primes posted" flag exists only on factoring claims.
4. **Sources decide.** Every row cites ids of the source lock; a claim without a primary
   source must name who reported it. Facts about people are limited to their public
   statements, quoted with a link.
5. **Checking is separated from producing.** Each row says how it could be verified
   (`verification`: `two-primes` for factoring claims, checkable by anyone with one
   multiplication; `non-trivial` for everything else, with `verification_note` naming what
   would verify it) and what verifying and producing cost (`verify_cost`, `produce_cost`).
   A cost is sourced text or an explicit `reason` why no figure exists, never a bare number:
   inventing a cost for a rumor would give it a weight it has not earned.

## Alternatives considered

- **Seeded challenge generator:** rejected; reproducible, but the seed is the answer.
- **Lab that reads real keys to "audit" them:** rejected; it turns an educational tool into a
  scanner and raises legal and disclosure questions the project is not equipped to handle.
- **Prize for ladder solutions:** rejected; it creates payment, identity and fraud problems
  and changes the purpose from teaching to contest.
- **Verifier that only says "verified":** rejected; the failure mode is a record claim built
  from a correct but meaningless factorization.
- **One verdict field on the person ("known rumor spreader"):** rejected; it is unfair to
  people who correct themselves and it invites libel.

## Consequences

- The lab is deliberately limited: it cannot demonstrate anything at real key sizes, which
  is the point; scale is shown by the cost model instead.
- The ladder cannot be regenerated to fix a mistake; a mistake means publishing a new ladder
  with a new name.
- Every new claim row needs a source and a verdict from the taxonomy; claims the taxonomy
  cannot describe (for example a withdrawn paper) carry the extra detail in the
  `outcome` field, and the taxonomy changes only through a new ADR.
