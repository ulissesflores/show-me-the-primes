<!--
SPDX-License-Identifier: CC-BY-4.0
SPDX-FileCopyrightText: 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
-->

# תרומה למאגר

[English](../../CONTRIBUTING.md) · [Português (Brasil)](CONTRIBUTING.pt-BR.md) · [Español](CONTRIBUTING.es.md) · [Italiano](CONTRIBUTING.it.md) · **עברית**

תודה שהבטתם. זהו מאגר מחקר שהמספרים בו חתומים, ולכן כמה כללים
שונים מאלה של פרויקט רגיל.

## הגדרה

```bash
uv sync                      # Python 3.11 or newer; installs the pinned dev environment
uv run python run_all.py     # rebuild, test, verify the seal
```

## בדיקות חובה

כל שינוי חייב להשאיר את כל אלה ירוקים:

```bash
set -o pipefail
uv run pytest -q && uv run ruff check . && uv run ruff format --check . && uv run mypy \
  && uvx interrogate -c pyproject.toml src tests scripts make_provenance.py run_all.py \
  && uvx --with charset-normalizer reuse lint
```

## כללים

1. **כל מספר שפורסם מאוּשש בבדיקה.** אם אתם משנים מספר, שנו את הבדיקה
   והסבירו מדוע ב-pull request.
2. **לעולם אל תערכו קובץ קפוא.** החלק של `PREREGISTRATION.md` שלפני סעיף התיקונים,
   `data/preregistration.*`, ‏`data/challenge-ladder.json` ואישורי ה-TSA שב-
   `data/timestamps/` הם ראיה. תיקונים נושאים תאריך ומתווספים בסוף.
3. **חִתמו מחדש לאחר שינוי מכוון.** הריצו `python run_all.py --seal` והעבירו ב-commit את
   הקבצים ששונו `SHA256SUMS`, ‏`output/hash-chain.md`, ‏`output/provenance.json` ו-
   `output/provenance.intoto.json` יחד עם השינוי שלכם.
4. **טווחים, לא מספרים.** ערך של עלות או של אנרגיה הוא טווח `{min, max, unit}`. בדיקה נכשלת מול
   מספר חשוף.
5. **מקור, או שזה לא קרה.** נתון מן הספרות צריך רשומה ב-
   `data/sources.lock.json` עם כתובת URL, תאריך קריאה ו-digest.
6. **כותרות ו-docstrings.** כל קובץ קוד מתחיל בתג SPDX ובשורת זכויות היוצרים,
   כולל docstring של מודול בסגנון numpy (תקציר, מטרה, קלטים, פלטים, אופן ההרצה, מחבר) ו-docstrings
   בסגנון numpy בכל פונקציה ומחלקה. הטקסט באנגלית.
7. **ללא נתונים פרטיים.** ללא נתיבים אישיים, ללא כתובות דוא״ל (פרט לאלה שבתוך אישורים
   של צד שלישי), ללא אסימונים. `tests/test_hygiene.py` אוכף זאת.
8. **החלטות נכנסות ל-ADR** (`docs/adr/`), ממוספר ומתוארך, ולעולם אינו נכתב מחדש.

## בקשות משיכה (Pull requests)

תארו מה השתנה ומדוע בכמה שורות. שמרו על commits קטנים; הודעות ה-commit הן באנגלית,
בצורת ציווי, עם כותרת של 50 תווים לכל היותר.

בתרומתכם אתם מסכימים שתרומתכם מורשית תחת Apache-2.0 עבור הקוד ו-
CC-BY-4.0 עבור הטקסט והנתונים, כפי שנאמר ב-`NOTICE`.

## אבטחה

דווחו על פגיעויות באופן פרטי; ראו `SECURITY.md`.

ההשתתפות כפופה ל[קוד ההתנהגות](../../CODE_OF_CONDUCT.md).
