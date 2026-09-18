export type McpTool = { name: string; description: string };

export type McpHttpDiscovery = {
  ok: boolean;
  discovered: boolean;
  allowed: boolean;
  url: string;
  status: number | null;
  protocol: string | null;
  tools: McpTool[];
  ms: number;
  sha256: string;
  snippet: string;
  error: string | null;
};

export function mcpUrlAllowed(raw: string): { ok: boolean; loopback: boolean; error: string | null } {
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    const loopback = host === "127.0.0.1" || host === "localhost" || host === "::1";
    const metadata = host === "169.254.169.254" || host.endsWith(".internal");
    const privateLan =
      host === "0.0.0.0" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);
    if (metadata || (privateLan && !loopback)) {
      return { ok: false, loopback: false, error: "BLOCKED — NOT AUTHORIZED" };
    }
    if (u.protocol === "https:") {
      return { ok: true, loopback, error: null };
    }
    if (u.protocol === "http:" && loopback) {
      return { ok: true, loopback: true, error: null };
    }
    return { ok: false, loopback: false, error: "BLOCKED — NOT AUTHORIZED" };
  } catch {
    return { ok: false, loopback: false, error: "BLOCKED — ENDPOINT NOT CONFIGURED" };
  }
}
