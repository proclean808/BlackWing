import { useMemo, useState } from "react";
import { TOOLS, WRITE_PATHS, listTree, type DispatchInput, type ToolName } from "@/lib/vault";
import { useVault } from "@/components/vault-provider";

const DEFAULT: DispatchInput = {
  tool: "obsidian_get_note",
  path: "Projects/Hermes-MCP.md",
  content: "",
  query: "",
  section: "",
  overwrite: false,
  find: "",
  tag: "",
  field: "",
  value: "",
  format: "raw",
};

export function Playground() {
  const vault = useVault();
  const [form, setForm] = useState<DispatchInput>(DEFAULT);
  const tree = useMemo(() => listTree(vault.notes), [vault.notes]);
  const tool = TOOLS.find((t) => t.name === form.tool);
  const included = tool?.included ?? true;

  function set<K extends keyof DispatchInput>(key: K, value: DispatchInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onDispatch() {
    await vault.run(form);
  }

  return (
    <section
      id="sandbox"
      data-title="sandbox vault playground dispatch evidence ledger write paths"
    >
      <h2>Vault rehearsal</h2>
      <p className="section-intro">
        A rehearsal of the donor MCP tools against a sample vault in this browser.
        It is not your Obsidian. Writes are scoped to{" "}
        <code>{WRITE_PATHS.join(", ")}</code>. Daily/ is readable and must reject
        mutation. Delete and command execution stay excluded.
      </p>
      <div className="sandbox">
        <div className="sandbox-col">
          <div className="sandbox-hd">Vault tree</div>
          <div className="tree">
            {tree.map(([folder, notes]) => (
              <div key={folder || "root"}>
                <div className="folder">
                  {folder || "/"}
                  {folder && !WRITE_PATHS.includes(`${folder}/`) ? (
                    <span className="locked">read-only</span>
                  ) : null}
                </div>
                {notes.map((note) => (
                  <button
                    key={note.path}
                    type="button"
                    className={form.path === note.path ? "note-btn on" : "note-btn"}
                    onClick={() => set("path", note.path)}
                  >
                    {note.path.split("/").slice(1).join("/") || note.path}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="sandbox-col">
          <div className="sandbox-hd">
            Dispatch
            <span className="ml-auto font-mono normal-case tracking-normal text-accent">
              mcp_obsidian_{form.tool}
            </span>
          </div>
          <div className="hops">
            {["G", "H", "M", "O", "V"].map((id) => (
              <div key={id} className={vault.hops.includes(id) ? "hop on" : "hop"}>
                {id}
              </div>
            ))}
          </div>
          <div className="form">
            <label className="field">
              <span>Tool</span>
              <select
                value={form.tool}
                onChange={(e) => set("tool", e.target.value as ToolName)}
              >
                {TOOLS.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name}
                    {t.included ? "" : " (excluded)"}
                  </option>
                ))}
              </select>
            </label>
            {form.tool === "obsidian_search_notes" ? (
              <label className="field">
                <span>Query</span>
                <input
                  value={form.query}
                  onChange={(e) => set("query", e.target.value)}
                  placeholder="MCP"
                />
              </label>
            ) : form.tool !== "obsidian_list_tags" ? (
              <label className="field">
                <span>Path</span>
                <input
                  value={form.path}
                  onChange={(e) => set("path", e.target.value)}
                  placeholder="Projects/Note.md"
                />
              </label>
            ) : null}
            {form.tool === "obsidian_get_note" ? (
              <label className="field">
                <span>Format</span>
                <select
                  value={form.format}
                  onChange={(e) =>
                    set("format", e.target.value as DispatchInput["format"])
                  }
                >
                  <option value="raw">raw</option>
                  <option value="full">full</option>
                  <option value="map">document map</option>
                </select>
              </label>
            ) : null}
            {form.tool === "obsidian_patch_note" ? (
              <label className="field">
                <span>Section heading</span>
                <input
                  value={form.section}
                  onChange={(e) => set("section", e.target.value)}
                  placeholder="Contract"
                />
              </label>
            ) : null}
            {form.tool === "obsidian_replace_in_note" ? (
              <label className="field">
                <span>Find</span>
                <input
                  value={form.find}
                  onChange={(e) => set("find", e.target.value)}
                />
              </label>
            ) : null}
            {form.tool === "obsidian_manage_tags" ? (
              <label className="field">
                <span>Tag</span>
                <input
                  value={form.tag}
                  onChange={(e) => set("tag", e.target.value)}
                  placeholder="integration"
                />
              </label>
            ) : null}
            {form.tool === "obsidian_manage_frontmatter" ? (
              <div className="row">
                <label className="field flex-1">
                  <span>Field</span>
                  <input
                    value={form.field}
                    onChange={(e) => set("field", e.target.value)}
                    placeholder="status"
                  />
                </label>
                <label className="field flex-1">
                  <span>Value</span>
                  <input
                    value={form.value}
                    onChange={(e) => set("value", e.target.value)}
                    placeholder="canonical"
                  />
                </label>
              </div>
            ) : null}
            {[
              "obsidian_write_note",
              "obsidian_append_to_note",
              "obsidian_patch_note",
              "obsidian_replace_in_note",
            ].includes(form.tool) ? (
              <label className="field">
                <span>Content</span>
                <textarea
                  value={form.content}
                  onChange={(e) => set("content", e.target.value)}
                  placeholder="Markdown body"
                />
              </label>
            ) : null}
            {form.tool === "obsidian_write_note" ? (
              <label className="row text-sm text-muted">
                <input
                  type="checkbox"
                  checked={form.overwrite}
                  onChange={(e) => set("overwrite", e.target.checked)}
                />
                overwrite existing (off by default)
              </label>
            ) : null}
            <div className="row">
              <button
                type="button"
                className="primary"
                disabled={vault.busy}
                onClick={onDispatch}
              >
                {vault.busy ? "Dispatching" : included ? "Dispatch tool" : "Prove exclusion"}
              </button>
              <button type="button" className="ghost" onClick={vault.reset}>
                Reset vault
              </button>
            </div>
          </div>
          {vault.last ? (
            <pre className={vault.last.ok ? "result" : "result bad"}>
              {JSON.stringify(
                vault.last.ok
                  ? { status: vault.last.status, data: vault.last.data }
                  : { status: vault.last.status, error: vault.last.error },
                null,
                2,
              )}
            </pre>
          ) : null}
        </div>
      </div>
      <div className="ledger">
        <div className="sandbox-hd">Evidence ledger</div>
        {vault.ledger.length === 0 ? (
          <div className="ledger-row">
            <span>—</span>
            <span>No receipts yet. Dispatch a tool or replay architecture.</span>
            <span />
          </div>
        ) : (
          vault.ledger.map((row) => (
            <div key={row.id} className="ledger-row">
              <span className="font-mono">{row.at}</span>
              <span>
                <code>{row.tool}</code>
                {row.path ? ` · ${row.path}` : ""}
                {" · "}
                {row.summary}
              </span>
              <span className={row.ok ? "ok-pill" : "bad-pill"}>
                {row.ok ? "ok" : "reject"}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
