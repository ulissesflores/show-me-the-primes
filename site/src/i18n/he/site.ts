// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptSite } from "../pt-BR/site";

/** he text: the document head, number words and the language switch. */
export const heSite: Readonly<Record<keyof typeof ptSite, string>> = {
  "site.title": "Show Me the Primes: כמה קשה באמת לשבור את RSA?",
  "site.description": "סדרי גודל מבוססי מקורות לפירוק RSA לגורמים, כלי בדפדפן לאימות גורמים שנטען כי נמצאו, תיעוד מתוארך של מקרי בהלה והמועדים הרשמיים למעבר.",
  "site.skip": "דלג לתוכן",
  "site.boot": "הסצנות נטענות. כל נתון מחקרי בעמוד הזה מגיע מהתוצאות שנשמרו בגרסה קבועה במאגר או מהמקורות המתועדים. הדוגמאות האינטראקטיביות מחושבות בדפדפן.",
  "site.noscript": "העמוד הזה דורש JavaScript כדי לבנות את הסצנות ולבדוק את המספרים בדפדפן שלכם. הנתונים והקוד נמצאים במאגר: https://github.com/ulissesflores/show-me-the-primes",
  "site.cardAlt": "Show Me the Primes: כמה קשה באמת לשבור את RSA? מספרים מבוססי מקורות, כלי לאימות והמועדים הרשמיים.",
  "site.langLabel": "שפה",
  "num.scale.k.one": "אלף",
  "num.scale.k.other": "אלף",
  "num.scale.m.one": "מיליון",
  "num.scale.m.other": "מיליון",
  "num.scale.b.one": "מיליארד",
  "num.scale.b.other": "מיליארד",
  "num.scale.t.one": "טריליון",
  "num.scale.t.other": "טריליון",
  "num.scale.q.one": "קוודריליון",
  "num.scale.q.other": "קוודריליון",
  "num.scale.qi.one": "קווינטיליון",
  "num.scale.qi.other": "קווינטיליון",
  "num.usd.scaled": "{n} דולר אמריקאי",
  "num.usd.plain": "{n} דולר אמריקאי",
};
