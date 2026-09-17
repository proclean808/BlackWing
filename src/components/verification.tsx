import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { CHECKS } from "@/lib/spec";

const KEY = "hermes-obsidian-checks-v2";

export function Verification() {
  const [on, setOn] = useState<boolean[]>(() => CHECKS.map(() => false));

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as boolean[];
      if (Array.isArray(parsed) && parsed.length === CHECKS.length) setOn(parsed);
    } catch {
      /* ignore */
    }
  }, []);

  function toggle(i: number) {
    setOn((prev) => {
      const next = prev.map((v, idx) => (idx === i ? !v : v));
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  const done = on.filter(Boolean).length;

  return (
    <section
      id="verification"
      data-title="acceptance verification checklist doctor mcp"
    >
      <h2>Verification gate</h2>
      <p className="section-intro">
        The build is accepted only when the runtime proves the configured
        surface—never because the documentation says it exists. Mark what you
        have actually verified. {done}/{CHECKS.length} complete.
      </p>
      <div className="checklist">
        {CHECKS.map((item, i) => (
          <button
            key={item}
            type="button"
            className={on[i] ? "check on" : "check"}
            onClick={() => toggle(i)}
            aria-pressed={on[i]}
          >
            <span className="mark">{on[i] ? <Check className="size-3" /> : null}</span>
            <span>{item}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
