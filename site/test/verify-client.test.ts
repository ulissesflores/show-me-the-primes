// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import { describe, expect, it } from "vitest";
import { MAX_DIGITS, verify } from "../src/lib/verify";
import { verifyInWorker, type WorkerLike, type WorkerReply } from "../src/lib/verify-client";

/** A worker that never answers, standing in for a computation that hangs. */
function silentWorker(log: string[]): WorkerLike {
  return {
    onmessage: null,
    onerror: null,
    postMessage: () => log.push("posted"),
    terminate: () => log.push("terminated"),
  };
}

/** A worker that answers by running the real verifier synchronously. */
function inlineWorker(log: string[]): WorkerLike {
  const w: WorkerLike = {
    onmessage: null,
    onerror: null,
    postMessage: (m) => {
      const reply: WorkerReply = { status: "done", result: verify(m.n, m.p) };
      queueMicrotask(() => w.onmessage?.({ data: reply } as MessageEvent<WorkerReply>));
    },
    terminate: () => log.push("terminated"),
  };
  return w;
}

describe("verifyInWorker", () => {
  it("kills a worker that does not answer in time", async () => {
    const log: string[] = [];
    const reply = await verifyInWorker("15", "3", 50, () => silentWorker(log));
    expect(reply.status).toBe("timeout");
    expect(log).toEqual(["posted", "terminated"]);
  });

  it("rejects a giant input before starting any worker", async () => {
    const log: string[] = [];
    const giant = "7".repeat(MAX_DIGITS + 1);
    const reply = await verifyInWorker(giant, "3", 50, () => silentWorker(log));
    expect(reply).toEqual({ status: "invalid", message: `N has more than ${MAX_DIGITS} digits` });
    expect(log).toEqual([]);
  });

  it("rejects anything that is not plain digits (spaces, signs, letters, empty)", async () => {
    for (const [n, p] of [["15 ", "3"], ["-15", "3"], ["1e3", "3"], ["15", ""], ["１５", "3"]] as const) {
      const reply = await verifyInWorker(n, p, 50, () => silentWorker([]));
      expect(reply.status, `${n}/${p}`).toBe("invalid");
    }
  });

  it("returns the verifier's answer and always terminates the worker", async () => {
    const log: string[] = [];
    const reply = await verifyInWorker("15", "3", 1000, () => inlineWorker(log));
    expect(reply.status).toBe("done");
    expect(log).toEqual(["terminated"]);
  });

  it("reports an error instead of hanging when the worker cannot start", async () => {
    const reply = await verifyInWorker("15", "3", 50, () => {
      throw new Error("blocked");
    });
    expect(reply.status).toBe("error");
  });
});
