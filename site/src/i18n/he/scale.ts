// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptScale } from "../pt-BR/scale";

/** he text: scale. */
export const heScale: Readonly<Record<keyof typeof ptScale, string>> = {
  // The bench's guesses (lib/bench.ts)
  "bench.option.mid.0": "בערך פי שניים",
  "bench.option.mid.1": "בערך פי עשרה",
  "bench.option.mid.2": "בערך פי שלושים",
  "bench.option.far.0": "בערך פי אלף",
  "bench.option.far.1": "בערך פי מיליון",
  "bench.option.far.2": "בערך פי מיליארד",

  // The section
  "scale.short": "כמה רחוק",
  "scale.title": "מישהו שבר את RSA בפומבי?",
  "scale.statement": "RSA-{far} לא נשבר בפומבי. המספר הגדול ביותר מאתגר RSA שפורק לגורמים בפומבי הוא {name} ({bits} ביט). לפי הדיווח, הפירוק דרש כ־{total} שנות GPU.",

  // Units said after a number. Hebrew puts the multiplier word "פי" before the number, so both forms read the same
  "scale.unit.gpuYears.small": "שנות GPU",
  "scale.unit.gpuYears.big": "שנות GPU",
  "scale.times.small": "פי",
  "scale.times.big": "פי",
  "scale.timesBare.small": "פי",
  "scale.timesBare.big": "פי",

  // The table of measured values
  "scale.table.measuredSr": "(מדידה שדווחה)",
  "scale.table.projectedSr": "(אומדן, אקסטרפולציה)",
  "scale.table.qty.gpu": "{total} שנות GPU",
  "scale.table.qty.cpu": "{total} שנות ליבת CPU",
  "scale.table.offRuler": "שנות ליבת CPU: מחוץ לסרגל ה־GPU",
  "scale.table.range": "{min} עד {max} {unit}",
  "scale.table.unvalidated": "אקסטרפולציה, לא מאומתת",
  "scale.table.head.0": "פריט",
  "scale.table.head.1": "ביטים",
  "scale.table.head.2": "עלות מדווחת או משוערת",
  "scale.table.head.3": "שנות GPU, סרגל לוגריתמי",
  "scale.table.head.4": "מקור",
  "scale.table.title": "כל המספרים של השיעור, בטבלה אחת",
  "scale.table.legend.measured": "מדידה שדווחה",
  "scale.table.legend.projected": "אומדן (אקסטרפולציה)",
  "scale.table.region": "טבלת ערכים שנמדדו",
  "scale.table.caption": "טבלת ערכים שנמדדו: שיאים ואומדנים",
  "scale.table.rulerNote": "סרגל: שנות GPU בסולם לוגריתמי, עם סימון בכל עלייה פי עשרה. נקודה מציינת ערך שדווח, וסוגר מרובע מציין את הטווח המוצהר. הטווח מוצג ברוחבו האמיתי גם כשהוא נראה דק כחוט.",

  // The technical layer
  "scale.tech.summary": "שכבה טכנית: איך מחשבים את האומדנים ואיך מצטטים אותם",
  "scale.tech.model": "מודל: {formula}, עם c = {c}.",
  "scale.tech.status": "מצב: {text}.",
  "scale.tech.gpuModels": "דגמי GPU: {text}.",
  "scale.tech.cpuClass": "סוג מעבד CPU: {text}.",
  "scale.tech.cite": "איך לצטט: Show Me the Primes, output/results.json, המפתח scale; החותם בכותרת מזהה את הגרסה המוקפאת.",

  // The lesson: tags and what the bench shows
  "scale.tag.how": "היחידה",
  "scale.tag.record": "השיא",
  "scale.tag.predict": "ניחוש",
  "scale.tag.reveal": "התשובה",
  "scale.tag.takeaway": "מסקנה",
  "scale.bench.how": "שולחן העבודה מציג את השיא הראשון שהושג עם GPU: בלוק אחד לכל שנת GPU, והבלוק האחרון נחתך. הדמות הבהירה הקטנה שם כדי לתת קנה מידה.",
  "scale.bench.record": "מגיעה ערימה שנייה, גדולה יותר: השיא הפומבי.",
  "scale.bench.predictMid": "המקום של הערימה הבאה נשאר ריק עד שתנחשו.",
  "scale.bench.predictFar": "שולחן העבודה כולו גלוי. נחשו לפני שהמצלמה זזה.",
  "scale.bench.revealFar": "המצלמה מתרחקת עד שרואים את כל הריבוע שעל הרצפה, המכוסה בנקודות. כל נקודה מייצגת שנות GPU רבות (המספר מצוין בשורה שליד הכפתורים). הנקודות מלאות עד הגבול התחתון של הטווח ובהירות משם ועד הגבול העליון. שולחן העבודה כולו הפך לנקודה זעירה בתוך הטבעת, קטנה מפיקסל. שום דבר לא הוגדל. לחצו על כפתור הפלוס כדי להתקרב פי עשרה בכל פעם, עד שתגיעו לשולחן העבודה.",
  "scale.bench.revealMid": "המצלמה מתרחקת. הערימה החדשה מלאה עד הגבול התחתון של הטווח המשוער ובהירה משם ועד הגבול העליון.",
  "scale.bench.takeaway": "הנקודות בריבוע מייצגות את היקף העבודה הנדרש למפתח שבשימוש היום. הנקודה הזעירה שבתוך הטבעת מייצגת את כל מה שצויר קודם. בעזרת כפתורי הפלוס והמינוס אפשר להתקרב עד לשולחן העבודה ולהתרחק בחזרה.",

  // The verdict on a guess
  "scale.verdict.skipped": "דילגתם על הניחוש. התשובה מופיעה למטה.",
  "scale.verdict.ok": "צדקתם.",
  "scale.verdict.miss": "כמעט.",
  "scale.verdict.guess": "ניחשתם ״{guess}״. לפי המודל, התשובה היא ״{answer}״.",

  // The beats
  "scale.how.title": "בלוק אחד הוא שנת GPU",
  "scale.how.p1": "בשיטה הקלאסית הטובה ביותר שידועה, GNFS, פירוק מפתח RSA לגורמים הוא ערימה עצומה של חישובים. אנחנו מודדים את הערימה הזו בשנות GPU: כרטיס מסך (GPU) אחד שעובד שנה שלמה. בשולחן העבודה הזה כל בלוק הוא שנת GPU. מחשב קוונטי היה תוקף בדרך אחרת, והחישוב הזה אינו תקף לגביו.",
  "scale.how.p2": "פירוק המפתח {name}, שאורכו {bits} ביט, דרש כ־{total} שנות GPU. הבלוק האחרון מוצג בחלקו כי הסכום הכולל אינו מספר שלם של שנים.",
  "scale.record.title": "המספר הגדול ביותר מאתגר RSA שפורק לגורמים בפומבי",
  "scale.record.p1": "לדברי הצוות שביצע את הפירוק, פירוק המספר {name}, שאורכו {bits} ביט, לגורמים דרש כ־{total} שנות GPU.",
  "scale.record.p2": "שנות GPU הן מדד לזמן השימוש המצטבר בכרטיסים: כרטיסי GPU רבים שפועלים במשך שנה או כרטיס GPU אחד שפועל במשך שנים רבות מיוצגים באותו מספר בלוקים. בפועל, הוספת כרטיסי GPU אינה מקצרת את משך החישוב באותו יחס, והביצועים משתנים מדגם לדגם.",
  "scale.predictMid.title": "ל־RSA-{bits} יש רק {gap} ביט יותר מהשיא. כמה עבודה נוספת?",
  "scale.predictMid.p1": "נחשו קודם. אחר כך יוצג על שולחן העבודה האומדן של המודל. טעויות הן חלק מהשיעור.",
  "scale.predictFar.title": "ל־RSA-{far}, הגודל שבשימוש היום, יש עוד {gap} ביט. כמה עבודה נוספת לעומת RSA-{mid}?",
  "scale.predictFar.p1": "בקפיצה הראשונה נוספו מעט ביטים, אבל היקף העבודה גדל מאוד. נחשו בכמה יגדל היקף העבודה בקפיצה השנייה.",
  "scale.revealMid.title": "בערך {times} {min} עד {max}",
  "scale.revealMid.p1": "לפי אומדן המודל, עבור RSA-{bits} נדרשות {min} עד {max} {unit}. הבלוקים מלאים עד הגבול התחתון של הטווח המוצהר ובהירים בשאר הטווח.",
  "scale.revealFar.title": "בערך {times} {n}",
  "scale.revealFar.p1": "{min} עד {max} {unit}. אין שולחן עבודה שגדול מספיק לכל הבלוקים האלה. אילו סידרנו אותם בשכבה אחת באותו קנה מידה, הם היו מכסים את הריבוע שעל הרצפה. כל נקודה בריבוע מייצגת בלוקים רבים. כפתורי הפלוס והמינוס משנים את קנה המידה פי עשרה בכל פעם, עד שכל נקודה מייצגת שנת GPU אחת.",
  "scale.revealFar.p2": "כשהמצלמה רחוקה מספיק כדי לראות את הריבוע כולו, שולחן העבודה שהופיע בשלבים הראשונים קטן מפיקסל. הטבעת מסמנת את מקומו. שום דבר לא הוגדל.",
  "scale.takeaway.title": "מישהו פירק את RSA-{bits} לגורמים בפומבי? לא.",
  "scale.takeaway.p1": "המספר הגדול ביותר מאתגר RSA שפורק לגורמים בפומבי הוא {name}, ופירוקו דרש כ־{total} שנות GPU. לפי האומדן, היקף העבודה הנדרש למפתח שבשימוש היום הוא בערך {times} {n} מהיקף העבודה הנדרש ל־RSA-{mid}.",
  "scale.takeaway.p2": "זה מה שעולה מהתיעוד הפומבי. אין בכך הוכחה שכל מערכת שמשתמשת ב־RSA בטוחה, וגם אין בכך סיבה לדחות את המעבר להצפנה פוסט־קוונטית. העלות המשוערת של פירוק מפתחות קצרים יותר, כמו מפתחות באורך {bits} ביט שעדיין קיימים במערכות ישנות, נמוכה בהרבה. הם בין הראשונים שיש להחליף. גם נתונים שנשמרים היום כדי לפענח אותם בעתיד צריכים לקבל עדיפות. {link}.",
  "scale.takeaway.link": "מה בסיכון באמת ומה עושים",

  // The chips over the stage
  "scale.chips.aria": "על המפתח הזה",
  "scale.chip.key": "מפתח",
  "scale.chip.gpuYears": "שנות GPU",
  "scale.chip.status": "מצב",
  "scale.chip.factored": "פורק לגורמים והפירוק דווח",
  "scale.chip.guessFirst": "הניחוש שלכם קודם",
  "scale.chip.projection": "אומדן",
  "scale.chip.cost": "עלות להמחשה בלבד",
  "scale.chip.projectionUnvalidated": "אומדן שלא אומת",
  "scale.chip.range": "{min} עד {max}",

  // The stage and the powers-of-ten dive
  "scale.stage.ask": "?",
  "scale.zoom.out": "התרחקו פי עשרה",
  "scale.zoom.in": "התקרבו פי עשרה",
  "scale.zoom.replay": "חזרו על ההתרחקות, משולחן העבודה ועד הריבוע כולו",
  "scale.zoom.group": "זום בריבוע של RSA-2048",
  "scale.dot.bench": "שולחן עבודה: בלוק 1 = שנת GPU ‏1. הרצפה מסביב היא הריבוע של RSA-2048, ובו נקודה 1 = שנת GPU ‏1.",
  "scale.dot.line": "נקודה 1 = {unit} · בריבוע יש {count}",
  "scale.dot.unit.one": "שנת GPU ‏1",
  "scale.dot.unit.small": "{n} שנות GPU",
  "scale.dot.unit.big": "{n} שנות GPU",
  "scale.dot.count.small": "{min} עד {max} נקודות",
  "scale.dot.count.big": "{min} עד {max} נקודות",

  // The keys line under the lesson
  "scale.keys.pick": "{keys} בחירת ניחוש",
  "scale.keys.zoom": "{keys} זום בריבוע של RSA-2048",
  "scale.keys.source": "לחצו על מספר כלשהו כדי לראות את המקור שלו.",

  // RSA-2048 in human terms
  "scale.human.title": "בקנה מידה אנושי: היקף העבודה המשוער עבור RSA-2048",
  "scale.human.intro": "ההשוואות האלה ממחישות אקסטרפולציה המבוססת על חישוב קלאסי, שאיש לא אימת בגודל המפתח הזה. הטווח מקיף שני אומדנים בלבד ואינו משקף את מלוא אי־הוודאות. העלויות הכספיות מובאות להמחשה בלבד, ואיש לא הראה שחישוב בהיקף כזה אפשרי.",
  "scale.human.universes": "למעבד GPU יחיד היה נדרש זמן ארוך פי {min} עד {max} מגיל היקום.",
  "scale.human.millionGpus": "למיליון מעבדי GPU שפועלים יחד במקביליות מושלמת (שבפועל אינה קיימת) היו נדרשות {min} עד {max} שנים. זהו פרק זמן ארוך פי {smin} עד {smax} ממשך קיומו של המין שלנו, כ־{years} שנים.",
  "scale.human.electricity": "צריכת החשמל לבדה, בהנחה של {watts} W לכל GPU בשני האומדנים (ההספק המרבי של כרטיס הייחוס) ובלי להביא בחשבון את שאר הציוד, שקולה לצריכת החשמל של העולם כולו במשך {min} עד {max} שנים בקצב הצריכה השנתי.",
  "scale.human.gdp": "העלות הכספית שקולה לכל מה שהעולם מייצר במשך {min} עד {max} שנים, כלומר למלוא התוצר העולמי לאורך התקופה הזאת.",
  "scale.human.queue": "אילו הצמדנו זה לזה בשורה את כל כרטיסי ה־GPU הנדרשים לסיום החישוב בשנה אחת במקביליות מושלמת, אורך השורה היה פי {min} עד {max} מהמרחק בין כדור הארץ לשמש.",
  "scale.human.sand": "אילו כל גרגר חול היה מייצג מעבד GPU שפועל במשך שנה, השיא הפומבי היה שקול לקמצוץ של {grains} גרגרים, והמפתח שבשימוש היום היה שקול ל־{min} עד {max} מטרים מעוקבים של חול, גרגר אחר גרגר.",
  "scale.human.limits": "ההמחשות האלה מתייחסות רק לאקסטרפולציה הזאת המבוססת על חישוב קלאסי. הן אינן מספקות אומדן לעלות של התקפה קוונטית או לזמן שנותר עד שתתאפשר, ואין בהן הצדקה לדחיית המעבר.",
  "scale.human.note": "לחיצה על כל מספר מציגה את החישוב ואת המקור. הגבול התחתון והגבול העליון של הטווח זהים לאלה שבאומדן. החישובים נמצאים ב־site/src/data/derived.ts.",

  // What did not hold: the failed registered predictions
  "scale.failed.title": "מה שלא התאשר",
  "scale.failed.p1": "כתבנו את התחזיות לפני שהרצנו אותן, וחלקן נכשלו. ציפינו שחוק העלות של המודל שלנו יתאים לסולם של פירוקים שהרצנו בעצמנו, על מספרים קטנים בהרבה מכל מפתח בשימוש. הוא לא התאים: העלות האמיתית גדלה לאט יותר ממה שהחוק אומר. ציפינו גם שדגם GPU חדש יהיה מהיר בבירור מדגם ישן עם אותה תוכנית; הדגם הישן סיים קודם, אך התוכנית נפלה להגדרת ברירת מחדל בשניהם, ולכן המבחן אינו מדרג את שני ה־GPU.",
  "scale.failed.p2": "מה זה משנה: לטווחי העלות למפתחות של {mid} ביט ושל {far} ביט אין מאחוריהם בדיקה של צורתם. יש לקרוא אותם כרף תחתון לאי־הוודאות, לא כהערכה מאומתת.",
  "scale.failed.p3": "המספרים וכל התחזיות הרשומות, אלה שהתאשרו ואלה שלא, מופיעים ב{link}.",
  "scale.failed.link": "תוצאות המאגר",
};
