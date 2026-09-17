import { useState } from "react";
import { Play } from "lucide-react";
import { REQUEST_NODES, STATE_NODES, TRACE_NOTES } from "@/lib/spec";
import { useVault } from "@/components/vault-provider";

type View = "request" | "state";

export function Architecture() {
  const [view, setView] = useState<View>("request");
  const vault = useVault();
  const lit = vault.hops.at(-1) ?? null;
  const nodes = view === "state" ? STATE_NODES : REQUEST_NODES;

  async function play() {
    if (vault.busy) return;
    await vault.run(
      {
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
      },
      ["G", "H", "M", "O", "V"],
    );
  }

  return (
    <section id="architecture" data-title="architecture grok hermes mcp obsidian vault hops">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2>Architecture</h2>
        <button type="button" className="primary" disabled={vault.busy} onClick={() => void play()}>
          <Play className="size-3.5" />
          {vault.busy ? "Tracing" : "Trace a real get_note"}
        </button>
      </div>
      <p className="section-intro">
        {view === "state" ? TRACE_NOTES.state : TRACE_NOTES.request}
      </p>
      <div className="life">
        <button
          type="button"
          className={view === "request" ? "life-chip on" : "life-chip"}
          onClick={() => setView("request")}
        >
          Request path
        </button>
        <button
          type="button"
          className={view === "state" ? "life-chip on" : "life-chip"}
          onClick={() => setView("state")}
        >
          State ownership
        </button>
      </div>
      <div className="arch mt-4">
        {nodes.map((node, i) => (
          <div key={node.id}>
            <div className={lit === node.id ? "node lit" : "node"}>
              <div className="n">{node.id}</div>
              <div>
                <b>{node.title}</b>
                <small>{node.body}</small>
              </div>
              <code>{node.code}</code>
            </div>
            {i < nodes.length - 1 ? <div className="connector" /> : null}
          </div>
        ))}
      </div>
      <div className="hops mt-4">
        {["G", "H", "M", "O", "V"].map((id) => (
          <div key={id} className={vault.hops.includes(id) ? "hop on" : "hop"}>
            {id}
          </div>
        ))}
      </div>
    </section>
  );
}
