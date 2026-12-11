import Link from "next/link";
import { findings, articleIds } from "@/lib/content";
import SearchBox from "@/components/SearchBox";

const FOUNDATIONS = [
  { deva: "न्याय", name: "Nyāya", body: "Turns each article into a rule, reasons in five steps, tests readings by their consequences (tarka), and names every faulty reason." },
  { deva: "मीमांसा", name: "Mīmāṃsā", body: "Reads commands and exceptions, and ranks conflicting readings by Jaimini's six grounds." },
  { deva: "वाद", name: "Vāda", body: "Debate in good faith: the opposing case stated first, at its strongest, before any reply." },
];

const WAYS = [
  { label: "Read", href: "/read", body: "The full text, page by page, with notes in the margin." },
  { label: "Reason", href: "/reason", body: "Does an article apply to you? Follow the argument." },
  { label: "Audit", href: "/audit", body: "Defects in the official text, each classified." },
  { label: "Method", href: "/method", body: "How the traditions are applied, and why they transfer." },
];

export default function Home() {
  const featured = findings[0];
  return (
    <>
      <section className="bordered" style={{ padding: "64px 48px 56px", textAlign: "center" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <div className="label">Indian knowledge systems × Constitution of India</div>
          <h1 style={{ margin: 0, fontSize: "clamp(36px, 6vw, 54px)", lineHeight: 1.12 }}>
            Indian logic reads
            <br />
            the Indian Constitution.
          </h1>
          <p className="lede" style={{ margin: 0, maxWidth: 620 }}>
            Every article as a rule you can follow: who it covers, when it applies, what follows. Reasoned with Nyāya, ranked
            with Mīmāṃsā, debated in the way of Vāda.
          </p>
          <SearchBox ids={articleIds} />
          <div className="sans muted" style={{ fontSize: 13 }}>
            <Link href="/article/21">Article 21</Link> · <Link href="/article/14">Article 14</Link> ·{" "}
            <Link href="/article/31C">Article 31C</Link> · <Link href="/article/32">Article 32</Link>
          </div>
        </div>
      </section>

      <section className="section bordered">
        <div className="label" style={{ marginBottom: 20 }}>Three foundations of inquiry</div>
        <div className="grid-auto">
          {FOUNDATIONS.map((f) => (
            <div key={f.name} style={{ border: "1px solid var(--rule)", padding: "22px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="deva" lang="sa" style={{ fontSize: 34 }}>{f.deva}</div>
              <div style={{ fontSize: 18 }}>{f.name}</div>
              <div className="sans" style={{ fontSize: 14, lineHeight: 1.55, color: "var(--ink-2)" }}>{f.body}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="section bordered">
        <div className="label" style={{ marginBottom: 20 }}>Four ways in</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", borderTop: "1px solid var(--rule)" }}>
          {WAYS.map((w) => (
            <Link key={w.label} href={w.href} style={{ padding: "20px 20px 20px 0", borderBottom: "1px solid var(--rule)", textDecoration: "none", color: "var(--ink)" }}>
              <div style={{ fontSize: 19 }}>{w.label} →</div>
              <div className="sans" style={{ fontSize: 14, lineHeight: 1.5, color: "var(--ink-2)", marginTop: 6 }}>{w.body}</div>
            </Link>
          ))}
        </div>
      </section>

      {featured && (
        <section style={{ background: "var(--navy)", color: "#fff", padding: "32px 48px 36px" }}>
          <div className="label" style={{ color: "#d9b27c", marginBottom: 14 }}>Featured finding</div>
          <div style={{ fontSize: 22, marginBottom: 10 }}>Article {featured.article}: printed, but not the law</div>
          <p style={{ margin: "0 0 10px", maxWidth: 820, fontSize: 16, lineHeight: 1.6, color: "#dce1ec" }}>
            {featured.headline} Nyāya calls this <em>bādhita</em>: a claim overruled by a stronger source.
          </p>
          <Link href={`/audit/${featured.id}`} className="sans" style={{ fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase", color: "#d9b27c", textDecoration: "none" }}>
            See the finding →
          </Link>
        </section>
      )}
    </>
  );
}
