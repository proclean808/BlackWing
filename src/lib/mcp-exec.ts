import { createHash } from "node:crypto";
import { type McpHttpDiscovery, type McpTool, mcpUrlAllowed } from "./mcp-core";

function empty(url: string, error: string, allowed = false): McpHttpDiscovery {
  return {
    ok: false,
    discovered: false,
    allowed,
    url,
    status: null,
    protocol: null,
    tools: [],
    ms: 0,
    sha256: "",
    snippet: "",
    error,
  };
}

function parseRpcBody(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return JSON.parse(trimmed);
  }
  const dataLines = trimmed
    .split(/\r?\n/)
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim())
    .filter(Boolean);
  if (dataLines.length) {
    return JSON.parse(dataLines[dataLines.length - 1] ?? "null");
  }
  return null;
}

type RpcResult = {
  status: number;
  session: string | null;
  protocol: string | null;
  result: Record<string, unknown> | null;
  error: string | null;
  raw: string;
};

async function rpc(
  url: string,
  method: string,
  params: unknown,
  session: string | null,
  id: number,
): Promise<RpcResult> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (session) headers["mcp-session-id"] = session;
  const res = await fetch(url, {
    method: "POST",
    headers,
    redirect: "manual",
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
    signal: AbortSignal.timeout(12000),
  });
  const raw = await res.text();
  const sid = res.headers.get("mcp-session-id");
  if (res.status >= 300 && res.status < 400) {
    return {
      status: res.status,
      session: sid,
      protocol: null,
      result: null,
      error: `BLOCKED — ADAPTER UNREACHABLE (${res.status})`,
      raw,
    };
  }
  let parsed: unknown = null;
  try {
    parsed = parseRpcBody(raw);
  } catch {
    parsed = null;
  }
  const obj = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  const rpcErr = obj && typeof obj.error === "object" && obj.error ? (obj.error as { message?: string }) : null;
  const result = obj && typeof obj.result === "object" && obj.result ? (obj.result as Record<string, unknown>) : null;
  return {
    status: res.status,
    session: sid,
    protocol: typeof result?.protocolVersion === "string" ? result.protocolVersion : null,
    result,
    error: rpcErr?.message ? `BLOCKED — ADAPTER UNREACHABLE (${rpcErr.message})` : null,
    raw,
  };
}

export async function execMcpHttpDiscover(url: string): Promise<McpHttpDiscovery> {
  const started = Date.now();
  const trimmed = url.trim();
  if (!trimmed) return empty("", "BLOCKED — ENDPOINT NOT CONFIGURED");
  const gate = mcpUrlAllowed(trimmed);
  if (!gate.ok) return empty(trimmed, gate.error ?? "BLOCKED — NOT AUTHORIZED");

  try {
    const init = await rpc(
      trimmed,
      "initialize",
      {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "BlackWing", version: "1.0.0" },
      },
      null,
      1,
    );
    if (init.error || !init.result) {
      const sha256 = createHash("sha256").update(init.raw).digest("hex");
      return {
        ok: false,
        discovered: init.status >= 200 && init.status < 400,
        allowed: true,
        url: trimmed,
        status: init.status,
        protocol: init.protocol,
        tools: [],
        ms: Date.now() - started,
        sha256,
        snippet: init.raw.replace(/\s+/g, " ").slice(0, 280),
        error: init.error ?? `BLOCKED — ADAPTER UNREACHABLE (${init.status})`,
      };
    }

    await rpc(trimmed, "notifications/initialized", {}, init.session, 2).catch(() => null);
    const listed = await rpc(trimmed, "tools/list", {}, init.session, 3);
    const toolsRaw = listed.result && Array.isArray(listed.result.tools) ? listed.result.tools : [];
    const tools: McpTool[] = toolsRaw
      .map((t) => {
        const row = t as { name?: string; description?: string };
        return { name: String(row.name ?? ""), description: String(row.description ?? "") };
      })
      .filter((t) => t.name);
    const blob = JSON.stringify({ protocol: init.protocol, tools: tools.map((t) => t.name) });
    const sha256 = createHash("sha256").update(blob).digest("hex");
    return {
      ok: tools.length > 0,
      discovered: true,
      allowed: true,
      url: trimmed,
      status: listed.status,
      protocol: init.protocol,
      tools,
      ms: Date.now() - started,
      sha256,
      snippet: tools
        .slice(0, 8)
        .map((t) => t.name)
        .join(", "),
      error: tools.length ? null : "BLOCKED — CAPABILITY NOT DISCOVERED",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "fetch failed";
    const timed = /timeout|AbortError/i.test(message);
    return {
      ...empty(trimmed, timed ? "BLOCKED — ADAPTER UNREACHABLE (timeout)" : "BLOCKED — ADAPTER UNREACHABLE", true),
      ms: Date.now() - started,
    };
  }
}
