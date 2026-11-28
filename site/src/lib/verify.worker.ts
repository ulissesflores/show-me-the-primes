// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// Runs the verifier off the main thread; the page terminates this worker on timeout.
import { InvalidInputError, verify } from "./verify";
import type { WorkerReply, WorkerRequest } from "./verify-client";

self.onmessage = (event: MessageEvent<WorkerRequest>): void => {
  let reply: WorkerReply;
  try {
    reply = { status: "done", result: verify(event.data.n, event.data.p) };
  } catch (error) {
    reply = error instanceof InvalidInputError
      ? { status: "invalid", message: error.message }
      : { status: "error", message: "unexpected error in the verifier" };
  }
  self.postMessage(reply);
};
