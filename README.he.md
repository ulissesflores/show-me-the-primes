<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/banner-he-dark.svg">
  <img src="assets/brand/banner-he-light.svg" width="100%" alt="Show Me the Primes. שני ראשוניים, או שזה לא קרה. סדר הגודל האמיתי של שבירת RSA ו־ECC.">
</picture>

[English](README.md) · [Português (Brasil)](README.pt-BR.md) · [Español](README.es.md) · [Italiano](README.it.md) · **עברית**

אתר (בפורטוגזית): [showmetheprimes.com](https://showmetheprimes.com/)

**קל ובזול לבדוק טענה שפורק מספר RSA: מפרסמים את שני הראשוניים. המאגר הזה בודק אותם, מתמחר את הרשומות הציבוריות בטווחים הגונים, ומנהל רישום מתוארך של טענות ציבוריות שנטענו מאז 2021, עם הראיות לכל אחת.**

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
> **ממצא.** הרישום כולל 28 טענות ציבוריות על שבירת RSA, עקומות אליפטיות, סכמות פוסט־קוונטיות
> או הנחות הקושי שעומדות מאחוריהן (2021 עד 2026-12-10). הן מסוגים שונים (שיאי פירוק, הערכות משאבים,
> תוצאות תאורטיות, דיווחים) ורק טענת פירוק אפשר להכריע באמצעות הראשוניים שלה: **3 מאומתות**, הפירוקים
> של RSA-260, RSA-270 ושל RSA-896, ששני הראשוניים שלהם פורסמו וכפלם מחזיר את N. שאר הספירות אינן שיעור של
> טענות שגויות. מספר האתגר RSA הגדול ביותר שפורק בפומבי הוא בן **896 ביטים**; גודל RSA נפוץ בשימוש הוא 2048, ומערכות ישנות יותר עדיין נושאות מפתחות קטנים יותר. התכנון של Gidney מ־2025 עבור RSA-2048 דורש **897,864 קיוביטים פיזיים**,
> פי 761 מהמערך הגדול ביותר שתועד כאן (1,180); תכנונים על חומרה אחרת, כמו כ־23,000 קיוביטים מסוג cat,
> נשענים על הנחות שונות ואינם ניתנים להשוואה ישירה.

<div dir="rtl">

> [!WARNING]
> **מה שלא התאשר.** כתבנו את התחזיות לפני שהרצנו אותן, ואנחנו מדווחים תחילה על אלה שנכשלו.
> ציפינו שחוק העלות של המודל שלנו (קבוע אחד שאינו משתנה) יישאר בטווח של ⁦2⁩ נקודות מההתאמה הטובה ביותר
> (נקודות ⁦AIC⁩, מדד לאיכות ההתאמה) על סולם של ⁦45⁩ פירוקים שהרצנו בעצמנו, ⁦60⁩ עד ⁦100⁩ ספרות. התוצאה רחוקה
> ב־**⁦189⁩ נקודות**: העלות האמיתית גדלה לאט יותר ממה שהחוק אומר. גם תחזית שנייה נכשלה: עם אותה תוכנית ⁦GPU⁩
> ציפינו ש־⁦B200⁩ יהיה מהיר פי ⁦1.1⁩ עד ⁦2.5⁩ מ־⁦H100⁩, וה־⁦H100⁩ השתמש ב־⁦6%⁩ וב־⁦10%⁩ פחות זמן. גם בדיקת הסביבה
> של אותו מבחן נכשלה, ובשני ה־⁦GPU⁩ התוכנית נפלה להגדרת ברירת מחדל, ולכן המבחן מודד את גיבוי זה ולא כל ⁦GPU⁩ במיטבו
> (עם ההגדרות של המחברים עצמם ה־⁦B200⁩ היה מהיר יותר). מה זה משנה: לטווחי המודל ל־⁦1024⁩ ול־⁦2048⁩ ביטים אין מאחוריהם
> בדיקת צורה; יש לקרוא אותם כרף תחתון לאי־הוודאות. פרטים: [`docs/findings.md`](docs/findings.md#what-did-not-hold).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/findings-he-dark.svg">
  <img src="assets/brand/findings-he-light.svg" width="100%" alt="שלושה לוחות. הטענות: 3 מתוך 28 טענות מאז 2021 מאומתות, ורק טענת פירוק יכולה להיות כזו; השאר אינו שיעור של טענות שגויות (3 מאומתות, 1 אמיתית אך לא פירוק, 9 אמינות אך לא מאומתות, 8 אסימפטוטיות בלבד, 7 שמועות). השיאים: מספר האתגר RSA הגדול ביותר שפורק בפומבי הוא בן 896 ביטים, לעומת 2048 ביטים, גודל RSA נפוץ בשימוש. ספירות קיוביטים: 897,864 קיוביטים פיזיים בתכנון של Gidney מ־2025 עבור RSA-2048 לעומת 1,180 במערך הגדול ביותר שתועד כאן, פי 761, סולם לוגריתמי, ספירות בלבד, לא יכולת ולא לוח זמנים.">
</picture>

## מה התרומה כאן

1. **תקן אימות, שהופך להרצה.** `python -m twoprimes verify N p` בודק
   פירוק נטען בהרבה פחות משנייה ואומר מהו N (מספר אתגר RSA, שלב
   בסולם האתגרים הציבורי, או אף אחד מהם). הפקת RSA-896 לקחה כ־30 שנות-GPU, לפי מי שהריץ אותה;
   בדיקתו דורשת חילוק אחד ושני מבחני ראשוניות. כל גורם של מספרי
   האתגר RSA שפורקו מוכח גם כראשוני בתעודת ECPP (52 מהם) ש־PARI/GP בודק.
2. **רישום טענות עם טקסונומיה קבועה.** כל אחת מ־28 השורות נושאת פסק דין
   (`verified`, `real, not factoring`, `credible, unverified`, `asymptotic only`, `rumor`), איך אפשר
   היה לבדוק אותה, ומקורות מתוארכים שהמשפטים המצוטטים בהם מגובבים
   (`data/sources.lock.json`, 181 רשומות מקורות, מאורכבות בכל מקום שבו היה אפשר לארכב).
3. **מודל עלות מכויל שמדווח טווחים, לא נקודות.** חוק הקנה מידה של
   general number field sieve, מכויל לפי השיאים הציבוריים ונבדק מול סובלנות שהוקפאה
   ב־pre-registration בעל חותמת זמן לפני שהמודל רץ. אקסטרפולציות מסומנות ככאלה.

## במבט חטוף

| | |
|---|---|
| שאלה | כמה רחוקות התוצאות הציבוריות משבירת מפתחות RSA ו־ECC בשימוש? |
| נתונים | 5 שיאי פירוק ששימשו עוגנים, 15 שורות קוונטיות, 28 טענות, 181 רשומות מקורות מתוארכות |
| שיטה | מודל עלות של GNFS עם סובלנות שנרשמה מראש; ספים הפוכים לטענות אסימפטוטיות; סימולציה קלאסית של Shor עבור 15 ו־21 |
| הוכחה לאובייקטים המרכזיים | תעודות ראשוניות ECPP לכל גורם של מספרי האתגר RSA שפורקו, שנבדקות מחדש בבדיקות |
| שלמות | שרשרת SHA-256 על קוד, בדיקות, נתונים ותוצאות; `SHA256SUMS`; הצהרת in-toto; RFC 3161 ו־OpenTimestamps על ה־pre-registration |
| אתר | הסבר סטטי ב־`site/`, שנבנה מתוך `output/results.json` |

## התחלה מהירה

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/demo/verify-dark.gif">
  <img src="assets/demo/verify-light.gif" width="100%" alt="מסוף: שני הראשוניים שפורסמו של RSA-896 עוברים את הבדיקה, גורם מומצא אינו עובר, וחותם התוצאות מחזיק.">
</picture>

```bash
git clone https://github.com/ulissesflores/show-me-the-primes
cd show-me-the-primes
uv sync                                  # pip route: REPRODUCIBILITY.md, Track 1
uv run python make_provenance.py --verify
uv run python run_all.py
```

הבדיקה החוזרת של התעודות דורשת PARI/GP (`gp` ב-PATH, למשל `brew install pari` או `apt install pari-gp`); בלעדיו, הבדיקה הזו מדולגת.

הפלט הצפוי (השורות האחרונות):

```text
505 passed
== verify seal
seal holds. chain_hash: 7c16f1137a0ad7e0b60877be7f1de1760773504e888ad55246f1f3348270b421
provenance verified
```

בדקו בעצמכם פירוק:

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

בלי שום הגדרה מוקדמת: `colab/replication.ipynb` משכפל את המאגר, בונה מחדש את התוצאות
ובודק כל גיבוב.

## תוצאות

**עלות ה־general number field sieve, בשנות-GPU.** הטווחים מכסים את ההקרנות
משני עוגני ה־GPU (RSA-260 על GPU ממחלקת B200, RSA-896 נלקח כ־H100: המקור מציין ⁦H100⁩ עבור הצמתים, לא עבור סך ⁦30⁩ שנות-GPU), שנשמרים נפרדים כי אף
מקור קריא אינו נותן יחס תפוקה בין הדגמים האלה.

| ביטים | שנות-GPU | מצב |
|---|---|---|
| 895 | 29.2 עד 34 | ליד העוגנים |
| 1024 | 900 עד 1,050 | אקסטרפולציה, לא מאומתת |
| 2048 | 1.05e12 עד 1.22e12 | אקסטרפולציה, לא מאומתת |

בדיקת העקביות שנרשמה מראש (RSA-250 מול RSA-240: מודל 2.713, מדווח 2.7,
סובלנות 1.81 עד 4.07) עברה. שום דבר כאן אינו בוחן את המודל ב־1024 או ב־2048 ביטים, ואין ידוע
אם ההרצה ב־2048 ביטים ניתנת למימוש פיזי; [`docs/findings.md`](docs/findings.md)
נותן הערכות אנרגיה שאינן כוללות תשתית ועלויות מרמזות (אינדיקטיביות) בדולרים, תחת
הנחות מוצהרות, לא עלויות מינימום מאומתות של התקפה.

בדיקת הצורה שנרשמה מראש, על הסולם שמדדנו (⁦60⁩ עד ⁦100⁩ ספרות), לא עברה; ראו את האזהרה בראש הדף ואת [`docs/findings.md`](docs/findings.md#a1-a-measured-factoring-ladder-60-to-100-digits-amendment-a1).

![טווחי העלות של ה־general number field sieve לפי גודל מפתח, עוגנים שנמדדו וטווחים מוקרנים](output/figures/fig-cost-bands.svg)

**טענות אסימפטוטיות מול עקומות אליפטיות בשימוש.** עבור שתי צורות המעריך שעברו מידול
(Zhejiang ו־Bochum), כשהאיברים מסדר נמוך יותר מאופסים, הקבוע שיידרש כדי
לנצח את ההתקפה הגנרית של 2^128 ב־256 ביטים קטן מ־0.9. אף אחד מהמקורות אינו מציין קבוע, ולכן
החומר המצוטט אינו קובע שום יתרון מעשי ב־256, 384 או 521 ביטים; הספים הם
להמחשה, לא ניתוח אבטחה.

![ספי החיתוך של טענות אסימפטוטיות מול גדלי העקומות האליפטיות בשימוש](output/figures/fig-crossover.svg)

**קוונטי.** מציאת הסדר של Shor, בסימולציה קלאסית, מפרקת את 15 ו־21 ומראה את הבסיסים
שנכשלים. התכנון של Gidney מ־2025 עבור RSA-2048 דורש 897,864 קיוביטים פיזיים בשגיאת שער של 0.1%;
למערך הפיזי הגדול ביותר שתועד כאן יש 1,180, ולשבב היחיד שמתחת לסף בטבלה יש 105.
היחס הוא טווח, פי 761 עד פי 8,551: הוא משווה ספירות קיוביטים, לא יכולת שימושית, והוא
אינו לוח זמנים. הטבלה כוללת גם הערכות על חומרה אחרת (כ־23,000 קיוביטים מסוג cat, שלא
עברו ביקורת עמיתים, בהנחה שאין היפוכי ביטים) שאינן ניתנות להשוואה ישירה.

**מעבדת ההתקפות.** שבע התקפות קלאסיות (חלוקה בניסוי, rho של Pollard, p-1 של Pollard, Fermat,
ראשוני משותף, Wiener, מעריך קטן) משחזרות מפתחות חלשים סינתטיים של 63 עד 128 ביטים ונכשלות
במקום שהן אמורות להיכשל. המעבדה מסרבת לכל מודולוס מעל 256 ביטים ([ADR-0005](docs/adr/0005-ethics.md)).

המספרים המרכזיים בסעיף הזה נטענים ב-`tests/test_readme.py` מול `output/results.json`; למעבדת ההתקפות יש בדיקות משלה (`tests/test_lab.py`).

## מה נטען ומה לא

| נטען | לא נטען | מוקפא |
|---|---|---|
| שלושת הפירוקים המאומתים תקפים, וגורמיהם מוכחים כראשוניים | ש־RSA-2048 או עקומה כלשהי בשימוש בטוחה או שבורה בתאריך נתון | ה־pre-registration (`PREREGISTRATION.md`) וחותמות הזמן שלו |
| טווחי העלות נובעים מהמודל ומהעוגנים המצוטטים | שהמודל תקף ב־1024 או ב־2048 ביטים | סולם האתגרים (`data/challenge-ladder.json`) |
| פסק הדין של כל טענה עוקב אחר הטקסונומיה ומקורותיה נכון ל־2026-12-10 | כל שיפוט על האנשים שטענו או הפיצו טענה | הגיבובים הקריפטוגרפיים של המקורות המאורכבים ב־`data/sources.lock.json` |

שני ראשוניים מכריעים טענת פירוק; טענות על שיטות, עלויות, חתימות או בעיות אחרות
דורשות ראיות אחרות, והרישום אומר אילו. המאגר אינו נוקט עמדה לגבי
המועד שבו יהיה מחשב קוונטי רלוונטי קריפטוגרפית. היעדר שבירה ציבורית של RSA-2048
אינו סיבה לדחות את המעבר לקריפטוגרפיה פוסט־קוונטית: המעבר נמשך שנים, ונתונים
מוצפנים שנאספים היום עשויים להיות רגישים גם כשהתקפה תהיה בת ביצוע.

## שלמות

```bash
uv run python make_provenance.py --verify   # seal holds. chain_hash: 7c16f113...0b421
shasum -a 256 -c SHA256SUMS                  # same digests, standard tool
```

ערך הגיבוב של השרשרת מכסה קוד, בדיקות, נתונים מוצהרים ותוצאות נגזרות; איורים, קובצי lock
והפלטפורמה נרשמים אך אינם מגובבים כי הם משתנים ממכונה למכונה
([`REPRODUCIBILITY.md`](REPRODUCIBILITY.md), שני חותמות). ערך הגיבוב של ה־pre-registration נושא חותמת
RFC 3161 (FreeTSA) והוכחת OpenTimestamps (`data/preregistration.sha256.*`).

המאגר מאורכב ב־[Software Heritage](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/ulissesflores/show-me-the-primes), בנפרד מ־GitHub. מזהים קבועים (SWHID) של העותק המאורכב; ה־release, ה־revision והעץ הם התגית `v0.1.0`, וה־snapshot הוא צילום המאגר שהארכיון ביצע ב־2026-12-11:

```text
swh:1:snp:0a98dc0c56ffa555319b1a84f2e604e6f9e575a1   # snapshot of the archive visit
swh:1:rel:7e356240d7f1305a3145277a3793704c1c24aeef   # release (tag v0.1.0)
swh:1:rev:7948a7bda5d5131b3615d6321115478851b30f14   # revision tagged v0.1.0
swh:1:dir:3357dccb903287c1bb746dd1159492c7bebfc7e1   # source tree of v0.1.0
```

## מבנה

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

## מחבר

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

## ציטוט

גרסה 0.1.1 היא גרסת טרום-פרסום ללא DOI: צטטו את המאגר ואת הגרסה.

```bibtex
@software{flores_2026_show_me_the_primes,
  author  = {Flores, Carlos Ulisses},
  title   = {Show Me the Primes: the real order of magnitude of breaking RSA and ECC},
  year    = {2026},
  version = {0.1.1},
  url     = {https://github.com/ulissesflores/show-me-the-primes}
}
```

מטא־נתונים לכלי ציטוט: [`CITATION.cff`](CITATION.cff) ו־[`codemeta.json`](codemeta.json).

## רישיון

הקוד תחת [Apache-2.0](LICENSES/Apache-2.0.txt); הטקסט, האיורים והנתונים תחת
[CC BY 4.0](LICENSES/CC-BY-4.0.txt); גופני האתר תחת SIL Open Font License 1.1.
משפטים מצוטטים ממקורות של צדדים שלישיים נשארים יצירתם של מחבריהם. פרטים ב־
[`NOTICE`](NOTICE) וב־[`REUSE.toml`](REUSE.toml).

## הפניות עוגן

- Kleinjung et al., *Factorization of a 768-bit RSA modulus* (2010): https://members.loria.fr/EThome/files/rsa768.pdf
- Cognition, פירוק RSA-260: https://cognition.com/blog/factoring-rsa-260
- S. A. Weis, פירוק RSA-896: https://saweis.net/posts/rsa-896.html
- C. Gidney, *How to factor 2048 bit RSA integers with less than a million noisy qubits* (2025): https://arxiv.org/abs/2505.15917
- Smolin, Smith and Vargo, *Oversimplifying quantum factoring* (2013): https://arxiv.org/abs/1301.7007

</div>
