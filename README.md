# BlackWing

**Voice-first MCP + CLI control dashboard for real Android/Termux agent operations.**

BlackWing is an operational control surface, not a tutorial, mock dashboard, simulated terminal, or instruction-only app. It provides voice onboarding once, bootstraps the local Android/Termux execution substrate, then transitions into a persistent dashboard that discovers capabilities, authorizes operations, executes them through real adapters, verifies outcomes, and records evidence.

## Product contract

### First-run onboarding

BlackWing may begin conversationally. Voice should explain only what is necessary to establish the execution substrate:

1. Direct the operator to the approved Termux distribution. Do not assume the Google Play build.
2. Present one copy/paste bootstrap command.
3. The bootstrap installs/configures the required BlackWing local bridge and dependencies.
4. Detect the resulting runtime rather than pretending setup succeeded.
5. Request only permissions/capabilities actually required.
6. Verify connectivity and surface failures with actionable recovery.
7. After successful bootstrap, onboarding yields to the operational dashboard.

The install experience is a gateway into the product. **It is not the product.**

### Runtime behavior

After bootstrap, BlackWing must do real work:

```text
VOICE / UI INTENT
        ↓
BLACKWING CONTROL DASHBOARD
        ↓
DISCOVER / PREFLIGHT
        ↓
MCP + CLI CAPABILITY ADAPTERS
        ↓
AUTHORIZE
        ↓
TERMUX / HERMES / LOCAL SERVICES / CONNECTED TOOLS
        ↓
EXECUTE
        ↓
VERIFY
        ↓
EVIDENCE / RECEIPT
```

Canonical lifecycle:

`INTENT → PLAN → DISCOVER → PREFLIGHT → AUTHORIZE → EXECUTE → TRACE → VERIFY → RECEIPT`

Model-generated text must never advance execution state by itself.

## Dashboard

The UI is an instrumentation layer over real runtime state. Minimum surfaces:

- **NOW** — current objective, runtime health, active operation.
- **TEAM** — connected models/agents and their actual availability.
- **OPERATIONS** — queued/running/completed operations with live state.
- **APPROVALS** — consequential actions requiring explicit authorization.
- **EVIDENCE** — command/tool traces, verification results, receipts and failures.

Allowed operational states include:

`DISCOVERED · PLANNED · AUTHORIZED · EXECUTING · VERIFIED · BLOCKED · FAILED · PARTIAL · ROLLED_BACK`

Never render an operation as successful unless the underlying adapter reports execution and the verifier confirms the expected postcondition.

## Execution substrate

BlackWing should integrate real capabilities behind adapters rather than fake UI controls:

- Android + Termux local runtime
- Hermes Agent
- MCP discovery and invocation
- CLI/process execution
- local HTTP/WebSocket services where required
- GitHub as canonical source control
- Vercel Preview/Production as the web deployment path
- voice as a first-class control surface
- evidence receipts for consequential operations

MCP provides capability transport/discovery. **MCP connectivity does not imply authorization.**

## Production workflow

The source repository is canonical. Development may use temporary builders or external compute, but generated previews and sandbox mockups are disposable build surfaces—not production authority.

```text
GitHub canonical source
→ external/local build and tests
→ Vercel Preview
→ browser/runtime verification
→ repair + retest
→ exact validated deployment
→ Production promotion
→ evidence receipt
```

BlackWing must be deployable independently of any prototype-generation platform. Do not couple runtime behavior to Lovable, Manus, Replit, or another builder-specific environment.

## Non-negotiable acceptance criteria

BlackWing is **not complete** because screens render.

A release is accepted only when:

- the one-line bootstrap establishes a real local runtime;
- the dashboard reads actual runtime state;
- MCP discovery returns real capabilities or explicitly reports UNKNOWN/unavailable;
- at least one real operation can be authorized and executed end-to-end;
- execution produces a trace;
- postconditions are independently checked;
- failure states are visible and recoverable;
- Vercel Preview is runtime-tested before production promotion;
- no simulated success, fabricated telemetry, fake terminal output, or decorative controls remain in the production path.

**OBSERVED ≠ PROPOSED ≠ AUTHORIZED ≠ EXECUTED ≠ VERIFIED ≠ COMMITTED.**

## Repository role

BlackWing is the implementation repository for this voice-first MCP/CLI control dashboard. Architecture and code committed here must converge on the executable product contract above. Prototype artifacts are admissible only when clearly labeled and isolated from the production runtime.

---

## Current snapshot

This commit lands the **gateway**, not a simulated control plane.

| Claim | State |
|---|---|
| Official Hermes one-liner | Documented. Receipt of `hermes --version` on the **operator machine** is `DISCOVERED`, not installed-by-this-site. |
| Grok via `xai-oauth` | Documented. `hermes auth add xai-oauth` (SuperGrok / X Premium+). `XAI_API_KEY` is the fallback provider `xai`. |
| Obsidian MCP attach | Documented. Pin `cyanheads/obsidian-mcp-server@3.5.2` in `~/.hermes/config.yaml`. The key lives in `~/.hermes/.env`. |
| Vault rehearsal in this web app | Labeled rehearsal. Path-scoped tool surface so Daily/ writes 403. **Not your vault.** |
| NOW / TEAM / OPERATIONS / APPROVALS / EVIDENCE | Specified by the contract above. **Not instrumented in this commit.** Do not treat rendered copy as runtime health. |
| Termux / local CLI adapters | Named substrate. This browser is not Termux and not Hermes. |

Related recovered names (do not invent a fourth): Orbital Baseline → Logic Lattice → Launch Lane.

### Hermes install (operator machine)

```bash
curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash
```

Windows PowerShell:

```powershell
iex (irm https://hermes-agent.nousresearch.com/install.ps1)
```

Then:

```bash
hermes --version
hermes doctor
hermes auth add xai-oauth
```

The npm package `hermes-agent` is **not** this product.

### Obsidian MCP (operator machine)

Enable the [Local REST API](https://github.com/coddingtonbear/obsidian-local-rest-api) plugin in **your** vault. Put the key in `~/.hermes/.env` — never in this repo, never in a note:

```bash
# ~/.hermes/.env
OBSIDIAN_API_KEY=paste-the-key-from-the-Local-REST-API-plugin
```

Pin this block in `~/.hermes/config.yaml`:

```yaml
mcp_servers:
  obsidian:
    command: "bunx"
    args: ["obsidian-mcp-server@3.5.2"]
    env:
      MCP_TRANSPORT_TYPE: "stdio"
      MCP_LOG_LEVEL: "info"
      OBSIDIAN_API_KEY: "${OBSIDIAN_API_KEY}"
      OBSIDIAN_WRITE_PATHS: "Projects/,Inbox/"
      OBSIDIAN_ENABLE_COMMANDS: "false"
    timeout: 30
    supports_parallel_tool_calls: false
    tools:
      include:
        - obsidian_get_note
        - obsidian_list_notes
        - obsidian_search_notes
        - obsidian_write_note
        - obsidian_append_to_note
        - obsidian_patch_note
        - obsidian_replace_in_note
        - obsidian_manage_frontmatter
        - obsidian_manage_tags
```

Then `hermes chat`. Hermes namespaces tools as `mcp_obsidian_*`. Command execution stays off. Writes stay path-scoped.

### This web app

TanStack Start + Vite. Auth off. Database unused. No secrets in tree.

```bash
npm install
npm run build
```

Vercel: production build uses the Nitro `vercel` preset (`npm run build`). GitHub remains canonical; Preview → runtime verification → Production.

Do not commit `OBSIDIAN_API_KEY`, `XAI_API_KEY`, or `~/.hermes/.env`.
