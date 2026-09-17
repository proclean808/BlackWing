export const APP_NAME = "Hermes × Obsidian";
export const APP_TAGLINE = "Install. Attach your vault. Talk.";
export const CRUMB = "Hermes Agent / Obsidian MCP / your vault";
export const FOOTER =
  "Hermes owns the session. Obsidian owns the notes. This page does not hold your API key or your vault.";
export const VERIFIED_DATE = "17 Sep 2026";

export const BRIEFING =
  "Install Hermes with the official one-liner. Hang Grok with xai-oauth. In your own Obsidian vault, enable Local REST API and copy the key into Hermes secrets. Pin the Obsidian MCP block in ~/.hermes/config.yaml. Then hermes chat. This site is the hookup guide plus a rehearsal of the MCP tools. It cannot see your vault.";

export const INSTALL_UNIX = `curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash`;

export const INSTALL_WIN = `iex (irm https://hermes-agent.nousresearch.com/install.ps1)`;

export const WIRE_CLI = `# prove the binary
hermes --version
hermes doctor

# Grok as the reasoning seat (SuperGrok or X Premium+)
hermes auth add xai-oauth
# or: hermes model   →  xAI Grok OAuth

# after the Obsidian MCP block is in ~/.hermes/config.yaml
hermes chat`;

export const CONFIG_YAML = `mcp_servers:
  obsidian:
    command: "bunx"
    args: ["obsidian-mcp-server@3.5.2"]
    env:
      MCP_TRANSPORT_TYPE: "stdio"
      MCP_LOG_LEVEL: "info"
      OBSIDIAN_API_KEY: "\${OBSIDIAN_API_KEY}"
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
        - obsidian_manage_tags`;

export const ENV_FILE = `# ~/.hermes/.env  — never commit this, never put it in a note
OBSIDIAN_API_KEY=paste-the-key-from-the-Local-REST-API-plugin`;

export const HTTP_YAML = `# Alternative: talk to the plugin's own MCP endpoint (Obsidian must be open)
mcp_servers:
  obsidian:
    url: "https://127.0.0.1:27124/mcp/"
    headers:
      Authorization: "Bearer \${OBSIDIAN_API_KEY}"
    timeout: 30
    tools:
      include:
        - obsidian_get_note
        - obsidian_list_notes
        - obsidian_search_notes
        - obsidian_write_note
        - obsidian_append_to_note
        - obsidian_patch_note`;

export type NavGroup = {
  label: string;
  items: { href: string; label: string }[];
};

export const NAV: NavGroup[] = [
  {
    label: "Hookup",
    items: [
      { href: "#identity", label: "Identity" },
      { href: "#audit", label: "Seats" },
      { href: "#install", label: "Install Hermes" },
      { href: "#obsidian", label: "Your vault" },
      { href: "#configuration", label: "MCP config" },
      { href: "#cli", label: "CLI" },
    ],
  },
  {
    label: "Surface",
    items: [
      { href: "#tools", label: "Tool surface" },
      { href: "#mcp", label: "Catalog + import" },
      { href: "#architecture", label: "Architecture" },
      { href: "#boundaries", label: "Boundaries" },
      { href: "#sandbox", label: "Vault rehearsal" },
    ],
  },
  {
    label: "Accept",
    items: [
      { href: "#flow", label: "Operating flow" },
      { href: "#security", label: "Security" },
      { href: "#verification", label: "Verification" },
      { href: "#sources", label: "Sources" },
    ],
  },
];

export const TOC = [
  { href: "#identity", label: "Identity" },
  { href: "#audit", label: "Seats" },
  { href: "#install", label: "Install" },
  { href: "#obsidian", label: "Your vault" },
  { href: "#configuration", label: "Config" },
  { href: "#cli", label: "CLI" },
  { href: "#tools", label: "Tools" },
  { href: "#mcp", label: "Catalog" },
  { href: "#architecture", label: "Architecture" },
  { href: "#boundaries", label: "Boundaries" },
  { href: "#sandbox", label: "Rehearsal" },
  { href: "#flow", label: "Flow" },
  { href: "#security", label: "Security" },
  { href: "#verification", label: "Verification" },
];

