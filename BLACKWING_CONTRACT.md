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
