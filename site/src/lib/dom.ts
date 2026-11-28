// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * The one element builder of the page. Text goes in as text nodes and attributes through
 * `setAttribute`, so no string is ever parsed as HTML (see test/hygiene.test.ts).
 */
export type Child = Node | string | null | undefined | false;

const SVG_NS = "http://www.w3.org/2000/svg";

function fill<E extends Element>(el: E, attrs: Record<string, string>, children: readonly Child[]): E {
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  for (const child of children) if (child) el.append(child);
  return el;
}

/** HTML element with attributes and children. */
export function h<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  attrs: Record<string, string> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  return fill(doc.createElement(tag), attrs, children);
}

/** SVG element with attributes and children (numbers are written as attributes, not styles). */
export function s(doc: Document, tag: string, attrs: Record<string, string | number> = {}, ...children: Child[]): SVGElement {
  const str = Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, String(v)]));
  return fill(doc.createElementNS(SVG_NS, tag) as SVGElement, str, children);
}
