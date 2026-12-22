<!--
SPDX-License-Identifier: CC-BY-4.0
SPDX-FileCopyrightText: 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
-->

# Contribuir

[English](../../CONTRIBUTING.md) · **Português (Brasil)** · [Español](CONTRIBUTING.es.md) · [Italiano](CONTRIBUTING.it.md) · [עברית](CONTRIBUTING.he.md)

Obrigado por dar uma olhada. Este é um repositório de pesquisa cujos números são selados, então algumas regras
diferem das de um projeto comum.

## Configuração

```bash
uv sync                      # Python 3.11 or newer; installs the pinned dev environment
uv run python run_all.py     # rebuild, test, verify the seal
```

## Verificações obrigatórias

Todas as verificações abaixo devem passar após cada alteração:

```bash
set -o pipefail
uv run pytest -q && uv run ruff check . && uv run ruff format --check . && uv run mypy \
  && uvx interrogate -c pyproject.toml src tests scripts make_provenance.py run_all.py \
  && uvx --with charset-normalizer reuse lint
```

## Regras

1. **Todo número publicado é verificado por um teste.** Se você mudar um número, mude o teste
   e explique o motivo no pull request.
2. **Nunca edite um arquivo congelado.** `PREREGISTRATION.md` acima da seção de emendas,
   `data/preregistration.*`, `data/challenge-ladder.json` e os certificados TSA em
   `data/timestamps/` são evidência. As emendas são datadas e anexadas ao final.
3. **Sele novamente após uma mudança intencional.** Execute `python run_all.py --seal` e faça commit de
   `SHA256SUMS`, `output/hash-chain.md`, `output/provenance.json` e
   `output/provenance.intoto.json` alterados junto com a sua mudança.
4. **Faixas, não números.** Um valor de custo ou de energia é uma faixa `{min, max, unit}`. Um teste falha com
   um número solto.
5. **Fonte, ou não aconteceu.** Um dado vindo da literatura precisa de uma entrada em
   `data/sources.lock.json` com uma URL, a data de leitura e um digest.
6. **Cabeçalhos e docstrings.** Cada arquivo de código começa com a tag SPDX e a linha de copyright,
   tem uma docstring de módulo no estilo numpy (resumo, propósito, entradas, saídas, como executar, autor) e docstrings
   no estilo numpy em toda função e classe. O texto é em inglês.
7. **Sem dados privados.** Sem caminhos pessoais, sem endereços de e-mail (exceto dentro de certificados
   de terceiros), sem tokens. `tests/test_hygiene.py` impõe isso.
8. **As decisões vão em um ADR** (`docs/adr/`), numerado e datado, nunca reescrito.

## Pull requests

Descreva o que mudou e por quê em poucas linhas. Mantenha os commits pequenos; as mensagens de commit são em
inglês, no imperativo, com um título de no máximo 50 caracteres.

Ao contribuir, você concorda que a sua contribuição é licenciada sob Apache-2.0 para o código e
CC-BY-4.0 para o texto e os dados, conforme indicado em `NOTICE`.

## Segurança

Relate vulnerabilidades de forma privada; veja `SECURITY.md`.

A participação é regida pelo [Código de Conduta](../../CODE_OF_CONDUCT.md).
