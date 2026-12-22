<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/banner-es-dark.svg">
  <img src="assets/brand/banner-es-light.svg" width="100%" alt="Show Me the Primes. Dos primos, o no ocurrió. El orden de magnitud real de romper RSA y ECC.">
</picture>

[English](README.md) · [Português (Brasil)](README.pt-BR.md) · **Español** · [Italiano](README.it.md) · [עברית](README.he.md)

Sitio web (en portugués): [showmetheprimes.com](https://showmetheprimes.com/)

**Comprobar la afirmación de haber factorizado un número RSA es barato: publica los dos primos. Este repositorio comprueba esos primos, pone precio a los registros públicos con bandas honestas y mantiene un registro fechado de las afirmaciones públicas hechas desde 2021, con la evidencia de cada una.**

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
> **Hallazgo.** El registro reúne 28 afirmaciones públicas sobre romper RSA, curvas elípticas, esquemas
> poscuánticos o los supuestos de dificultad que los sustentan (2021 a 2026-12-10). Son de tipos
> distintos (récords de factorización, estimaciones de recursos, resultados teóricos, informes) y solo una
> afirmación de factorización puede zanjarse con sus primos: **3 están verificadas**, las factorizaciones de
> RSA-260, RSA-270 y RSA-896, cuyos dos primos están publicados y, multiplicados, dan N. Los
> demás recuentos no son una tasa de afirmaciones falsas. El mayor número de desafío RSA factorizado en
> público tiene **896 bits**; el tamaño de RSA habitual en uso es 2048, y los sistemas más antiguos aún llevan claves menores. El diseño de Gidney de 2025 para RSA-2048 necesita **897.864 cúbits físicos**,
> 761 veces el mayor arreglo registrado aquí (1.180); los diseños en otro hardware, como unos
> 23.000 cúbits cat, descansan en supuestos distintos y no son directamente comparables.

> [!WARNING]
> **Lo que no se confirmó.** Escribimos las predicciones antes de ejecutarlas e informamos primero las que fallaron.
> Esperábamos que la ley de coste de nuestro modelo (una constante fija) quedara a menos de 2 puntos del mejor ajuste
> (puntos de AIC, una medida de la calidad del ajuste) en una escalera de 45 factorizaciones que ejecutamos nosotros,
> de 60 a 100 dígitos. Quedó **a 189 puntos**: el coste real crece más despacio de lo que dice esa ley. Una segunda
> predicción también falló: con un mismo programa de GPU esperábamos la B200 de 1,1 a 2,5 veces más rápida que la
> H100, y la H100 tardó un 6 % y un 10 % menos. Esa prueba también falló su propia comprobación de entorno, y en ambas
> GPU el programa recurrió a un ajuste por defecto, de modo que mide ese recurso y no cada GPU en su mejor caso (con
> los ajustes de los propios autores, la B200 fue más rápida). Qué cambia: las bandas del modelo para 1024 y 2048 bits
> no tienen detrás una comprobación de forma; léanse como un suelo de la incertidumbre. Detalles: [`docs/findings.md`](docs/findings.md#what-did-not-hold).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/findings-es-dark.svg">
  <img src="assets/brand/findings-es-light.svg" width="100%" alt="Tres paneles. Las afirmaciones: 3 de 28 afirmaciones desde 2021 están verificadas, y solo una afirmación de factorización puede estarlo; el resto no es una tasa de afirmaciones falsas (3 verificadas, 1 real pero no factorización, 9 creíbles pero no verificadas, 8 solo asintóticas, 7 rumores). Los récords: el mayor número de desafío RSA factorizado en público tiene 896 bits, frente a 2048 bits, el tamaño de RSA habitual en uso. Recuentos de cúbits: 897.864 cúbits físicos en el diseño de Gidney de 2025 para RSA-2048 frente a 1.180 en el mayor arreglo registrado aquí, 761 veces más, escala logarítmica, solo recuentos, no capacidad ni calendario.">
</picture>

## Qué aporta esto

1. **Un estándar de verificación, hecho ejecutable.** `python -m twoprimes verify N p` comprueba una
   factorización afirmada en mucho menos de un segundo y dice qué es N (un número de desafío RSA, un
   peldaño de la escalera pública de desafíos, o ninguno de los dos). Producir RSA-896 llevó unos 30 años-GPU, según su propio autor;
   comprobarlo lleva una división y dos pruebas de primalidad. Cada factor de los números de
   desafío RSA factorizados también se prueba primo con un certificado ECPP (52 de ellos) que PARI/GP comprueba.
2. **Un registro de afirmaciones con taxonomía fija.** Cada una de las 28 filas lleva un veredicto
   (`verified`, `real, not factoring`, `credible, unverified`, `asymptotic only`, `rumor`), cómo se
   podría comprobar, y fuentes fechadas cuyas frases citadas llevan hash
   (`data/sources.lock.json`, 181 entradas de fuentes, archivadas siempre que fue posible archivar).
3. **Un modelo de coste calibrado que informa bandas, no puntos.** La ley de escala de la criba general
   de cuerpos de números, calibrada con los récords públicos y comprobada contra una tolerancia congelada en
   un prerregistro con sello de tiempo antes de ejecutar el modelo. Las extrapolaciones se rotulan como tales.

## De un vistazo

| | |
|---|---|
| Pregunta | ¿Qué tan lejos están los resultados públicos de romper las claves RSA y ECC en uso? |
| Datos | 5 récords de factorización usados como anclas, 15 filas cuánticas, 28 afirmaciones, 181 entradas de fuentes fechadas |
| Método | Modelo de coste de GNFS con tolerancia prerregistrada; umbrales invertidos para afirmaciones asintóticas; simulación clásica de Shor para 15 y 21 |
| Prueba de los objetos centrales | Certificados de primalidad ECPP para cada factor de los números de desafío RSA factorizados, recomprobados por las pruebas |
| Integridad | Chain hash SHA-256 sobre código, pruebas, datos y resultados; `SHA256SUMS`; declaración in-toto; RFC 3161 y OpenTimestamps sobre el prerregistro |
| Sitio web | una explicación estática en `site/`, generada a partir de `output/results.json` |

## Inicio rápido

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/demo/verify-dark.gif">
  <img src="assets/demo/verify-light.gif" width="100%" alt="Terminal: los dos primos publicados de RSA-896 pasan la comprobación, un factor inventado no, y el sello de los resultados se mantiene.">
</picture>

```bash
git clone https://github.com/ulissesflores/show-me-the-primes
cd show-me-the-primes
uv sync                                  # pip route: REPRODUCIBILITY.md, Track 1
uv run python make_provenance.py --verify
uv run python run_all.py
```

La reverificación de los certificados necesita PARI/GP (`gp` en el PATH, por ejemplo `brew install pari` o `apt install pari-gp`); sin él, esa prueba se omite.

Salida esperada (últimas líneas):

```text
505 passed
== verify seal
seal holds. chain_hash: 7c16f1137a0ad7e0b60877be7f1de1760773504e888ad55246f1f3348270b421
provenance verified
```

Comprueba tú mismo una factorización:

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

Sin ninguna configuración: `colab/replication.ipynb` clona el repositorio, reconstruye los resultados y
comprueba todos los hashes.

## Resultados

**Coste de la criba general de cuerpos de números, en años-GPU.** Las bandas abarcan las proyecciones a partir
de las dos anclas de GPU (RSA-260 en GPU de clase B200, RSA-896 tomado como H100: la fuente nombra H100 para los nodos, no para el total de 30 años-GPU), mantenidas separadas porque ninguna
fuente legible da una razón de rendimiento entre esos modelos.

| Bits | Años-GPU | Estado |
|---|---|---|
| 895 | 29,2 a 34 | junto a las anclas |
| 1024 | 900 a 1.050 | extrapolación, no validada |
| 2048 | 1,05e12 a 1,22e12 | extrapolación, no validada |

La comprobación de consistencia prerregistrada (RSA-250 sobre RSA-240: modelo 2,713, informado 2,7,
tolerancia 1,81 a 4,07) se superó. Nada aquí pone a prueba el modelo en 1024 o 2048 bits, y no se sabe si
la ejecución de 2048 bits es físicamente realizable; [`docs/findings.md`](docs/findings.md)
ofrece estimaciones de energía que dejan fuera la infraestructura y costes indicativos en dólares, bajo
supuestos declarados, no costes mínimos validados de un ataque.

La comprobación de forma preregistrada, sobre nuestra escalera medida (60 a 100 dígitos), no se superó; véase el aviso del inicio y [`docs/findings.md`](docs/findings.md#a1-a-measured-factoring-ladder-60-to-100-digits-amendment-a1).

![Bandas de coste de la criba general de cuerpos de números por tamaño de clave, anclas medidas y bandas proyectadas](output/figures/fig-cost-bands.svg)

**Afirmaciones asintóticas frente a curvas elípticas en uso.** Para las dos formas de exponente modeladas
(Zhejiang y Bochum), con los términos de orden inferior puestos a cero, la constante necesaria para
superar el ataque genérico de 2^128 en 256 bits es menor que 0,9. Ninguna de las fuentes indica una constante, de modo que el
material citado no establece ninguna victoria práctica en 256, 384 o 521 bits; los umbrales son
ilustrativos, no un análisis de seguridad.

![Umbrales de cruce de las afirmaciones asintóticas frente a los tamaños de curva elíptica en uso](output/figures/fig-crossover.svg)

**Cuántico.** La búsqueda de orden de Shor, simulada de forma clásica, factoriza 15 y 21 y muestra las bases
que fallan. El diseño de Gidney de 2025 para RSA-2048 necesita 897.864 cúbits físicos con un error de puerta de 0,1%;
el mayor arreglo físico registrado aquí tiene 1.180 y el único chip por debajo del umbral de la tabla tiene 105.
La razón es una banda, de 761 a 8.551 veces: compara recuentos de cúbits, no capacidad utilizable, y
no es un calendario. La tabla también incluye estimaciones en otro hardware (unos 23.000 cúbits cat, sin
revisión por pares, suponiendo que no hay inversiones de bit) que no son directamente comparables.

**El laboratorio de ataques.** Siete ataques clásicos (división por tanteo, rho de Pollard, p-1 de Pollard, Fermat,
primo compartido, Wiener, exponente pequeño) recuperan claves débiles sintéticas de 63 a 128 bits y fallan
donde deben fallar. El laboratorio rechaza cualquier módulo superior a 256 bits ([ADR-0005](docs/adr/0005-ethics.md)).

Los números principales de esta sección están afirmados por `tests/test_readme.py` contra `output/results.json`; el laboratorio de ataques tiene sus propias pruebas (`tests/test_lab.py`).

## Qué se afirma y qué no

| Se afirma | No se afirma | Congelado |
|---|---|---|
| Las tres factorizaciones verificadas se cumplen, y sus factores están probados primos | Que RSA-2048 o cualquier curva en uso sea segura o esté rota en una fecha dada | El prerregistro (`PREREGISTRATION.md`) y sus sellos de tiempo |
| Las bandas de coste se derivan del modelo y de las anclas citadas | Que el modelo valga en 1024 o 2048 bits | La escalera de desafíos (`data/challenge-ladder.json`) |
| El veredicto de cada afirmación sigue la taxonomía y sus fuentes a 2026-12-10 | Cualquier juicio sobre las personas que hicieron o difundieron una afirmación | Los hashes criptográficos de las fuentes archivadas en `data/sources.lock.json` |

Dos primos zanjan una afirmación de factorización; las afirmaciones sobre métodos, costes, firmas u otros
problemas necesitan otra evidencia, y el registro dice cuál. El repositorio no toma posición sobre
cuándo existirá un ordenador cuántico criptográficamente relevante. La ausencia de una ruptura pública de RSA-2048
no es motivo para aplazar la migración poscuántica: la migración lleva años, y los datos
cifrados que se recogen hoy aún pueden ser sensibles cuando un ataque sea factible.

## Integridad

```bash
uv run python make_provenance.py --verify   # seal holds. chain_hash: 7c16f113...0b421
shasum -a 256 -c SHA256SUMS                  # same digests, standard tool
```

El chain hash cubre código, pruebas, datos declarados y resultados derivados; las figuras, los archivos de lock y
la plataforma se registran pero no entran en el hash porque varían de una máquina a otra
([`REPRODUCIBILITY.md`](REPRODUCIBILITY.md), dos sellos). El hash del prerregistro lleva un sello
RFC 3161 (FreeTSA) y una prueba OpenTimestamps (`data/preregistration.sha256.*`).

El repositorio está archivado en [Software Heritage](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/ulissesflores/show-me-the-primes), independiente de GitHub. Identificadores permanentes (SWHID) de la copia archivada; el release, la revisión y el árbol son la etiqueta `v0.1.0`, y el snapshot es la captura del repositorio hecha por el archivo el 2026-12-11:

```text
swh:1:snp:0a98dc0c56ffa555319b1a84f2e604e6f9e575a1   # snapshot of the archive visit
swh:1:rel:7e356240d7f1305a3145277a3793704c1c24aeef   # release (tag v0.1.0)
swh:1:rev:7948a7bda5d5131b3615d6321115478851b30f14   # revision tagged v0.1.0
swh:1:dir:3357dccb903287c1bb746dd1159492c7bebfc7e1   # source tree of v0.1.0
```

## Estructura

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

## Cita

La versión 0.1.1 es una versión previa sin DOI: cite el repositorio y la versión.

```bibtex
@software{flores_2026_show_me_the_primes,
  author  = {Flores, Carlos Ulisses},
  title   = {Show Me the Primes: the real order of magnitude of breaking RSA and ECC},
  year    = {2026},
  version = {0.1.1},
  url     = {https://github.com/ulissesflores/show-me-the-primes}
}
```

Metadatos para herramientas de citación: [`CITATION.cff`](CITATION.cff) y [`codemeta.json`](codemeta.json).

## Licencia

Código bajo [Apache-2.0](LICENSES/Apache-2.0.txt); texto, figuras y datos bajo
[CC BY 4.0](LICENSES/CC-BY-4.0.txt); las tipografías del sitio web bajo la SIL Open Font License 1.1.
Las frases citadas de fuentes de terceros siguen siendo obra de sus autores. Detalles en
[`NOTICE`](NOTICE) y [`REUSE.toml`](REUSE.toml).

## Referencias ancla

- Kleinjung et al., *Factorization of a 768-bit RSA modulus* (2010): https://members.loria.fr/EThome/files/rsa768.pdf
- Cognition, la factorización de RSA-260: https://cognition.com/blog/factoring-rsa-260
- S. A. Weis, la factorización de RSA-896: https://saweis.net/posts/rsa-896.html
- C. Gidney, *How to factor 2048 bit RSA integers with less than a million noisy qubits* (2025): https://arxiv.org/abs/2505.15917
- Smolin, Smith and Vargo, *Oversimplifying quantum factoring* (2013): https://arxiv.org/abs/1301.7007