export const AUDIT = [
  {
    kind: "Runtime",
    title: "Nous Research Hermes Agent",
    body: "Official one-liner install. Owns the loop, tools, skills, memory, MCP client, and session. hermes chat is the working surface.",
    tag: "UPSTREAM · REAL",
    tone: "real" as const,
  },
  {
    kind: "Reasoning seat",
    title: "Grok via xai-oauth",
    body: "hermes auth add xai-oauth. SuperGrok or X Premium+. XAI_API_KEY is the fallback provider xai, not the preferred path.",
    tag: "XAI · SHIPPED DOCS",
    tone: "real" as const,
  },
  {
    kind: "Your knowledge",
    title: "Your Obsidian vault",
    body: "Notes stay on your machine. Enable the Local REST API plugin in that vault and copy its key. This site never receives the key or the files.",
    tag: "YOUR VAULT",
    tone: "adapter" as const,
  },
  {
    kind: "Adapter",
    title: "cyanheads/obsidian-mcp-server@3.5.2",
    body: "stdio MCP in front of Local REST API. Path-scoped writes. Command execution off. Hermes names tools mcp_obsidian_*.",
    tag: "DONOR MCP · PINNED",
    tone: "adapter" as const,
  },
];

export const REQUEST_NODES = [
  {
    id: "G",
    title: "Grok (xai-oauth)",
    body: "Selects a registered tool from the Hermes catalog. Does not hold the vault key.",
    code: "provider xai-oauth",
  },
  {
    id: "H",
    title: "Hermes Agent",
    body: "Conversation loop, policy, MCP client, retries, session. The only process that sees OBSIDIAN_API_KEY.",
    code: "hermes chat",
  },
  {
    id: "M",
    title: "Hermes MCP client",
    body: "Starts the configured server, discovers tools, namespaces them mcp_<server>_<tool>.",
    code: "mcp_obsidian_*",
  },
  {
    id: "O",
    title: "Obsidian MCP server",
    body: "Pinned donor adapter. Validates path scope and maps typed tools to Local REST API.",
    code: "obsidian-mcp-server@3.5.2",
  },
  {
    id: "V",
    title: "Your vault",
    body: "Markdown on disk, via the Local REST API plugin inside Obsidian. Not Hermes MEMORY.md.",
    code: "local files",
  },
];

export const STATE_NODES = [
  {
    id: "1",
    title: "Conversation state",
    body: "Hermes session database. Independent of the vault.",
    code: "Hermes-owned",
  },
  {
    id: "2",
    title: "Native agent memory",
    body: "MEMORY.md and USER.md, loaded at session start. Not your notes.",
    code: "Hermes-owned",
  },
  {
    id: "3",
    title: "Project knowledge",
    body: "Notes, tags, frontmatter — only through MCP tools you registered.",
    code: "Vault-owned",
  },
];

export const TRACE_NOTES = {
  request:
    "A chat message does not call Obsidian. Hermes exposes the MCP catalog to the active model; the model selects a tool; Hermes dispatches it and returns the structured result.",
  state:
    "Obsidian is an external workspace. Hermes memory continues to exist on its own. Syncing the two requires an explicit tool call — it is not automatic.",
};

export const BOUNDARIES: [string, string, string][] = [
  ["Current conversation", "Hermes session", "No Obsidian call required"],
  ["Durable agent memory", "Hermes MEMORY.md / USER.md", "Hermes memory tools"],
  ["Project notes", "Your Obsidian vault", "mcp_obsidian_* after you attach MCP"],
  ["Tool discovery", "Hermes MCP registry", "mcp_<server>_<tool>"],
  ["Grok login", "xai-oauth in ~/.hermes/auth.json", "hermes auth add xai-oauth"],
  ["Vault API key", "~/.hermes/.env", "Never a note, never this website"],
];

