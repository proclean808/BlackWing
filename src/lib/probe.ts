import { createServerFn } from "@tanstack/react-start";
import { createHash } from "node:crypto";

const HOST_ALLOW = [
  /^blackwing[a-z0-9-]*\.vercel\.app$/i,
  /^api\.github\.com$/i,
];

function allowlisted(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return false;
    if (!HOST_ALLOW.some((re) => re.test(u.hostname))) return false;
    if (u.hostname === "api.github.com") {
      return /^\/repos\/proclean808\/BlackWing\/?$/i.test(u.pathname);
    }
    return true;
  } catch {
    return false;
  }
}

export type ProbeResult = {
  ok: boolean;
  allowed: boolean;
  url: string;
  status: number | null;
  ms: number;
  title: string | null;
  snippet: string;
  sha256: string;
  error: string | null;
  discovered: boolean;
};

export const probeHttp = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input as { url?: string; expect?: string };
    return {
      url: String(body.url ?? "").trim(),
      expect: String(body.expect ?? "").trim(),
    };
  })
  .handler(async ({ data }): Promise<ProbeResult> => {
    const started = Date.now();
    if (!data.url) {
      return {
        ok: false,
        allowed: false,
        url: "",
        status: null,
        ms: 0,
        title: null,
        snippet: "",
        sha256: "",
        error: "BLOCKED — ENDPOINT NOT CONFIGURED",
        discovered: false,
      };
    }
    if (!allowlisted(data.url)) {
      return {
        ok: false,
        allowed: false,
        url: data.url,
        status: null,
        ms: Date.now() - started,
        title: null,
        snippet: "",
        sha256: "",
        error: "BLOCKED — NOT AUTHORIZED",
        discovered: false,
      };
    }

    const headers: Record<string, string> = {
      Accept: "text/html, application/json;q=0.9, */*;q=0.8",
      "User-Agent": "BlackWing-probe/1.0",
    };
    const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
    const host = new URL(data.url).hostname;
    if (host === "api.github.com" && token) {
      headers.Authorization = `Bearer ${token}`;
      headers.Accept = "application/vnd.github+json";
    }

    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 12000);
    try {
      const res = await fetch(data.url, {
        method: "GET",
        headers,
        redirect: "follow",
        signal: ac.signal,
      });
      const buf = Buffer.from(await res.arrayBuffer());
      const sha256 = createHash("sha256").update(buf).digest("hex");
      const text = buf.toString("utf8").slice(0, 80_000);
      const titleMatch = text.match(/<title[^>]*>([^<]*)<\/title>/i);
      const title = titleMatch?.[1]?.trim() ?? null;
      let snippet = text.replace(/\s+/g, " ").slice(0, 280);
      if (host === "api.github.com") {
        try {
          const json = JSON.parse(text) as { full_name?: string; message?: string; sha?: string };
          snippet = json.full_name
            ? `full_name=${json.full_name}`
            : json.message
              ? json.message
              : snippet;
        } catch {
          /* keep text snippet */
        }
      }
      const expect = data.expect.toLowerCase();
      const bodyHit = !expect || text.toLowerCase().includes(expect);
      const discovered = res.status >= 200 && res.status < 400;
      const verified = discovered && bodyHit;
      return {
        ok: verified,
        allowed: true,
        url: data.url,
        status: res.status,
        ms: Date.now() - started,
        title,
        snippet,
        sha256,
        error: discovered
          ? verified
            ? null
            : "PARTIAL / UNVERIFIED — body did not match postcondition"
          : `BLOCKED — ADAPTER UNREACHABLE (${res.status})`,
        discovered,
      };
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError";
      return {
        ok: false,
        allowed: true,
        url: data.url,
        status: null,
        ms: Date.now() - started,
        title: null,
        snippet: "",
        sha256: "",
        error: aborted ? "BLOCKED — ADAPTER UNREACHABLE (timeout)" : "BLOCKED — ADAPTER UNREACHABLE",
        discovered: false,
      };
    } finally {
      clearTimeout(timer);
    }
  });
