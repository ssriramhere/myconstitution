import type { Metadata } from "next";
import Link from "next/link";
import Crumb from "@/components/Crumb";
import TermLink from "@/components/TermLink";
import { findings } from "@/lib/content";

export const metadata: Metadata = { title: "Audit: findings in Part III" };

const COLS = "90px 170px minmax(0,1fr) 110px";

export default function AuditPage() {
  return (
    <>
      <Crumb>Audit · Part III</Crumb>
      <section className="section" style={{ paddingBottom: 10 }}>
        <h1 style={{ margin: "0 0 10px", fontSize: 40 }}>What is wrong with the printed text</h1>
        <p className="lede" style={{ margin: "0 0 12px" }}>
          Defects found in the official 2026 edition of Part III, each classified by Nyāya&apos;s catalogue of faulty reasons
          (<TermLink slug="asrayasiddha">hetvābhāsa</TermLink>) and tied to its source. A finding is a fault in the text or its
          printing; it is not a view on what the law should be.
        </p>
        <p className="sans" style={{ margin: 0, padding: "10px 14px", background: "#f2e7d8", color: "var(--copper-dark)", fontSize: 13 }}>
          The blind audit of Part III is in progress. The findings below are drafts and will be replaced or confirmed by it.
        </p>
      </section>
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="sans hide-sm" style={{ display: "grid", gridTemplateColumns: COLS, gap: 16, padding: "10px 0", borderBottom: "2px solid var(--ink)", fontSize: 11, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--ink-3)" }}>
          <span>Article</span><span>Class</span><span>Finding</span><span>Status</span>
        </div>
        {findings.map((f) => (
          <Link key={f.id} href={`/audit/${f.id}`} style={{ display: "grid", gridTemplateColumns: COLS, gap: 16, alignItems: "start", padding: "18px 0", borderBottom: "1px solid var(--rule)", color: "var(--ink)", textDecoration: "none" }}>
            <span style={{ fontSize: 18, color: "var(--navy)" }}>Art. {f.article}</span>
            <span><span className="deva" lang="sa">{f.devanagari}</span> <span className="sans" style={{ fontSize: 13 }}>{f.class}</span></span>
            <span><span style={{ fontSize: 17 }}>{f.headline}</span><br /><span className="sans muted" style={{ fontSize: 13 }}>{f.source}</span></span>
            <span className="sans" style={{ fontSize: 12, color: "var(--copper-dark)" }}>{f.status === "draft" ? "Draft" : "Reviewed"}</span>
          </Link>
        ))}
        <p className="sans muted" style={{ margin: "18px 0 0", fontSize: 13 }}>
          Method: detection rules written and dated before the run; results frozen, then compared with other projects.{" "}
          <Link href="/method">How the audit works</Link>
        </p>
      </section>
    </>
  );
}
