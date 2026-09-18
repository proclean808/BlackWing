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
          Secrets do not belong in this form.
        </p>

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
            placeholder="Not configured"
          />
        </label>
        <label>
          MCP endpoint / transport
          <input
            value={cfg.mcpEndpoint}
            onChange={(e) => set("mcpEndpoint", e.target.value)}
            placeholder="Not configured"
          />
        </label>
        <label>
          Obsidian MCP server identity
          <input
            value={cfg.obsidianServer}
            onChange={(e) => set("obsidianServer", e.target.value)}
            placeholder="obsidian"
          />
        </label>
        <label>
          CLI / process endpoint
          <input
            value={cfg.cliEndpoint}
            onChange={(e) => set("cliEndpoint", e.target.value)}
            placeholder="Not configured — CLI stays BLOCKED"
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
