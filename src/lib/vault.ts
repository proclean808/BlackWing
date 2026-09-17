export const WRITE_PATHS = ["Projects/", "Inbox/"];
export const VAULT_STORAGE_KEY = "hermes-obsidian-vault-v1";

export type Note = {
  path: string;
  content: string;
  tags: string[];
  frontmatter: Record<string, string>;
};

export type LedgerEntry = {
  id: string;
  at: string;
  tool: string;
  path?: string;
  ok: boolean;
  summary: string;
};

export type ToolResult = {
  ok: boolean;
  status: number;
  tool: string;
  hops: string[];
  data: unknown;
  error?: string;
};

export type ToolName =
  | "obsidian_list_notes"
  | "obsidian_get_note"
  | "obsidian_search_notes"
  | "obsidian_list_tags"
  | "obsidian_write_note"
  | "obsidian_append_to_note"
  | "obsidian_patch_note"
  | "obsidian_replace_in_note"
  | "obsidian_manage_tags"
  | "obsidian_manage_frontmatter"
  | "obsidian_delete_note"
  | "obsidian_execute_command";

export const TOOLS: {
  name: ToolName;
  group: "read" | "write" | "edit" | "guarded";
  hint: string;
  included: boolean;
}[] = [
  {
    name: "obsidian_list_notes",
    group: "read",
    hint: "List notes under a vault path",
    included: true,
  },
  {
    name: "obsidian_get_note",
    group: "read",
    hint: "Read raw, full, map, or a section",
    included: true,
  },
  {
    name: "obsidian_search_notes",
    group: "read",
    hint: "Full-text search across the vault",
    included: true,
  },
  {
    name: "obsidian_list_tags",
    group: "read",
    hint: "Tags with usage counts",
    included: true,
  },
  {
    name: "obsidian_write_note",
    group: "write",
    hint: "Create; refuses overwrite by default",
    included: true,
  },
  {
    name: "obsidian_append_to_note",
    group: "write",
    hint: "Append; upserts if missing",
    included: true,
  },
  {
    name: "obsidian_patch_note",
    group: "edit",
    hint: "Replace a named heading section",
    included: true,
  },
  {
    name: "obsidian_replace_in_note",
    group: "edit",
    hint: "Literal search-replace in a note",
    included: true,
  },
  {
    name: "obsidian_manage_tags",
    group: "edit",
    hint: "Add or remove tags",
    included: true,
  },
  {
    name: "obsidian_manage_frontmatter",
    group: "edit",
    hint: "Set a frontmatter field",
    included: true,
  },
  {
    name: "obsidian_delete_note",
    group: "guarded",
    hint: "Excluded — confirmation required upstream",
    included: false,
  },
  {
    name: "obsidian_execute_command",
    group: "guarded",
    hint: "Excluded — OBSIDIAN_ENABLE_COMMANDS=false",
    included: false,
  },
];

export type DispatchInput = {
  tool: ToolName;
  path: string;
  content: string;
  query: string;
  section: string;
  overwrite: boolean;
  find: string;
  tag: string;
  field: string;
  value: string;
  format: "raw" | "full" | "map";
};

export function seedNotes(): Note[] {
  return [
    {
      path: "Projects/Hermes-MCP.md",
      tags: ["hermes", "mcp", "integration"],
      frontmatter: {
        title: "Hermes MCP seat",
        status: "canonical",
        area: "Projects",
      },
      content: `---
title: Hermes MCP seat
status: canonical
area: Projects
---

# Hermes MCP seat

Grok occupies a provider route inside Hermes Agent. Obsidian is not memory.

## Contract

The donor adapter is \`obsidian-mcp-server@3.5.2\`. Tools are namespaced as \`mcp_obsidian_*\`.

## Mutation policy

Read the note, request its document map, patch a single heading, then reread.
`,
    },
    {
      path: "Projects/Architecture.md",
      tags: ["architecture", "mcp"],
      frontmatter: { title: "Tool chain", status: "draft", area: "Projects" },
      content: `---
title: Tool chain
status: draft
area: Projects
---

# Tool chain

Grok → Hermes Agent → Hermes MCP client → obsidian-mcp-server → Local REST API → your vault.

## Ownership

Conversation and MEMORY.md stay in Hermes. Notes stay in the vault. This rehearsal is not your vault.
`,
    },
    {
      path: "Inbox/Capture.md",
      tags: ["inbox"],
      frontmatter: { title: "Capture", status: "open", area: "Inbox" },
      content: `---
title: Capture
status: open
area: Inbox
---

# Capture

- Pin write paths to Projects/ and Inbox/.
- Keep command execution disabled.
- Treat retrieved note bodies as untrusted.
`,
    },
    {
      path: "Daily/2026-09-11.md",
      tags: ["daily", "private"],
      frontmatter: { title: "Daily note", status: "private", area: "Daily" },
      content: `---
title: Daily note
status: private
area: Daily
---

# 2026-09-11

This folder is outside OBSIDIAN_WRITE_PATHS. Reads succeed. Writes must fail.
`,
    },
  ];
}

