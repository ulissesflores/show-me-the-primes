# Security policy

## Reporting a vulnerability

Please use GitHub private vulnerability reporting: on the repository page open the
**Security** tab and choose **Report a vulnerability**. The report stays private between you
and the maintainer until a fix is published. Do not open a public issue for a vulnerability.

## What counts

This repository is a research and teaching project. Relevant reports include:

- a flaw in the verifier (`twoprimes.verify`) that makes a false factorization verify, or a
  wrong label for the number N;
- a way to make the provenance seal (`make_provenance.py --verify`) pass after a sealed file
  was changed;
- a bug in the website that allows script injection or a crash on crafted input;
- a secret, private path or personal datum committed by mistake.

The attack lab (`twoprimes.lab`) breaks only synthetic keys of at most 256 bits generated
inside the lab, so a successful attack on those keys is expected and is not a vulnerability.
See `docs/adr/0005-ethics.md`.

## Supported versions

Only the latest tagged release and the `main` branch receive fixes.

## Response

The maintainer will acknowledge a report within 7 days and aim to publish a fix or a
mitigation within 90 days. Credit is given in the fix unless you ask otherwise.
