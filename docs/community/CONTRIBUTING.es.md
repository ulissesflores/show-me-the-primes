<!--
SPDX-License-Identifier: CC-BY-4.0
SPDX-FileCopyrightText: 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
-->

# Contribuir

[English](../../CONTRIBUTING.md) · [Português (Brasil)](CONTRIBUTING.pt-BR.md) · **Español** · [Italiano](CONTRIBUTING.it.md) · [עברית](CONTRIBUTING.he.md)

Gracias por echar un vistazo. Este es un repositorio de investigación cuyos números están sellados, por lo que algunas reglas
difieren de las de un proyecto corriente.

## Configuración

```bash
uv sync                      # Python 3.11 or newer; installs the pinned dev environment
uv run python run_all.py     # rebuild, test, verify the seal
```

## Comprobaciones obligatorias

Todo cambio debe dejar todo esto en verde:

```bash
set -o pipefail
uv run pytest -q && uv run ruff check . && uv run ruff format --check . && uv run mypy \
  && uvx interrogate -c pyproject.toml src tests scripts make_provenance.py run_all.py \
  && uvx --with charset-normalizer reuse lint
```

## Reglas

1. **Todo número publicado está respaldado por una prueba.** Si cambias un número, cambia la prueba
   y explica el motivo en el pull request.
2. **Nunca edites un archivo congelado.** `PREREGISTRATION.md` por encima de su sección de enmiendas,
   `data/preregistration.*`, `data/challenge-ladder.json` y los certificados TSA en
   `data/timestamps/` son evidencia. Las enmiendas llevan fecha y se añaden al final.
3. **Vuelve a sellar tras un cambio intencionado.** Ejecuta `python run_all.py --seal` y haz commit de
   los archivos modificados `SHA256SUMS`, `output/hash-chain.md`, `output/provenance.json` y
   `output/provenance.intoto.json` junto con tu cambio.
4. **Rangos, no números.** Un valor de coste o de energía es un rango `{min, max, unit}`. Una prueba falla ante
   un número suelto.
5. **Fuente, o no ocurrió.** Una cifra de la literatura necesita una entrada en
   `data/sources.lock.json` con una URL, la fecha de lectura y un digest.
6. **Encabezados y docstrings.** Cada archivo de código empieza con la etiqueta SPDX y la línea de copyright,
   tiene una docstring de módulo en estilo numpy (resumen, propósito, entradas, salidas, cómo ejecutarlo, autor) y docstrings
   en estilo numpy en cada función y clase. El texto está en inglés.
7. **Sin datos privados.** Sin rutas personales, sin direcciones de correo electrónico (salvo dentro de certificados
   de terceros), sin tokens. `tests/test_hygiene.py` lo hace cumplir.
8. **Las decisiones van en un ADR** (`docs/adr/`), numerado y con fecha, y nunca se reescribe.

## Pull requests

Describe qué cambió y por qué en unas pocas líneas. Mantén los commits pequeños; los mensajes de commit están en
inglés, en imperativo, con un título de 50 caracteres como máximo.

Al contribuir aceptas que tu contribución se licencia bajo Apache-2.0 para el código y
CC-BY-4.0 para el texto y los datos, como se indica en `NOTICE`.

## Seguridad

Informa de las vulnerabilidades de forma privada; consulta `SECURITY.md`.

La participación se rige por el [Código de Conducta](../../CODE_OF_CONDUCT.md).
