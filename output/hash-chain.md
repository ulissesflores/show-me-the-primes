# Hash chain

- **chain_hash** (SHA-256 over code, tests, declared data and derived results): `79b9efc66eac0f664a52120e4c4417c3bc8466c2a0eb0ec5d3fce66eff500b62`
- Recompute with `python make_provenance.py --verify`; cross-check with `shasum -a 256 -c SHA256SUMS`.
- The chain depends on file bytes only. Running `python run_all.py` on any machine rebuilds the derived results and must reproduce this value.

## Code (hashed)

- `160f40e29685dbfa99bf55ee4f4b57251e1cb8acee56f9b6d54ad115b90a329d`  make_provenance.py
- `b7611ffc86ecf3ede8e47ac2c3412f909c729fdb96b212a096675c5844dbbf43`  run_all.py
- `589ab2b9e43b5754a9759f522d1d1d2fe882a050e0509e26e4a2a89ad1beb901`  scripts/analyze_measure_ladder.py
- `b201a1dd80b43e8241b0a2df5d8fea895e2aff68c6342a2d82443b5932c0f783`  scripts/build_certificates.py
- `a288a34b49fead3baf8a402f694113e44e8c930dc8b23927c48e4016b4844dfd`  scripts/build_challenges.py
- `0486fca654ae347f778ba4a837f4f78249bd0ee489fd28c22ce769f85cb538e9`  scripts/build_primality_vectors.py
- `7919bcf20ad29bffc67f56783c51e59facdcb3c2d107de616e27e2e441e552ca`  scripts/build_results.py
- `b4029e9527670a052b4078d5b4461ff597d97d996a98aaa54e334f8d08e87cef`  scripts/build_test_vectors.py
- `ca37eac05d1f9cec73803c51fee1f2537e23cc1a3fcf82627d7d5cfd96d4820d`  scripts/generate_ladder.py
- `ab5692c250ae880a56efd89ba3884a8ab57f11435d282137c559377e63fc15cd`  scripts/generate_measure_ladder.py
- `0d9a97722ff5782a411fd1cc7fe67990b7e215c61dad2635f5a901010c159a92`  scripts/generate_nums_series.py
- `43331363dc336167383672824572499a4433e4c5927a45fd2c9aa20ae1a2f9e1`  scripts/make_figures.py
- `171cf65afce38ccab157fc30e5d09dccaac426faa1b3400f898978582928d428`  scripts/run_en3.py
- `26f5cbd3ae995359b4f1c399adb58bad2580ebfc6f79726a2dea79f1d274dbc3`  scripts/run_measure_ladder.py
- `2b0b51700d22075ac94441e5756d02be7c84b428c000374ad226f7610851e89c`  scripts/run_n2.py
- `4947bb3b6b14b29c9dc09563308283a5394b2aeb5bed746873497995df19ee34`  scripts/verify_paper_numbers.py
- `e2fd0fcd6b8372c67b59bf4a969d67a60b179df3200e576dc6cae581bd6c6020`  src/twoprimes/__init__.py
- `25275e4d20d550d58d129ac09ee09c59e8ddf53d17f9e171fecafbc4ae78115a`  src/twoprimes/__main__.py
- `404c3c41e76cabb9ccf6fe030f6264c69e0af8a8fbcec578262f8fb0b0bc8e7b`  src/twoprimes/claims.py
- `26dd80dba0fecbffe259248b4605455a4e22709d7dc75fa75e57dade1edcfd8e`  src/twoprimes/crossover.py
- `8aa38fa912a80ec2cfbfbe5380f1d8f091f1fac1114b8c36ec6b3fa955cd2b27`  src/twoprimes/ecpp_verify.py
- `668e241fd14969bb2dfd06472e8e3151d809a9f40be39a6517ea8822466f21ec`  src/twoprimes/lab.py
- `4979473469b9dee2631e73caf4a355f7bf16a80829fbf22273a97f3f3caeb844`  src/twoprimes/ladder_fit.py
- `bd85dfd7b1d765a3b451624591878149b8533f097873a632d94f673b1c630079`  src/twoprimes/primality.py
- `023338f1a95812264b27feaa740c4d821bf35514cf75f96af512c307c6f9bb6c`  src/twoprimes/quantum.py
- `b714c617f9fda389a23000b2d2138738a6913f88b42034feb9dce39f8453404a`  src/twoprimes/scale.py
- `e080398f6a8652333627bc0985cde9ede3236303eb388a16c319f8de450332c9`  src/twoprimes/unconventional.py
- `d47b6853fe493f814c6f9abfe8235146a9066cbf264b8ae4268fd510a755ff78`  src/twoprimes/verify.py

