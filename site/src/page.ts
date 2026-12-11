// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/** The whole page, in reading order; separate from main.ts so tests can build it. */
import { foot, head, keySizes, selectKey, trackClauses } from "./frame";
import { h } from "./lib/dom";
import { CALM, calmScene } from "./scenes/calm";
import { CHALLENGES, challengesScene } from "./scenes/challenges";
import { PANICS, REGISTER, panicsScene, registerScene } from "./scenes/panics";
import { RSA, rsaScene } from "./scenes/rsa";
import { SCALE, scaleScene } from "./scenes/scale";
import { TODO, todoScene } from "./scenes/todo";
import { VERIFY, verifyScene } from "./scenes/verify";

/**
 * The story, beginning to end: what happened (calm), how we know (how RSA works, how far the
 * public records are, which panics were real) and what to do. Then, set apart, the details:
 * the full register, checking a factorization yourself and the open challenges.
 */
export const STORY = [CALM, RSA, SCALE, PANICS, TODO] as const;
export const APPENDIX = [REGISTER, VERIFY, CHALLENGES] as const;
export const NAV = [...STORY, ...APPENDIX] as const;

/** The chapters built by `clause()` (each opens with a Statement of Result); the opening and RSA have their own frame. */
export const CLAUSES = [SCALE, PANICS, TODO, REGISTER, VERIFY, CHALLENGES] as const;

/**
 * Where an act begins: a full-width break between chapters, never a label over a heading (the
 * Field-Label Rule). The opening needs none; the story's start is the top of the page.
 */
export const ACT_BREAKS: Readonly<Record<string, string>> = {
  rsa: "Meio: como sabemos",
  todo: "Fim",
  registro: "Detalhes à parte",
};

/** The line that carries the reader from one story chapter to the next. */
const NEXT: Readonly<Record<string, string>> = {
  rsa: "A seguir: quão longe está a maior quebra feita em público",
  scale: "A seguir: quais pânicos eram reais",
  panics: "A seguir: o que fazer",
};

/** Inside the story, the way on to the next chapter. */
function frameChapter(doc: Document, section: HTMLElement, nextId: string | undefined): HTMLElement {
  const body = section.querySelector(".machine-in") ?? section;
  const line = NEXT[section.id];
  if (line && nextId) body.append(h(doc, "p", { class: "next" }, h(doc, "a", { href: `#${nextId}` }, line)));
  return section;
}

/** The chapters in order, each act opened by its break. */
function withBreaks(doc: Document, sections: readonly HTMLElement[]): HTMLElement[] {
  return sections.flatMap((section) => {
    const act = ACT_BREAKS[section.id];
    if (!act) return [section];
    const kind = section.id === REGISTER.id ? "apart" : "story";
    return [h(doc, "div", { class: "act-break", "data-act": kind }, h(doc, "p", { class: "act-name" }, act)), section];
  });
}

/** The end of the story, and the door to the details. */
function close(doc: Document): HTMLElement {
  return h(doc, "div", { class: "story-end" },
    h(doc, "p", { class: "story-end-k" }, "Fim da história"),
    h(doc, "p", { class: "prose" }, "O que ficou à parte: o registro de cada afirmação, com um resumo nosso e o link de cada fonte, um verificador para conferir uma fatoração e os desafios ainda em aberto."),
    h(doc, "a", { href: `#${REGISTER.id}`, class: "next" }, "Para conferir: o registro inteiro"),
  );
}

export function buildPage(doc: Document, win: Window): HTMLElement {
  const story = [calmScene(doc), rsaScene(doc), scaleScene(doc), panicsScene(doc), todoScene(doc)];
  story.forEach((section, i) => frameChapter(doc, section, STORY[i + 1]?.id));
  story.at(-1)?.append(close(doc));
  const appendix = [registerScene(doc), verifyScene(doc), challengesScene(doc)];
  const sheet = h(doc, "div", { class: "sheet" }, head(doc, STORY, APPENDIX), ...withBreaks(doc, [...story, ...appendix]), foot(doc));
  const page = h(doc, "div", { class: "page" }, sheet);
  queueMicrotask(() => {
    trackClauses(doc, win);
    selectKey(doc, keySizes().at(-1)?.bits ?? 0);
  });
  return page;
}
