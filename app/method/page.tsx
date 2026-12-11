import type { Metadata } from "next";
import Link from "next/link";
import Crumb from "@/components/Crumb";
import { ontology } from "@/lib/content";

export const metadata: Metadata = { title: "Method" };

const QUESTIONS = [
  ["What does it say?", "The text as printed and as the law stands, settled by the official text and the courts.", "var(--navy)"],
  ["Is the reasoning consistent?", "Rule frames, defects and graded readings, settled by the method, shown step by step.", "var(--navy)"],
  ["What ought it to say?", "Each side at its strongest. This site takes no position.", "var(--copper)"],
];

export default function MethodPage() {
  return (
    <>
      <Crumb>Method</Crumb>
      <section className="section" style={{ maxWidth: 948 }}>
        <h1 style={{ margin: "0 0 12px", fontSize: 40 }}>How My Constitution reads the Constitution</h1>
        <p className="lede" style={{ margin: 0, fontSize: 18 }}>
          Two classical Indian traditions of reasoning, applied with their sources shown. Nyāya, with its method of testing
          (tarka), checks whether an argument from the text holds. Mīmāṃsā, built to interpret authoritative texts, reads
          commands and exceptions and ranks competing readings. Vāda, debate in good faith, frames the questions on which
          reasonable people differ.
        </p>
      </section>
      <section className="section" style={{ paddingTop: 8 }}>
        <div className="label" style={{ marginBottom: 14 }}>Three questions, kept apart</div>
        <div className="grid-auto">
          {QUESTIONS.map(([q, b, c]) => (
            <div key={q} style={{ borderTop: `3px solid ${c}`, paddingTop: 12 }}>
              <div style={{ fontSize: 19 }}>{q}</div>
              <p className="sans" style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.55, color: "var(--ink-2)" }}>{b}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section" style={{ borderTop: "1px solid var(--rule)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
          <div className="label">Five layers of the ontology</div>
          <Link href="/method/ontology" className="sans" style={{ fontSize: 14 }}>See every term →</Link>
        </div>
        <ol style={{ margin: 0, padding: 0, listStyle: "none", borderTop: "1px solid var(--rule)" }}>
          {ontology.layers.map((l) => (
            <li key={l.id} style={{ display: "grid", gridTemplateColumns: "40px 220px minmax(0,1fr)", gap: 16, padding: "12px 0", borderBottom: "1px solid var(--rule)", fontSize: 16 }}>
              <span style={{ color: "var(--copper)" }}>{l.n}</span>
              <Link href={`/method/ontology#${l.id}`} style={{ color: "var(--ink)" }}>{l.name}</Link>
              <span className="sans" style={{ fontSize: 14, color: "var(--ink-2)" }}>{l.sanskrit}: {l.question.toLowerCase()}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="section grid-auto" style={{ paddingTop: 8 }}>
        <div>
          <div className="label" style={{ margin: "12px 0 10px" }}>Why these traditions transfer</div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>
            Mīmāṃsā was built to read the Veda. Applying it to a modern constitution needs an argument, and each finding states
            whether its principle transfers directly, by analogy, or is contested. The full essay is published on 26 January 2027.
          </p>
        </div>
        <div>
          <div className="label" style={{ margin: "12px 0 10px" }}>Review and independence</div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>
            Every page shows whether it has been reviewed. The audit runs blind on primary sources, and is compared with other
            projects only after its results are frozen.
          </p>
        </div>
      </section>
    </>
  );
}
