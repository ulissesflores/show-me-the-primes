// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import { heSite } from "./site";
import { heShell } from "./shell";
import { heStory } from "./story";
import { heRsa } from "./rsa";
import { heScale } from "./scale";
import { heRegister } from "./register";

/** Every he entry. */
export const HE = { ...heSite, ...heShell, ...heStory, ...heRsa, ...heScale, ...heRegister } as const;
