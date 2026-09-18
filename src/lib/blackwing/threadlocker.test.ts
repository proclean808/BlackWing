import assert from "node:assert/strict";
import test from "node:test";
import {
  THREADLOCKER_PIPELINE,
  assertContextBeforeAbsenceClaim,
  type ContextPack,
} from "./threadlocker.ts";

const base: ContextPack = {
  workThreadId: "blackwing",
  objective: "recover canonical context",
  threadLockIds: ["tl-1"],
  canonicalDecisions: [],
  applicableInvariants: [],
  sourceRefs: [],
  unresolvedConflicts: [],
  prohibitedAssumptions: [],
  provenance: [],
};

test("ThreadLocker pipeline preserves acquisition through rehydration", () => {
  assert.deepEqual(THREADLOCKER_PIPELINE, [
    "ACQUIRE","PRESERVE","NORMALIZE","MAP","CORRELATE","INDEX","RETRIEVE","REHYDRATE",
  ]);
});

test("absence claims require resolved ThreadLocker or source evidence", () => {
  assert.doesNotThrow(() => assertContextBeforeAbsenceClaim(base));
  assert.throws(
    () => assertContextBeforeAbsenceClaim({ ...base, threadLockIds: [], sourceRefs: [] }),
    /THREADLOCKER_REQUIRED/,
  );
});
