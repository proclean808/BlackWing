import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Mic, Send, Square } from "lucide-react";
import { probeHttp, type ProbeResult } from "@/lib/probe";
import { runHermesAction, type HermesDiscovery } from "@/lib/cli";
import { discoverMcpHttp } from "@/lib/mcp";
import { ListenButton } from "@/components/listen-button";
import { OperationCard } from "@/components/operation-card";
import { Sigil } from "@/components/sigil";
import {
  type AdapterHealth,
  type ChatTurn,
  type Operation,
  type ParsedIntent,
  type Receipt,
  WORK_THREAD,
  defaultAdapters,
  loadAdapterConfig,
  loadJson,
  nid,
  nowIso,
  parseIntent,
  resolveThreadLocker,
  routeLattice,
  saveJson,
  STORAGE_OPS,
  STORAGE_RECEIPTS,
} from "@/lib/runtime";

type Rail = "now" | "team" | "ops" | "approvals" | "evidence" | "threads" | "adapters";

const SUGGEST = [
  "Verify the BlackWing deployment",
  "Inspect the GitHub repo",
  "Discover Hermes CLI",
  "Probe Hermes MCP",
  "Run a CLI command",
];

function pushEvent(op: Operation, state: Operation["state"], note: string): Operation {
  return {
    ...op,
    state,
    events: [...op.events, { at: nowIso(), state, note }],
  };
}

