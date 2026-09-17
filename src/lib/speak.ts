import { createServerFn } from "@tanstack/react-start";

const cache = new Map<string, string>();
const MAX_CHARS = 800;

export const synthesizeSpeech = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = input as { text?: string; voice?: string };
    const text = (body.text ?? "").trim().slice(0, MAX_CHARS);
    if (!text) throw new Error("Nothing to speak.");
    const voice = body.voice === "eve" ? "eve" : "atlas";
    return { text, voice };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return { ok: false as const, error: "Voice is not available in this environment." };
    }

    const { createHash } = await import("node:crypto");
    const cacheKey = createHash("sha256")
      .update(`${data.voice}\n${data.text}`)
      .digest("hex");
    const cached = cache.get(cacheKey);
    if (cached) return { ok: true as const, audio: cached, cached: true };

    const res = await fetch("https://api.x.ai/v1/tts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ text: data.text, voice_id: data.voice }),
    });

    if (!res.ok) {
      return { ok: false as const, error: `Voice API error ${res.status}` };
    }

    const contentType = res.headers.get("content-type") ?? "";
    let audio: string;
    if (contentType.includes("application/json")) {
      const json = (await res.json()) as {
        audio?: string;
        data?: string;
      };
      audio = json.audio ?? json.data ?? "";
      if (!audio) {
        return { ok: false as const, error: "Voice API returned no audio." };
      }
    } else {
      audio = Buffer.from(await res.arrayBuffer()).toString("base64");
    }

    if (cache.size > 16) cache.clear();
    cache.set(cacheKey, audio);
    return { ok: true as const, audio, cached: false };
  });
