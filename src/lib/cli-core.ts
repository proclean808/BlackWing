export const HERMES_ACTIONS = {
  version: ["--version"],
  doctor: ["doctor"],
  "mcp.catalog": ["mcp", "catalog"],
  "mcp.list": ["mcp", "list"],
} as const;

export type HermesAction = keyof typeof HERMES_ACTIONS;

export type McpCatalogEntry = {
  name: string;
  status: string;
  description: string;
  line: string;
};

export type HermesDiscovery = {
  ok: boolean;
  discovered: boolean;
  allowed: boolean;
  action: string;
  argv: string[];
  binary: string | null;
  version: string | null;
  stdout: string;
  capabilities: McpCatalogEntry[];
  configuredServers: string;
  ms: number;
  sha256: string;
  error: string | null;
};

export function isHermesAction(value: string): value is HermesAction {
  return Object.prototype.hasOwnProperty.call(HERMES_ACTIONS, value);
}

export function argvFor(action: HermesAction): readonly string[] {
  return HERMES_ACTIONS[action];
}

export function stripAnsi(text: string) {
  return text
    .replace(/\u001B\[[0-9;]*[A-Za-z]/g, "")
    .replace(/\u001B\]8;;[^\u0007]*\u0007/g, "");
}

export function parseHermesVersion(raw: string): string | null {
  const text = stripAnsi(raw).trim();
  if (!text) return null;
  const m = text.match(/v?\d+\.\d+\.\d+/);
  return m?.[0] ?? null;
}

export function parseMcpCatalog(raw: string): McpCatalogEntry[] {
  const text = stripAnsi(raw);
  const entries: McpCatalogEntry[] = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^name\b/i.test(trimmed)) continue;
    if (/^-{3,}/.test(trimmed)) continue;
    if (/^MCP Catalog/i.test(trimmed)) continue;
    if (/^Install:/i.test(trimmed)) continue;
    const cols = trimmed.match(/^([a-zA-Z][\w.-]*)\s{2,}(\S+)\s{2,}(.*)$/);
    if (cols) {
      entries.push({
        name: cols[1],
        status: cols[2],
        description: cols[3].trim(),
        line: trimmed,
      });
      continue;
    }
    const two = trimmed.match(/^([a-zA-Z][\w.-]*)\s{2,}(.+)$/);
    if (two && /\b(available|enabled|disabled|installed|configured)\b/i.test(two[2])) {
      entries.push({
        name: two[1],
        status: two[2].trim().split(/\s+/)[0] ?? two[2].trim(),
        description: two[2].trim(),
        line: trimmed,
      });
    }
  }
  const seen = new Set<string>();
  return entries.filter((e) => {
    if (seen.has(e.name)) return false;
    seen.add(e.name);
    return true;
  });
}
