export const WORK_THREAD = "wt_blackwing_control_plane";
export const STORAGE_RECEIPTS = "blackwing.receipts.v1";
export const STORAGE_ADAPTERS = "blackwing.adapters.v1";
export const STORAGE_OPS = "blackwing.ops.v1";

export type OpState =
  | "OBSERVED"
  | "PROPOSED"
  | "DISCOVERED"
  | "PLANNED"
  | "AUTHORIZED"
  | "EXECUTING"
  | "VERIFIED"
  | "BLOCKED"
  | "FAILED"
  | "PARTIAL"
  | "ROLLED_BACK";

export type RouteBand = "LOW" | "INTERMEDIATE" | "HIGH" | "PROHIBITED";

export type AdapterId =
  | "vercel"
  | "github"
  | "cli"
  | "hermes"
  | "obsidian-mcp"
  | "mcp"
  | "termux"
  | "phoneclaw"
  | "browser"
  | "threadlocker";

export type AdapterHealth = {
  id: AdapterId;
  label: string;
  role: string;
  health: "UNKNOWN" | "DISCOVERED" | "UNREACHABLE" | "NOT_CONFIGURED";
  lastProbeAt: string | null;
  lastProbe: string;
  authorization: "NONE" | "READ" | "MUTATE";
};

export type AdapterConfig = {
  vercelVerifyUrl: string;
  githubRepo: string;
  hermesEndpoint: string;
  mcpEndpoint: string;
  obsidianServer: string;
  cliEndpoint: string;
  threadlockerEndpoint: string;
};

export const DEFAULT_ADAPTERS: AdapterConfig = {
  vercelVerifyUrl: "https://blackwing-gilt.vercel.app/",
  githubRepo: "proclean808/BlackWing",
  hermesEndpoint: "",
  mcpEndpoint: "",
  obsidianServer: "",
  cliEndpoint: "",
  threadlockerEndpoint: "",
};

export type LatticeDecision = {
  band: RouteBand;
  admissible: boolean;
  authorized: boolean;
  reason: string;
  policy: string[];
};

export type Operation = {
  id: string;
  createdAt: string;
  intent: string;
  target: string;
  workThread: string;
  threadLocks: string[];
  adapter: AdapterId;
  capability: string;
  risk: RouteBand;
  authorization: "NONE" | "VALID" | "DENIED" | "REQUIRED";
  state: OpState;
  executionId: string | null;
  resultRef: string | null;
  verification: string;
  postcondition: string;
  evidence: string[];
  receiptId: string | null;
  events: { at: string; state: OpState; note: string }[];
  http: { status: number | null; url: string | null; ms: number | null };
  blockedGate: string | null;
};

export type Receipt = {
  id: string;
  opId: string;
  at: string;
  sha256: string;
  state: OpState;
  adapter: AdapterId;
  capability: string;
  httpStatus: number | null;
  postcondition: string;
  verified: boolean;
  notes: string;
};

export type ChatTurn = {
  id: string;
  role: "user" | "system" | "op";
  at: string;
  text: string;
  opId?: string;
};

export function nowIso() {
  return new Date().toISOString();
}

export function nid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadAdapterConfig(): AdapterConfig {
  return { ...DEFAULT_ADAPTERS, ...loadJson<Partial<AdapterConfig>>(STORAGE_ADAPTERS, {}) };
}

export function saveAdapterConfig(cfg: AdapterConfig) {
  saveJson(STORAGE_ADAPTERS, cfg);
}

export function resolveThreadLocker(cfg: AdapterConfig) {
  if (!cfg.threadlockerEndpoint.trim()) {
    return {
      status: "BLOCKED" as const,
      gate: "ENDPOINT NOT CONFIGURED",
      note: "ThreadLocker is not configured. Canonical memory is not claimed absent — it is not reachable from this runtime.",
      locks: [] as string[],
      workThread: WORK_THREAD,
    };
  }
  return {
    status: "UNKNOWN" as const,
    gate: "NOT PROBED",
    note: "ThreadLocker endpoint is set but has not been independently probed.",
    locks: [] as string[],
    workThread: WORK_THREAD,
  };
}

