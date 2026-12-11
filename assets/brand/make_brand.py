# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
"""Draw the README pictures as code, light and dark, from the sealed results.

Every number in a picture is read from ``output/results.json`` (sealed by ``make_provenance.py``)
and none is typed by hand. The prime field of the banner is computed, not drawn.

Claim map (no picture without a claim)
--------------------------------------
- ``banner-<lang>-{light,dark}.svg``: the title, the thesis ("two primes or it didn't happen")
  and the integers 1 to 240 with the primes lit, which is what a factorization ends in.
- ``findings-<lang>-{light,dark}.svg``: three panels.
  1. The claims register: how many claims, and how many are verified (both primes posted and
     multiplying back to N); the bar is the count per verdict.
  2. The public factoring records used as anchors, in bits, against the 2048-bit RSA in use.
  3. The quantum gap: physical qubits in Gidney's 2025 RSA-2048 design against the
     largest physical array in the table and the below-threshold chip, log scale, counts only.
- ``lab-lockup-dark.png``: the Codex Hash Research Laboratory mark for dark backgrounds,
  derived from the original ``lab-lockup-light.png`` (black strokes take the dark ink).

The English README uses the ``en`` files; the other languages get their own. Hebrew pictures are
drawn mirrored, right to left. Text is converted to outlines and the SVG hash salt is fixed, so
the pictures look the same without any installed font and do not change between runs.

Inputs
------
- output/results.json (sealed).
- The site's typefaces from site/node_modules (``npm ci`` in ``site/``): Bricolage Grotesque,
  Nunito and JetBrains Mono, all under the SIL Open Font License 1.1 (see NOTICE). They are
  converted in a temporary directory; no font file is written to the repository.
- assets/brand/lab-lockup-light.png.

Outputs
-------
Deterministic SVG files and one PNG in assets/brand/. One summary line is printed.

Usage
-----
    uv run --group figures --with brotli python assets/brand/make_brand.py

Status
------
Presentation tooling for the READMEs; it is not an analysis and computes no new result.

Author
------
Carlos Ulisses Flores, ORCID https://orcid.org/0000-0002-6034-7765

Repository
----------
https://github.com/ulissesflores/show-me-the-primes
"""

import json
import logging
import math
import tempfile
from collections import Counter
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from fontTools.ttLib import TTFont  # noqa: E402
from fontTools.varLib.instancer import instantiateVariableFont  # noqa: E402
from matplotlib import font_manager  # noqa: E402
from matplotlib.patches import Circle, FancyBboxPatch, Rectangle  # noqa: E402

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
FONTS = ROOT / "site" / "node_modules"
RESULTS = ROOT / "output" / "results.json"

#: Site palette (site/src/style.css) for dark; a cream ground with deeper inks for light.
THEMES = {
    "dark": {
        "bg": "#1d1b24",
        "card": "#24212c",
        "ink": "#f6f1e7",
        "muted": "#b9b3c6",
        "rule": "#4a4558",
        "mint": "#bfe9d6",
        "amber": "#ffb23f",
        "coral": "#ff7a59",
    },
    "light": {
        "bg": "#f6f1e7",
        "card": "#fffaf0",
        "ink": "#1d1b24",
        "muted": "#5a5468",
        "rule": "#d9d0bf",
        "mint": "#1f6f5a",
        "amber": "#9a5b00",
        "coral": "#b5401f",
    },
}

#: Verdicts of the claims register, in the order of the taxonomy (ADR-0005).
VERDICTS = ("verified", "real, not factoring", "credible, unverified", "asymptotic only", "rumor")

