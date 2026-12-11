import TermLink from "@/components/TermLink";

type Note = { kind: string; term: string | null; role: string; binds?: string; protects?: string; pending?: boolean };
export type Iks = {
  status: { label: string; term: string | null; tone: "ok" | "pending" }[];
  notes: Record<string, Note>;
  audit: { rulesTested: number; findings: number; checks: { rule: string; term: string | null; name: string; result: string }[]; editorial?: string };
};


export function IksStatus({ iks }: { iks: Iks }) {
  return (
    <div className="sans" style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "0 0 18px", fontSize: 13 }}>
      {iks.status.map((s) => (
        <span key={s.label} style={{ padding: "6px 10px", background: s.tone === "ok" ? "#e3ebdd" : "#f2e7d8", color: s.tone === "ok" ? "#1f4d1a" : "var(--copper-dark)" }}>
          {s.label}{s.term && <> · <TermLink slug={s.term} /></>}
        </span>
      ))}
    </div>
  );
}

export function IksAudit({ iks }: { iks: Iks }) {
  const au = iks.audit;
  return (
    <div>
      <p style={{ margin: "0 0 12px", fontSize: 17 }}>
        <strong>Tested against {au.rulesTested} rules: {au.findings === 0 ? "no faults found." : `${au.findings} finding(s).`}</strong>{" "}
        <span className="sans muted" style={{ fontSize: 13 }}>What was checked and cleared is listed too. Sample run under the draft rule book, which is not yet frozen.</span>
      </p>
      <ol style={{ margin: 0, padding: 0, listStyle: "none", borderTop: "1px solid var(--rule)" }}>
        {au.checks.map((c) => (
          <li key={c.rule + c.name} style={{ display: "grid", gridTemplateColumns: "48px 230px minmax(0,1fr)", gap: 14, padding: "10px 0", borderBottom: "1px solid var(--rule)", fontSize: 15, lineHeight: 1.45 }} className="audit-row">
            <span className="sans" style={{ color: "var(--copper)" }}>{c.rule}</span>
            <span>{c.name}{c.term && <> · <TermLink slug={c.term} /></>}</span>
            <span>{c.result}</span>
          </li>
        ))}
      </ol>
      {au.editorial && (
        <p className="sans" style={{ margin: "14px 0 0", fontSize: 13, padding: "10px 12px", background: "var(--paper-3)" }}>
          <strong>Editorial note (not a Nyāya finding).</strong> {au.editorial}
        </p>
      )}
    </div>
  );
}

export function SideNote({ n }: { n?: Note }) {
  if (!n) return null;
  return (
    <div className="sans" style={{ fontSize: 12.5, lineHeight: 1.45, color: "var(--ink-2)", borderLeft: "3px solid var(--copper)", paddingLeft: 10 }}>
      <div style={{ fontWeight: 600, color: "var(--ink)" }}>
        {n.kind}{n.term && <> · <TermLink slug={n.term} /></>}
      </div>
      <div>{n.role}</div>
      {n.binds && n.binds !== "—" && <div className="muted">Binds: {n.binds} · Protects: {n.protects}</div>}
      {n.pending && <div style={{ color: "var(--copper-dark)" }}>A 1978 replacement awaits notification (note 1)</div>}
    </div>
  );
}