export function BlackWingDeck() {
  const [cfg] = useState(() => loadAdapterConfig());
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [ops, setOps] = useState<Operation[]>(() => loadJson(STORAGE_OPS, []));
  const [receipts, setReceipts] = useState<Receipt[]>(() => loadJson(STORAGE_RECEIPTS, []));
  const [adapters, setAdapters] = useState<AdapterHealth[]>(() => defaultAdapters());
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [rail, setRail] = useState<Rail>("now");
  const recRef = useRef<SpeechRecognition | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const threads = resolveThreadLocker(cfg);

  useEffect(() => {
    saveJson(STORAGE_OPS, ops);
  }, [ops]);
  useEffect(() => {
    saveJson(STORAGE_RECEIPTS, receipts);
  }, [receipts]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [turns, ops, busy]);

  const active = ops[0] ?? null;
  const runtimeLabel = adapters.find((a) => a.id === "vercel")?.health ?? "UNKNOWN";

  const team = useMemo(
    () => adapters.filter((a) => a.health === "DISCOVERED"),
    [adapters],
  );

  function say(role: ChatTurn["role"], text: string, opId?: string) {
    setTurns((t) => [...t, { id: nid("msg"), role, at: nowIso(), text, opId }]);
  }

  function patchAdapter(id: AdapterHealth["id"], patch: Partial<AdapterHealth>) {
    setAdapters((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  async function runProbe(url: string, expect: string): Promise<ProbeResult> {
    return probeHttp({ data: { url, expect } });
  }

  async function handleIntent(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;
    setDraft("");
    setBusy(true);
    say("user", text);

    const parsed = parseIntent(text, cfg);
    const thread = resolveThreadLocker(cfg);
    say(
      "system",
      `ThreadLocker ${thread.status} — ${thread.gate}. ${thread.note} Work Thread ${thread.workThread}.`,
    );

    if (parsed.capability === "unknown" || parsed.capability === "none") {
      say("system", "BLOCKED — CAPABILITY NOT DISCOVERED. Name a Vercel verify, GitHub inspect, Hermes probe, or CLI operation.");
      setBusy(false);
      return;
    }

    const opId = nid("op");
    let op: Operation = {
      id: opId,
      createdAt: nowIso(),
      intent: parsed.text,
      target: parsed.target,
      workThread: WORK_THREAD,
      threadLocks: thread.locks,
      adapter: parsed.adapter,
      capability: parsed.capability,
      risk: "PROHIBITED",
      authorization: "NONE",
      state: "PROPOSED",
      executionId: null,
      resultRef: null,
      verification:
        parsed.target.startsWith("local://")
          ? "independent second Hermes argv"
          : parsed.capability === "mcp.discover"
            ? "independent second MCP tools/list"
            : "independent HTTP GET",
      postcondition: postconditionFor(parsed),
      evidence: [],
      receiptId: null,
      events: [{ at: nowIso(), state: "PROPOSED", note: "Operator intent captured. Model text is not execution." }],
      http: { status: null, url: parsed.target, ms: null },
      blockedGate: null,
    };
    setOps((list) => [op, ...list]);
    say("op", `Proposal ${parsed.capability} via ${parsed.adapter}.`, opId);

    const localRuntime = parsed.target.startsWith("local://");
    const mcpHttp = parsed.capability === "mcp.discover" && /^https?:\/\//i.test(parsed.target);
    const configured = Boolean(parsed.target && !parsed.target.includes("unconfigured"));
    if (!configured) {
      const gate =
        parsed.adapter === "cli"
          ? "BLOCKED — CLI ADAPTER UNAVAILABLE"
          : "BLOCKED — ENDPOINT NOT CONFIGURED";
      op = { ...pushEvent(op, "BLOCKED", gate), blockedGate: gate, risk: "PROHIBITED" };
      setOps((list) => list.map((o) => (o.id === opId ? op : o)));
      say("system", gate);
      setBusy(false);
      return;
    }

    if (localRuntime) {
      const action = hermesActionFor(parsed);
      const discover = await runHermesAction({ data: { action } });
      patchHermes(discover);
      if (!discover.discovered) {
        const gate = discover.error ?? "BLOCKED — CLI ADAPTER UNAVAILABLE";
        op = {
          ...pushEvent(op, "BLOCKED", gate),
          blockedGate: gate,
          http: { status: null, url: discover.binary, ms: discover.ms },
          evidence: discover.sha256 ? [`sha256:${discover.sha256}`] : [],
        };
        setOps((list) => list.map((o) => (o.id === opId ? op : o)));
        say("system", gate);
        setBusy(false);
        return;
      }
      op = pushEvent(
        op,
        "DISCOVERED",
        discover.version
          ? `Hermes ${discover.version} at ${discover.binary} in ${discover.ms}ms.`
          : `Hermes argv ${action} in ${discover.ms}ms.`,
      );
      setOps((list) => list.map((o) => (o.id === opId ? op : o)));
      const lattice = routeLattice({
        adapter: parsed.adapter,
        capability: parsed.capability,
        mutation: parsed.mutation,
        configured: true,
        discovered: true,
        urlAllowed: true,
      });
      op = {
        ...pushEvent(op, "PLANNED", lattice.reason),
        risk: lattice.band,
        authorization: lattice.authorized ? "VALID" : lattice.band === "HIGH" ? "REQUIRED" : "DENIED",
      };
      setOps((list) => list.map((o) => (o.id === opId ? op : o)));
      say("system", `Logic Lattice ${lattice.band}. ${lattice.reason}`);
      if (!lattice.authorized) {
        if (lattice.band === "HIGH") {
          say(
            "system",
            "Approval required. Freeform process argv is not in the allowlist. Discover Hermes CLI or Probe Hermes MCP instead.",
          );
          setBusy(false);
          return;
        }
        const gate = lattice.reason;
        op = { ...pushEvent(op, "BLOCKED", gate), blockedGate: gate, authorization: "DENIED" };
        setOps((list) => list.map((o) => (o.id === opId ? op : o)));
        say("system", gate);
        setBusy(false);
        return;
      }
      await executeHermes(op, action);
      setBusy(false);
      return;
    }

    if (mcpHttp) {
      const discover = await discoverMcpHttp({ data: { url: parsed.target } });
      patchAdapter("mcp", {
        health: discover.discovered ? "DISCOVERED" : "UNREACHABLE",
        lastProbeAt: nowIso(),
        lastProbe: discover.error ?? `${discover.tools.length} tools`,
      });
      if (!discover.discovered) {
        const gate = discover.error ?? "BLOCKED — ADAPTER UNREACHABLE";
        op = {
          ...pushEvent(op, "BLOCKED", gate),
          blockedGate: gate,
          http: { status: discover.status, url: parsed.target, ms: discover.ms },
          evidence: discover.sha256 ? [`sha256:${discover.sha256}`] : [],
        };
        setOps((list) => list.map((o) => (o.id === opId ? op : o)));
        say("system", gate);
        setBusy(false);
        return;
      }
      op = pushEvent(op, "DISCOVERED", `MCP tools/list ${discover.tools.length} tools in ${discover.ms}ms.`);
      setOps((list) => list.map((o) => (o.id === opId ? op : o)));
      const lattice = routeLattice({
        adapter: parsed.adapter,
        capability: parsed.capability,
        mutation: parsed.mutation,
        configured: true,
        discovered: true,
        urlAllowed: discover.allowed,
      });
      op = {
        ...pushEvent(op, "PLANNED", lattice.reason),
        risk: lattice.band,
        authorization: lattice.authorized ? "VALID" : lattice.band === "HIGH" ? "REQUIRED" : "DENIED",
      };
      setOps((list) => list.map((o) => (o.id === opId ? op : o)));
      say("system", `Logic Lattice ${lattice.band}. ${lattice.reason}`);
      if (!lattice.authorized) {
        const gate = lattice.reason;
        op = { ...pushEvent(op, "BLOCKED", gate), blockedGate: gate, authorization: "DENIED" };
        setOps((list) => list.map((o) => (o.id === opId ? op : o)));
        say("system", gate);
        setBusy(false);
        return;
      }
      await executeMcpHttp(op);
      setBusy(false);
      return;
    }

    const expect = parsed.adapter === "github" ? "proclean808/BlackWing" : "BlackWing";
    const discover = await runProbe(parsed.target, expect);
    patchAdapter(parsed.adapter === "github" ? "github" : parsed.adapter === "vercel" ? "vercel" : parsed.adapter, {
      health: discover.discovered ? "DISCOVERED" : "UNREACHABLE",
      lastProbeAt: nowIso(),
      lastProbe: discover.error ?? `HTTP ${discover.status}`,
    });

    if (!discover.discovered) {
      const gate = discover.error ?? "BLOCKED — ADAPTER UNREACHABLE";
      op = {
        ...pushEvent(op, "BLOCKED", gate),
        blockedGate: gate,
        http: { status: discover.status, url: parsed.target, ms: discover.ms },
        evidence: discover.sha256 ? [`sha256:${discover.sha256}`] : [],
      };
      setOps((list) => list.map((o) => (o.id === opId ? op : o)));
      say("system", gate);
      setBusy(false);
      return;
    }

    op = pushEvent(op, "DISCOVERED", `Probe HTTP ${discover.status} in ${discover.ms}ms.`);
    setOps((list) => list.map((o) => (o.id === opId ? op : o)));

    const lattice = routeLattice({
      adapter: parsed.adapter,
      capability: parsed.capability,
      mutation: parsed.mutation,
      configured: true,
      discovered: true,
      urlAllowed: discover.allowed,
    });
    op = {
      ...pushEvent(op, "PLANNED", lattice.reason),
      risk: lattice.band,
      authorization: lattice.authorized ? "VALID" : lattice.band === "HIGH" ? "REQUIRED" : "DENIED",
    };
    setOps((list) => list.map((o) => (o.id === opId ? op : o)));
    say("system", `Logic Lattice ${lattice.band}. ${lattice.reason}`);

    if (!lattice.authorized) {
      if (lattice.band === "HIGH") {
        say("system", "Approval required. Execution will not start from model text.");
        setBusy(false);
        return;
      }
      const gate = lattice.reason;
      op = { ...pushEvent(op, "BLOCKED", gate), blockedGate: gate, authorization: "DENIED" };
      setOps((list) => list.map((o) => (o.id === opId ? op : o)));
      say("system", gate);
      setBusy(false);
      return;
    }

    await executeAuthorized(op, expect);
    setBusy(false);
  }

  function patchHermes(discover: HermesDiscovery) {
    const health = discover.discovered ? "DISCOVERED" : "UNREACHABLE";
    const probe = discover.error ?? (discover.version ? `Hermes ${discover.version}` : discover.stdout.slice(0, 160));
    patchAdapter("cli", { health, lastProbeAt: nowIso(), lastProbe: probe, authorization: "READ" });
    patchAdapter("hermes", { health, lastProbeAt: nowIso(), lastProbe: probe, authorization: "READ" });
    if (discover.action === "mcp.catalog" || discover.action === "mcp.list") {
      const names = discover.capabilities.slice(0, 6).map((c) => c.name);
      patchAdapter("mcp", {
        health: discover.ok ? "DISCOVERED" : discover.discovered ? "UNREACHABLE" : "NOT_CONFIGURED",
        lastProbeAt: nowIso(),
        lastProbe: discover.ok
          ? `${discover.capabilities.length} catalog entries${names.length ? `: ${names.join(", ")}` : ""}`
          : (discover.error ?? "Catalog missed postcondition"),
        authorization: "NONE",
      });
    }
  }

  function hermesActionFor(parsed: ParsedIntent): "version" | "doctor" | "mcp.catalog" | "mcp.list" {
    if (parsed.capability === "mcp.discover") return "mcp.catalog";
    if (/\bdoctor\b/i.test(parsed.text)) return "doctor";
    if (/\bcatalog\b/i.test(parsed.text)) return "mcp.catalog";
    if (/\blist\b/i.test(parsed.text)) return "mcp.list";
    return "version";
  }

  function postconditionFor(parsed: ParsedIntent) {
    if (parsed.adapter === "github") return "GitHub JSON names proclean808/BlackWing";
    if (parsed.capability === "mcp.discover" && parsed.target.startsWith("local://")) {
      return "hermes mcp catalog returned at least one named server";
    }
    if (parsed.capability === "mcp.discover") return "MCP tools/list returned at least one named tool";
    if (parsed.capability === "cli.discover") return "hermes --version printed a version token";
    return "HTTP 200 and page title present";
  }

  async function executeHermes(seed: Operation, action: "version" | "doctor" | "mcp.catalog" | "mcp.list") {
    const executionId = nid("ex");
    let op: Operation = {
      ...pushEvent(seed, "AUTHORIZED", "Grant is allowlisted Hermes argv. Not freeform shell."),
      authorization: "VALID",
      executionId,
    };
    op = pushEvent(op, "EXECUTING", `hermes ${action}`);
    setOps((list) => list.map((o) => (o.id === seed.id ? op : o)));
    const exec = await runHermesAction({ data: { action } });
    const verify = await runHermesAction({ data: { action } });
    patchHermes(verify);
    op = {
      ...op,
      http: { status: null, url: exec.binary, ms: exec.ms },
      resultRef: exec.sha256 ? `sha256:${exec.sha256}` : null,
      evidence: [
        exec.sha256 ? `exec:${exec.sha256}` : "exec:none",
        verify.sha256 ? `verify:${verify.sha256}` : "verify:none",
        exec.version ? `version:${exec.version}` : "version:none",
        action === "mcp.catalog" ? `catalog:${exec.capabilities.length}` : `argv:${action}`,
      ],
    };
    const match = exec.ok && verify.ok && exec.sha256 === verify.sha256;
    if (match) {
      const receipt: Receipt = {
        id: nid("rcpt"),
        opId: op.id,
        at: nowIso(),
        sha256: verify.sha256,
        state: "VERIFIED",
        adapter: op.adapter,
        capability: op.capability,
        httpStatus: null,
        postcondition: op.postcondition,
        verified: true,
        notes: verify.version
          ? `hermes ${verify.version}; ${verify.capabilities.length} catalog entries`
          : verify.stdout.slice(0, 180),
      };
      op = {
        ...pushEvent(op, "VERIFIED", "Independent second Hermes argv matched postcondition."),
        receiptId: receipt.id,
        verification: `second argv ${action} in ${verify.ms}ms`,
      };
      setReceipts((r) => [receipt, ...r]);
      say(
        "system",
        `VERIFIED. Receipt ${receipt.id}. ${verify.version ? `Hermes ${verify.version}. ` : ""}${verify.capabilities.length ? `${verify.capabilities.length} MCP catalog entries.` : ""}`.trim(),
      );
    } else if (exec.discovered && !verify.ok) {
      op = {
        ...pushEvent(op, "PARTIAL", "Execution observed; verification failed the postcondition."),
        blockedGate: "PARTIAL / UNVERIFIED",
        verification: verify.error ?? "verification mismatch",
      };
      say("system", "PARTIAL / UNVERIFIED — execution occurred, postcondition not confirmed.");
    } else {
      const gate = exec.error ?? "FAILED";
      op = { ...pushEvent(op, "FAILED", gate), blockedGate: gate };
      say("system", gate);
    }
    setOps((list) => list.map((o) => (o.id === seed.id ? op : o)));
  }

  async function executeMcpHttp(seed: Operation) {
    const executionId = nid("ex");
    let op: Operation = {
      ...pushEvent(seed, "AUTHORIZED", "Grant is MCP initialize + tools/list. tools/call is not in this slice."),
      authorization: "VALID",
      executionId,
    };
    op = pushEvent(op, "EXECUTING", `MCP tools/list ${op.target}`);
    setOps((list) => list.map((o) => (o.id === seed.id ? op : o)));
    const exec = await discoverMcpHttp({ data: { url: seed.target } });
    const verify = await discoverMcpHttp({ data: { url: seed.target } });
    op = {
      ...op,
      http: { status: exec.status, url: seed.target, ms: exec.ms },
      resultRef: exec.sha256 ? `sha256:${exec.sha256}` : null,
      evidence: [
        exec.sha256 ? `exec:${exec.sha256}` : "exec:none",
        verify.sha256 ? `verify:${verify.sha256}` : "verify:none",
        `tools:${exec.tools.length}/${verify.tools.length}`,
      ],
    };
    const match = exec.ok && verify.ok && exec.sha256 === verify.sha256;
    if (match) {
      const receipt: Receipt = {
        id: nid("rcpt"),
        opId: op.id,
        at: nowIso(),
        sha256: verify.sha256,
        state: "VERIFIED",
        adapter: op.adapter,
        capability: op.capability,
        httpStatus: verify.status,
        postcondition: op.postcondition,
        verified: true,
        notes: verify.snippet,
      };
      op = {
        ...pushEvent(op, "VERIFIED", "Independent second tools/list matched postcondition."),
        receiptId: receipt.id,
        verification: `second tools/list ${verify.status} in ${verify.ms}ms`,
      };
      setReceipts((r) => [receipt, ...r]);
      say("system", `VERIFIED. Receipt ${receipt.id}. ${verify.tools.length} tools.`);
    } else if (exec.discovered && !verify.ok) {
      op = {
        ...pushEvent(op, "PARTIAL", "Execution observed; verification failed the postcondition."),
        blockedGate: "PARTIAL / UNVERIFIED",
        verification: verify.error ?? "verification mismatch",
      };
      say("system", "PARTIAL / UNVERIFIED — execution occurred, postcondition not confirmed.");
    } else {
      const gate = exec.error ?? "FAILED";
      op = { ...pushEvent(op, "FAILED", gate), blockedGate: gate };
      say("system", gate);
    }
    setOps((list) => list.map((o) => (o.id === seed.id ? op : o)));
  }

  async function executeAuthorized(seed: Operation, expect: string) {
    const executionId = nid("ex");
    let op: Operation = {
      ...pushEvent(seed, "AUTHORIZED", "Grant is the allowlisted read probe."),
      authorization: "VALID",
      executionId,
    };
    op = pushEvent(op, "EXECUTING", `GET ${op.target}`);
    setOps((list) => list.map((o) => (o.id === seed.id ? op : o)));

    const exec = await runProbe(op.target, expect);
    const verify = await runProbe(op.target, expect);

    op = {
      ...op,
      http: { status: exec.status, url: op.target, ms: exec.ms },
      resultRef: exec.sha256 ? `sha256:${exec.sha256}` : null,
      evidence: [
        exec.sha256 ? `exec:${exec.sha256}` : "exec:none",
        verify.sha256 ? `verify:${verify.sha256}` : "verify:none",
        `status:${exec.status}/${verify.status}`,
      ],
    };

    const match = exec.ok && verify.ok && exec.status === verify.status;
    if (match) {
      const receipt: Receipt = {
        id: nid("rcpt"),
        opId: op.id,
        at: nowIso(),
        sha256: verify.sha256,
        state: "VERIFIED",
        adapter: op.adapter,
        capability: op.capability,
        httpStatus: verify.status,
        postcondition: op.postcondition,
        verified: true,
        notes: verify.title ? `title=${verify.title}` : verify.snippet,
      };
      op = {
        ...pushEvent(op, "VERIFIED", "Independent second GET matched postcondition."),
        receiptId: receipt.id,
        verification: `second GET ${verify.status} in ${verify.ms}ms`,
      };
      setReceipts((r) => [receipt, ...r]);
      say("system", `VERIFIED. Receipt ${receipt.id}. HTTP ${verify.status}.`);
    } else if (exec.discovered && !verify.ok) {
      op = {
        ...pushEvent(op, "PARTIAL", "Execution observed; verification failed the postcondition."),
        blockedGate: "PARTIAL / UNVERIFIED",
        verification: verify.error ?? "verification mismatch",
      };
      say("system", "PARTIAL / UNVERIFIED — execution occurred, postcondition not confirmed.");
    } else {
      const gate = exec.error ?? "FAILED";
      op = { ...pushEvent(op, "FAILED", gate), blockedGate: gate };
      say("system", gate);
    }
    setOps((list) => list.map((o) => (o.id === seed.id ? op : o)));
  }

  function authorize(id: string) {
    const op = ops.find((o) => o.id === id);
    if (!op || op.authorization !== "REQUIRED") return;
    const gate = "BLOCKED — NOT AUTHORIZED";
    const next = {
      ...pushEvent(op, "BLOCKED", "Freeform process argv is outside the Hermes allowlist (version, doctor, mcp catalog, mcp list)."),
      blockedGate: gate,
      authorization: "DENIED" as const,
    };
    setOps((list) => list.map((o) => (o.id === id ? next : o)));
    say("system", `${gate} — only allowlisted Hermes argv can execute. Discover Hermes CLI or Probe Hermes MCP.`);
  }

  function toggleMic() {
    const SR =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined;
    if (!SR) {
      setVoiceNote("BLOCKED — voice capture is not in this browser. Text still proposes.");
      return;
    }
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onresult = (ev: SpeechRecognitionEvent) => {
      const said = ev.results[0]?.[0]?.transcript ?? "";
      setListening(false);
      if (said) void handleIntent(said);
    };
    rec.onerror = () => {
      setListening(false);
      setVoiceNote("BLOCKED — voice capture failed. Text still proposes.");
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
    setVoiceNote("Voice is a proposal only. It cannot authorize or execute.");
  }

  const latest = ops[0];
  const speakText = latest
    ? `${latest.state}. ${latest.capability}. ${latest.blockedGate ?? latest.receiptId ?? latest.risk}.`
    : "BlackWing is idle. No operation is in flight.";

  return (
    <div className="bw">
      <header className="bw-top">
        <div className="bw-brand">
          <Sigil />
          <div>
            <strong>BlackWing</strong>
            <small>Orbital control surface</small>
          </div>
        </div>
        <div className="bw-meta">
          <span className={`dot ${runtimeLabel === "DISCOVERED" ? "ok" : runtimeLabel === "UNREACHABLE" ? "bad" : ""}`}>
            Runtime {runtimeLabel}
          </span>
          <span className="mono">{WORK_THREAD}</span>
          <span>Operator</span>
          <Link to="/settings" className="chip">
            Settings
          </Link>
        </div>
      </header>

      <div className="bw-grid">
        <main className="bw-chat">
          {turns.length === 0 ? (
            <div className="bw-empty">
              <p className="eyebrow">Work Thread</p>
              <h1>Ask BlackWing to do real work.</h1>
              <p>
                Voice and text propose. Logic Lattice authorizes. Adapters execute.
                Verification is a second probe, not a model claim.
              </p>
              <div className="suggest">
                {SUGGEST.map((s) => (
                  <button key={s} type="button" className="chip" onClick={() => void handleIntent(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="bw-log">
              {turns.map((m) => (
                <li key={m.id} data-role={m.role}>
                  <span>{m.role === "user" ? "You" : m.role === "op" ? "Operation" : "BlackWing"}</span>
                  <p>{m.text}</p>
                </li>
              ))}
              {busy ? (
                <li data-role="system">
                  <span>BlackWing</span>
                  <p className="shimmer">Probing adapter…</p>
                </li>
              ) : null}
              <div ref={endRef} />
            </ol>
          )}

          {active && turns.length > 0 ? (
            <div className="bw-inline">
              <OperationCard op={active} onAuthorize={authorize} />
            </div>
          ) : null}

          <form
            className="bw-composer"
            onSubmit={(e) => {
              e.preventDefault();
              void handleIntent(draft);
            }}
          >
            <button
              type="button"
              className="icon-btn"
              aria-pressed={listening}
              aria-label={listening ? "Stop voice" : "Voice proposal"}
              onClick={toggleMic}
            >
              {listening ? <Square className="size-4" /> : <Mic className="size-4" />}
            </button>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask BlackWing…"
              aria-label="Message"
              disabled={busy}
            />
            <ListenButton text={speakText} label="Speak" />
            <button type="submit" className="primary" disabled={busy || !draft.trim()}>
              <Send className="size-4" />
              Send
            </button>
          </form>
          {voiceNote ? <p className="hint">{voiceNote}</p> : null}
        </main>

        <aside className="bw-rail">
          <nav className="bw-tabs">
            {(
              [
                ["now", "NOW"],
                ["team", "TEAM"],
                ["ops", "OPERATIONS"],
                ["approvals", "APPROVALS"],
                ["evidence", "EVIDENCE"],
                ["threads", "THREADS"],
                ["adapters", "ADAPTERS"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={rail === id ? "on" : ""}
                onClick={() => setRail(id)}
              >
                {label}
              </button>
            ))}
          </nav>

          {rail === "now" ? (
            <section>
              <h2>NOW</h2>
              <p>Objective: wire real Hermes CLI + MCP discovery, then a governed slice with independent verify.</p>
              <p>Work Thread: <code>{WORK_THREAD}</code></p>
              <p>Active: {active ? `${active.capability} · ${active.state}` : "idle"}</p>
              <p>Runtime health is last probe, not a decorative light.</p>
            </section>
          ) : null}

          {rail === "team" ? (
            <section>
              <h2>TEAM</h2>
              {team.length === 0 ? (
                <p>No adapter has passed discovery in this session.</p>
              ) : (
                <ul>
                  {team.map((a) => (
                    <li key={a.id}>
                      <b>{a.label}</b> · {a.lastProbe}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          {rail === "ops" ? (
            <section>
              <h2>OPERATIONS</h2>
              {ops.length === 0 ? <p>None.</p> : ops.slice(0, 8).map((o) => (
                <p key={o.id}>
                  <code>{o.state}</code> {o.capability}
                </p>
              ))}
            </section>
          ) : null}

          {rail === "approvals" ? (
            <section>
              <h2>APPROVALS</h2>
              {ops.filter((o) => o.authorization === "REQUIRED").length === 0 ? (
                <p>No grants waiting. LOW read probes auto-authorize after discovery.</p>
              ) : (
                ops
                  .filter((o) => o.authorization === "REQUIRED")
                  .map((o) => <OperationCard key={o.id} op={o} onAuthorize={authorize} />)
              )}
            </section>
          ) : null}

          {rail === "evidence" ? (
            <section>
              <h2>EVIDENCE</h2>
              {receipts.length === 0 ? (
                <p>No receipts. Success is not displayed until a second probe confirms the postcondition.</p>
              ) : (
                receipts.map((r) => (
                  <article key={r.id} className="receipt">
                    <b className="mono">{r.id}</b>
                    <p>{r.state} · HTTP {r.httpStatus ?? "—"}</p>
                    <p className="mono">{r.sha256.slice(0, 16)}…</p>
                    <p>{r.notes}</p>
                  </article>
                ))
              )}
            </section>
          ) : null}

          {rail === "threads" ? (
            <section>
              <h2>THREADS</h2>
              <p>{threads.status} — {threads.gate}</p>
              <p>{threads.note}</p>
              <p>SerpenTine → ThreadLocker is specified. It is not simulated here.</p>
            </section>
          ) : null}

          {rail === "adapters" ? (
            <section>
              <h2>ADAPTERS</h2>
              <ul className="adapter-list">
                {adapters.map((a) => (
                  <li key={a.id}>
                    <div>
                      <b>{a.label}</b>
                      <small>{a.role}</small>
                    </div>
                    <span className={`pill ${a.health === "DISCOVERED" ? "ok" : a.health === "UNREACHABLE" ? "danger" : ""}`}>
                      {a.health}
                    </span>
                    <p>{a.lastProbe}</p>
                  </li>
                ))}
              </ul>
              <Link to="/settings" className="chip">
                Configure endpoints
              </Link>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    SpeechRecognition?: { new (): SpeechRecognition };
    webkitSpeechRecognition?: { new (): SpeechRecognition };
  }
  interface SpeechRecognition extends EventTarget {
    lang: string;
    interimResults: boolean;
    start(): void;
    stop(): void;
    onresult: ((ev: SpeechRecognitionEvent) => void) | null;
    onerror: (() => void) | null;
    onend: (() => void) | null;
  }
  interface SpeechRecognitionEvent {
    results: { [index: number]: { [index: number]: { transcript: string } } };
  }
}