#: Text of every picture, per language. ``sep`` is the thousands separator.
LANGS = {
    "en": {
        "sep": ",",
        "rtl": False,
        "title": "Show Me the Primes",
        "thesis": "Two primes, or it didn't happen.",
        "sub": (
            "The real order of magnitude of breaking RSA and ECC:\n"
            "verified records, cost bands, and each claim checked."
        ),
        "field": "1 to 240, primes lit",
        "p1_k": "THE CLAIMS",
        "p1_big": "{v} of {n}",
        "p1_head": "claims since 2021 are verified",
        "p1_note": (
            "verified = both primes posted and they multiply back to N;\n"
            "only a factoring claim can be; not a rate of false claims"
        ),
        "verdicts": {
            "verified": "verified",
            "real, not factoring": "real, not factoring",
            "credible, unverified": "credible, unverified",
            "asymptotic only": "asymptotic only",
            "rumor": "rumor",
        },
        "p2_k": "THE RECORDS",
        "p2_big": "{b} bits",
        "p2_head": "largest RSA challenge number factored in public",
        "p2_inuse": "2048 bits: common RSA size in use",
        "p3_k": "QUBIT COUNTS",
        "p3_big": "{r}×",
        "p3_head": "one design's qubits vs. the largest array here",
        "p3_need": "Gidney 2025 design, RSA-2048",
        "p3_built": "largest array recorded",
        "p3_below": "below threshold",
        "p3_note": "log scale; qubit counts only: not capability, not a timeline",
    },
    "pt-BR": {
        "sep": ".",
        "rtl": False,
        "title": "Show Me the Primes",
        "thesis": "Dois primos, ou não aconteceu.",
        "sub": (
            "A ordem de grandeza real de quebrar RSA e ECC:\n"
            "recordes verificados, faixas de custo e cada afirmação conferida."
        ),
        "field": "1 a 240, primos acesos",
        "p1_k": "AS AFIRMAÇÕES",
        "p1_big": "{v} de {n}",
        "p1_head": "afirmações desde 2021 estão verificadas",
        "p1_note": (
            "verificada = os dois primos publicados e o produto dá N;\n"
            "só afirmação de fatoração pode ser; não é taxa de falsas"
        ),
        "verdicts": {
            "verified": "verificado",
            "real, not factoring": "real, mas não é fatoração",
            "credible, unverified": "crível, não verificado",
            "asymptotic only": "só assintótico",
            "rumor": "boato",
        },
        "p2_k": "OS RECORDES",
        "p2_big": "{b} bits",
        "p2_head": "maior número de desafio RSA fatorado em público",
        "p2_inuse": "2048 bits: tamanho de RSA comum em uso",
        "p3_k": "CONTAGEM DE QUBITS",
        "p3_big": "{r}×",
        "p3_head": "qubits de um projeto vs. o maior arranjo aqui",
        "p3_need": "projeto de Gidney 2025, RSA-2048",
        "p3_built": "maior arranjo registrado",
        "p3_below": "abaixo do limiar",
        "p3_note": "escala log; só contagem de qubits: não é capacidade nem prazo",
    },
    "es": {
        "sep": ".",
        "rtl": False,
        "title": "Show Me the Primes",
        "thesis": "Dos primos, o no ocurrió.",
        "sub": (
            "El orden de magnitud real de romper RSA y ECC:\n"
            "récords verificados, franjas de coste y cada afirmación comprobada."
        ),
        "field": "1 a 240, primos encendidos",
        "p1_k": "LAS AFIRMACIONES",
        "p1_big": "{v} de {n}",
        "p1_head": "afirmaciones desde 2021 están verificadas",
        "p1_note": (
            "verificada = los dos primos publicados y su producto da N;\n"
            "solo una de factorización puede serlo; no es tasa de falsas"
        ),
        "verdicts": {
            "verified": "verificada",
            "real, not factoring": "real, no factorización",
            "credible, unverified": "creíble, no verificada",
            "asymptotic only": "solo asintótica",
            "rumor": "rumor",
        },
        "p2_k": "LOS RÉCORDS",
        "p2_big": "{b} bits",
        "p2_head": "mayor número de desafío RSA factorizado en público",
        "p2_inuse": "2048 bits: tamaño de RSA habitual en uso",
        "p3_k": "CONTEO DE CÚBITS",
        "p3_big": "{r}×",
        "p3_head": "cúbits de un diseño vs. el mayor arreglo aquí",
        "p3_need": "diseño de Gidney 2025, RSA-2048",
        "p3_built": "mayor arreglo registrado",
        "p3_below": "bajo el umbral",
        "p3_note": "escala log; solo conteo de cúbits: no es capacidad ni plazo",
    },
    "it": {
        "sep": ".",
        "rtl": False,
        "title": "Show Me the Primes",
        "thesis": "Due primi, o non è successo.",
        "sub": (
            "L'ordine di grandezza reale per rompere RSA ed ECC:\n"
            "record verificati, fasce di costo e ogni affermazione controllata."
        ),
        "field": "da 1 a 240, primi accesi",
        "p1_k": "LE AFFERMAZIONI",
        "p1_big": "{v} su {n}",
        "p1_head": "affermazioni dal 2021 sono verificate",
        "p1_note": (
            "verificata = entrambi i primi pubblicati e il prodotto dà N;\n"
            "può esserlo solo una di fattorizzazione; non è un tasso di false"
        ),
        "verdicts": {
            "verified": "verificata",
            "real, not factoring": "reale, non fattorizzazione",
            "credible, unverified": "credibile, non verificata",
            "asymptotic only": "solo asintotica",
            "rumor": "voce",
        },
        "p2_k": "I RECORD",
        "p2_big": "{b} bit",
        "p2_head": "più grande numero della sfida RSA fattorizzato in pubblico",
        "p2_inuse": "2048 bit: dimensione RSA comune in uso",
        "p3_k": "CONTEGGIO DI QUBIT",
        "p3_big": "{r}×",
        "p3_head": "i qubit di un progetto vs. il più grande array qui",
        "p3_need": "progetto di Gidney 2025, RSA-2048",
        "p3_built": "più grande array registrato",
        "p3_below": "sotto soglia",
        "p3_note": "scala log; solo conteggio di qubit: non è capacità né scadenza",
    },
    "he": {
        "sep": ",",
        "rtl": True,
        "title": "Show Me the Primes",
        "thesis": "שני ראשוניים, או שזה לא קרה.",
        "sub": ("סדר הגודל האמיתי של שבירת RSA ו-ECC:\nשיאים מאומתים, טווחי עלות וכל טענה נבדקת."),
        "field": "1 עד 240, הראשוניים מוארים",
        "p1_k": "הטענות",
        "p1_big": "{v} מתוך {n}",
        "p1_head": "טענות מאז 2021 מאומתות",
        "p1_note": (
            "מאומתת = שני הראשוניים פורסמו ומכפלתם היא N;\n"
            "רק טענת פירוק יכולה להיות כזו; אין זה שיעור טענות שווא"
        ),
        "verdicts": {
            "verified": "מאומתת",
            "real, not factoring": "אמיתית, אך לא פירוק",
            "credible, unverified": "אמינה, לא מאומתת",
            "asymptotic only": "אסימפטוטית בלבד",
            "rumor": "שמועה",
        },
        "p2_k": "השיאים",
        "p2_big": "{b} ביט",
        "p2_head": "מספר האתגר RSA הגדול ביותר שפורק בפומבי",
        "p2_inuse": "2048 ביט: גודל RSA נפוץ בשימוש",
        "p3_k": "ספירת קיוביטים",
        "p3_big": "{r}×",
        "p3_head": "קיוביטים של תכנון אחד מול המערך הגדול ביותר כאן",
        "p3_need": "התכנון של Gidney 2025, RSA-2048",
        "p3_built": "המערך הגדול ביותר שתועד",
        "p3_below": "מתחת לסף",
        "p3_note": "סולם לוגריתמי; ספירת קיוביטים בלבד: לא יכולת ולא לוח זמנים",
    },
}


