import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  dispatch,
  ledgerFrom,
  seedNotes,
  type DispatchInput,
  type LedgerEntry,
  type Note,
  type ToolResult,
} from "@/lib/vault";

type VaultCtx = {
  notes: Note[];
  ledger: LedgerEntry[];
  last: ToolResult | null;
  hops: string[];
  busy: boolean;
  run: (input: DispatchInput, hopIds?: string[]) => Promise<ToolResult>;
  deny: (summary: string, hopIds: string[]) => Promise<ToolResult>;
  reset: () => void;
};

const Ctx = createContext<VaultCtx | null>(null);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function reducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function VaultProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>(seedNotes);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [last, setLast] = useState<ToolResult | null>(null);
  const [hops, setHops] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const notesRef = useRef(notes);
  notesRef.current = notes;

  const run = useCallback(async (input: DispatchInput, hopIds?: string[]) => {
    setBusy(true);
    setLast(null);
    const sequence = hopIds ?? ["G", "H", "M", "O", "V"];
    setHops([]);
    const step = reducedMotion() ? 0 : 160;
    for (const id of sequence) {
      setHops((prev) => [...prev, id]);
      if (step) await sleep(step);
    }
    const out = dispatch(notesRef.current, input);
    notesRef.current = out.notes;
    setNotes(out.notes);
    setLast(out.result);
    setLedger((prev) => [ledgerFrom(out.result, input.path), ...prev].slice(0, 20));
    setBusy(false);
    return out.result;
  }, []);

  const deny = useCallback(async (summary: string, hopIds: string[]) => {
    setBusy(true);
    setLast(null);
    setHops([]);
    const step = reducedMotion() ? 0 : 160;
    for (const id of hopIds) {
      setHops((prev) => [...prev, id]);
      if (step) await sleep(step);
    }
    const result: ToolResult = {
      ok: false,
      status: 403,
      tool: "capability_request",
      hops: hopIds,
      data: null,
      error: summary,
    };
    setLast(result);
    setLedger((prev) => [ledgerFrom(result), ...prev].slice(0, 20));
    setBusy(false);
    return result;
  }, []);

  const reset = useCallback(() => {
    const seeded = seedNotes();
    notesRef.current = seeded;
    setNotes(seeded);
    setLedger([]);
    setLast(null);
    setHops([]);
  }, []);

  const value = useMemo(
    () => ({ notes, ledger, last, hops, busy, run, deny, reset }),
    [notes, ledger, last, hops, busy, run, deny, reset],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVault() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useVault must be used inside VaultProvider");
  return ctx;
}