## Tests (hashed)

- `9cb347faac029c06e43109cd15de3e47de4389eed1a793718700e7c1c7911c4d`  tests/__init__.py
- `2886eb1b8cde5ca0e159217ba37be8ca32b37d100c2d82d671ea03a6cf88704b`  tests/test_certificates.py
- `4dd15b3e296fd8361b2ad5ba28f5e02f5c49213d8134a6644222a75fcb041cd2`  tests/test_challenges.py
- `1eea8b5f997cc9488f479c1223b781efcbad14c18ae08497295a557f5d1b403e`  tests/test_claims.py
- `991677a3e870f439dddd434e570986c5d8a6d41972f1d354562f8084ae8ce526`  tests/test_crossover.py
- `e66959b5e4738e4fc2fbb1a11b1172cd3aa9047979a2b4b2d76e738bc4a670d1`  tests/test_ecpp_verify.py
- `0acd2effb13bea009d58c5c67f62f0d7496e508905b280d1d41da702a84da81f`  tests/test_generate_measure_ladder.py
- `0469ece77b7a58986289538450fd4a37b4c44add0bc63e11bdc4b9edad1f90c5`  tests/test_hygiene.py
- `d4816a0a19b6fb0469aaac8cd441dfeacf9e14c1df44449b442d91857ccdd4fa`  tests/test_lab.py
- `6a82acf4f004354c13be8e053866986e8f18ba99e5e2744c323f5e0167fddb3f`  tests/test_lab_audit.py
- `e00c6e8988e11f2c3fdb18858f12df82a9017dd2a6b6f32af0290e14c98c5da2`  tests/test_ladder.py
- `94aa6f528d542f441f647ca2522174b1e0a3c39f74fbe0ad7ca03645b0509bf0`  tests/test_ladder_fit.py
- `9194b83d4681d14275b8fafc81158eb6ad1dc659e3ea69bb27877d2aa7459ab3`  tests/test_metadata.py
- `b547d9f2073960ddaabddf94b21161b2604c0f008f957fd4e5a3425691cb97b9`  tests/test_metamorphic.py
- `c737c5d443e0772e2d23ef44e2859978d6c8e08ed5578b23e3fdf002d9e7c9b6`  tests/test_nums_series.py
- `cd2621786da4183f028e9799be2a384e3660ae69a17a5b7aca9dc4a1d420d092`  tests/test_paper_numbers.py
- `31017f0d2b817beb991b5771b229394ffcd75fc44392682ab2f4b218edbfbc6f`  tests/test_preregistration.py
- `c2ee5dbf193b37b22f64ccb4857712f2a68567c67cb5c7c29ba0a1f81daf0f4c`  tests/test_primality.py
- `ebd8b3d9ab3a0cf1f23a4a14684dd7767d0ea3194acdd99c86181b6c3df4dd82`  tests/test_primality_adversarial.py
- `868d5625051b228c81262353746395c1d58c33ae7cb98a43867d74febe6511e8`  tests/test_provenance.py
- `e12453301d59368b61af088919e0e29e99ac396f74d8eee5eb38217bc5ccbd76`  tests/test_quantum.py
- `741ca1284c8c2dc7169460516da190b93426f3d4bec4877b7eca7a97053af426`  tests/test_results_guard.py
- `19b3dafeafa21b684074f97af9367462b8873383b7935d90d8d61b7e7e02c754`  tests/test_run_n2.py
- `fc1b2c216feb5ab4e56c596177560a870d2e504494c09890a91be6072b666af8`  tests/test_scale.py
- `2ea49cb2de59976e3d3244b3efa0b573f81502beef6973830b8966adb161c32c`  tests/test_sources_lock.py
- `b7a1523bac90bc2aacf1a094bd6f187a00ee4807db9f42c4c1d283215d2162f3`  tests/test_unconventional.py
- `445a415d6ae50a9008b73577df758e18ca746e9e93049d25158877d10daefc84`  tests/test_verify.py

## Declared data and frozen evidence (hashed)

