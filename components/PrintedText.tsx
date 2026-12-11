import { printedSource, type PrintedFootnote } from "@/lib/content";

export type Printable = { body: string[]; indent: number[]; italicSpans: string[]; footnotes: PrintedFootnote[]; printedPages: (number | null)[] };

// Renders an article as printed in the official edition. Footnote markers in the
// extracted text look like [^PAGE.MARK]; they become superscripts linked to the notes.
// The edition prints struck-down words in italics; long italic runs are shown that way here.
function withItalics(text: string, italics: string[], key: string): React.ReactNode[] {
  const runs = italics.filter((t) => t.length >= 10 && text.includes(t));
  if (!runs.length) return [text];
  const out: React.ReactNode[] = [];
  let rest = text;
  let i = 0;
  for (const r of runs) {
    const at = rest.indexOf(r);
    if (at < 0) continue;
    if (at) out.push(rest.slice(0, at));
    out.push(<em key={`${key}-${i++}`}>{r}</em>);
    rest = rest.slice(at + r.length);
  }
  if (rest) out.push(rest);
  return out;
}

function withMarkers(text: string, order: Map<string, number>, italics: string[] = []) {
  const out: React.ReactNode[] = [];
  const re = /\[\^([^\]]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(...withItalics(text.slice(last, m.index), italics, `i${m.index}`));
    const n = order.get(m[1]);
    out.push(
      <sup key={m.index} className="sans" style={{ fontSize: 11, color: "var(--navy)" }}>
        <a href={`#fn-${m[1]}`}>{n ?? "*"}</a>
      </sup>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(...withItalics(text.slice(last), italics, "end"));
  return out;
}

export default function PrintedText({ a, quote = true, side }: { a: Printable; quote?: boolean; side?: (i: number) => React.ReactNode }) {
  const order = new Map(a.footnotes.map((f, i) => [f.ref, i + 1]));
  const pp = a.printedPages.filter((p): p is number => p !== null);
  const pages = pp.length > 1 ? `pages ${pp[0]}–${pp[pp.length - 1]}` : `page ${pp[0]}`;
  return (
    <div style={{ maxWidth: side ? 1140 : 860 }}>
      <blockquote style={quote ? { margin: 0, padding: "18px 22px", borderLeft: "4px solid var(--copper)", background: "var(--paper-3)", fontSize: 18, lineHeight: 1.6 } : { margin: 0, fontSize: 17, lineHeight: 1.65 }}>
        {a.body.map((p, i) =>
          p.includes(" | ") ? (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "minmax(140px, 1fr) 3fr", gap: 18, padding: "8px 0", borderBottom: "1px solid var(--rule-2)" }}>
              {p.split(" | ").slice(0, 2).map((cell, ci) => (
                <div key={ci}>{withMarkers(cell, order, a.italicSpans)}</div>
              ))}
            </div>
          ) : side ? (
            <div key={i} className="annot-row" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 250px", gap: 26, padding: "8px 0", borderBottom: side(i) ? "1px solid rgba(0,0,0,0.06)" : "none" }}>
              <p style={{ margin: 0, paddingLeft: (a.indent[i] ?? 0) * 22 }}>{withMarkers(p, order, a.italicSpans)}</p>
              <div className="annot-note">{side(i)}</div>
            </div>
          ) : (
            <p key={i} style={{ margin: i ? "10px 0 0" : 0, paddingLeft: (a.indent[i] ?? 0) * 22 }}>
              {withMarkers(p, order, a.italicSpans)}
            </p>
          )
        )}
      </blockquote>
      <div className="sans muted" style={{ fontSize: 12, margin: "8px 0 0" }}>
        As printed in {printedSource.title}{pp.length ? `, ${pages}` : ""}. Square brackets and notes are the edition&apos;s own.
      </div>
      {a.footnotes.length > 0 && (
        <ol className="sans" style={{ margin: "12px 0 0", paddingLeft: 20, fontSize: 13, lineHeight: 1.5, color: "var(--ink-2)" }}>
          {a.footnotes.map((f) => (
            <li key={f.ref} id={`fn-${f.ref}`} style={{ marginBottom: 4 }}>
              {f.pendingAmendment && <strong style={{ color: "var(--copper-dark)" }}>Not yet in force: </strong>}
              {f.text}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
