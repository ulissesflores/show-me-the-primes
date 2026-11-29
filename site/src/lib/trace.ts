// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Traceability slips. `cite` wraps a bound number in a button; activating it (click,
 * Enter or Space) opens a slip with the file and path, the value as stored, and what backs
 * it: the locked fact ids with their capture date, or, for a computed value, what it was
 * derived from. It is a disclosure, never a hover-only tooltip. The slip is mounted after
 * the sentence or list item that holds the number (inside a table cell it stays in the
 * cell), so opening it never splits a sentence.
 */
import { derivedFrom } from "../data/derived";
import { SOURCE_FILES, at, fact, results, type SourceName } from "../data/sources";
import { h } from "./dom";
import { numberEl, type Format } from "./num";

let slipCount = 0;

/** What backs a bound value: locked facts, and a note when the value is computed. */
export interface Backing {
  readonly facts: readonly string[];
  readonly derived: string | null;
}

const ANCHOR_FACTS = (): string[] =>
  results.scale.anchors.filter((a) => a.calibration).flatMap((a) => a.source_ids);

/** The nearest `source_ids` on the path (e.g. scale.anchors.3.bits -> scale.anchors.3). */
function nearestIds(source: SourceName, path: string): string[] {
  const parts = path.split(".");
  for (let k = parts.length; k > 0; k -= 1) {
    let node: unknown;
    try {
      node = at(source, parts.slice(0, k).join("."));
    } catch {
      continue;
    }
    if (node && typeof node === "object" && "source_ids" in node) {
      const ids = (node as { source_ids: unknown }).source_ids;
      if (Array.isArray(ids) && ids.length > 0) return ids.map(String);
    }
  }
  return [];
}

/** Facts and derivation behind a value; every bound value has at least one of the two. */
export function backing(source: SourceName, path: string, facts: readonly string[] = []): Backing {
  if (source === "lock") return { facts: [path.split(".")[0] ?? ""], derived: null };
  if (source === "ladder") {
    return { facts: [], derived: "generated once by scripts/generate_ladder.py from the operating system's secure random source, then frozen; not a sourced fact" };
  }
  if (source === "derived") return { facts: ANCHOR_FACTS(), derived: derivedFrom(path) };
  if (source === "provenance") return { facts: [], derived: "computed by run_all.py over the sealed files listed in SHA256SUMS" };
  const own = facts.length > 0 ? [...facts] : nearestIds(source, path);
  if (source === "results" && /^scale\.projections\.\d+\.bits$/.test(path)) {
    return { facts: [], derived: "the key size this projection is made for: an input of src/twoprimes/scale.py, not a result" };
  }
  if (source === "results" && path.startsWith("scale.projections.")) {
    return { facts: own.length > 0 ? own : ANCHOR_FACTS(), derived: "computed by src/twoprimes/scale.py: the model under scale.model applied to the calibration anchors" };
  }
  if (source === "results" && path.startsWith("scale.model.")) {
    return { facts: ANCHOR_FACTS(), derived: "the model of src/twoprimes/scale.py, fitted to the calibration anchors" };
  }
  if (own.length > 0) return { facts: own, derived: null };
  if (source === "results" && path.startsWith("claims.")) {
    return { facts: [], derived: "counted by src/twoprimes/claims.py over the register in data/claims.json" };
  }
  return { facts: [], derived: `read from ${SOURCE_FILES[source]}` };
}

/** Where the slip goes: in the cell, at the end of a list item, or after the paragraph. */
function mount(wrap: HTMLElement, slip: HTMLElement): void {
  const cell = wrap.closest("td, th");
  if (cell) return void cell.append(slip);
  if (wrap.closest(".head")) return void wrap.append(slip); // running head: the seal places it
  const item = wrap.closest("li");
  if (item) return void item.append(slip);
  const block = wrap.closest("p, figcaption");
  if (block) return void block.after(slip);
  wrap.append(slip);
}

/** A bound number inside a disclosure button. `facts` are lock ids backing the value. */
export function cite(
  doc: Document,
  source: SourceName,
  path: string,
  how: Format,
  facts: readonly string[] = [],
): HTMLSpanElement {
  const wrap = h(doc, "span", { class: "cite" });
  const button = h(doc, "button", { type: "button", class: "trace", "aria-expanded": "false" }, numberEl(doc, source, path, how));
  slipCount += 1;
  const slipId = `slip-${slipCount}`;
  button.setAttribute("aria-controls", slipId);
  const slip = h(doc, "span", { class: "slip", id: slipId, role: "note", hidden: "" });
  const close = (): void => {
    button.setAttribute("aria-expanded", "false");
    slip.hidden = true;
  };
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    if (open && !slip.hasChildNodes()) {
      fillSlip(doc, slip, source, path, backing(source, path, facts));
      mount(wrap, slip);
    }
    if (open) {
      button.setAttribute("aria-expanded", "true");
      slip.hidden = false;
    } else close();
  });
  slip.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    close();
    button.focus();
  });
  wrap.append(button);
  return wrap;
}

function fillSlip(doc: Document, slip: HTMLElement, source: SourceName, path: string, b: Backing): void {
  const row = (label: string, ...value: (Node | string)[]): HTMLSpanElement =>
    h(doc, "span", { class: "slip-row" }, h(doc, "span", { class: "lab" }, label), ...value);
  slip.append(
    row("Source", h(doc, "code", {}, `${SOURCE_FILES[source]} → ${path}`)),
    row("Stored value", h(doc, "code", {}, JSON.stringify(at(source, path)))),
  );
  if (b.derived) slip.append(row("Derived from", b.derived));
  for (const id of b.facts) {
    const f = fact(id);
    const link = h(doc, "a", { href: f.url, rel: "noreferrer noopener external" }, "source page");
    slip.append(row("Fact", h(doc, "code", {}, id), ` · captured ${f.accessed} · `, link));
  }
}
