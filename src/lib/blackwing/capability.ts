export type CapabilityState =
  | "DISCOVERED"
  | "PLANNED"
  | "AUTHORIZED"
  | "EXECUTING"
  | "VERIFIED"
  | "BLOCKED"
  | "FAILED"
  | "PARTIAL"
  | "ROLLED_BACK";

export type CapabilityRecord = {
  capabilityId: string;
  canonicalName: string;
  category: string;
  provider: string;
  adapter: string;
  transport: "MCP" | "CLI" | "HTTP" | "WS" | "LOCAL" | "UNKNOWN";
  state: CapabilityState;
  executionAvailable: boolean;
  verificationAvailable: boolean;
  evidenceSource?: string;
  lastVerified?: string;
};

export const BLACKWING_LIFECYCLE = [
  "INTENT",
  "PLAN",
  "DISCOVER",
  "PREFLIGHT",
  "AUTHORIZE",
  "EXECUTE",
  "TRACE",
  "VERIFY",
  "RECEIPT",
] as const;

export const BLACKWING_INVARIANTS = [
  "OBSERVED != PROPOSED != AUTHORIZED != EXECUTED != VERIFIED != COMMITTED",
  "MCP CONNECTIVITY != AUTHORIZATION",
  "UI SUCCESS STATE != VERIFIED POSTCONDITION",
] as const;

/**
 * BlackWing never promotes a capability to VERIFIED from UI intent, model prose,
 * connectivity, or elapsed time. VERIFIED requires adapter execution evidence
 * plus an independent postcondition verifier.
 */
export function canRenderVerified(record: CapabilityRecord): boolean {
  return Boolean(
    record.state === "VERIFIED" &&
      record.executionAvailable &&
      record.verificationAvailable &&
      record.evidenceSource &&
      record.lastVerified,
  );
}
