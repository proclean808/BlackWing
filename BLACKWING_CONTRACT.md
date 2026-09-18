# BlackWing integration correction

BlackWing is the voice-first MCP + CLI control surface for real Orbital operations.

It is not a Hermes tutorial, an Obsidian tutorial, a simulated terminal, or a rehearsal presented as execution. Hermes and Obsidian are optional adapters/resources beneath the BlackWing control surface.

## Canonical lifecycle

INTENT → PLAN → DISCOVER → PREFLIGHT → AUTHORIZE → EXECUTE → TRACE → VERIFY → RECEIPT

## Primary surface

Conversation is the control surface. Voice and text produce proposals. Inline operation cards show target, adapter, risk route, authorization state, execution evidence, independent verification, and receipt. NOW / TEAM / OPERATIONS / APPROVALS / EVIDENCE are contextual secondary surfaces, not decorative dashboards.

## Authority

Models propose. AlphaDroid admits. Logic Lattice authorizes. Adapters execute. Independent verification proves the postcondition. BetaDroid commits. Evidence Ledger records the receipt.

MCP connectivity does not imply authorization.

OBSERVED != PROPOSED != AUTHORIZED != EXECUTED != VERIFIED != COMMITTED.

Never render VERIFIED or success from model prose, elapsed time, connectivity, or a client-side state transition.

## Adapters

The adapter boundary may include Android/Termux, PhoneCLAW, Hermes, MCP, CLI/process, local HTTP/WS, GitHub, Vercel, browser execution, voice, and receipts. Availability is discovered at runtime. An unavailable adapter is reported unavailable; it is never simulated.

Hermes × Obsidian material from the previous build is retained only as adapter/rehearsal donor material. It must not define BlackWing's product identity.

## First vertical slice

The first deployable slice is:

conversation → proposal → capability discovery → Logic Lattice route → real GitHub/Vercel operation → execution evidence → HTTP/runtime verification → receipt

If a connected execution adapter is not available in the deployed environment, stop at PLANNED/BLOCKED with the missing capability named. Do not substitute a mock.

## Vercel acceptance

GitHub canonical source → typecheck/tests/build → Vercel Preview → runtime verification → repair/retest → promote exact validated deployment → receipt.

SHIP only when the target runtime is verified. Otherwise report BLOCKED or FAIL with evidence.

## Thread collection and user-owned intelligence

BlackWing must enter every operation through the user's durable intelligence plane rather than relying on model session memory.

Canonical intelligence path:

`ThreadSnake → acquire → preserve → normalize → ThreadLock → ThreadLocker → correlate/index → Context Broker → bounded Context Pack → model/agent`

### ThreadSnake

ThreadSnake is the acquisition layer. It may collect authorized conversation history, project exports, files, artifacts, code/session records, tool traces, deployment evidence, and other provider material from ChatGPT, Grok, Gemini, Claude, Codex, Hermes, GitHub, Vercel, local files, and future adapters.

Acquisition method is provider-dependent. Official exports/APIs are preferred; authenticated browser capture, local history, filesystem watchers, MCP telemetry, or scheduled polling may be used where required. Polling must not be represented as streaming.

### ThreadLock

A ThreadLock is a durable, provenance-preserved intelligence object. At minimum it records:

- stable ThreadLock identifier
- provider/source and source identifier
- project/work-thread relationship
- acquisition method and timestamps
- raw-source pointer
- content hash
- artifacts/files/code references
- extracted decisions/entities/relationships
- canonical-state references
- authorization/evidence status

Raw source remains immutable. Normalized or summarized material never replaces the original evidence.

### ThreadLocker

ThreadLocker is Orbital's user-sovereign intelligence store and retrieval boundary. It correlates ThreadLocks across providers, projects, repositories, deployments, artifacts, and prior operations.

BlackWing requests context from ThreadLocker through a bounded Context Broker. It does not inject the entire archive into a model. Retrieval expands progressively from current canonical state and current Work Thread to project, related projects, full personal corpus, donor/source corpus, and external research only when necessary and authorized.

### Context-before-claim rule

Before BlackWing or a connected model claims that a project, decision, capability, prior implementation, artifact, or source does not exist, it must first resolve the relevant Work Thread against ThreadLocker and the canonical repository/resource indexes.

No model session is canonical memory.

`MODEL CONTEXT != USER MEMORY`

`PROVIDER LOSS != INTELLIGENCE LOSS`

`THE USER OWNS CANONICAL STATE`

### Continuous capture loop

BlackWing must capture material on the way out as well as retrieve it on the way in:

`task → resolve ThreadLocks → assemble bounded context → propose/execute → capture result/artifacts/evidence → classify → Logic Lattice authorize → persist canonical result`

A completed operation may produce new ThreadLocks for decisions, artifacts, code changes, evidence, receipts, or unresolved conflicts. Models may propose classifications; they may not unilaterally mutate canonical state.

### Council classification and authorization

Incoming ThreadLocks may be classified into buckets such as PROJECT, PRODUCT, SUBSYSTEM, CAPABILITY, ADAPTER, DONOR, DEPENDENCY, ARCHITECTURE, DECISION, RESEARCH, CODE, ARTIFACT, EVIDENCE, EXPERIMENT, DUPLICATE, SUPERSEDED, CONFLICT, or UNKNOWN.

Council members propose classification and relationships. AlphaDroid admits the proposal. Logic Lattice authorizes canonical mutation or escalation. BetaDroid commits only after required verification. Evidence Ledger records the result.

### BlackWing surface requirement

BlackWing's conversational surface should expose ThreadLocker context when relevant through compact provenance/context cards rather than dumping raw archive contents. An operation card may show the Work Thread, ThreadLocks consulted, canonical decisions applied, conflicts found, and evidence references.

ThreadLocker is not a decorative knowledge dashboard. It is the durable intelligence substrate behind BlackWing operations.

Tagline: **ThreadLocker™ — We handle the spinning so you don't have to.**