def fonts(tmp):
    """Convert the site's web fonts to TrueType instances and register them with matplotlib.

    Parameters
    ----------
    tmp : pathlib.Path
        Temporary directory for the converted fonts.

    Returns
    -------
    dict
        ``{"display": [name, fallback], "text": ..., "mono": ...}`` matplotlib family lists.
    """
    sources = {
        "display": (
            "@fontsource-variable/bricolage-grotesque/files/"
            "bricolage-grotesque-latin-wght-normal.woff2",
            {"wght": 800},
        ),
        "text": ("@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2", {"wght": 500}),
        "mono": ("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2", None),
    }
    names = {}
    for role, (path, axes) in sources.items():
        font = TTFont(FONTS / path)
        if axes:
            font = instantiateVariableFont(font, axes)
        font.flavor = None
        target = tmp / f"{role}.ttf"
        font.save(target)
        font_manager.fontManager.addfont(str(target))
        # DejaVu Sans ships with matplotlib and has Hebrew: missing glyphs fall back to it.
        names[role] = [font_manager.FontProperties(fname=str(target)).get_name(), "DejaVu Sans"]
    return names


def number(value, lang):
    """Format an integer with the thousands separator of ``lang``.

    Parameters
    ----------
    value : int
        Number to format.
    lang : str
        Language key of ``LANGS``.

    Returns
    -------
    str
        The formatted number.
    """
    return f"{value:,}".replace(",", LANGS[lang]["sep"])


