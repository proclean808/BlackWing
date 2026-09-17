import { useRef, useState } from "react";
import { Volume2, Square, Loader } from "lucide-react";
import { synthesizeSpeech } from "@/lib/speak";

type Props = {
  text: string;
  label?: string;
  className?: string;
};

export function ListenButton({ text, label = "Listen", className }: Props) {
  const [state, setState] = useState<"idle" | "loading" | "playing" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  async function toggle() {
    if (state === "playing") {
      audioRef.current?.pause();
      audioRef.current = null;
      setState("idle");
      return;
    }
    if (state === "loading") return;
    setError(null);
    setState("loading");
    try {
      const res = await synthesizeSpeech({ data: { text, voice: "atlas" } });
      if (!res.ok) {
        setError(res.error);
        setState("error");
        return;
      }
      const audio = new Audio(`data:audio/mpeg;base64,${res.audio}`);
      audioRef.current = audio;
      audio.onended = () => setState("idle");
      audio.onerror = () => {
        setError("Playback failed.");
        setState("error");
      };
      await audio.play();
      setState("playing");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Voice failed.");
      setState("error");
    }
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        className={className ?? "chip"}
        onClick={toggle}
        aria-pressed={state === "playing"}
      >
        {state === "loading" ? (
          <Loader className="size-3.5 animate-spin" />
        ) : state === "playing" ? (
          <Square className="size-3.5" />
        ) : (
          <Volume2 className="size-3.5" />
        )}
        {state === "playing" ? "Stop" : label}
      </button>
      {error ? <p className="audio-err">{error}</p> : null}
    </span>
  );
}
