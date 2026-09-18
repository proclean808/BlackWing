import type { Operation } from "@/lib/runtime";

const TONE: Record<string, string> = {
  VERIFIED: "ok",
  AUTHORIZED: "ok",
  EXECUTING: "warn",
  PLANNED: "warn",
  PROPOSED: "warn",
  PARTIAL: "warn",
  BLOCKED: "danger",
  FAILED: "danger",
  PROHIBITED: "danger",
};

export function OperationCard({
  op,
  onAuthorize,
}: {
  op: Operation;
  onAuthorize?: (id: string) => void;
}) {
  const needsGrant = op.authorization === "REQUIRED" && op.state === "PLANNED";
  return (
    <article className="op-card" data-state={op.state}>
      <header>
        <span className="mono">{op.capability}</span>
        <b className={`pill ${TONE[op.state] ?? ""}`}>{op.state}</b>
      </header>
      <dl>
        <div>
          <dt>Target</dt>
          <dd className="mono">{op.target || "—"}</dd>
        </div>
        <div>
          <dt>Intent</dt>
          <dd>{op.intent}</dd>
        </div>
        <div>
          <dt>Work Thread</dt>
          <dd className="mono">{op.workThread}</dd>
        </div>
        <div>
          <dt>ThreadLocks</dt>
          <dd>{op.threadLocks.length ? op.threadLocks.join(", ") : "none reachable"}</dd>
        </div>
        <div>
          <dt>Adapter</dt>
          <dd>{op.adapter}</dd>
        </div>
        <div>
          <dt>Risk</dt>
          <dd>{op.risk}</dd>
        </div>
        <div>
          <dt>Authorization</dt>
          <dd>{op.authorization}</dd>
        </div>
        <div>
          <dt>Execution</dt>
          <dd className="mono">{op.executionId ?? "—"}</dd>
        </div>
        <div>
          <dt>HTTP</dt>
          <dd className="mono">
            {op.http.status ?? "—"}
            {op.http.ms != null ? ` · ${op.http.ms}ms` : ""}
          </dd>
        </div>
        <div>
          <dt>Verification</dt>
          <dd>{op.verification}</dd>
        </div>
        <div>
          <dt>Postcondition</dt>
          <dd>{op.postcondition}</dd>
        </div>
        <div>
          <dt>Receipt</dt>
          <dd className="mono">{op.receiptId ?? "—"}</dd>
        </div>
      </dl>
      {op.blockedGate ? <p className="gate">{op.blockedGate}</p> : null}
      {needsGrant && onAuthorize ? (
        <button type="button" className="primary" onClick={() => onAuthorize(op.id)}>
          Authorize
        </button>
      ) : null}
    </article>
  );
}
