// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import { ptSite } from "./site";
import { ptShell } from "./shell";
import { ptStory } from "./story";
import { ptRsa } from "./rsa";
import { ptScale } from "./scale";
import { ptRegister } from "./register";

/** Every pt-BR entry. */
export const PT = { ...ptSite, ...ptShell, ...ptStory, ...ptRsa, ...ptScale, ...ptRegister } as const;
