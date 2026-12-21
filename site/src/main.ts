// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// Entry point: builds the page (frame + clauses in reading order) with DOM calls only.
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/nunito/wght.css";
// Hebrew letters: neither face above has them (the browser only fetches the Hebrew file on the Hebrew page).
import "@fontsource-variable/heebo/wght.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "./style.css";
import { langFrom, setLang } from "./i18n";
import { buildPage } from "./page";

// The page is one per language (build/pages.ts); the language is the one the HTML was made for.
setLang(langFrom(document.documentElement.lang));

const main = document.getElementById("main");
if (main) {
  main.replaceChildren(buildPage(document, window));
}
