// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// Static guards: no HTML injection sinks in the source, a strict CSP on the page, and only the
// public fields of data/sources.lock.json reach the bundle.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import lock from "@data/sources.lock.json";

const ROOT = join(import.meta.dirname, "..");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const SINKS = /\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval|new Function|srcdoc)\b/;

describe("source hygiene", () => {
  it("no HTML injection sink in src/", () => {
    const offenders = files(join(ROOT, "src")).filter((f) => SINKS.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });

  it("index.html declares the strict CSP and loads no external resource", () => {
    const html = readFileSync(join(ROOT, "index.html"), "utf8");
    const csp = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? "";
    for (const directive of ["default-src 'none'", "script-src 'self'", "object-src 'none'", "base-uri 'none'"]) {
      expect(csp).toContain(directive);
    }
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval|https?:/);
    expect(html).not.toMatch(/(src|href)="https?:/);
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
  });

  it("the page receives only the public fields of the sources lock", () => {
    const keys = new Set(lock.flatMap((f) => Object.keys(f)));
    for (const working of ["capture", "reason", "open_question", "reported_by"]) expect(keys).not.toContain(working);
    expect(lock.length).toBeGreaterThan(0);
  });
});
