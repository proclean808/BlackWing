import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CodeBlock } from "@/components/code-block";
import { Sigil } from "@/components/sigil";
import {
  CONFIG_YAML,
  ENV_FILE,
  INSTALL_UNIX,
  INSTALL_WIN,
  WIRE_CLI,
} from "@/lib/spec";
import { discoverHermesRuntime, type HermesDiscovery } from "@/lib/cli";
import { discoverMcpHttp, type McpHttpDiscovery } from "@/lib/mcp";
import {
  type AdapterConfig,
  DEFAULT_ADAPTERS,
  loadAdapterConfig,
  saveAdapterConfig,
} from "@/lib/runtime";

export const Route = createFileRoute("/settings")({ component: Settings });

function Settings() {
  const [cfg, setCfg] = useState<AdapterConfig>(() => loadAdapterConfig());
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState<"cli" | "mcp" | null>(null);
  const [cli, setCli] = useState<{
    version: HermesDiscovery;
    catalog: HermesDiscovery;
    list: HermesDiscovery;
  } | null>(null);
  const [mcp, setMcp] = useState<McpHttpDiscovery | null>(null);

  function set<K extends keyof AdapterConfig>(key: K, value: AdapterConfig[K]) {
    setCfg((c) => ({ ...c, [key]: value }));
    setSaved(false);
  }

  function persist() {
    saveAdapterConfig(cfg);
    setSaved(true);
  }

  function reset() {
    setCfg(DEFAULT_ADAPTERS);
    saveAdapterConfig(DEFAULT_ADAPTERS);
    setSaved(true);
  }

  async function probeCli() {
    setBusy("cli");
    try {
      const result = await discoverHermesRuntime({ data: {} });
      setCli(result);
    } finally {
      setBusy(null);
    }
  }

  async function probeMcp() {
    setBusy("mcp");
    try {
      const url = cfg.mcpEndpoint.trim() || cfg.hermesEndpoint.trim();
      if (!/^https?:\/\//i.test(url)) {
        setMcp({
          ok: false,
          discovered: false,
          allowed: false,
          url,
          status: null,
          protocol: null,
          tools: [],
          ms: 0,
          sha256: "",
          snippet: "",
          error: "BLOCKED — ENDPOINT NOT CONFIGURED",
        });
        return;
      }
      const result = await discoverMcpHttp({ data: { url } });
      setMcp(result);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="bw settings">
      <header className="bw-top">
        <Link to="/" className="bw-brand">
          <Sigil />
          <div>
            <strong>BlackWing</strong>
            <small>Settings · Adapters</small>
          </div>
        </Link>
        <Link to="/" className="chip">
          Back to conversation
        </Link>
      </header>

      <main className="settings-main">
        <h1>Adapters</h1>
        <p className="lede">
          Endpoints are probed. Nothing is marked connected because a field is filled.
          Secrets do not belong in this form. Hermes CLI on this runtime is discovered
          with allowlisted argv only.
        </p>

        <section className="discover-panel">
          <h2>Runtime discovery</h2>
          <p className="lede">
            Catalog availability is not authorization. Installed MCP servers are listed
            separately from the Nous catalog.
          </p>
          <div className="row">
            <button type="button" className="primary" onClick={() => void probeCli()} disabled={busy !== null}>
              {busy === "cli" ? "Probing Hermes…" : "Discover Hermes CLI"}
            </button>
            <button type="button" className="chip" onClick={() => void probeMcp()} disabled={busy !== null}>
              {busy === "mcp" ? "Probing MCP…" : "Discover MCP HTTP"}
            </button>
          </div>
          {cli ? (
            <article className="op-card">
              <header>
                <span className="mono">hermes</span>
                <b className={`pill ${cli.version.ok ? "ok" : "danger"}`}>
                  {cli.version.ok ? "DISCOVERED" : "BLOCKED"}
                </b>
              </header>
              <p>
                {cli.version.error ??
                  `Binary ${cli.version.binary ?? "—"} · ${cli.version.version ?? "no version token"} · ${cli.version.ms}ms`}
              </p>
              <p>
                MCP catalog:{" "}
                {cli.catalog.ok
                  ? `${cli.catalog.capabilities.length} entries (available ≠ installed)`
                  : (cli.catalog.error ?? "not probed")}
              </p>
              <p>Configured servers: {cli.list.configuredServers || cli.list.stdout.slice(0, 180) || "—"}</p>
              {cli.catalog.capabilities.length > 0 ? (
                <ul className="cap-list">
                  {cli.catalog.capabilities.slice(0, 12).map((c) => (
                    <li key={c.name}>
                      <code>{c.name}</code> {c.status}
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ) : null}
          {mcp ? (
            <article className="op-card">
              <header>
                <span className="mono">mcp http</span>
                <b className={`pill ${mcp.ok ? "ok" : "danger"}`}>{mcp.ok ? "DISCOVERED" : "BLOCKED"}</b>
              </header>
              <p>{mcp.error ?? `${mcp.tools.length} tools · HTTP ${mcp.status ?? "—"} · ${mcp.ms}ms`}</p>
              {mcp.tools.length > 0 ? (
                <ul className="cap-list">
                  {mcp.tools.slice(0, 12).map((t) => (
                    <li key={t.name}>
                      <code>{t.name}</code>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ) : null}
        </section>

        <label>
          Vercel verify URL
          <input
            value={cfg.vercelVerifyUrl}
            onChange={(e) => set("vercelVerifyUrl", e.target.value)}
            placeholder="https://blackwing-gilt.vercel.app/"
          />
        </label>
        <label>
          GitHub repository
          <input
            value={cfg.githubRepo}
            onChange={(e) => set("githubRepo", e.target.value)}
            placeholder="proclean808/BlackWing"
          />
        </label>
        <label>
          Hermes endpoint
          <input
            value={cfg.hermesEndpoint}
            onChange={(e) => set("hermesEndpoint", e.target.value)}
            placeholder="Leave empty to use this runtime's hermes binary"
          />
        </label>
        <label>
          MCP HTTP endpoint
          <input
            value={cfg.mcpEndpoint}
            onChange={(e) => set("mcpEndpoint", e.target.value)}
            placeholder="https://…/mcp — tools/list only"
          />
        </label>
        <label>
          Obsidian MCP server identity
          <input
            value={cfg.obsidianServer}
            onChange={(e) => set("obsidianServer", e.target.value)}
            placeholder="obsidian — only after hermes mcp add"
          />
        </label>
        <label>
          CLI / process endpoint
          <input
            value={cfg.cliEndpoint}
            onChange={(e) => set("cliEndpoint", e.target.value)}
            placeholder="Empty = local://hermes on this runtime"
          />
        </label>
        <label>
          ThreadLocker endpoint
          <input
            value={cfg.threadlockerEndpoint}
            onChange={(e) => set("threadlockerEndpoint", e.target.value)}
            placeholder="Not configured"
          />
        </label>

        <div className="row">
          <button type="button" className="primary" onClick={persist}>
            Save
          </button>
          <button type="button" className="chip" onClick={reset}>
            Reset defaults
          </button>
          {saved ? <span className="ok">Saved locally on this device.</span> : null}
        </div>

        <section id="hermes-docs">
          <h2>Hermes / Obsidian documentation</h2>
          <p>
            Installation is an adapter beneath BlackWing. It is not the product.
            Authoritative source:{" "}
            <a href="https://hermes-agent.nousresearch.com/docs/" target="_blank" rel="noreferrer">
              hermes-agent.nousresearch.com/docs
            </a>
            .
          </p>
          <h3>Official install</h3>
          <CodeBlock filename="install.sh" code={INSTALL_UNIX} />
          <CodeBlock filename="install.ps1" code={INSTALL_WIN} />
          <h3>CLI</h3>
          <CodeBlock filename="hermes-cli" code={WIRE_CLI} />
          <h3>Obsidian MCP pin</h3>
          <CodeBlock filename="config.yaml" code={CONFIG_YAML} />
          <CodeBlock filename=".env" code={ENV_FILE} />
        </section>
      </main>
    </div>
  );
}
