# Privacy removals

This repository was reviewed for privacy before its first publication: a pattern scan with
gitleaks, a manual review, and an independent second audit with an open brief. The
items below were removed from the working tree and from every commit of the history before the
first push. Nothing was removed that a result, a test or a seal depends on; each removal is listed
with its reason and the sha256 of the file before and after.

| File | What was removed | Why |
|---|---|---|
| `data/n2/h100/env.txt`, `data/n2/b200/env.txt` | five device-identity fields of the full `nvidia-smi -q` dump: Serial Number, GPU UUID, GPU PDI, Chassis Serial Number, GPU Fabric GUID | they identify the rented physical boards and play no part in the measurement; model, architecture, driver, CUDA and VBIOS versions are kept |
| `scripts/n2_pod.sh` | the full `nvidia-smi -q` dump | replaced by an allow-list of device fields, so that a new run cannot record the identifiers again |
| `data/sources.lock.json` | working notes in `open_question` and `reason` (references to an internal plan and to a private notes file, to-do reminders, the names of internal tools) | they describe how the research was organised, not the sources; every methodological caveat (paywall, extraction defect, unread primary, Wayback failure) is kept |
| `site/PRODUCT.md`, `docs/adr/0006-site-test-browser.md`, `site/src/style.css` | internal notes, internal task labels and a domain name not yet registered | a design record states the decision and its reason, not the conversation that led to it |
| `docs/findings.md`, `docs/code-reference.md`, `scripts/make_figures.py`, `scripts/build_certificates.py`, `tests/test_crossover.py` | internal task labels in headings and docstrings | labels of a private plan that a reader cannot resolve |

## Hashes of the data files (working tree)

| File | sha256 before | sha256 after |
|---|---|---|
| `data/n2/h100/env.txt` | `62662d3a27389888eafa72b848ee9be6e5103c631f413db6ca2a79664c653ac8` | `40c44d07e455ea75a61fcc6431d1e604cbd6a15f3ad0d45ab1d3308c55627c86` |
| `data/n2/b200/env.txt` | `e4bb7bc286a2f123bdf9bdb04951de2e6b56524d77d8ed4f288bfced2e51454a` | `4e2b76c0e01e803041ba2cad2ca3cd7f4cb8dd183357b78564b7c3c5d54e171a` |
| `data/sources.lock.json` | `4c430fb1255dbdc925919e00eae37f4d86792af00bb4be8de167fb494817951a` | `44d9e059fdb2caf26298f5114e086a8515fe7e6e4923b72367814b82dbe4d005` |

## Hashes of the earlier versions (history)

The rewrite replaced 20 earlier versions of the files below, in the commits that carried them, with
their cleaned text; versions that carried none of the items above were left as they were. Five
commit messages also lost internal task labels or tool names. No other file, date or author changed in any
commit, and the tree of the cleaning commit is identical before and after the rewrite.

