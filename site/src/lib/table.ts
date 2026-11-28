// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Explicit table roles. Below 48rem the certificate tables restack each row as a grid
 * (style.css); `display: grid/block` strips the implicit table semantics in some browsers,
 * so the roles are written out. Each cell also carries its column name in `data-label`,
 * which the narrow layout prints above the value.
 */
export function tableRoles(table: HTMLTableElement): HTMLTableElement {
  table.setAttribute("role", "table");
  const names = [...table.querySelectorAll("thead th")].map((th) => th.textContent?.trim() ?? "");
  for (const group of table.querySelectorAll("thead, tbody")) group.setAttribute("role", "rowgroup");
  for (const tr of table.querySelectorAll("tr")) {
    tr.setAttribute("role", "row");
    [...tr.children].forEach((cell, i) => {
      const inHead = cell.parentElement?.parentElement?.tagName === "THEAD";
      cell.setAttribute("role", inHead ? "columnheader" : cell.tagName === "TH" ? "rowheader" : "cell");
      if (!inHead && names[i]) cell.setAttribute("data-label", names[i]);
    });
  }
  return table;
}
