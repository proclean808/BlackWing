export type ThreadLockBucket =
  | "PROJECT" | "PRODUCT" | "SUBSYSTEM" | "CAPABILITY" | "ADAPTER"
  | "DONOR" | "DEPENDENCY" | "ARCHITECTURE" | "DECISION" | "RESEARCH"
  | "CODE" | "ARTIFACT" | "EVIDENCE" | "EXPERIMENT" | "DUPLICATE"
  | "SUPERSEDED" | "CONFLICT" | "UNKNOWN";

export type ThreadLock = {
  id: string;
  sourceProvider: string;
  sourceType: string;
  sourceId: string;
  workThreadId?: string;
  projectId?: string;
  acquiredAt: string;
  sourceTimestamp?: string;
  acquisitionMethod: string;
  contentHash: string;
  rawSourcePointer: string;
  artifactRefs: string[];
  codeRefs: string[];
  decisionRefs: string[];
  relatedThreadLockIds: string[];
  canonicalStateRefs: string[];
  bucket: ThreadLockBucket;
  authorizationState: "PROPOSED" | "ADMITTED" | "AUTHORIZED" | "BLOCKED" | "COMMITTED";
  evidenceRefs: string[];
};

export type ContextPack = {
  workThreadId: string;
  objective: string;
  threadLockIds: string[];
  canonicalDecisions: string[];
  applicableInvariants: string[];
  sourceRefs: string[];
  unresolvedConflicts: string[];
  prohibitedAssumptions: string[];
  provenance: Array<{
    threadLockId: string;
    sourceProvider: string;
    contentHash: string;
    rawSourcePointer: string;
  }>;
};

export const THREADLOCKER_PIPELINE = [
  "ACQUIRE",
  "PRESERVE",
  "NORMALIZE",
  "MAP",
  "CORRELATE",
  "INDEX",
  "RETRIEVE",
  "REHYDRATE",
] as const;

export function assertContextBeforeAbsenceClaim(pack: ContextPack): void {
  if (pack.threadLockIds.length === 0 && pack.sourceRefs.length === 0) {
    throw new Error("THREADLOCKER_REQUIRED: absence claims require resolved context/source evidence");
  }
}
