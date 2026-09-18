import assert from "node:assert/strict";
import test from "node:test";
import {
  BLACKWING_LIFECYCLE,
  canRenderVerified,
  type CapabilityRecord,
} from "./capability.ts";

const base: CapabilityRecord = {
  capabilityId: "github.commit",
  canonicalName: "GitHub commit",
  category: "source-control",
  provider: "github",
  adapter: "github",
  transport: "MCP",
  state: "VERIFIED",
  executionAvailable: true,
  verificationAvailable: true,
  evidenceSource: "receipt:abc",
  lastVerified: "2026-09-17T00:00:00Z",
};

test("lifecycle preserves authorization before execution and verification", () => {
  assert.deepEqual(BLACKWING_LIFECYCLE, [
    "INTENT","PLAN","DISCOVER","PREFLIGHT","AUTHORIZE","EXECUTE","TRACE","VERIFY","RECEIPT",
  ]);
});

test("VERIFIED renders only with execution, verifier, evidence, and timestamp", () => {
  assert.equal(canRenderVerified(base), true);
  assert.equal(canRenderVerified({ ...base, executionAvailable: false }), false);
  assert.equal(canRenderVerified({ ...base, verificationAvailable: false }), false);
  assert.equal(canRenderVerified({ ...base, evidenceSource: undefined }), false);
  assert.equal(canRenderVerified({ ...base, lastVerified: undefined }), false);
});

test("non-VERIFIED states cannot render verified", () => {
  for (const state of ["DISCOVERED","PLANNED","AUTHORIZED","EXECUTING","BLOCKED","FAILED","PARTIAL","ROLLED_BACK"] as const) {
    assert.equal(canRenderVerified({ ...base, state }), false);
  }
});
