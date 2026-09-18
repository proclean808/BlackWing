import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseIntent, routeLattice, DEFAULT_ADAPTERS } from "./runtime.ts";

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
});