| File | sha256 before | sha256 after |
|---|---|---|
| `data/n2/h100/env.txt` | `62662d3a27389888eafa72b848ee9be6e5103c631f413db6ca2a79664c653ac8` | `40c44d07e455ea75a61fcc6431d1e604cbd6a15f3ad0d45ab1d3308c55627c86` |
| `data/n2/b200/env.txt` | `e4bb7bc286a2f123bdf9bdb04951de2e6b56524d77d8ed4f288bfced2e51454a` | `4e2b76c0e01e803041ba2cad2ca3cd7f4cb8dd183357b78564b7c3c5d54e171a` |
| `data/sources.lock.json` | `817c202fe7b4a57313eb2b540bb9d18e22e1306ab597a43ef96fed13b8b2982d` | `53293a9070c8e25bea1ede9c59c0038f1b83ff62d640e2cc9f5dc3551afc0c4a` |
| `data/sources.lock.json` | `90a1303fc7db11c3e5158beef3f0dd00d189f0e44072b32042eafcd4ce01dcb6` | `f69c1e7c7c38d2929a255a6186b0afab459fc5754df994b653d2144681101eb8` |
| `data/sources.lock.json` | `8f2cfd5885f48b2c96c42bfe19783b661dba88a0c0e9f27a12102bae21a38975` | `6b2303aa282a44f509ea622502e7350d496c18fdcf72048f3af9346bdd101261` |
| `data/sources.lock.json` | `96aa37a528d1c46a80fe90c197a39a4a03973db08429206422df9e19cbee9302` | `87787dfc6a2ee09d2f9ffb277de64a9b0fc8e08d175a13ba9553785707d14eb9` |
| `data/sources.lock.json` | `4c430fb1255dbdc925919e00eae37f4d86792af00bb4be8de167fb494817951a` | `333683a5bd058942aa581a6e24f299db68ce9bb06544200080525947367277d6` |
| `site/PRODUCT.md` | `9563f5b23dc56ab58e9328cf8e74798b72e411848a2e2a08cff5bab7ae83a3bf` | `40c77105021dfa4d853fed71fb1e2d184aadb2dddd030a3de2bbe1cf5163037f` |
| `docs/adr/0006-site-test-browser.md` | `77874639fd141b529e67c1afbee01f7c94b548f1d20c296b950d4f652a51c31a` | `62de4158fa444a1525516d3ef1d4017b35e682da8f343e1d760194e9a094f09b` |
| `site/src/style.css` | `65783214f8afa0cbf107356d6728913fa6d9e8441d3ce702d90e8084901f658c` | `8f345ebe1014e4fd4429e951f27409aca06e70b3e387a7729e89418c159eb2b2` |
| `site/src/style.css` | `b9ccfd54e4805b767e955126ce145ed7347d143dc24510a8f9272343fce319e8` | `769101c41e11eacc20ec1ae508159a337c3e56a32eddef904b3f83c93323a98d` |
| `docs/findings.md` | `ebd3c5f55ab5e61dd54924bd41f018146a766628ffc6512dff4961a00bd19ab4` | `6f17d8653ebe470cd2922636af5bd24db64817d60c900d48d47d4c579e81790c` |
| `docs/findings.md` | `649ae435b34bc69862a8881741c5f84bcd1324769a1eae50310f034fee52c6b1` | `1c42c8bcf2db66d8c773fc82fe1780d15fc032be8775c62e57f1536e5aa85516` |
| `docs/findings.md` | `e5dd30226729edb2d74a54d19c71458a7a6b331f5066b5401ba3b484982ca287` | `2f974f95f6b09810cc027940d5af9a0183214a8723740b7ab070db3111034f78` |
| `docs/code-reference.md` | `649a71993d1d56685bee48d45a75706db35fec1a0d7cecc267096e1d508ab56f` | `b8cacbbb27c92bac6288eb047c7abdfc42ebf98f6c45fb27280bf129ec964a59` |
| `docs/code-reference.md` | `d70647a5d53f27ab8b20d934d3749ab7421f5e4d3f241f3090e878233babc6f7` | `566b641adf5f0fc7bed55be1db11289a5a29fff60f7f1626e76ddd93fd9e031e` |
| `scripts/make_figures.py` | `43331363dc336167383672824572499a4433e4c5927a45fd2c9aa20ae1a2f9e1` | `c3400c6929b1a5b8286352baa9ccb10f494c706166f32fffa239e4d5d3134f76` |
| `scripts/build_certificates.py` | `b201a1dd80b43e8241b0a2df5d8fea895e2aff68c6342a2d82443b5932c0f783` | `4bc8ab25224da0c891f07a828adb75f65912cb552d0a4de85bbc4509b6c96179` |
| `tests/test_crossover.py` | `991677a3e870f439dddd434e570986c5d8a6d41972f1d354562f8084ae8ce526` | `b4fb37c37c3bfb56a9bd6eb466705b63d845a8812b251a54f69597ba5a7e93f8` |
| `site/src/main.ts` | `4500923a3b016f099335fa076e534bac246b27bb41f9458ac4e71fde59563233` | `68822e39ec9977f98e0b6582970e3d534bf6015b49cd2abfbe0e5ec0744be357` |

## Second pass (2026-12-11)

A final review before the first push found two kinds of behind-the-scenes text that the first pass
had missed: a phrase in two source notes describing which kind of automated tool took a capture, and
references to the folder of an internal design tool (an ignore rule, a test exclusion and a schema
comment). They were removed from every commit that carried them, again before the first push. In
the same pass, 13 commit messages were shortened to titles of at most 50 characters and bodies of
at most 8 lines, and one mention of the internal tool was dropped from a message. No other file,
date or author changed, the tree of the final commit is identical before and after, and every
commit was signed again.