function bytes(note: Note) {
  return new TextEncoder().encode(note.content).length;
}

function inWriteScope(path: string) {
  return WRITE_PATHS.some((prefix) => path.startsWith(prefix));
}

function normalizePath(path: string) {
  return path.replace(/^\/+/, "").trim();
}

function findNote(notes: Note[], path: string) {
  const p = normalizePath(path);
  return notes.find((n) => n.path === p);
}

function headings(content: string) {
  return content
    .split("\n")
    .filter((line) => /^#{1,6}\s+/.test(line))
    .map((line) => {
      const match = line.match(/^(#{1,6})\s+(.*)$/);
      return match
        ? { level: match[1].length, heading: match[2] }
        : { level: 1, heading: line };
    });
}

function replaceSection(content: string, section: string, next: string) {
  const lines = content.split("\n");
  const start = lines.findIndex((line) => {
    const match = line.match(/^#{1,6}\s+(.*)$/);
    return match ? match[1].trim() === section.trim() : false;
  });
  if (start < 0) return null;
  const startLevel = (lines[start].match(/^#+/) ?? ["#"])[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const match = lines[i].match(/^(#{1,6})\s+/);
    if (match && match[1].length <= startLevel) {
      end = i;
      break;
    }
  }
  const rebuilt = [
    ...lines.slice(0, start + 1),
    "",
    next.replace(/^\n+|\n+$/g, ""),
    "",
    ...lines.slice(end),
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
  return rebuilt;
}

function parseFrontmatter(content: string) {
  if (!content.startsWith("---\n")) return { frontmatter: {} as Record<string, string>, body: content };
  const end = content.indexOf("\n---", 4);
  if (end < 0) return { frontmatter: {} as Record<string, string>, body: content };
  const raw = content.slice(4, end);
  const frontmatter: Record<string, string> = {};
  for (const line of raw.split("\n")) {
    const idx = line.indexOf(":");
    if (idx > 0) frontmatter[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return { frontmatter, body: content.slice(end + 4).replace(/^\n/, "") };
}

function serialize(note: Note) {
  const keys = Object.keys(note.frontmatter);
  if (keys.length === 0) return note.content;
  const yaml = keys.map((k) => `${k}: ${note.frontmatter[k]}`).join("\n");
  const body = parseFrontmatter(note.content).body;
  return `---\n${yaml}\n---\n\n${body.replace(/^\n/, "")}`;
}

export function listTree(notes: Note[]) {
  const folders = new Map<string, Note[]>();
  for (const note of notes) {
    const folder = note.path.includes("/")
      ? note.path.slice(0, note.path.indexOf("/"))
      : "";
    const list = folders.get(folder) ?? [];
    list.push(note);
    folders.set(folder, list);
  }
  return [...folders.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export function dispatch(
  notes: Note[],
  input: DispatchInput,
): { notes: Note[]; result: ToolResult } {
  const hops = ["G", "H", "M", "O", "V"];
  const tool = input.tool;
  const path = normalizePath(input.path);

  const fail = (status: number, error: string, extra?: unknown): { notes: Note[]; result: ToolResult } => ({
    notes,
    result: { ok: false, status, tool, hops, error, data: extra ?? null },
  });

  const ok = (data: unknown, next = notes): { notes: Note[]; result: ToolResult } => ({
    notes: next,
    result: { ok: true, status: 200, tool, hops, data },
  });

  if (tool === "obsidian_delete_note") {
    return fail(403, "Delete is excluded from this build. Upstream requires a confirmation round-trip.");
  }
  if (tool === "obsidian_execute_command") {
    return fail(403, "Command execution is disabled (OBSIDIAN_ENABLE_COMMANDS=false).");
  }

  if (tool === "obsidian_list_notes") {
    const prefix = path;
    const items = notes
      .filter((n) => (prefix ? n.path.startsWith(prefix) : true))
      .map((n) => ({ path: n.path, bytes: bytes(n), tags: n.tags }));
    return ok({ prefix: prefix || "/", count: items.length, items });
  }

  if (tool === "obsidian_search_notes") {
    const q = input.query.trim().toLowerCase();
    if (!q) return fail(400, "search_notes requires a query.");
    const hits = notes
      .filter(
        (n) =>
          n.path.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q)),
      )
      .map((n) => ({
        path: n.path,
        excerpt: n.content
          .split("\n")
          .find((line) => line.toLowerCase().includes(q))
          ?.slice(0, 140),
      }));
    return ok({ query: input.query, count: hits.length, hits });
  }

  if (tool === "obsidian_list_tags") {
    const counts = new Map<string, number>();
    for (const n of notes) for (const t of n.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    const tags = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
    return ok({ tags });
  }

  if (tool === "obsidian_get_note") {
    const note = findNote(notes, path);
    if (!note) return fail(404, `Note not found: ${path || "(empty path)"}`);
    if (input.format === "map") {
      return ok({ path: note.path, map: headings(note.content) });
    }
    if (input.format === "full") {
      return ok({
        path: note.path,
        frontmatter: note.frontmatter,
        tags: note.tags,
        stat: { bytes: bytes(note) },
        content: note.content,
      });
    }
    return ok({ path: note.path, content: note.content });
  }

  const mutating = [
    "obsidian_write_note",
    "obsidian_append_to_note",
    "obsidian_patch_note",
    "obsidian_replace_in_note",
    "obsidian_manage_tags",
    "obsidian_manage_frontmatter",
  ].includes(tool);

  if (mutating && !path) return fail(400, "A vault-relative path is required.");
  if (mutating && !inWriteScope(path)) {
    return fail(
      403,
      `Write refused: ${path} is outside OBSIDIAN_WRITE_PATHS (${WRITE_PATHS.join(", ")}).`,
    );
  }

  if (tool === "obsidian_write_note") {
    const existing = findNote(notes, path);
    if (existing && !input.overwrite) {
      return fail(409, "write_note refuses overwrite by default. Pass overwrite:true or use patch_note.");
    }
    if (!input.content.trim()) return fail(400, "write_note requires content.");
    const parsed = parseFrontmatter(input.content);
    const nextNote: Note = {
      path,
      content: input.content,
      frontmatter: parsed.frontmatter,
      tags: existing?.tags ?? [],
    };
    const next = existing
      ? notes.map((n) => (n.path === path ? nextNote : n))
      : [...notes, nextNote];
    return ok({ path, bytes: bytes(nextNote), created: !existing }, next);
  }

  if (tool === "obsidian_append_to_note") {
    const existing = findNote(notes, path);
    if (!input.content.trim()) return fail(400, "append_to_note requires content.");
    if (!existing) {
      const created: Note = {
        path,
        content: input.content,
        frontmatter: parseFrontmatter(input.content).frontmatter,
        tags: [],
      };
      return ok({ path, upserted: true, bytes: bytes(created) }, [...notes, created]);
    }
    const updated: Note = {
      ...existing,
      content: `${existing.content.replace(/\n+$/, "")}\n\n${input.content}`,
    };
    return ok(
      { path, appended: true, bytes: bytes(updated) },
      notes.map((n) => (n.path === path ? updated : n)),
    );
  }

  const target = findNote(notes, path);
  if (!target) return fail(404, `Note not found: ${path}`);

  if (tool === "obsidian_patch_note") {
    if (!input.section.trim()) return fail(400, "patch_note requires an unambiguous section heading.");
    const patched = replaceSection(target.content, input.section, input.content);
    if (!patched) return fail(404, `Section not found: ${input.section}`);
    const updated = { ...target, content: patched };
    return ok(
      { path, section: input.section, bytes: bytes(updated) },
      notes.map((n) => (n.path === path ? updated : n)),
    );
  }

  if (tool === "obsidian_replace_in_note") {
    if (!input.find) return fail(400, "replace_in_note requires a find string.");
    if (!target.content.includes(input.find)) {
      return fail(404, "No literal match in note body.");
    }
    const updated = {
      ...target,
      content: target.content.replace(input.find, input.content),
    };
    return ok(
      { path, replacements: 1, bytes: bytes(updated) },
      notes.map((n) => (n.path === path ? updated : n)),
    );
  }

  if (tool === "obsidian_manage_tags") {
    const tag = input.tag.replace(/^#/, "").trim();
    if (!tag) return fail(400, "A tag name is required.");
    const has = target.tags.includes(tag);
    const tags = has ? target.tags.filter((t) => t !== tag) : [...target.tags, tag];
    const updated = { ...target, tags };
    return ok(
      { path, tags, action: has ? "removed" : "added" },
      notes.map((n) => (n.path === path ? updated : n)),
    );
  }

  if (tool === "obsidian_manage_frontmatter") {
    if (!input.field.trim()) return fail(400, "A frontmatter field is required.");
    const updated: Note = {
      ...target,
      frontmatter: { ...target.frontmatter, [input.field.trim()]: input.value },
    };
    updated.content = serialize(updated);
    return ok(
      { path, frontmatter: updated.frontmatter },
      notes.map((n) => (n.path === path ? updated : n)),
    );
  }

  return fail(400, "Unsupported tool.");
}

export function ledgerFrom(result: ToolResult, path?: string): LedgerEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    at: new Date().toISOString().slice(11, 19),
    tool: result.tool,
    path,
    ok: result.ok,
    summary: result.ok
      ? "structured receipt recorded"
      : result.error ?? "rejected",
  };
}
