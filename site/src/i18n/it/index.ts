// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import { itSite } from "./site";
import { itShell } from "./shell";
import { itStory } from "./story";
import { itRsa } from "./rsa";
import { itScale } from "./scale";
import { itRegister } from "./register";

/** Every it entry. */
export const IT = { ...itSite, ...itShell, ...itStory, ...itRsa, ...itScale, ...itRegister } as const;