def facts():
    """Read every number the pictures show from the sealed results.

    Returns
    -------
    dict
        Verdict counts, record sizes and the quantum gap.
    """
    results = json.loads(RESULTS.read_text(encoding="utf-8"))
    verdicts = Counter(c["verdict"] for c in results["claims"]["claims"])
    unknown = set(verdicts) - set(VERDICTS)
    if unknown:
        raise SystemExit(f"verdict without a label: {sorted(unknown)}")
    anchors = sorted(results["scale"]["anchors"], key=lambda a: a["bits"])
    return {
        "verdicts": verdicts,
        "claims": sum(verdicts.values()),
        "records": [(a["name"], a["bits"]) for a in anchors],
        "gap": results["quantum"]["gap"],
    }


def drawn(data):
    """Return the numbers a findings card draws, as canonical JSON for its SVG metadata.

    The text of the cards is outlined, so ``tests/test_readme.py`` reads these numbers back from
    the metadata and compares them with ``output/results.json``: a stale card fails the test.

    Parameters
    ----------
    data : dict
        Output of :func:`facts`.

    Returns
    -------
    str
        Sorted-key JSON with verdict counts, claims, records and the quantum gap.
    """
    gap = data["gap"]
    keys = (
        "ratio_vs_physical",
        "required_physical_qubits",
        "existing_physical_qubits_max",
        "existing_below_threshold_qubits",
    )
    return json.dumps(
        {
            "verdicts": {v: data["verdicts"][v] for v in VERDICTS},
            "claims": data["claims"],
            "records": [list(r) for r in data["records"]],
            "gap": {k: gap[k] for k in keys},
        },
        sort_keys=True,
    )


class Canvas:
    """A matplotlib figure in point units, optionally mirrored for right-to-left languages.

    Parameters
    ----------
    width, height : int
        Canvas size in points.
    color : str
        Background colour.
    rtl : bool
        Draw mirrored, right to left.
    """

    def __init__(self, width, height, color, rtl=False):
        """Create the figure and its full-canvas axes (see the class docstring)."""
        self.fig = plt.figure(figsize=(width / 72, height / 72), facecolor=color)
        self.ax = self.fig.add_axes((0, 0, 1, 1))
        self.ax.set_xlim(0, width)
        self.ax.set_ylim(0, height)
        self.ax.axis("off")
        self.width, self.rtl = width, rtl

    def x(self, x, w=0):
        """Return the left edge of a span of width ``w`` that starts at ``x`` left to right.

        Parameters
        ----------
        x, w : float
            Start and width in the left-to-right layout.

        Returns
        -------
        float
            Left edge after mirroring.
        """
        return self.width - x - w if self.rtl else x

    def rect(self, x, y, w, h, radius=0, **kw):
        """Draw a (rounded) rectangle.

        Parameters
        ----------
        x, y, w, h : float
            Lower-left corner and size in the left-to-right layout.
        radius : float
            Corner radius.
        **kw
            Passed to the patch.
        """
        if radius:
            box = f"round,pad=0,rounding_size={radius}"
            self.ax.add_patch(FancyBboxPatch((self.x(x, w), y), w, h, boxstyle=box, **kw))
        else:
            self.ax.add_patch(Rectangle((self.x(x, w), y), w, h, **kw))

    def dot(self, x, y, r, **kw):
        """Draw a circle centred at (x, y).

        Parameters
        ----------
        x, y, r : float
            Centre and radius.
        **kw
            Passed to ``Circle``.
        """
        self.ax.add_patch(Circle((self.x(x), y), r, **kw))

    def text(self, x, y, s, maxw=None, ha="left", **kw):
        """Write ``s`` at (x, y); shrink the font if it is wider than ``maxw`` points.

        Parameters
        ----------
        x, y : float
            Anchor point in the left-to-right layout.
        s : str
            Text.
        maxw : float, optional
            Maximum width in points, so that longer translations do not overflow.
        ha : str
            Horizontal alignment, flipped when ``rtl``.
        **kw
            Passed to ``Axes.text``.
        """
        if self.rtl:
            ha = {"left": "right", "right": "left"}.get(ha, ha)
        t = self.ax.text(self.x(x), y, s, ha=ha, **kw)
        if maxw:
            width = t.get_window_extent(self.fig.canvas.get_renderer()).width * 72 / self.fig.dpi
            if width > maxw:
                t.set_fontsize(t.get_fontsize() * maxw / width * 0.98)

    def save(self, path, color, description=None):
        """Write the SVG with no date in its metadata and close the figure.

        Parameters
        ----------
        path : pathlib.Path
            Output file.
        color : str
            Background colour.
        description : str, optional
            Text for the SVG ``dc:description`` (the numbers drawn, so a test can check them).
        """
        metadata = {"Date": None}
        if description:
            metadata["Description"] = description
        self.fig.savefig(path, facecolor=color, metadata=metadata)
        plt.close(self.fig)


