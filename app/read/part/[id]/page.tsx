import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crumb from "@/components/Crumb";
import ContentsNav from "@/components/ContentsNav";
import { parts, findings } from "@/lib/content";

export function generateStaticParams() {
  return parts.filter((p) => !p.omitted).map((p) => ({ id: p.id.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = parts.find((x) => x.id.toLowerCase() === id);
  return { title: p ? `Part ${p.id}: ${p.name}` : "Part" };
}

export default async function PartPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const part = parts.find((x) => x.id.toLowerCase() === id);
  if (!part || part.omitted) notFound();
  const count = (aid: string) => findings.filter((f) => f.article === aid).length;
  let lastChapter: string | null = null;
  return (
    <>
      <Crumb>Read · Part {part.id} · {part.name}</Crumb>
      <div className="two-col">
        <ContentsNav current={`part-${part.id}`} />
        <div className="main">
          <div className="label">Part {part.id}</div>
          <h1 style={{ margin: "8px 0", fontSize: 40 }}>{part.name}</h1>
          <p className="lede" style={{ margin: "0 0 18px" }}>
            {part.count === 1 ? `Article ${part.range}.` : `Articles ${part.range}.`} Open any article for its printed text and the edition&apos;s own notes.
          </p>
          {part.sections.map((s, si) => {
            const showChapter = s.chapter && s.chapter !== lastChapter;
            lastChapter = s.chapter;
            return (
              <div key={si}>
                {showChapter && <h2 style={{ margin: "28px 0 4px", fontSize: 22 }}>Chapter {s.chapter} · {s.chapterName}</h2>}
                {s.group && <div className="label" style={{ padding: "18px 0 6px" }}>{s.group}</div>}
                {s.articles.map((a) => {
                  const omitted = a.status === "omitted";
                  const n = count(a.id);
                  const inner = (
                    <>
                      <span style={{ color: omitted ? undefined : "var(--navy)", fontWeight: omitted ? 400 : 600 }}>{a.id}</span>
                      <span>{a.title}</span>
                      <span className="sans" style={{ fontSize: 12 }}>
                        {omitted ? "Omitted" : n > 0 ? <span style={{ padding: "2px 8px", background: "#f2e7d8", color: "var(--copper-dark)" }}>{n} finding{n > 1 ? "s" : ""}</span> : null}
                      </span>
                    </>
                  );
                  const style: React.CSSProperties = { display: "grid", gridTemplateColumns: "70px minmax(0,1fr) 110px", gap: 16, padding: "10px 0", borderBottom: "1px solid var(--rule-2)", fontSize: 15, textDecoration: "none", color: omitted ? "#8a8270" : "var(--ink)" };
                  return (
                    <Link key={a.id} href={`/article/${a.id}`} style={style}>{inner}</Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
