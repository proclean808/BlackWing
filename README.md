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


## ThreadLocker intelligence plane

BlackWing resolves durable user-owned context before consequential claims or operations.

`SerpenTine → ThreadSnake → AutoThread → ThreadSpool → ThreadSpindle → ThreadLocks → ThreadGraph → ThreadWeaver → Tapestry → ThreadLocker`

Threadology analyzes the graph; ThreadMaps visualizes it; MemThreads supplies authorized durable recall; OneThread reconstructs coherent Work Threads. ThreadMaster coordinates the pipeline and ThreadSlacker parks cold material. ThreadCLAW is tracked as donor/runtime material, never as canonical authority.

Raw source remains provenance-addressable. Derived context never replaces source evidence. Provider sessions are inputs, not canonical memory.

## Optional donor adapters

Hermes and Obsidian are optional adapters beneath BlackWing. Their previous hookup/rehearsal material may be retained for reference, but it does not define the product surface or runtime state.