def is_prime(n):
    """Return whether ``n`` is prime, by trial division (the banner only needs n <= 240).

    Parameters
    ----------
    n : int
        Integer to test.

    Returns
    -------
    bool
        True when ``n`` is prime.
    """
    return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))


def banner(lang, theme, t, f):
    """Draw the banner: title, thesis, subtitle and the field of the first 240 integers.

    Parameters
    ----------
    lang, theme : str
        Language and theme keys.
    t : dict
        Theme colours.
    f : dict
        Font family names.
    """
    L = LANGS[lang]
    c = Canvas(1200, 360, t["bg"], L["rtl"])
    c.text(64, 222, L["title"], maxw=640, color=t["ink"], fontsize=64, family=f["display"])
    c.text(66, 164, L["thesis"], maxw=620, color=t["amber"], fontsize=26, family=f["display"])
    c.text(
        66, 78, L["sub"], maxw=620, color=t["muted"], fontsize=16, family=f["text"], linespacing=1.5
    )
    cols, rows, step = 20, 12, 22
    x0, y0 = 1200 - 64 - (cols - 1) * step, 300
    for i in range(cols * rows):
        n = i + 1
        x, y = x0 + (i % cols) * step, y0 - (i // cols) * step
        if is_prime(n):
            c.dot(x, y, 6.5, color=t["mint"], lw=0)
        else:
            c.dot(x, y, 2.4, color=t["rule"], lw=0)
    c.text(1200 - 64, 26, L["field"], ha="right", color=t["muted"], fontsize=11, family=f["mono"])
    c.save(OUT / f"banner-{lang}-{theme}.svg", t["bg"])


def findings(lang, theme, t, f, data):
    """Draw the three findings panels (claims, records, quantum gap).

    Parameters
    ----------
    lang, theme : str
        Language and theme keys.
    t : dict
        Theme colours.
    f : dict
        Font family names.
    data : dict
        Output of ``facts``.
    """
    L = LANGS[lang]
    W, H, pad, gap = 1200, 400, 24, 20
    pw = (W - 2 * pad - 2 * gap) / 3
    c = Canvas(W, H, t["bg"], L["rtl"])
    panels = [pad + i * (pw + gap) for i in range(3)]
    for x in panels:
        c.rect(x, pad, pw, H - 2 * pad, radius=14, color=t["card"], lw=0)
    inner = pw - 48

    def head(x, key, big, line):
        """Write a panel's kicker, headline number and one-line reading."""
        c.text(x + 24, H - 64, L[key], color=t["amber"], fontsize=12, family=f["mono"])
        c.text(x + 24, H - 128, big, maxw=inner, color=t["ink"], fontsize=48, family=f["display"])
        c.text(x + 24, H - 158, line, maxw=inner, color=t["muted"], fontsize=15, family=f["text"])

    # 1. Claims register: one bar segmented by verdict, legend below.
    x = panels[0]
    v, n = data["verdicts"], data["claims"]
    head(x, "p1_k", L["p1_big"].format(v=v["verified"], n=n), L["p1_head"])
    colours = [t["mint"], t["amber"], t["muted"], t["rule"], t["coral"]]
    left, bar = x + 24, 26
    for verdict, colour in zip(VERDICTS, colours, strict=True):
        w = inner * v[verdict] / n
        c.rect(left, 176, w - 2, bar, color=colour, lw=0)
        left += w
    for i, (verdict, colour) in enumerate(zip(VERDICTS, colours, strict=True)):
        lx, ly = x + 24 + (i % 2) * inner / 2, 146 - (i // 2) * 22
        c.rect(lx, ly - 4, 10, 10, color=colour, lw=0)
        c.text(
            lx + 16,
            ly - 4,
            # "label: count" reads as a category tally, so no language needs plural agreement.
            f"{L['verdicts'][verdict]}: {v[verdict]}",
            maxw=inner / 2 - 20,
            color=t["ink"],
            fontsize=12,
            family=f["text"],
        )
    c.text(
        x + 24,
        46,
        L["p1_note"],
        maxw=inner,
        color=t["muted"],
        fontsize=11,
        family=f["text"],
        linespacing=1.4,
    )

    # 2. Records in bits against the 2048 bits in use.
    x = panels[1]
    records = data["records"]
    top = max(b for _, b in records)
    head(x, "p2_k", L["p2_big"].format(b=number(top, lang)), L["p2_head"])
    scale = inner / 2048
    for i, (name, bits) in enumerate(records):
        y = 192 - i * 24
        c.rect(x + 24, y, bits * scale, 14, color=t["mint"] if bits == top else t["rule"], lw=0)
        c.text(x + 30 + bits * scale, y + 1, name, color=t["muted"], fontsize=11, family=f["mono"])
    c.rect(x + 24 + inner - 2, 54, 2, 158, color=t["coral"], lw=0)
    c.text(
        x + 24 + inner - 8,
        40,
        L["p2_inuse"],
        ha="right",
        maxw=inner,
        color=t["coral"],
        fontsize=12,
        family=f["text"],
    )

    # 3. Quantum gap, log scale.
    x = panels[2]
    g = data["gap"]
    head(x, "p3_k", L["p3_big"].format(r=number(g["ratio_vs_physical"], lang)), L["p3_head"])
    rows = [
        (g["required_physical_qubits"], L["p3_need"], t["coral"]),
        (g["existing_physical_qubits_max"], L["p3_built"], t["mint"]),
        (g["existing_below_threshold_qubits"], L["p3_below"], t["amber"]),
    ]
    span = math.log10(rows[0][0])
    for i, (q, label, colour) in enumerate(rows):
        y = 186 - i * 36
        w = inner * math.log10(q) / span
        c.rect(x + 24, y, w, 14, color=colour, lw=0)
        c.text(
            x + 24,
            y + 18,
            f"{number(q, lang)}  {label}",
            maxw=inner,
            color=t["ink"],
            fontsize=12,
            family=f["text"],
        )
    c.text(x + 24, 46, L["p3_note"], maxw=inner, color=t["muted"], fontsize=11, family=f["text"])
    c.save(OUT / f"findings-{lang}-{theme}.svg", t["bg"], drawn(data))


def dark_lockup():
    """Derive ``lab-lockup-dark.png`` from the original: the black strokes take the dark ink."""
    from PIL import Image  # a dependency of matplotlib

    light = Image.open(OUT / "lab-lockup-light.png").convert("RGBA")
    r, g, b = (int(THEMES["dark"]["ink"][i : i + 2], 16) for i in (1, 3, 5))
    dark = Image.new("RGBA", light.size, (r, g, b, 0))
    dark.putalpha(light.getchannel("A"))
    dark.save(OUT / "lab-lockup-dark.png", optimize=True)


if __name__ == "__main__":
    # Converted instances keep their default style names; the weight is in the outlines.
    logging.getLogger("matplotlib.font_manager").setLevel(logging.ERROR)
    plt.rcParams.update({"svg.fonttype": "path", "svg.hashsalt": "show-me-the-primes"})
    data = facts()
    with tempfile.TemporaryDirectory() as tmp:
        families = fonts(Path(tmp))
        for language in LANGS:
            for theme, colours in THEMES.items():
                banner(language, theme, colours, families)
                findings(language, theme, colours, families, data)
    dark_lockup()
    print(f"{len(LANGS) * 4} pictures and the dark lockup -> {OUT}")
