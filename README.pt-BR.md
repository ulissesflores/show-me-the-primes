<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/banner-pt-BR-dark.svg">
  <img src="assets/brand/banner-pt-BR-light.svg" width="100%" alt="Show Me the Primes. Dois primos, ou não aconteceu. A ordem de grandeza real de quebrar RSA e ECC.">
</picture>

[English](README.md) · **Português (Brasil)** · [Español](README.es.md) · [Italiano](README.it.md) · [עברית](README.he.md)

Site: [showmetheprimes.com](https://showmetheprimes.com/)

**Conferir a alegação de ter fatorado um número RSA é barato: publique os dois primos. Este repositório confere esses primos, precifica os registros públicos com faixas honestas e mantém um registro datado das alegações públicas feitas desde 2021, com a evidência de cada uma.**

[![CI](https://github.com/ulissesflores/show-me-the-primes/actions/workflows/ci.yml/badge.svg)](https://github.com/ulissesflores/show-me-the-primes/actions/workflows/ci.yml)
[![Code: Apache-2.0](https://img.shields.io/badge/code-Apache--2.0-blue)](LICENSES/Apache-2.0.txt)
[![Text and data: CC BY 4.0](https://img.shields.io/badge/text%20%26%20data-CC%20BY%204.0-lightgrey)](LICENSES/CC-BY-4.0.txt)
[![Python 3.11 | 3.12 | 3.13](https://img.shields.io/badge/python-3.11%20%7C%203.12%20%7C%203.13-3776AB)](pyproject.toml)
[![Tests: 505 passing](https://img.shields.io/badge/tests-505%20passing-brightgreen)](tests/)
[![Reproducible: SHA-256 chain](https://img.shields.io/badge/reproducible-SHA--256%20chain-6f42c1)](output/hash-chain.md)
[![REUSE compliant](https://img.shields.io/badge/REUSE-compliant-green)](REUSE.toml)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18551/badge)](https://www.bestpractices.dev/projects/18551)

</div>

> [!IMPORTANT]
> **Achado.** O registro reúne 28 alegações públicas sobre quebrar RSA, curvas elípticas, esquemas
> pós-quânticos ou as hipóteses de dificuldade por trás deles (2021 a 2026-12-10). São de tipos
> diferentes (recordes de fatoração, estimativas de recursos, resultados teóricos, relatos) e só uma
> alegação de fatoração pode ser decidida pelos seus primos: **3 estão verificadas**, as fatorações de
> RSA-260, RSA-270 e RSA-896, cujos dois primos estão publicados e, multiplicados, dão N. As
> demais contagens não são uma taxa de alegações falsas. O maior número de desafio RSA fatorado em
> público tem **896 bits**; o tamanho de RSA comum em uso é 2048, e sistemas mais antigos ainda carregam chaves menores. O projeto de Gidney de 2025 para o RSA-2048 precisa de **897.864 qubits físicos**,
> 761 vezes o maior arranjo registrado aqui (1.180); projetos em outro hardware, como cerca de
> 23.000 qubits cat, se apoiam em hipóteses diferentes e não são diretamente comparáveis.

> [!WARNING]
> **O que não se confirmou.** Escrevemos as previsões antes de rodar e informamos logo de início as que falharam.
> Esperávamos que a lei de custo do nosso modelo (uma constante fixa) ficasse a menos de 2 pontos do melhor ajuste
> (pontos de AIC, uma medida da qualidade do ajuste) numa escada de 45 fatorações que nós mesmos rodamos, de 60 a 100
> dígitos. Ficou **189 pontos distante**: o custo real cresce mais devagar do que essa lei diz. Uma segunda previsão
> também falhou: com um mesmo programa de GPU esperávamos o B200 de 1,1 a 2,5 vezes mais rápido que o H100, e o H100
> levou 6% e 10% menos tempo. Esse teste também falhou na própria checagem de ambiente, e nas duas GPUs o programa caiu
> num ajuste padrão, então mede esse recurso de reserva, não cada GPU no melhor caso (com os ajustes dos próprios
> autores, o B200 foi mais rápido). O que isso muda: as faixas do modelo para 1024 e 2048 bits não têm teste de forma
> por trás; leia-as como piso da incerteza. Detalhes: [`docs/findings.md`](docs/findings.md#what-did-not-hold).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/findings-pt-BR-dark.svg">
  <img src="assets/brand/findings-pt-BR-light.svg" width="100%" alt="Três painéis. As alegações: 3 de 28 alegações desde 2021 estão verificadas, e só uma alegação de fatoração pode estar; o resto não é uma taxa de alegações falsas (3 verificadas, 1 real, mas não é fatoração, 9 críveis, mas não verificadas, 8 só assintóticas, 7 boatos). Os recordes: o maior número de desafio RSA fatorado em público tem 896 bits, contra 2048 bits, o tamanho de RSA comum em uso. Contagens de qubits: 897.864 qubits físicos no projeto de Gidney de 2025 para o RSA-2048 contra 1.180 no maior arranjo registrado aqui, 761 vezes mais, escala logarítmica, apenas contagens, não capacidade nem cronograma.">
</picture>

## O que este trabalho contribui

1. **Um padrão de verificação, tornado executável.** `python -m twoprimes verify N p` confere uma
   fatoração alegada em bem menos de um segundo e diz o que N é (um número de desafio RSA, um
   degrau da escada pública de desafios, ou nenhum dos dois). Produzir o RSA-896 levou cerca de 30 GPU-anos, segundo o próprio autor;
   conferi-lo leva uma divisão e dois testes de primalidade. Todo fator dos números de
   desafio RSA fatorados também é provado primo por um certificado ECPP (52 deles) que o PARI/GP confere.
2. **Um registro de alegações com taxonomia fixa.** Cada uma das 28 linhas traz um veredicto
   (`verified`, `real, not factoring`, `credible, unverified`, `asymptotic only`, `rumor`), como ela
   poderia ser conferida, e fontes datadas cujas frases citadas têm hash
   (`data/sources.lock.json`, 181 entradas de fontes, arquivadas sempre que foi possível arquivar).
3. **Um modelo de custo calibrado que informa faixas, não pontos.** A lei de escala do crivo geral
   de corpo de números, calibrada nos recordes públicos e conferida contra uma tolerância congelada em
   um pré-registro com carimbo de tempo antes de o modelo rodar. As extrapolações são rotuladas como tais.

## Em resumo

| | |
|---|---|
| Pergunta | Quão longe os resultados públicos estão de quebrar as chaves RSA e ECC em uso? |
| Dados | 5 recordes de fatoração usados como âncoras, 15 linhas quânticas, 28 alegações, 181 entradas de fontes datadas |
| Método | Modelo de custo do GNFS com tolerância pré-registrada; limiares invertidos para alegações assintóticas; simulação clássica de Shor para 15 e 21 |
| Prova dos objetos centrais | Certificados de primalidade ECPP para todo fator dos números de desafio RSA fatorados, reconferidos pelos testes |
| Integridade | Chain hash SHA-256 sobre código, testes, dados e resultados; `SHA256SUMS`; declaração in-toto; RFC 3161 e OpenTimestamps no pré-registro |
| Site | uma explicação estática em `site/`, gerada a partir de `output/results.json` |

## Início rápido

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/demo/verify-dark.gif">
  <img src="assets/demo/verify-light.gif" width="100%" alt="Terminal: os dois primos publicados do RSA-896 passam na conferência, um fator inventado não passa, e o selo dos resultados se mantém.">
</picture>

```bash
git clone https://github.com/ulissesflores/show-me-the-primes
cd show-me-the-primes
uv sync                                  # pip route: REPRODUCIBILITY.md, Track 1
uv run python make_provenance.py --verify
uv run python run_all.py
```

A reconferência dos certificados precisa do PARI/GP (`gp` no PATH, por exemplo `brew install pari` ou `apt install pari-gp`); sem ele, esse teste é pulado.

Saída esperada (últimas linhas):

```text
505 passed
== verify seal
seal holds. chain_hash: 7c16f1137a0ad7e0b60877be7f1de1760773504e888ad55246f1f3348270b421
provenance verified
```

Confira você mesmo uma fatoração:

```bash
uv run python -m twoprimes verify 3233 53
```

```text
!!! NOT an RSA challenge number / NOT a ladder rung !!!
N has 4 digits; p has 2 digits.
q = N / p has 2 digits.
p: probable prime (BPSW + 64-base Miller-Rabin)
q: probable prime (BPSW + 64-base Miller-Rabin)
RESULT: OK. N = p * q with p and q probable primes (not a proof).
```

Sem nenhuma configuração: `colab/replication.ipynb` clona o repositório, reconstrói os resultados e
confere todos os hashes.

## Resultados

**Custo do crivo geral de corpo de números, em GPU-anos.** As faixas abrangem as projeções a partir
das duas âncoras de GPU (RSA-260 em GPUs da classe B200, RSA-896 tomado como H100: a fonte cita H100 para os nós, não para o total de 30 GPU-anos), mantidas separadas porque nenhuma
fonte legível dá uma razão de vazão entre esses modelos.

| Bits | GPU-anos | Situação |
|---|---|---|
| 895 | 29,2 a 34 | ao lado das âncoras |
| 1024 | 900 a 1.050 | extrapolação, não validada |
| 2048 | 1,05e12 a 1,22e12 | extrapolação, não validada |

A conferência de consistência pré-registrada (RSA-250 sobre RSA-240: modelo 2,713, reportado 2,7,
tolerância 1,81 a 4,07) passou. Nada aqui testa o modelo em 1024 ou 2048 bits, e não se sabe se
a execução de 2048 bits é fisicamente realizável; [`docs/findings.md`](docs/findings.md)
traz estimativas de energia que deixam de fora a infraestrutura e custos indicativos em dólares, sob
hipóteses declaradas, não custos mínimos validados de um ataque.

A verificação de forma pré-registrada, na nossa escada medida (60 a 100 dígitos), não passou; veja o aviso no topo e [`docs/findings.md`](docs/findings.md#a1-a-measured-factoring-ladder-60-to-100-digits-amendment-a1).

![Faixas de custo do crivo geral de corpo de números por tamanho de chave, âncoras medidas e faixas projetadas](output/figures/fig-cost-bands.svg)

**Alegações assintóticas contra curvas elípticas em uso.** Para as duas formas de expoente modeladas
(Zhejiang e Bochum), com os termos de ordem inferior iguais a zero, a constante necessária para
vencer o ataque genérico de 2^128 em 256 bits é menor que 0,9. Nenhuma das fontes informa uma constante, de modo que o
material citado não estabelece nenhuma vitória prática em 256, 384 ou 521 bits; os limiares são
ilustrativos, não uma análise de segurança.

![Limiares de cruzamento das alegações assintóticas contra os tamanhos de curvas elípticas em uso](output/figures/fig-crossover.svg)

**Quântico.** A busca de ordem de Shor, simulada classicamente, fatora 15 e 21 e mostra as bases
que falham. O projeto de Gidney de 2025 para o RSA-2048 precisa de 897.864 qubits físicos com 0,1% de erro de porta;
o maior arranjo físico registrado aqui tem 1.180 e o único chip abaixo do limiar na tabela tem 105.
A razão é uma faixa, de 761 a 8.551 vezes: ela compara contagens de qubits, não capacidade utilizável, e
não é um cronograma. A tabela também traz estimativas em outro hardware (cerca de 23.000 qubits cat, sem
revisão por pares, supondo ausência de inversões de bit) que não são diretamente comparáveis.

**O laboratório de ataques.** Sete ataques clássicos (divisão por tentativa, rho de Pollard, p-1 de Pollard, Fermat,
primo compartilhado, Wiener, expoente pequeno) recuperam chaves fracas sintéticas de 63 a 128 bits e falham
onde devem falhar. O laboratório recusa qualquer módulo acima de 256 bits ([ADR-0005](docs/adr/0005-ethics.md)).

Os números principais desta seção são afirmados por `tests/test_readme.py` contra `output/results.json`; o laboratório de ataques tem testes próprios (`tests/test_lab.py`).

## O que é e o que não é afirmado

| Afirmado | Não afirmado | Congelado |
|---|---|---|
| As três fatorações verificadas valem, e seus fatores são provados primos | Que o RSA-2048 ou qualquer curva em uso esteja seguro ou quebrado em uma data dada | O pré-registro (`PREREGISTRATION.md`) e seus carimbos de tempo |
| As faixas de custo decorrem do modelo e das âncoras citadas | Que o modelo valha em 1024 ou 2048 bits | A escada de desafios (`data/challenge-ladder.json`) |
| O veredicto de cada alegação segue a taxonomia e suas fontes em 2026-12-10 | Qualquer juízo sobre as pessoas que fizeram ou repassaram uma alegação | Os hashes criptográficos das fontes arquivadas em `data/sources.lock.json` |

Dois primos decidem uma alegação de fatoração; alegações sobre métodos, custos, assinaturas ou outros
problemas precisam de outra evidência, e o registro diz qual. O repositório não toma posição sobre
quando existirá um computador quântico criptograficamente relevante. A ausência de uma quebra pública do RSA-2048
não é motivo para adiar a migração para a criptografia pós-quântica: a migração leva anos, e dados
criptografados coletados hoje ainda podem ser sensíveis quando um ataque se tornar viável.

## Integridade

```bash
uv run python make_provenance.py --verify   # seal holds. chain_hash: 7c16f113...0b421
shasum -a 256 -c SHA256SUMS                  # same digests, standard tool
```

O chain hash cobre código, testes, dados declarados e resultados derivados; figuras, arquivos de lock e
a plataforma são registrados, mas não entram no hash porque variam de máquina para máquina
([`REPRODUCIBILITY.md`](REPRODUCIBILITY.md), dois selos). O hash do pré-registro leva um carimbo
RFC 3161 (FreeTSA) e uma prova OpenTimestamps (`data/preregistration.sha256.*`).

O repositório está arquivado no [Software Heritage](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/ulissesflores/show-me-the-primes), independente do GitHub. Identificadores permanentes (SWHID) da cópia arquivada; release, revisão e árvore são a tag `v0.1.0`, e o snapshot é a captura do repositório feita pelo arquivo em 2026-12-11:

```text
swh:1:snp:0a98dc0c56ffa555319b1a84f2e604e6f9e575a1   # snapshot of the archive visit
swh:1:rel:7e356240d7f1305a3145277a3793704c1c24aeef   # release (tag v0.1.0)
swh:1:rev:7948a7bda5d5131b3615d6321115478851b30f14   # revision tagged v0.1.0
swh:1:dir:3357dccb903287c1bb746dd1159492c7bebfc7e1   # source tree of v0.1.0
```

## Estrutura

```text
src/twoprimes/        verifier, cost model, crossover, quantum table, claims, attack lab
data/                 records, claims, archived sources, ECPP certificates, timestamps
output/               results.json, parts, figures, hash chain, in-toto statement
tests/                every published number as an assertion
scripts/              builders of data and figures
site/                 static website built from output/results.json
docs/                 findings, algorithm, architecture, code reference, ADRs
colab/                zero-setup replication notebook
assets/               README art (drawn by code) and terminal demos
run_all.py            rebuild -> test -> verify
make_provenance.py    seal and --verify
PREREGISTRATION.md    predictions frozen before the cost search
```

## Autor

<a href="https://ulissesflores.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/lab-lockup-dark.png">
    <img src="assets/brand/lab-lockup-light.png" height="48" alt="Codex Hash Research Laboratory">
  </picture>
</a>

**Carlos Ulisses Flores**, Codex Hash Research Laboratory (Codex Hash Ltda.)

[![ORCID](https://img.shields.io/badge/ORCID-0000--0002--6034--7765-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0002-6034-7765)
[![Website](https://img.shields.io/badge/website-ulissesflores.com-111111)](https://ulissesflores.com)
[![Lattes](https://img.shields.io/badge/Lattes-CNPq-005A9C)](http://lattes.cnpq.br/6905246706890561)

## Citação

A versão 0.1.1 é um pré-lançamento sem DOI: cite o repositório e a versão.

```bibtex
@software{flores_2026_show_me_the_primes,
  author  = {Flores, Carlos Ulisses},
  title   = {Show Me the Primes: the real order of magnitude of breaking RSA and ECC},
  year    = {2026},
  version = {0.1.1},
  url     = {https://github.com/ulissesflores/show-me-the-primes}
}
```

Metadados para ferramentas de citação: [`CITATION.cff`](CITATION.cff) e [`codemeta.json`](codemeta.json).

## Licença

Código sob [Apache-2.0](LICENSES/Apache-2.0.txt); texto, figuras e dados sob
[CC BY 4.0](LICENSES/CC-BY-4.0.txt); as fontes tipográficas do site sob a SIL Open Font License 1.1.
As frases citadas de fontes de terceiros continuam sendo obra de seus autores. Detalhes em
[`NOTICE`](NOTICE) e [`REUSE.toml`](REUSE.toml).

## Referências âncora

- Kleinjung et al., *Factorization of a 768-bit RSA modulus* (2010): https://members.loria.fr/EThome/files/rsa768.pdf
- Cognition, a fatoração do RSA-260: https://cognition.com/blog/factoring-rsa-260
- S. A. Weis, a fatoração do RSA-896: https://saweis.net/posts/rsa-896.html
- C. Gidney, *How to factor 2048 bit RSA integers with less than a million noisy qubits* (2025): https://arxiv.org/abs/2505.15917
- Smolin, Smith and Vargo, *Oversimplifying quantum factoring* (2013): https://arxiv.org/abs/1301.7007