export const TOOL_GROUPS = [
  {
    kind: "Read",
    title: "Inspect before mutation",
    body: "get_note, list_notes, list_tags, search_notes",
  },
  {
    kind: "Write",
    title: "Create or append",
    body: "write_note refuses overwrite by default; append_to_note can upsert.",
  },
  {
    kind: "Surgical edit",
    title: "Patch with structure",
    body: "patch_note, replace_in_note, frontmatter and tag managers.",
  },
  {
    kind: "Guarded",
    title: "Left out of this include list",
    body: "delete_note and execute_command stay excluded. Commands require OBSIDIAN_ENABLE_COMMANDS=true.",
  },
];

export const STEPS = [
  {
    title: "Install Hermes",
    body: "Run the official one-liner. Confirm hermes --version and hermes doctor.",
  },
  {
    title: "Hang Grok",
    body: "hermes auth add xai-oauth (or hermes model → xAI Grok OAuth). OpenAI, Gemini, and Claude remain optional hermes model targets.",
  },
  {
    title: "Prepare your vault",
    body: "In Obsidian, install and enable Local REST API. Generate a key. Leave it bound to 127.0.0.1. Keep Obsidian open when the agent runs.",
  },
  {
    title: "Attach MCP",
    body: "Paste the pinned stdio block into ~/.hermes/config.yaml. Put OBSIDIAN_API_KEY in ~/.hermes/.env. Scope writes. Keep commands off.",
  },
  {
    title: "Chat",
    body: "hermes chat. Ask it to list notes, then read one, then patch a single heading. Reread to prove the write.",
  },
];

export const SECURITY: [string, string][] = [
  ["Vault-wide writes", "Set OBSIDIAN_WRITE_PATHS. Use OBSIDIAN_READ_ONLY=true for research-only seats."],
  ["Accidental overwrite", "Prefer document-map → patch → reread. Do not set overwrite:true by default."],
  ["Destructive delete", "Keep delete excluded from the include list."],
  ["Command-palette escape", "Keep OBSIDIAN_ENABLE_COMMANDS=false."],
  ["Prompt injection in notes", "Treat vault bodies as untrusted data. Isolate instructions from retrieved text."],
  ["Parallel writes", "Leave supports_parallel_tool_calls false for a single-vault writer."],
  ["Secrets in YAML", "Reference ${OBSIDIAN_API_KEY}. Store the value only in ~/.hermes/.env."],
  ["Imported credentials", "hermes import-agent never copies API keys or secret MCP env. Re-add them yourself."],
];

export const CHECKS = [
  "hermes --version answers on this machine",
  "hermes doctor is clean",
  "xai-oauth (or chosen provider) is logged in",
  "Local REST API plugin is enabled on the intended vault",
  "OBSIDIAN_API_KEY lives in ~/.hermes/.env, not in a note",
  "mcp_servers.obsidian is in ~/.hermes/config.yaml",
  "Hermes starts with no MCP initialization error",
  "Tool list matches the include policy",
  "Read succeeds inside the permitted path",
  "Write fails outside OBSIDIAN_WRITE_PATHS",
  "Patch preserves untouched sections",
  "Reread confirms the mutation",
  "No API key appears in logs or vault notes",
];

