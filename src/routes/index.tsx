import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Menu, Search } from "lucide-react";
import {
  APP_NAME,
  APP_TAGLINE,
  AUDIT,
  BOUNDARIES,
  BRIEFING,
  CONFIG_YAML,
  CRUMB,
  ENV_FILE,
  FOOTER,
  INSTALL_UNIX,
  INSTALL_WIN,
  NAV,
  SECTION_SEARCH,
  SECURITY,
  SOURCES,
  STEPS,
  TOC,
  TOOL_GROUPS,
  VERIFIED_DATE,
  WIRE_CLI,
} from "@/lib/spec";
import { Architecture } from "@/components/architecture";
import { CodeBlock } from "@/components/code-block";
import { HermesMcpSection } from "@/components/hermes-mcp";
import { ListenButton } from "@/components/listen-button";
import { Playground } from "@/components/playground";
import { Sigil } from "@/components/sigil";
import { VaultProvider } from "@/components/vault-provider";
import { Verification } from "@/components/verification";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <VaultProvider>
      <SpecShell />
    </VaultProvider>
  );
}

function SpecShell() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("identity");
  const [open, setOpen] = useState(false);
  const q = query.trim().toLowerCase();

  const visible = useMemo(() => {
    if (!q) return null;
    const ids = Object.keys(SECTION_SEARCH);
    return new Set(
      ids.filter((id) => {
        const blob = `${SECTION_SEARCH[id]} ${id}`.toLowerCase();
        return blob.includes(q);
      }),
    );
  }, [q]);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("section[id]")];
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit?.target.id) setActive(hit.target.id);
      },
      { rootMargin: "-22% 0px -68% 0px" },
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  function hide(id: string) {
    return Boolean(visible && !visible.has(id));
  }

  function closeNav() {
    setOpen(false);
  }

  return (
    <div className="app">
      <aside className={open ? "side open" : "side"} id="side">
        <div className="brand">
          <div className="sigil">
            <Sigil />
          </div>
          <div>
            <strong>{APP_NAME}</strong>
            <small>{APP_TAGLINE}</small>
          </div>
        </div>
        <div className="search-wrap relative">
          <Search className="search-icon size-4" />
          <input
            className="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search sections"
            placeholder="Filter this build…"
          />
        </div>
        <nav className="nav">
          {NAV.map((group) => (
            <div key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={active === item.href.slice(1) ? "active" : ""}
                  onClick={closeNav}
                >
                  {item.label}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <span className="verified">SOURCE-VERIFIED</span>
          <span>{VERIFIED_DATE}</span>
        </div>
      </aside>
      <div
        className={open ? "overlay show" : "overlay"}
        onClick={closeNav}
        aria-hidden="true"
      />
      <div className="main">
        <header className="top">
          <button
            type="button"
            className="menu"
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </button>
          <div className="crumb">
            {CRUMB.split(" / ").map((part, i) =>
              i === 0 ? (
                <span key={part}>{part}</span>
              ) : (
                <span key={part}>
                  {" "}
                  / {i === CRUMB.split(" / ").length - 1 ? <b>{part}</b> : part}
                </span>
              ),
            )}
          </div>
          <div className="top-actions">
            <ListenButton text={BRIEFING} label="Listen" className="chip hide-sm" />
            <a className="chip" href="#install">
              Copy install
            </a>
            <a
              className="chip optional"
              href="https://github.com/NousResearch/hermes-agent"
              target="_blank"
              rel="noreferrer"
            >
              Hermes source
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </header>
        <div className="layout">
          <main className="content">
            <section
              className={cn("hero", hide("identity") && "hidden", q && !hide("identity") && "section-hit")}
              id="identity"
              data-title={SECTION_SEARCH.identity}
            >
              <div className="eyebrow">Official CLI · your vault · MCP</div>
              <h1>
                Install Hermes.
                <br />
                <em>Attach your Obsidian.</em>
              </h1>
              <p className="lede">
                One official installer. Grok hangs on <code>xai-oauth</code>. Your
                notes stay in your vault. Hermes talks to them through MCP. This
                page is the hookup and a rehearsal of the tools — it does not
                connect to your machine.
              </p>
              <div className="truth">
                <div className="truth-icon">=</div>
                <div>
                  <b>What this is</b>
                  <p>
                    A working map of the real seats: Hermes Agent, Grok, the
                    Local REST API plugin, and cyanheads Obsidian MCP. This
                    browser is the hookup guide. Your CLI and vault stay on
                    your machine.
                  </p>
                </div>
              </div>
            </section>

            <section
              id="audit"
              data-title={SECTION_SEARCH.audit}
              className={cn(hide("audit") && "hidden", q && !hide("audit") && "section-hit")}
            >
              <h2>Seats that actually exist</h2>
              <p className="section-intro">
                Four real pieces. Optional models stay optional. Invented
                sidecars are gone.
              </p>
              <div className="audit">
                {AUDIT.map((card) => (
                  <div className="card" key={card.title}>
                    <div className="k">{card.kind}</div>
                    <h3>{card.title}</h3>
                    <p>{card.body}</p>
                    <span className={`tag ${card.tone}`}>{card.tag}</span>
                  </div>
                ))}
              </div>
            </section>

            <section
              id="install"
              data-title={SECTION_SEARCH.install}
              className={cn(hide("install") && "hidden", q && !hide("install") && "section-hit")}
            >
              <h2>Install Hermes</h2>
              <p className="section-intro">
                Official Nous installer. The npm package named{" "}
                <code>hermes-agent</code> is not this product.
              </p>
              <CodeBlock filename="macOS / Linux" code={INSTALL_UNIX} />
              <CodeBlock filename="Windows PowerShell" code={INSTALL_WIN} />
            </section>

            <section
              id="obsidian"
              data-title={SECTION_SEARCH.obsidian}
              className={cn(hide("obsidian") && "hidden", q && !hide("obsidian") && "section-hit")}
            >
              <h2>Your vault</h2>
              <p className="section-intro">
                Bring the vault you already use. Hermes does not create one, and
                this site cannot open it.
              </p>
              <div className="steps">
                <div className="step">
                  <div>
                    <h3>1. Local REST API</h3>
                    <p>
                      In Obsidian: Community plugins → Local REST API
                      (coddingtonbear). Enable it on the vault you care about.
                    </p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h3>2. Copy the key</h3>
                    <p>
                      Generate the API key in plugin settings. Leave the bind on
                      the loopback default. Obsidian must stay open while Hermes
                      uses the adapter.
                    </p>
                  </div>
                </div>
                <div className="step">
                  <div>
                    <h3>3. Secret env only</h3>
                    <p>
                      Put the key in <code>~/.hermes/.env</code>. Never in a
                      note, never in git, never in this page.
                    </p>
                  </div>
                </div>
              </div>
              <CodeBlock filename="~/.hermes/.env" code={ENV_FILE} />
            </section>

            <section
              id="configuration"
              data-title={SECTION_SEARCH.configuration}
              className={cn(hide("configuration") && "hidden", q && !hide("configuration") && "section-hit")}
            >
              <h2>MCP configuration</h2>
              <p className="section-intro">
                Hermes reads <code>~/.hermes/config.yaml</code>. This pins the
                inspected stdio adapter and a write-scoped include list.
              </p>
              <CodeBlock filename="~/.hermes/config.yaml" code={CONFIG_YAML} />
              <div className="warn">
                <b>Credential boundary</b>
                <p>
                  <code>OBSIDIAN_API_KEY</code> is expanded from Hermes secrets.
                  Path-scope writes to Projects/ and Inbox/. Command execution
                  stays off.
                </p>
              </div>
            </section>

            <section
              id="cli"
              data-title={SECTION_SEARCH.cli}
              className={cn(hide("cli") && "hidden", q && !hide("cli") && "section-hit")}
            >
              <h2>CLI after install</h2>
              <p className="section-intro">
                These commands run on the machine where Hermes is installed — not
                in this browser.
              </p>
              <CodeBlock filename="hermes CLI" code={WIRE_CLI} />
            </section>

            <section
              id="tools"
              data-title={SECTION_SEARCH.tools}
              className={cn(hide("tools") && "hidden", q && !hide("tools") && "section-hit")}
            >
              <h2>Donor MCP surface</h2>
              <p className="section-intro">
                Hermes prefixes discovered tools. Named <code>obsidian</code>,{" "}
                <code>obsidian_get_note</code> becomes{" "}
                <code>mcp_obsidian_obsidian_get_note</code>.
              </p>
              <div className="audit">
                {TOOL_GROUPS.map((card) => (
                  <div className="card" key={card.kind}>
                    <div className="k">{card.kind}</div>
                    <h3>{card.title}</h3>
                    <p>
                      <code>{card.body}</code>
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <div className={cn(hide("mcp") && "hidden")}>
              <HermesMcpSection />
            </div>
            <div className={cn(hide("architecture") && "hidden")}>
              <Architecture />
            </div>

            <section
              id="boundaries"
              data-title={SECTION_SEARCH.boundaries}
              className={cn(hide("boundaries") && "hidden", q && !hide("boundaries") && "section-hit")}
            >
              <h2>System boundaries</h2>
              <p className="section-intro">
                Conversation, agent memory, and vault notes are three systems.
                MCP is the only bridge.
              </p>
              <table className="matrix">
                <thead>
                  <tr>
                    <th>Concern</th>
                    <th>System of record</th>
                    <th>Correct interface</th>
                  </tr>
                </thead>
                <tbody>
                  {BOUNDARIES.map(([a, b, c]) => (
                    <tr key={a}>
                      <td>{a}</td>
                      <td>{b}</td>
                      <td>{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <div className={cn(hide("sandbox") && "hidden")}>
              <Playground />
            </div>

            <section
              id="flow"
              data-title={SECTION_SEARCH.flow}
              className={cn(hide("flow") && "hidden", q && !hide("flow") && "section-hit")}
            >
              <h2>Operating flow</h2>
              <p className="section-intro">
                Install, authenticate, attach, then chat. The model only chooses
                tools after the catalog is real.
              </p>
              <div className="steps">
                {STEPS.map((step) => (
                  <div className="step" key={step.title}>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section
              id="security"
              data-title={SECTION_SEARCH.security}
              className={cn(hide("security") && "hidden", q && !hide("security") && "section-hit")}
            >
              <h2>Security profile</h2>
              <p className="section-intro">
                Local-first, not trust-free. Tool output can enter the model
                context. Vault writes change durable knowledge.
              </p>
              <table className="matrix">
                <thead>
                  <tr>
                    <th>Risk</th>
                    <th>Control</th>
                  </tr>
                </thead>
                <tbody>
                  {SECURITY.map(([a, b]) => (
                    <tr key={a}>
                      <td>{a}</td>
                      <td>{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <div className={cn(hide("verification") && "hidden")}>
              <Verification />
            </div>

            <section
              id="sources"
              data-title={SECTION_SEARCH.sources}
              className={cn(hide("sources") && "hidden", q && !hide("sources") && "section-hit")}
            >
              <h2>Primary sources</h2>
              <p className="section-intro">
                Upstream repositories and project documentation only.
              </p>
              <div className="source-list">
                {SOURCES.map((s) => (
                  <a
                    key={s.href}
                    className="source"
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div>
                      <b>{s.title}</b>
                      <span>{s.body}</span>
                    </div>
                    <ArrowUpRight className="source-arrow size-4" />
                  </a>
                ))}
              </div>
            </section>
            <div className="footer">{FOOTER}</div>
          </main>
          <aside className="toc">
            <h4>On this page</h4>
            {TOC.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={active === item.href.slice(1) ? "active" : ""}
              >
                {item.label}
              </a>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}
