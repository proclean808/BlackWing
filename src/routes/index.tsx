import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: BlackWing });

const lifecycle = ["INTENT","PLAN","DISCOVER","PREFLIGHT","AUTHORIZE","EXECUTE","TRACE","VERIFY","RECEIPT"];
const threadFlow = ["SerpenTine","ThreadSnake","AutoThread","ThreadSpool","ThreadSpindle","ThreadLocks","ThreadGraph","ThreadWeaver","Tapestry","ThreadLocker"];

function BlackWing() {
  return (
    <main style={{maxWidth:1120,margin:"0 auto",padding:"32px 20px 80px"}}>
      <header style={{display:"flex",justifyContent:"space-between",gap:20,alignItems:"center",marginBottom:48}}>
        <div>
          <div style={{fontSize:12,letterSpacing:".16em",opacity:.65}}>ORBITAL CONTROL SURFACE</div>
          <h1 style={{fontSize:42,margin:"8px 0 4px"}}>BlackWing</h1>
          <p style={{margin:0,opacity:.75}}>Voice-first MCP + CLI control surface for real operations.</p>
        </div>
        <div style={{fontSize:12,border:"1px solid currentColor",borderRadius:999,padding:"8px 12px"}}>RUNTIME EVIDENCE REQUIRED</div>
      </header>

      <section style={{border:"1px solid rgba(127,127,127,.35)",borderRadius:18,padding:24,marginBottom:24}}>
        <div style={{fontSize:12,opacity:.6,marginBottom:8}}>CONVERSATION / INTENT</div>
        <h2 style={{margin:"0 0 8px"}}>What do you want BlackWing to do?</h2>
        <p style={{opacity:.72,margin:"0 0 20px"}}>Voice or text creates a proposal. No model response is execution evidence.</p>
        <div style={{border:"1px solid rgba(127,127,127,.35)",borderRadius:14,padding:"16px 18px",opacity:.8}}>Describe an operation…</div>
      </section>

      <section style={{marginBottom:32}}>
        <h2>Operation lifecycle</h2>
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
          {lifecycle.map((x,i)=><span key={x} style={{border:"1px solid rgba(127,127,127,.35)",borderRadius:999,padding:"8px 10px",fontSize:12}}>{i+1}. {x}</span>)}
        </div>
        <p style={{fontSize:13,opacity:.7}}>Models propose → AlphaDroid admits → Logic Lattice authorizes → adapters execute → independent verifier proves → BetaDroid commits → Evidence Ledger receipts.</p>
      </section>

      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginBottom:32}}>
        {[
          ["NOW","Current objective, capability health and active operation."],
          ["TEAM","Actually connected models, agents and adapters."],
          ["OPERATIONS","Planned, authorized, executing, blocked and verified work."],
          ["APPROVALS","Consequential actions routed by Logic Lattice."],
          ["EVIDENCE","Execution traces, postconditions and receipts."],
        ].map(([a,b])=><article key={a} style={{border:"1px solid rgba(127,127,127,.35)",borderRadius:14,padding:16}}><b>{a}</b><p style={{fontSize:13,opacity:.7}}>{b}</p></article>)}
      </section>

      <section style={{border:"1px solid rgba(127,127,127,.35)",borderRadius:18,padding:24,marginBottom:24}}>
        <div style={{fontSize:12,opacity:.6}}>USER-OWNED INTELLIGENCE PLANE</div>
        <h2>ThreadLocker</h2>
        <p style={{opacity:.72}}>Resolve durable context before claims or operations. Provider sessions are sources, not canonical memory.</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
          {threadFlow.map((x,i)=><span key={x} style={{border:"1px solid rgba(127,127,127,.35)",borderRadius:8,padding:"8px 10px",fontSize:12}}>{i? "→ ":""}{x}</span>)}
        </div>
        <p style={{fontSize:13,opacity:.7}}>Threadology analyzes the ThreadGraph. ThreadMaps visualizes it. MemThreads provides durable authorized recall. OneThread reconstructs a coherent Work Thread. ThreadMaster orchestrates; ThreadSlacker parks cold material. ThreadCLAW is a donor/runtime candidate, not canonical authority.</p>
      </section>

      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:12}}>
        <article style={{border:"1px solid rgba(127,127,127,.35)",borderRadius:14,padding:18}}>
          <b>Capability discovery</b>
          <p style={{fontSize:13,opacity:.7}}>Android/Termux · PhoneCLAW · Hermes · MCP · CLI · HTTP/WS · GitHub · Vercel · browser · voice. Unavailable means BLOCKED—never simulated.</p>
        </article>
        <article style={{border:"1px solid rgba(127,127,127,.35)",borderRadius:14,padding:18}}>
          <b>First vertical slice</b>
          <p style={{fontSize:13,opacity:.7}}>Conversation → proposal → discovery → Logic Lattice → real GitHub/Vercel operation → evidence → HTTP/runtime verification → receipt.</p>
        </article>
      </section>

      <footer style={{marginTop:40,fontSize:12,opacity:.6}}>
        OBSERVED ≠ PROPOSED ≠ AUTHORIZED ≠ EXECUTED ≠ VERIFIED ≠ COMMITTED · MCP CONNECTIVITY ≠ AUTHORIZATION
      </footer>
    </main>
  );
}
