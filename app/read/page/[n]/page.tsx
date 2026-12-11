import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crumb from "@/components/Crumb";
import DraftBanner from "@/components/DraftBanner";
import TermLink from "@/components/TermLink";
import { pages } from "@/lib/content";

export function generateStaticParams() {
  return pages.map((p) => ({ n: String(p.page) }));
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params;
  return { title: `Part III, page ${n}` };
}

const NOTE_STYLE: Record<string, React.CSSProperties> = {
  status: { border: "1px solid #c9dcc1", background: "#f4f8f1" },
  exception: { border: "1px solid #e3d3bc", background: "#fbf5ec" },
  default: { border: "1px solid var(--rule)", background: "var(--paper-2)" },
};
const NOTE_COLOUR: Record<string, string> = { status: "var(--green)", exception: "var(--copper)", default: "var(--navy)" };

export default async function PageView({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const page = pages.find((p) => String(p.page) === n);
  if (!page) notFound();
  const idx = pages.indexOf(page);
  const prev = pages[idx - 1];
  const next = pages[idx + 1];
  return (
    <>
      <Crumb>Read · Part III · Page view</Crumb>
      {!page.reviewed && <DraftBanner />}
      <div className="bordered sans" style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "center", padding: "14px 48px", fontSize: 13 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {prev ? <Link className="btn btn-outline" href={`/read/page/${prev.page}`} aria-label="Previous page">‹</Link> : <span className="btn btn-outline" aria-disabled="true" style={{ opacity: 0.4 }}>‹</span>}
          <span style={{ padding: "0 6px" }}>Part {page.part} · Page {page.page} of the {page.pdf}</span>
          {next ? <Link className="btn btn-outline" href={`/read/page/${next.page}`} aria-label="Next page">›</Link> : <span className="btn btn-outline" aria-disabled="true" style={{ opacity: 0.4 }}>›</span>}
        </div>
        <div className="muted">
          <span className="mark-rule">Rule</span> &nbsp; <span className="mark-exception">Exception</span> &nbsp;
          <span style={{ background: "#eaf2e5", padding: "0 4px" }}>Status note</span> &nbsp; Defects on this page: {page.defects}
        </div>
      </div>

      <div className="two-col" style={{ flexDirection: "row-reverse" }}>
        <aside className="side" style={{ flex: "1 1 360px", padding: "32px 48px 40px 0", display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="label" style={{ color: "var(--ink-3)", fontSize: 11 }}>Ṭīkā · notes on this page</div>
          {page.notes.map((note) => {
            const k = note.kind ?? "default";
            return (
              <div key={note.key} id={`note-${note.key}`} style={{ ...NOTE_STYLE[k], padding: "16px 18px" }}>
                <div className="sans" style={{ fontSize: 12, fontWeight: 600, color: NOTE_COLOUR[k] }}>{note.key} · {note.title}</div>
                <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: 1.55 }}>{note.body}</p>
                {note.terms && (
                  <div className="sans" style={{ fontSize: 12, marginTop: 8, display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {note.terms.map((t) => <TermLink key={t} slug={t} />)}
                  </div>
                )}
                {note.timeline && (
                  <div aria-label="Status timeline" className="sans" style={{ display: "flex", fontSize: 12, textAlign: "center", marginTop: 10 }}>
                    {note.timeline.map(([a, b], i) => (
                      <div key={i} style={{ flex: i === 1 ? 3 : 2, padding: "6px 4px", background: ["var(--paper-3)", "#f2e7d8", "#d7e6cf"][i], borderLeft: i ? "2px solid var(--paper-2)" : undefined }}>
                        {a}<br />{b}
                      </div>
                    ))}
                  </div>
                )}
                {note.link && <Link href={note.link} className="sans" style={{ display: "inline-block", marginTop: 8, fontSize: 13 }}>Open the article page →</Link>}
              </div>
            );
          })}
          <div className="sans muted" style={{ fontSize: 13, lineHeight: 1.5 }}>On this page: printed text and the law in force are the same.</div>
        </aside>

        <article className="main" style={{ border: 0, padding: "32px 48px 40px" }}>
          <div style={{ background: "var(--paper-2)", border: "1px solid var(--rule)", padding: "36px 44px", fontSize: 17, lineHeight: 1.85 }}>
            <div className="label" style={{ color: "var(--ink-3)", fontSize: 11, marginBottom: 16 }}>Mūla · the text as printed</div>
            {page.blocks.map((b) => (
              <div key={b.article} id={`art-${b.article}`} style={{ marginBottom: 20, ...(b.status ? { background: "#eaf2e5", padding: "4px 8px", margin: "0 -8px 20px" } : {}) }}>
                {b.clauses.map((clause, ci) => (
                  <p key={ci} style={{ margin: "0 0 6px" }}>
                    {ci === 0 && (
                      <>
                        <Link href={`/article/${b.article}`} style={{ color: "inherit", fontWeight: 700, textDecoration: "none" }}>{b.article}. {b.heading}</Link>—
                      </>
                    )}
                    {clause.map(([kind, text], si) => (
                      <span key={si} className={kind === "rule" ? "mark-rule" : kind === "exception" ? "mark-exception" : undefined}>{text}</span>
                    ))}
                    {ci === b.clauses.length - 1 && b.note && (
                      <sup className="sans" style={{ fontWeight: 600, color: "var(--navy)" }}> <a href={`#note-${b.note}`}>{b.note}</a></sup>
                    )}
                  </p>
                ))}
                {b.continues && <div className="sans muted" style={{ fontSize: 13 }}>Article {b.article} continues on page {b.continues} →</div>}
              </div>
            ))}
            <div style={{ marginTop: 26, paddingTop: 12, borderTop: "1px solid var(--rule)", fontSize: 13, lineHeight: 1.5, color: "var(--ink-3)" }}>
              {page.footnotes.map((f) => <div key={f}>Official footnote: {f}</div>)}
            </div>
          </div>
        </article>
      </div>
    </>
  );
}
