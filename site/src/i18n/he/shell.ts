// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptShell } from "../pt-BR/shell";

/** he text: shell. */
export const heShell: Readonly<Record<keyof typeof ptShell, string>> = {
  // frame: running head, clause wrapper, footer
  "frame.seal": "חתום",
  "frame.asof": "נתונים מתאריך",
  "frame.keyLabel": "גודל המפתח",
  "frame.keyOption": "{name} · {bits} ביט",
  "frame.statementLabel": "התוצאה במשפט אחד",
  "frame.foot.trace": "עקיבות: {files}",
  "frame.foot.privacy": "ספירה אנונימית של ביקורים, ללא עוגיות, בידי שירות האחסון (Vercel Web Analytics) באותו דומיין. אין מעקבים אחרים.",

  // nav: chapter track and clause names
  "nav.sections": "פרקים",
  "nav.story": "הסיפור",
  "nav.appendix": "לבדיקה",
  "nav.calm": "בלי לחץ",
  "nav.todo": "מה עושים",
  "nav.challenges": "אתגרים",

  // page: act breaks, the line to the next chapter, the end of the story
  "page.act.rsa": "אמצע: איך אנחנו יודעים",
  "page.act.todo": "סוף",
  "page.act.registro": "פרטים נוספים בנפרד",
  "page.next.rsa": "בהמשך: מה הפער בין השיא הפומבי בפירוק לגורמים לבין המפתח שבשימוש כיום",
  "page.next.scale": "בהמשך: באילו מקרים הייתה הצדקה לבהלה",
  "page.next.panics": "בהמשך: מה עושים",
  "page.end.k": "סוף הסיפור",
  "page.end.text": "מה נשאר לעיון בנפרד: תיעוד של כל טענה, עם סיכום שלנו וקישור לכל מקור, כלי לאימות פירוק לגורמים והאתגרים שעדיין פתוחים.",
  "page.end.link": "לבדיקה: התיעוד המלא",

  // trace: slip labels and what backs a value
  "trace.row.file": "קובץ",
  "trace.row.value": "ערך שמור",
  "trace.row.derived": "מאיפה זה בא",
  "trace.row.fact": "עובדה",
  "trace.fact.row": "{id} · נשמר ב־{date} · {link}",
  "trace.fact.link": "דף המקור",
  "trace.derived.ladder": "נוצר פעם אחת באמצעות scripts/generate_ladder.py תוך שימוש במקור האקראיות המאובטח של מערכת ההפעלה, ואז נשמר ללא שינוי. אין מדובר בעובדה המבוססת על מקור",
  "trace.derived.provenance": "חושב באמצעות run_all.py על סמך הקבצים החתומים המפורטים ב־SHA256SUMS",
  "trace.derived.projectionBits": "גודל המפתח שעבורו חושב האומדן הזה: נתון קלט מתוך src/twoprimes/scale.py, לא תוצאה",
  "trace.derived.projection": "חושב בידי src/twoprimes/scale.py: המודל שב־scale.model מוחל על שיאי הכיול",
  "trace.derived.model": "המודל של src/twoprimes/scale.py, שהותאם לשיאים ששימשו לכיול",
  "trace.derived.claims": "נספר באמצעות src/twoprimes/claims.py על סמך התיעוד שב־data/claims.json",
  "trace.derived.read": "נקרא מתוך {file}",

  // derived: what each computed number was computed from
  "derived.by": "חושב בידי {file}: {what}",
  "derived.midOverRecord": "חושב באמצעות {file}: האומדן עבור RSA-1024 (output/results.json, scale.projections) חלקי הסכום הכולל שדווח עבור השיא הגבוה ביותר שהושג באמצעות GPU (scale.anchors)",
  "derived.farOverMid": "חושב באמצעות {file}: האומדן עבור RSA-2048 חלקי האומדן עבור RSA-1024, לפי הגבול התחתון של כל אחד מהטווחים. שני האומדנים מבוססים על אותו מודל ועל אותם שיאים, ולכן גם בחלוקת הגבולות העליונים מתקבל אותו יחס",
  "derived.bits": "חושב בידי {file}: ההפרש בין שני גדלי מפתח ב־output/results.json, scale",
  "derived.fallback": "חושב בידי {file} מתוך output/results.json, scale",
  "derived.what.universes": "האומדן עבור RSA-2048 בשנות GPU (output/results.json) חלקי גיל היקום",
  "derived.what.million_gpus_years": "האומדן עבור RSA-2048 בשנות GPU חלקי מיליון מעבדי GPU",
  "derived.what.over_sapiens": "מספר השנים הנדרשות עם מיליון מעבדי GPU חלקי משך קיומו של המין שלנו",
  "derived.what.sapiens_years": "גיל המין שלנו, מתוך העובדה המצוטטת",
  "derived.what.gpu_watts": "ההספק המרבי לפי המפרט של כרטיס הייחוס, כפי שמצוין בעובדה המצוטטת. נתון זה משמש בשני האומדנים",
  "derived.what.electricity_years": "מספר שנות GPU כפול הספק ה־GPU כפול מספר השעות בשנה יוליאנית (365.25 ימים), חלקי צריכת החשמל העולמית השנתית",
  "derived.what.gdp_years": "העלות המשוערת עבור RSA-2048 בדולרים (output/results.json) חלקי התוצר העולמי השנתי",
  "derived.what.queue_au": "מספר שנות GPU (מעבד GPU אחד שפועל במשך שנה לכל שנת GPU) כפול אורכו של כרטיס אחד, חלקי המרחק בין כדור הארץ לשמש",
  "derived.what.sand_m3": "מספר שנות GPU (גרגר אחד לכל שנת GPU) כפול נפחה של קובייה שאורך צלעה חצי מילימטר, הגודל המרבי של גרגר חול בקטגוריית החול הבינוני",
  "derived.what.record_grains": "מספר שנות ה־GPU הכולל שדווח עבור השיא הפומבי, גרגר אחד לכל שנת GPU",
  "derived.what.other": "מתוך output/results.json והעובדות המצוטטות",
};
