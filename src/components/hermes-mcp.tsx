import { CodeBlock } from "@/components/code-block";
import {
  IMPORT_CLAUDE,
  IMPORT_CMD,
  IMPORT_CODEX,
  MCP_HTTP_YAML,
  REGISTER_TABLE,
} from "@/lib/spec";

export function HermesMcpSection() {
  const ns = "mcp_<server>_<tool>";
  const tokenPath = "~/.hermes/mcp-tokens/<server>.json";
  return (
    <section
      id="mcp"
      data-title="hermes mcp catalog import-agent claude-code codex mcpServers namespacing"
    >
      <h2>Catalog + import</h2>
      <p className="section-intro">
        Official Hermes MCP: a Nous-reviewed catalog, stdio and HTTP in one
        config, OAuth 2.1 for hosted servers, and <code>{ns}</code> namespacing.
        Coming from Claude Code, <code>mcpServers</code> in{" "}
        <code>~/.claude.json</code> maps to <code>mcp_servers</code>. Credentials
        are never imported.
      </p>
      <CodeBlock filename="hermes mcp / hermes import-agent" code={IMPORT_CMD} />
      <div className="audit">
        <div className="card">
          <div className="k">Catalog</div>
          <h3>Nous-approved only</h3>
          <p>
            <code>hermes mcp</code> installs from <code>optional-mcps/</code>. No
            community tier — entries arrive by PR merge. Probe lists tools;
            include filters are written to config. GitHub is not in the catalog;
            use bundled <code>gh</code> skills.
          </p>
          <span className="tag real">UPSTREAM · REAL</span>
        </div>
        <div className="card">
          <div className="k">Registration</div>
          <h3>Prefix, then filter</h3>
          <p>
            Tools register as <code>{ns}</code>. Include wins over exclude;
            globs are case-sensitive fnmatch. Unicode TAG smuggling
            (U+E0000–U+E007F) is stripped from results. Resource and prompt
            wrappers appear only when the server actually supports them.
          </p>
          <span className="tag adapter">DONOR MCP · REAL</span>
        </div>
      </div>
      <table className="matrix">
        <thead>
          <tr>
            <th>Server</th>
            <th>MCP tool</th>
            <th>Registered name</th>
          </tr>
        </thead>
        <tbody>
          {REGISTER_TABLE.map(([a, b, c]) => (
            <tr key={c}>
              <td>
                <code>{a}</code>
              </td>
              <td>
                <code>{b}</code>
              </td>
              <td>
                <code>{c}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="section-intro">
        <code>mcp_github_create_issue</code> is the official namespacing
        example. GitHub itself is not a catalog entry — hosted GitHub MCP
        rejects dynamic client registration, so Hermes uses bundled{" "}
        <code>github/*</code> skills with the <code>gh</code> CLI instead.
      </p>
      <h3 className="mt-8">HTTP attach (plugin already open)</h3>
      <p className="section-intro">
        If you would rather hit the Local REST API MCP endpoint directly, use{" "}
        <code>url</code> plus a bearer header. Obsidian must be running. Hosted
        MCP servers use <code>auth: oauth</code> instead — different path, not
        this vault adapter. Tokens for OAuth servers land in{" "}
        <code>{tokenPath}</code> (mode 0600).
      </p>
      <CodeBlock filename="~/.hermes/config.yaml · HTTP vault adapter" code={MCP_HTTP_YAML} />
      <h3 className="mt-8">Claude Code → Hermes</h3>
      <table className="matrix">
        <thead>
          <tr>
            <th>Claude Code</th>
            <th>Hermes</th>
          </tr>
        </thead>
        <tbody>
          {IMPORT_CLAUDE.map(([a, b]) => (
            <tr key={a}>
              <td>{a}</td>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3 className="mt-8">Codex CLI → Hermes</h3>
      <table className="matrix">
        <thead>
          <tr>
            <th>Codex CLI</th>
            <th>Hermes</th>
          </tr>
        </thead>
        <tbody>
          {IMPORT_CODEX.map(([a, b]) => (
            <tr key={a}>
              <td>{a}</td>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="warn mt-4">
        <b>Never imported</b>
        <p>
          <code>~/.claude/.credentials.json</code> and{" "}
          <code>~/.codex/auth.json</code> are not read. MCP env/headers that look
          like secrets (<code>*_TOKEN</code>, <code>*_API_KEY</code>,{" "}
          <code>Authorization</code>) are stripped and listed so you re-add them
          in <code>~/.hermes/.env</code>. Non-Bash Claude rules (
          <code>Read(...)</code>, <code>WebFetch</code>) are reported as unmapped.
          Slash commands are skipped — convert them into skills. Preview first;{" "}
          <code>--dry-run</code> never touches disk.
        </p>
      </div>
    </section>
  );
}
