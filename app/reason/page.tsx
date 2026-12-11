import type { Metadata } from "next";
import Link from "next/link";
import Crumb from "@/components/Crumb";
import { reasonExamples } from "@/lib/content";

export const metadata: Metadata = { title: "Reason: does an article apply to you?" };

export default function ReasonPage() {
  return (
    <>
      <Crumb>Reason · Does an article apply to you?</Crumb>
      <section className="section" style={{ paddingBottom: 16 }}>
        <h1 style={{ margin: "0 0 10px", fontSize: 40 }}>Does an article apply to you?</h1>
        <p className="lede" style={{ margin: 0 }}>
          Start from a situation. Each example walks through the five steps of a Nyāya argument: claim, reason, precedent,
          application, conclusion, with the source for each step. It explains the reasoning; it does not decide your case.
        </p>
      </section>
      <section className="section" style={{ paddingTop: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          {reasonExamples.map((e) => {
            const inner = (
              <>
                <div className="label">{e.topic}</div>
                <div style={{ fontSize: 18, lineHeight: 1.45 }}>&ldquo;{e.situation}&rdquo;</div>
                <div className="sans" style={{ fontSize: 13, color: e.ready ? "var(--navy)" : "var(--ink-3)" }}>
                  {e.ready ? `Follow the reasoning · Article ${e.article} →` : `Article ${e.article} · example in preparation`}
                </div>
              </>
            );
            const style: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 10, padding: "22px 20px", border: "1px solid var(--rule)", background: "#fbf8f1", color: "var(--ink)", textDecoration: "none", opacity: e.ready ? 1 : 0.75 };
            return e.ready ? (
              <Link key={e.topic} href={`/article/${e.article}#${e.example}`} style={style}>{inner}</Link>
            ) : (
              <div key={e.topic} style={style}>{inner}</div>
            );
          })}
        </div>
        <div className="sans" style={{ marginTop: 24, padding: "18px 20px", border: "1px dashed #c9bfa8", fontSize: 14, lineHeight: 1.55, color: "var(--ink-2)" }}>
          Describing your own situation in your own words comes in Phase 2. For your own case, consult a lawyer or free legal aid.
        </div>
      </section>
    </>
  );
}