export function routeLattice(input: {
  adapter: AdapterId;
  capability: string;
  mutation: boolean;
  configured: boolean;
  discovered: boolean;
  urlAllowed: boolean;
}): LatticeDecision {
  const policy: string[] = [];
  if (!input.configured) {
    return {
      band: "PROHIBITED",
      admissible: false,
      authorized: false,
      reason: "BLOCKED — ENDPOINT NOT CONFIGURED",
      policy: ["configured endpoint required"],
    };
  }
  if (!input.discovered) {
    return {
      band: "PROHIBITED",
      admissible: false,
      authorized: false,
      reason: "BLOCKED — CAPABILITY NOT DISCOVERED",
      policy: ["discovery must precede authorization"],
    };
  }
  if (!input.urlAllowed) {
    return {
      band: "PROHIBITED",
      admissible: false,
      authorized: false,
      reason: "BLOCKED — NOT AUTHORIZED",
      policy: ["target is outside the allowlist"],
    };
  }
  const discoverOnly = input.capability === "cli.discover" || input.capability === "mcp.discover";
  if (
    (input.adapter === "cli" || input.adapter === "termux" || input.adapter === "phoneclaw") &&
    !discoverOnly
  ) {
    policy.push("process execution requires explicit grant");
    return {
      band: "HIGH",
      admissible: true,
      authorized: false,
      reason: "HIGH — HUMAN APPROVAL",
      policy,
    };
  }
  if (input.mutation) {
    policy.push("mutating operations cannot auto-execute");
    return {
      band: "HIGH",
      admissible: true,
      authorized: false,
      reason: "HIGH — HUMAN APPROVAL",
      policy,
    };
  }
  policy.push("read-only probe of an allowlisted target");
  policy.push("model text cannot advance execution state");
  return {
    band: "LOW",
    admissible: true,
    authorized: true,
    reason: "LOW — AUTO + VERIFY",
    policy,
  };
}

export type ParsedIntent = {
  adapter: AdapterId;
  capability: string;
  target: string;
  mutation: boolean;
  text: string;
};

export function parseIntent(raw: string, cfg: AdapterConfig): ParsedIntent {
  const text = raw.trim();
  const q = text.toLowerCase();
  if (!q) {
    return {
      adapter: "vercel",
      capability: "none",
      target: "",
      mutation: false,
      text,
    };
  }
  if (/\b(cli|shell|terminal|bash|termux)\b/.test(q)) {
    const discover = /\b(version|doctor|catalog|discover)\b/.test(q);
    return {
      adapter: "cli",
      capability: discover ? "cli.discover" : "process.exec",
      target: cfg.cliEndpoint.trim() || "local://hermes",
      mutation: !discover,
      text,
    };
  }
  if (/\b(hermes|obsidian|mcp)\b/.test(q)) {
    const http = [cfg.mcpEndpoint, cfg.hermesEndpoint].find((s) => /^https:\/\//i.test(s.trim()));
    return {
      adapter: http ? "mcp" : "hermes",
      capability: "mcp.discover",
      target: http?.trim() || "local://hermes",
      mutation: false,
      text,
    };
  }
  if (/\b(github|repo|commit|blackwing source)\b/.test(q)) {
    return {
      adapter: "github",
      capability: "github.inspect",
      target: `https://api.github.com/repos/${cfg.githubRepo}`,
      mutation: false,
      text,
    };
  }
  if (/\b(vercel|deploy|preview|http|verify|probe|runtime)\b/.test(q) || /blackwing/.test(q)) {
    return {
      adapter: "vercel",
      capability: "http.verify",
      target: cfg.vercelVerifyUrl,
      mutation: false,
      text,
    };
  }
  return {
    adapter: "vercel",
    capability: "unknown",
    target: "",
    mutation: false,
    text,
  };
}

export function defaultAdapters(): AdapterHealth[] {
  return [
    { id: "vercel", label: "Vercel", role: "Web runtime", health: "UNKNOWN", lastProbeAt: null, lastProbe: "Not probed.", authorization: "READ" },
    { id: "github", label: "GitHub", role: "Canonical source", health: "UNKNOWN", lastProbeAt: null, lastProbe: "Not probed.", authorization: "READ" },
    { id: "cli", label: "CLI", role: "Process adapter", health: "UNKNOWN", lastProbeAt: null, lastProbe: "Not probed.", authorization: "NONE" },
    { id: "hermes", label: "Hermes", role: "Agent runtime", health: "UNKNOWN", lastProbeAt: null, lastProbe: "Not probed.", authorization: "NONE" },
    { id: "obsidian-mcp", label: "Obsidian MCP", role: "Vault adapter", health: "NOT_CONFIGURED", lastProbeAt: null, lastProbe: "No vault MCP server is configured on this runtime.", authorization: "NONE" },
    { id: "mcp", label: "MCP servers", role: "Capability transport", health: "UNKNOWN", lastProbeAt: null, lastProbe: "Discovery not run.", authorization: "NONE" },
    { id: "termux", label: "Android / Termux", role: "Local runtime", health: "NOT_CONFIGURED", lastProbeAt: null, lastProbe: "This browser is not Termux.", authorization: "NONE" },
    { id: "phoneclaw", label: "PhoneCLAW", role: "Donor runtime", health: "NOT_CONFIGURED", lastProbeAt: null, lastProbe: "Not connected.", authorization: "NONE" },
    { id: "browser", label: "Browser", role: "Shared session", health: "NOT_CONFIGURED", lastProbeAt: null, lastProbe: "Browser Bridge not configured.", authorization: "NONE" },
    { id: "threadlocker", label: "ThreadLocker", role: "Intelligence plane", health: "NOT_CONFIGURED", lastProbeAt: null, lastProbe: "ENDPOINT NOT CONFIGURED", authorization: "NONE" },
  ];
}
