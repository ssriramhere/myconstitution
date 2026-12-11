import type { Metadata } from "next";
import Link from "next/link";
import Crumb from "@/components/Crumb";
import ContentsNav from "@/components/ContentsNav";
import { parts, schedules, printedSource, allArticles } from "@/lib/content";

export const metadata: Metadata = { title: "Read: the Constitution of India" };

export default function ReadPage() {
  const inForce = allArticles.filter((a) => a.status !== "omitted").length;
  const row: React.CSSProperties = { display: "grid", gridTemplateColumns: "70px minmax(0,1fr) 140px", gap: 16, padding: "11px 0", borderBottom: "1px solid var(--rule-2)", fontSize: 16, textDecoration: "none", color: "var(--ink)" };
  return (
    <>
      <Crumb>Read · The Constitution of India</Crumb>
      <div className="two-col">
        <ContentsNav />
        <div className="main">
          <div className="label">The Constitution of India</div>
          <h1 style={{ margin: "8px 0", fontSize: 40 }}>The whole text, as printed</h1>
          <p className="lede" style={{ margin: "0 0 8px" }}>
            The Preamble, {parts.length} Parts, {allArticles.length} articles ({inForce} in force, the rest omitted over the years) and {schedules.length} Schedules.
            Open any article for its printed text and the edition&apos;s own notes.
          </p>
          <p className="sans muted" style={{ margin: "0 0 18px", fontSize: 13 }}>Text: {printedSource.title}, {printedSource.publisher}.</p>

          <Link href="/read/preamble" style={row}><span style={{ color: "var(--navy)", fontWeight: 600 }}></span><span>Preamble</span><span /></Link>
          <div className="label" style={{ padding: "20px 0 6px" }}>Parts</div>
          {parts.map((p) =>
            p.omitted ? (
              <div key={p.id} style={{ ...row, color: "#8a8270" }}><span>{p.id}</span><span>{p.name}</span><span className="sans" style={{ fontSize: 12 }}>Omitted</span></div>
            ) : (
              <Link key={p.id} href={`/read/part/${p.id.toLowerCase()}`} style={row}>
                <span style={{ color: "var(--navy)", fontWeight: 600 }}>{p.id}</span>
                <span>{p.name}</span>
                <span className="sans muted" style={{ fontSize: 12 }}>Art. {p.range}</span>
              </Link>
            )
          )}
          <div className="label" style={{ padding: "20px 0 6px" }}>Schedules</div>
          {schedules.map((s, i) => (
            <Link key={s.id} href={`/read/schedule/${s.id}`} style={row}>
              <span style={{ color: "var(--navy)", fontWeight: 600 }}>{i + 1}</span>
              <span>{s.name}</span>
              <span className="sans muted" style={{ fontSize: 12 }}>{(s.refs ?? "").replace(/\[\^[^\]]+\]/g, "").replace(/^[\[(]|[\])]$/g, "")}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