| File | sha256 before | sha256 after |
|---|---|---|
| `.gitignore` | `5d2fb64008abcb050aeb6f7ac2cdd36808f27e17f64c77046f5e9a894bc59b86` | `5554c1e3d3893c5db77df15f957e88004f8534880c9a2a97282dc3ae7296ecf0` |
| `site/PRODUCT.md` | `40c77105021dfa4d853fed71fb1e2d184aadb2dddd030a3de2bbe1cf5163037f` | `899c688505e739cc539c0d3f615954955c5f337f1689586abe39f3e6431ef5fb` |
| `tests/test_hygiene.py` | `ec7a3ecb971712111321145f92025caa869886d4922c83df0157d5089b5ddf05` | `dd6a60a11867a67b5889726c07f9b1feb9d42ed8b62cc29110dd4bcb88e2bc15` |
| `site/PRODUCT.md` | `65a7bbb046646d76a49122a133b4c7ad815b7e6a3510835752d60376e4364be3` | `e58bf854b01809f3bc1048761f8a64c38cf337c5087b85ec1815af390baa60f3` |
| `data/sources.lock.json` | `8c34a85580c36d038e300416d674279fa28b4d08693c032b143d06d7acff4771` | `eafa79a931bb6f4a2ca4d7c03651e30d41782b09a9c3c4402250f0a32891df47` |
| `site/PRODUCT.md` | `e2e918ed7fbf8b90cbc59c0e355d9c1c219a45de69a42f62447db8f5fe339d63` | `846251eadcb8d64a28d9d39c9e96af3ea8cf94c77bf9f50fee5a9ade38059288` |

## Third pass (2026-12-22): names of private individuals

The register named three people who are not public figures and who did not speak in a public
capacity that the register needs: the author of a code repository that claims a new
elliptic-curve algorithm, the owner of a fork of that repository, and the author of a preprint
about a 3-SAT crossover (known by a handle). Their names were replaced by "an independent
author" in the prose, the claim and source records, the code labels and the figure, and the
identifiers that carried them were renamed (`ic-ecdlp-*`, `eth-crossover-3sat-2026-10-30`).
The address of each source (repository and preprint) and the fact it supports are unchanged, so
every claim can still be checked. The history before this change is not rewritten: the earlier
commits still carry the old text, as they were public before this pass. People with public
standing who spoke in public (the researchers, officers and officials quoted in the register,
with the address of what they said) stay. The criterion: a person who writes under their own
name with an institutional or professional standing (a university, a company, an agency, a
journalistic outlet) and is cited for what they said or published in public stays; a person known
in the register only by a repository or a handle, with no such standing, is not named. Verbatim
quotations stay verbatim, except that one third-party sentence has the name inside it replaced by
a bracketed "[an independent author]".

| File | sha256 before | sha256 after |
|---|---|---|
| `data/sources.lock.json` | `a321f204f589a86e6ecd16ee7e72ae9152e5609091ed2215ed3d717c2235f248` | `ff8d3a4fcfbfcf02dbc2078e12eb0104196b3cb925e05f1c99cb4d7ff36982b5` |
| `data/claims.json` | `650c06cac05a290b8fd3c4324982942a60d4e0277df7bb692fd6d5f66147068e` | `3016dda6a3b50cf15a825753d700f566ff24bb97e5ac26ee413dc080bea6f81c` |

## Consequences for the seal

- The seal (`output/provenance.json`, `SHA256SUMS`) was recomputed after the removals; the
  current seal covers the cleaned files.
- The history was rewritten before the first push, so the hashes of the earlier commits changed.
  A seal recorded in an earlier commit's message or files described that commit's files before
  the cleaning and no longer matches them; only the seal of the current commit is claimed.
- The pre-registration is untouched: `PREREGISTRATION.md` above "Amendments" still hashes to
  `data/preregistration.sha256`, and its OpenTimestamps and RFC 3161 proofs in
  `data/timestamps/` are byte-identical.
