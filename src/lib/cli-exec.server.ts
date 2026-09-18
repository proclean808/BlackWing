import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { constants as fsConstants } from "node:fs";
import { access } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import {
  type HermesAction,
  type HermesDiscovery,
  argvFor,
  parseHermesVersion,
  parseMcpCatalog,
  stripAnsi,
} from "./cli-core";

const execFileAsync = promisify(execFile);

const BINARY_CANDIDATES = [
  process.env.HERMES_BIN,
  "/usr/local/bin/hermes",
  "/usr/bin/hermes",
  join(homedir(), ".local/bin/hermes"),
  join(homedir(), ".hermes/bin/hermes"),
].filter((p): p is string => Boolean(p));

async function isExecutable(path: string) {
  try {
    await access(path, fsConstants.X_OK);
    return true;
  } catch {
    return false;
  }
}

export async function findHermesBinary(): Promise<string | null> {
  for (const candidate of BINARY_CANDIDATES) {
    if (await isExecutable(candidate)) return candidate;
  }
  return null;
}

export function emptyDiscovery(error: string, action: string): HermesDiscovery {
  return {
    ok: false,
    discovered: false,
    allowed: true,
    action,
    argv: [],
    binary: null,
    version: null,
    stdout: "",
    capabilities: [],
    configuredServers: "",
    ms: 0,
    sha256: "",
    error,
  };
}

export async function execHermesAction(action: HermesAction): Promise<HermesDiscovery> {
  const started = Date.now();
  const binary = await findHermesBinary();
  if (!binary) {
    return emptyDiscovery("BLOCKED — CLI ADAPTER UNAVAILABLE", action);
  }
  const argv = [...argvFor(action)];
  try {
    const { stdout, stderr } = await execFileAsync(binary, argv, {
      timeout: action === "doctor" ? 40000 : 20000,
      maxBuffer: 1_000_000,
      cwd: homedir(),
      env: {
        ...process.env,
        PATH: `${dirname(binary)}:/usr/local/bin:/root/.cargo/bin:${process.env.PATH ?? ""}`,
        HERMES_HOME: process.env.HERMES_HOME ?? join(homedir(), ".hermes"),
        HERMES_ACCEPT_HOOKS: "1",
      },
    });
    const combined = stripAnsi(`${stdout}\n${stderr}`).trim();
    const sha256 = createHash("sha256").update(combined).digest("hex");
    const capabilities = action === "mcp.catalog" || action === "mcp.list" ? parseMcpCatalog(combined) : [];
    const configuredServers =
      action === "mcp.list"
        ? /no mcp servers configured/i.test(combined)
          ? "none configured"
          : capabilities.map((c) => c.name).join(", ") || combined.slice(0, 240)
        : "";
    const version = parseHermesVersion(combined);
    const discovered = combined.length > 0;
    const ok =
      action === "mcp.catalog"
        ? capabilities.length > 0
        : action === "mcp.list"
          ? discovered
          : Boolean(version);
    return {
      ok,
      discovered,
      allowed: true,
      action,
      argv,
      binary,
      version,
      stdout: combined.slice(0, 4000),
      capabilities,
      configuredServers,
      ms: Date.now() - started,
      sha256,
      error: ok
        ? null
        : discovered
          ? "PARTIAL / UNVERIFIED — Hermes answered but the postcondition missed"
          : "BLOCKED — CLI ADAPTER UNAVAILABLE",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "spawn failed";
    const timed = /timed out|ETIMEDOUT|AbortError/i.test(message);
    return {
      ...emptyDiscovery(
        timed ? "BLOCKED — ADAPTER UNREACHABLE (timeout)" : "BLOCKED — CLI ADAPTER UNAVAILABLE",
        action,
      ),
      binary,
      argv,
      ms: Date.now() - started,
    };
  }
}
