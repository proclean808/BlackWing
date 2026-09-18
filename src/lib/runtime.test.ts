import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseIntent, routeLattice, DEFAULT_ADAPTERS } from "./runtime.ts";
import { parseHermesVersion, parseMcpCatalog, isHermesAction, argvFor } from "./cli-core.ts";
import { mcpUrlAllowed } from "./mcp-core.ts";

describe("logic lattice", () => {
  it("prohibits unconfigured endpoints", () => {
    const d = routeLattice({
      adapter: "cli",
      capability: "process.exec",
      mutation: true,
      configured: false,
      discovered: false,
      urlAllowed: false,
    });
    assert.equal(d.band, "PROHIBITED");
    assert.equal(d.authorized, false);
    assert.match(d.reason, /ENDPOINT NOT CONFIGURED/);
  });

  it("prohibits undiscovered capabilities", () => {
    const d = routeLattice({
      adapter: "vercel",
      capability: "http.verify",
      mutation: false,
      configured: true,
      discovered: false,
      urlAllowed: true,
    });
    assert.equal(d.authorized, false);
    assert.match(d.reason, /CAPABILITY NOT DISCOVERED/);
  });

  it("authorizes allowlisted read-only HTTP as LOW", () => {
    const d = routeLattice({
      adapter: "vercel",
      capability: "http.verify",
      mutation: false,
      configured: true,
      discovered: true,
      urlAllowed: true,
    });
    assert.equal(d.band, "LOW");
    assert.equal(d.authorized, true);
  });

  it("does not let a favorable read score authorize process execution", () => {
    const d = routeLattice({
      adapter: "cli",
      capability: "process.exec",
      mutation: true,
      configured: true,
      discovered: true,
      urlAllowed: true,
    });
    assert.equal(d.band, "HIGH");
    assert.equal(d.authorized, false);
  });

  it("authorizes Hermes MCP catalog discovery as LOW", () => {
    const d = routeLattice({
      adapter: "hermes",
      capability: "mcp.discover",
      mutation: false,
      configured: true,
      discovered: true,
      urlAllowed: true,
    });
    assert.equal(d.band, "LOW");
    assert.equal(d.authorized, true);
  });

  it("authorizes CLI version discovery as LOW", () => {
    const d = routeLattice({
      adapter: "cli",
      capability: "cli.discover",
      mutation: false,
      configured: true,
      discovered: true,
      urlAllowed: true,
    });
    assert.equal(d.band, "LOW");
    assert.equal(d.authorized, true);
  });

  it("parses vercel verify intent", () => {
    const p = parseIntent("Verify the BlackWing deployment", DEFAULT_ADAPTERS);
    assert.equal(p.adapter, "vercel");
    assert.equal(p.capability, "http.verify");
    assert.equal(p.mutation, false);
  });

  it("parses github inspect intent", () => {
    const p = parseIntent("Inspect the GitHub repo", DEFAULT_ADAPTERS);
    assert.equal(p.adapter, "github");
    assert.equal(p.capability, "github.inspect");
  });

  it("routes Hermes MCP probe to local runtime when no HTTP endpoint is set", () => {
    const p = parseIntent("Probe Hermes MCP", DEFAULT_ADAPTERS);
    assert.equal(p.adapter, "hermes");
    assert.equal(p.capability, "mcp.discover");
    assert.equal(p.target, "local://hermes");
    assert.equal(p.mutation, false);
  });

  it("routes Discover Hermes CLI to allowlisted version probe", () => {
    const p = parseIntent("Discover Hermes CLI", DEFAULT_ADAPTERS);
    assert.equal(p.adapter, "cli");
    assert.equal(p.capability, "cli.discover");
    assert.equal(p.target, "local://hermes");
  });

  it("keeps freeform CLI as HIGH process.exec", () => {
    const p = parseIntent("Run a CLI command", DEFAULT_ADAPTERS);
    assert.equal(p.capability, "process.exec");
    assert.equal(p.mutation, true);
  });
});

describe("hermes catalog parser", () => {
  it("parses official catalog rows", () => {
    const raw = `
  MCP Catalog + configured servers:

  Name               Status                   Description
  ------------------ ------------------------ -----------
  n8n                available                Manage and inspect n8n workflows from Hermes (stdio bridge, no public port).
  vercel             available                Deployments, logs, and projects via Vercel's hosted MCP.
  linear             enabled                  Find, create, and update Linear issues, projects, and comments.
`;
    const entries = parseMcpCatalog(raw);
    assert.equal(entries.length, 3);
    assert.equal(entries[0]?.name, "n8n");
    assert.equal(entries[0]?.status, "available");
    assert.equal(entries[1]?.name, "vercel");
    assert.equal(entries[2]?.status, "enabled");
  });

  it("reads a version token from hermes --version", () => {
    const v = parseHermesVersion("Hermes Agent v0.21.3 (2026.9.14) · upstream 0a8d4cae\nInstall directory: /usr/local/lib/hermes-agent");
    assert.equal(v, "v0.21.3");
  });

  it("rejects unknown argv keys", () => {
    assert.equal(isHermesAction("rm"), false);
    assert.deepEqual([...argvFor("mcp.catalog")], ["mcp", "catalog"]);
  });
});

describe("mcp url allowlist", () => {
  it("allows https MCP hosts and loopback http", () => {
    assert.equal(mcpUrlAllowed("https://portal.nousresearch.com/mcp").ok, true);
    assert.equal(mcpUrlAllowed("http://127.0.0.1:3847/mcp").ok, true);
    assert.equal(mcpUrlAllowed("http://evil.example/mcp").ok, false);
    assert.equal(mcpUrlAllowed("https://169.254.169.254/latest").ok, false);
  });
});
