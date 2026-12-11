import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crumb from "@/components/Crumb";
import TermLink from "@/components/TermLink";
import { findings, terms } from "@/lib/content";

export function generateStaticParams() {
  return findings.map((f) => ({ id: f.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const f = findings.find((x) => x.id === id);
  return { title: f ? `Finding: Article ${f.article}` : "Finding", description: f?.headline };
}

export default async function FindingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const f = findings.find((x) => x.id === id);
  if (!f) notFound();
  const t = terms[f.term];
  const rows: [string, React.ReactNode][] = [
    ["Printed", <em key="p">&ldquo;{f.printed}&rdquo;</em>],
    ["The law", f.law],
    ["Why it matters", f.why],
    ["Fix", f.fix],
  ];
  return (
    <>
      <Crumb>Audit · Article {f.article} · Finding</Crumb>
      <section className="section" style={{ display: "flex", justifyContent: "center" }}>
        <article style={{ width: "100%", maxWidth: 760, background: "var(--paper)", border: "1px solid var(--rule)" }}>
          <div className="tricolour" aria-hidden="true" style={{ height: 6 }} />
          <div style={{ padding: "40px 44px", display: "flex", flexDirection: "column", gap: 24 }}>
            <div className="label">Audit finding · Article {f.article} · {f.status === "draft" ? "Draft" : "Reviewed"}</div>
            <h1 style={{ margin: 0, fontSize: "clamp(26px, 4vw, 34px)", lineHeight: 1.2 }}>{f.headline}</h1>
            <div style={{ display: "grid", gridTemplateColumns: "140px minmax(0,1fr)", columnGap: 20, borderTop: "2px solid var(--ink)", fontSize: 17, lineHeight: 1.5 }}>
              {rows.map(([k, v]) => (
                <div key={k} style={{ display: "contents" }}>
                  <div className="sans" style={{ padding: "14px 0", borderBottom: "1px solid var(--rule)", fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--ink-3)" }}>{k}</div>
                  <div style={{ padding: "14px 0", borderBottom: "1px solid var(--rule)" }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
              <div className="deva" lang="sa" style={{ fontSize: 44, lineHeight: 1 }}>{f.devanagari}</div>
              <div style={{ fontSize: 17, lineHeight: 1.45 }}>
                <TermLink slug={f.term}>{t?.iast ?? f.class}</TermLink>: {t?.meaning.toLowerCase()}.
              </div>
            </div>
            <div className="sans muted" style={{ fontSize: 13 }}>Source: {f.source}</div>
          </div>
        </article>
      </section>
      <section className="section" style={{ paddingTop: 0, textAlign: "center" }}>
        <Link href={`/article/${f.article}`} className="btn">Open Article {f.article} →</Link>{" "}
        <Link href="/audit" className="btn btn-outline">All findings</Link>
      </section>
    </>
  );
}