export const SOURCES = [
  {
    href: "https://github.com/NousResearch/hermes-agent",
    title: "NousResearch/hermes-agent",
    body: "Runtime source, capabilities, license",
  },
  {
    href: "https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp/",
    title: "Hermes MCP",
    body: "config.yaml, namespacing mcp_<server>_<tool>, catalog, stdio and HTTP",
  },
  {
    href: "https://hermes-agent.nousresearch.com/docs/guides/xai-grok-oauth",
    title: "xAI Grok OAuth",
    body: "hermes auth add xai-oauth. SuperGrok / X Premium+",
  },
  {
    href: "https://github.com/cyanheads/obsidian-mcp-server",
    title: "cyanheads/obsidian-mcp-server",
    body: "Fourteen tools, path scopes, Local REST API bridge",
  },
  {
    href: "https://github.com/coddingtonbear/obsidian-local-rest-api",
    title: "Obsidian Local REST API",
    body: "Plugin that must run inside your vault. Default bind 127.0.0.1:27124",
  },
  {
    href: "https://x.ai/news/grok-hermes",
    title: "Connect Grok to Hermes",
    body: "Grok as a Hermes provider",
  },
  {
    href: "https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/import-from-other-agents.md",
    title: "Import from other agents",
    body: "hermes import-agent from Claude Code or Codex — never credentials",
  },
  {
    href: "https://hermes-agent.nousresearch.com/docs/developer-guide/architecture/",
    title: "Hermes architecture",
    body: "Agent loop, providers, tool runtime, sessions",
  },
];

export const SECTION_SEARCH: Record<string, string> = {
  identity: "identity hermes grok xai-oauth obsidian vault mcp install",
  audit: "audit hermes grok oauth obsidian local rest api",
  install: "install curl bash powershell hermes-agent.nousresearch.com install.sh",
  obsidian: "obsidian vault local rest api plugin api key your notes",
  configuration: "configuration yaml stdio bunx OBSIDIAN_API_KEY write paths",
  cli: "hermes chat doctor version auth add xai-oauth mcp",
  tools: "tools read write patch tags commands include policy",
  mcp: "hermes mcp catalog import-agent claude-code codex namespacing",
  architecture: "architecture grok hermes mcp obsidian vault hops",
  boundaries: "boundaries memory vault session key",
  sandbox: "sandbox vault rehearsal dispatch write paths",
  flow: "operating flow install attach chat reread",
  security: "security permissions injection delete commands secrets",
  verification: "acceptance verification checklist doctor mcp",
  sources: "sources hermes xai-oauth obsidian-mcp-server local rest api",
};

export const IMPORT_CLAUDE: [string, string][] = [
  ["CLAUDE.md (global instructions)", "Memory entries in ~/.hermes/memories/MEMORY.md"],
  ["settings.json → permissions.allow Bash(...)", "command_allowlist in config.yaml"],
  ["settings.json → permissions.deny Bash(...)", "approvals.deny in config.yaml"],
  ["mcpServers (~/.claude.json + settings.json)", "mcp_servers in config.yaml"],
  ["skills/<name>/ with SKILL.md", "~/.hermes/skills/claude-code-imports/<name>/"],
  ["commands/*.md slash commands", "Skipped — convert into skills"],
];

export const IMPORT_CODEX: [string, string][] = [
  ["AGENTS.md (global instructions)", "Memory entries in ~/.hermes/memories/MEMORY.md"],
  ["config.toml → [mcp_servers.*]", "mcp_servers in config.yaml"],
  ["memories/*.md", "Memory entries in ~/.hermes/memories/MEMORY.md"],
  ["skills/<name>/ with SKILL.md", "~/.hermes/skills/codex-imports/<name>/"],
];

export const IMPORT_CMD = `hermes mcp                             # interactive catalog picker
hermes mcp catalog                     # plain-text list
hermes mcp install n8n
hermes mcp configure linear
hermes mcp login linear                # OAuth 2.1 + PKCE
hermes import-agent                    # auto-detect ~/.claude or ~/.codex
hermes import-agent claude-code        # import from ~/.claude
hermes import-agent codex              # import from ~/.codex
hermes import-agent claude-code --dry-run`;

export const MCP_HTTP_YAML = HTTP_YAML;

export const REGISTER_TABLE: [string, string, string][] = [
  ["filesystem", "read_file", "mcp_filesystem_read_file"],
  ["obsidian", "obsidian_get_note", "mcp_obsidian_obsidian_get_note"],
  ["github", "create-issue", "mcp_github_create_issue"],
];