- `a99c5178cd506a24cfabfedf48f664b5ed490eb7efa1f8714700b09d0a627df3`  PREREGISTRATION.md
- `858fd86fb1caccc81e2380f965d520b95fb83c8ee69e8ae2259245c52a49d95e`  data/certificates/RSA-100-p.gp
- `0524a7be97f90dfd7a9078c6cc0420291ad1ae9828c13ca44fe257a0198ce88c`  data/certificates/RSA-100-q.gp
- `fdabcdc1ff1e3f4afa96f10aac917e5ab7f72c90b22a63a74a7b3c7e87f37af6`  data/certificates/RSA-110-p.gp
- `b26c00eaf4f14192d5968a06e4b670b12e2f8a3110b130d5cff8497939829ca3`  data/certificates/RSA-110-q.gp
- `2eba4b95a6a3c1a54194a3702a91f1058f30e9e05c96810e3fe7f12db43049d9`  data/certificates/RSA-120-p.gp
- `c5868c16d2041694897a80977fef0825a63e6bb0971426421e619e9c4c884168`  data/certificates/RSA-120-q.gp
- `d702d25ad0eb24a6bded9a02ded5d998a6c92534634620b3eea8c7bbcd2d4222`  data/certificates/RSA-129-p.gp
- `f2ac124b86b88f50699a74fc8738a3d61b3939c5b117a501ebe270b637d688df`  data/certificates/RSA-129-q.gp
- `1ae017dbbdac6ecf2675d0a9746ebff19f89ebbff601b4150d8e0dd7790c8fe2`  data/certificates/RSA-130-p.gp
- `c684c7ab01371334e628c9af73aadb2ccd5d13745f71b530222bd4ce5cad38f3`  data/certificates/RSA-130-q.gp
- `a06b3aebec0d347c9025b07e7961f8799d514de24fc60f4c9b470463a4103faf`  data/certificates/RSA-140-p.gp
- `39593d102bc880a77837d8b53a4c2e041162b7c8998b29c05306fe3559bb9cfa`  data/certificates/RSA-140-q.gp
- `3c55778f35aae4e9a62102cce424a250b6f7ec3aaedfc058bada0f1074eee40f`  data/certificates/RSA-150-p.gp
- `f057d6af8f0b00265655f9c4ec6ed5d6fa73d96c21cc8c290b207d4596f13b87`  data/certificates/RSA-150-q.gp
- `f7d9f2e29573b67b559475c1f74f7c9559469a0b8b0fcd7a103c5cdb4e267011`  data/certificates/RSA-155-p.gp
- `685bc1f42b537cb71bc6addabf445ce2a3df720219d41041603a2f81eb42425b`  data/certificates/RSA-155-q.gp
- `cc7ed6ab0211e66de51da35d3755506a48192300f32034e062def2ae3b7311eb`  data/certificates/RSA-160-p.gp
- `856ca4a7fea71d14328222d36b0afa685f59d0dd668e60e79176f2edfd9525cf`  data/certificates/RSA-160-q.gp
- `a7a56a231782ced8d570f66579a7768c29b3b2e18421d0b7eedcc087011d347c`  data/certificates/RSA-170-p.gp
- `fd7193698dc09454caaa42495e532df197049fa571beae88b9c994993941f8f4`  data/certificates/RSA-170-q.gp
- `9bbbab2b31f1fb493edcbd104bb6ff38f41393dfb40dd9f19537cef6a1693604`  data/certificates/RSA-180-p.gp
- `a4365900bf278f148d9266c1543b9f52c3586405f6b68643282fd07000c6ee06`  data/certificates/RSA-180-q.gp
- `03afaeef69bf44e680b89dc21ccfdd2f614ae283f60a0493f1372424bc7e98b0`  data/certificates/RSA-190-p.gp
- `f7ebae83d36a22507f480becdc68b38541feee2d19d04a33c888569da088af14`  data/certificates/RSA-190-q.gp
- `96e2d4adb1f50cb5fb9b1a59538ce46bc5b3eb812cd074af8e4e0387e75118e3`  data/certificates/RSA-200-p.gp
- `6b498472d46a9bcb29439d0e8b933a42b82dc8ebc45a9d0174747fdc9e99cfc2`  data/certificates/RSA-200-q.gp
- `ec4273b2d0842344d41820fe1b2fe166275d58d127ae73c63b826c48f0571c63`  data/certificates/RSA-210-p.gp
- `e169ae5ed4f1a08fd28306f5c6f2804ec1efa5575bf452ea7d6092cc7faa7488`  data/certificates/RSA-210-q.gp
- `c063f8fc1932159c42487578c9638872a859a57837e23093898812770765a5e6`  data/certificates/RSA-220-p.gp
- `be0c17f1e65996da41ba0c8d6f3ef9a3c9d3c9cb567f13eb78e3a9aa88048ea3`  data/certificates/RSA-220-q.gp
- `2a3f0244111b90d4b10d687608a5206da5fc6dd40bc808e2fc3d9a8d1f5327b9`  data/certificates/RSA-230-p.gp
- `546893bb1d11b3a9aefb156aeeeda9802620de57344cd00a77f8a0be12b1320a`  data/certificates/RSA-230-q.gp
- `2e11ee2d0d6b4ecc40f7966144b65cd412f55141f5f13a94f7f9d7a6be6ce2ce`  data/certificates/RSA-232-p.gp
- `4ca9b9d883eb38bbd826e775e8c7612795a85a15276824405bbaeaf42f1f9e1e`  data/certificates/RSA-232-q.gp
- `fa42757d6ba5d405140dc09cbca1231c6897bcbebfb2183ee7e301377cd703c7`  data/certificates/RSA-240-p.gp
- `dacef84529de4fa6cf5070abe5a3395a531f6b4e0e5f481e6c0a59b46c94b5d3`  data/certificates/RSA-240-q.gp
- `28d73c7287d3889cbc07ea655616e45148832a8c91dcaca6f88530cd55ced08f`  data/certificates/RSA-250-p.gp
- `ca7ed6d383c30c073296676d9a81a496414cbdd69ad35e598038f717e6061ea8`  data/certificates/RSA-250-q.gp
- `5a98c5116061b08c8dff688fa3e7539815f948c522d967dcc88af0b3d586218e`  data/certificates/RSA-260-p.gp
- `dc400857327001413d78f8d79ea02f7c1f1ee6169463b750e1482d1eb7d74e66`  data/certificates/RSA-260-q.gp
- `bc562960b8baf1605eb8dc5a0904b7743f82660f0c154f71a0ea8d57594566ad`  data/certificates/RSA-270-p.gp
- `52c853b102693d493b9e92a067e4cdfd35bed9e0e35756a6d8a12c7dd166be67`  data/certificates/RSA-270-q.gp
- `f1848e922911889d68f1184ea2b3d61b89bb72f29cecae89ddba0b6617a95532`  data/certificates/RSA-576-p.gp
- `91bd4ae3353697f3b47f6d7258f297cef9bbf38c10abaf468468e76901d31085`  data/certificates/RSA-576-q.gp
- `1dd02343020be6d85c43fe1470e7f01161badb8efdb040cc4f9b6fc10c32c468`  data/certificates/RSA-640-p.gp
- `6c273d6b4f10498159d9c71aee011afee2d1370665b6345df78addaf12460bb0`  data/certificates/RSA-640-q.gp
- `897646455be4620b6d51e31d95df79b8b7db7d78f70070a0460261106848e7a2`  data/certificates/RSA-704-p.gp
- `1d4556e33e670c982100e1d0f3bfba2cb4e23a2d7eb81acd137ae5af24a7fbf7`  data/certificates/RSA-704-q.gp
- `e441b056806ada8b861289e31828e3c7d6ebc7c0f1550f1573e45a1f0bea1b04`  data/certificates/RSA-768-p.gp
- `4c063a46a0bb71f54557930ed05c49b13d0d1389672b1e4ce5764a2c813adc0d`  data/certificates/RSA-768-q.gp
- `db385df73971dac7feb136acf3f47553d4461170dce192e6d1ac3d00ba28c62b`  data/certificates/RSA-896-p.gp
- `e341c0dbd6d9c0a49f4ca80805548aaee96a0b68907388b14b52968fb585e25f`  data/certificates/RSA-896-q.gp
- `2d18ea9f2dc84fed31edc3929490b2936f8e983523af57a52c6594d9785d4ad8`  data/certificates/index.json
- `f12f66ce167f1841acc99aba3b326822107c98706d64517aaac56d53e7a0e18d`  data/challenge-ladder.json
- `e9746544d490309a068a4229aceadfef8e18a50836f1b78a6aa2265df1c12386`  data/challenges.json
- `916c5c87cc21e11ea9ffaee1f5f8147dc61e01650c9a627018213c11486406e4`  data/claims.json
- `4e54a61869c9a64f6c550dce0d00f016e900f0f509674cd939df7937227c5e20`  data/en3-analysis.json
- `411ae2783b44996115cab1dc568838dabc45ba403d75fae78be1bd3ed3e3c402`  data/en3-instances.json
- `80b94cd2223ee550ec989636378aae0f4070a9a13a6ea82c810c7a827eae7475`  data/en3-results.json
- `df28feabea345df78aab82b68d8b02bd35ba9151b7d4291156fccdc23bc58b89`  data/measure-ladder-analysis.json
- `a3e5adecb81bb3a24dd1fd1179c195cabafef7299485baf541f3ea03d9831eff`  data/measure-ladder-results.json
- `c6a33e83dc3153621cb835c6de895adc68e17981cb9db34ba51e2746814143ff`  data/measure-ladder.json
- `c624dd475933260043e47ff8edfe0ac287d43a2f6e7011d1bdedd1ea4d7e2694`  data/n2-instances.json
- `83124713f0d2b477d74f771bafafad94985352e517ede135378b504ad0367510`  data/nums-series.json
- `9c6efefd1a3c8ab05c9f96b3650e1ae00ff4764f57f8e6731443f6ce8f4cc5a1`  data/preregistration.sha256
- `6cf174a208982a70b17074dafa164a1b11b25dc661b8dc4a1bd84cabf045c52f`  data/preregistration.sha256.tsq
- `b7d8f6d907bd380eaaafd29f03f126ad38239d5c13a8da4ec4dc34350f49fe6f`  data/preregistration.sha256.tsr
- `d46e2cb75ecb5e3a6b34e68cfd1b7701a9e095fa13da14913a4212351b035d56`  data/primality-adversarial.json
- `5bd64015ef188ea693e448731c465f5cd47f7e0ef7dbb3830a9d801467600d40`  data/quantum-table.json
- `4c430fb1255dbdc925919e00eae37f4d86792af00bb4be8de167fb494817951a`  data/sources.lock.json
- `490f414390bb5a70be84ea69cb14a8079e7562dc0f1f850a92581e40d79fb4f4`  data/test-vectors.json
- `2151b61137ffa86bf664691ba67e7da0b19f98c758e3d228d5d8ebf27e044438`  data/timestamps/freetsa-cacert.pem
- `8bfb0305bb64e2571ca507552ef3245cb1c2fee8728e0ff8689225081ea13467`  data/timestamps/freetsa-tsa.crt
- `92754dfa22be74f82b55ecf3c4ac7a4589bafc92ba77adc0a7bf689238a318c2`  paper_numbers.json

## Derived results (hashed)

- `a36b98a01b7855cfca9fe0f54f665d406305595bbe21faf0dbb29181b723496f`  output/parts/claims.json
- `d3035f084608dbe6e167e954f0ff45bf18f6a1b5c8105e608767b4f12cebacdf`  output/parts/crossover.json
- `f888b0c74ba3dc06a7f50d8d86f259d9f2f23197a0a59d7b51eaa2f1d403fb30`  output/parts/quantum.json
- `6dc22d5640ff89ace9e54b4e3db8682a03853aef5ba222cb10b913b6bf9d4a8d`  output/parts/scale.json
- `b1f389ebc66cc3cfa1bb719487146d33dad6291c8200e18110780426a83b6b0f`  output/results.json

## Informational (NOT hashed)

- Recorded, not hashed: these values vary by machine or toolchain, or are upgraded after the seal, so folding them into chain_hash would break the guarantee.
- platform: `macOS-26.7.3-arm64-arm-64bit-Mach-O`
- python: `3.13.9`
- git_commit: `d5b0c77386c48d437557eebd5798ae8b836d04e5`
- `42a621a28ed0c95014c1c6d76815d32ecbec90b437b20fc23900f6a5e650fc0f`  data/preregistration.sha256.ots
- `ce0083405e84207cd9085cab0703dbf9943ad889696129dac0026ea342b58841`  requirements.lock
- `c20d17464864792806fe85d9aef1ff66b36f70e49fe7fb781c5308d3583214f2`  uv.lock
- `92a04de574222256112e5b8f85f261f9e74c25af9ae9228ef7de86a49e9337af`  output/figures/fig-cost-bands.png
- `69c23cbc6375b1b565c2c1d3da69f2f141e373e87406aee57041ef54e8d157a7`  output/figures/fig-cost-bands.svg
- `a672d80e690e6ec921f1226c4657aa998745c28123cdc8c928c85a0cb97a0864`  output/figures/fig-crossover.png
- `dab25521119815045ba3e1b0cc386ca8b61b9b624987da6e864ffccac5f01dec`  output/figures/fig-crossover.svg
