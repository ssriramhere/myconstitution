import type { Metadata } from "next";
import Link from "next/link";
import Crumb from "@/components/Crumb";
import { ontology } from "@/lib/content";

export const metadata: Metadata = { title: "Ontology" };

const GRADE: Record<string, [string, string]> = {
  Direct: ["#e3ebdd", "#1f4d1a"],
  Analogical: ["#e6e9f0", "#22304f"],
  Contested: ["#f2e7d8", "#7a4e22"],
};
const COLS = "200px minmax(0,1fr) minmax(0,1fr) 110px";

export default function OntologyPage() {
  return (
    <>
      <Crumb>Method · Ontology</Crumb>
      <section className="section" style={{ paddingBottom: 20 }}>
        <h1 style={{ margin: "0 0 10px", fontSize: 40 }}>The ontology</h1>
        <p className="lede" style={{ margin: "0 0 14px" }}>
          Every Sanskrit term used on this site: what it meant in its tradition, what it does here, and how safely it carries over.
        </p>
        <div className="sans" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", fontSize: 12 }}>
          {Object.entries(GRADE).map(([g, [bg, fg]]) => <span key={g} style={{ padding: "4px 10px", background: bg, color: fg }}>{g}</span>)}
          <span className="muted">Direct: about reasoning itself · Analogical: carried over from Vedic interpretation · Contested: the mapping needs defending</span>
        </div>
      </section>
      <div className="two-col">
        <nav className="side" aria-label="Layers" style={{ paddingTop: 8, fontSize: 15 }}>
          <div className="label" style={{ marginBottom: 8 }}>Five layers</div>
          {ontology.layers.map((l) => (
            <a key={l.id} href={`#${l.id}`} style={{ display: "flex", gap: 10, padding: "8px 0", color: "var(--ink)", textDecoration: "none" }}>
              <span style={{ color: "var(--copper)" }}>{l.n}</span>
              <span>{l.name}<br /><span className="sans muted" style={{ fontSize: 12 }}>{l.sanskrit}</span></span>
            </a>
          ))}
          <div className="sans" style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--rule)", fontSize: 13, lineHeight: 1.6 }}>
            <a href="/ontology.json">Download the ontology (JSON)</a><br />
            <Link href="/method">Back to Method</Link>
          </div>
        </nav>
        <div className="main" style={{ paddingTop: 8 }}>
          {ontology.layers.map((l) => (
            <section key={l.id} id={l.id} style={{ paddingBottom: 28 }}>
              <div className="label">Layer {l.n} · {l.sanskrit}</div>
              <h2 style={{ margin: "6px 0 4px", fontSize: 28 }}>{l.name}</h2>
              <p className="sans" style={{ margin: "0 0 10px", fontSize: 14, color: "var(--ink-2)" }}>{l.question}</p>
              <div className="sans hide-sm" style={{ display: "grid", gridTemplateColumns: COLS, gap: 18, padding: "8px 0", borderBottom: "2px solid var(--ink)", fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--ink-3)" }}>
                <span>Term · source</span><span>Classical sense</span><span>On this site</span><span>Transfer</span>
              </div>
              {l.terms.map((t) => (
                <div key={t.slug} id={t.slug} style={{ scrollMarginTop: 20 }}>
                  <div style={{ display: "grid", gridTemplateColumns: COLS, gap: 18, padding: "14px 0", borderBottom: "1px solid var(--rule-2)", alignItems: "start" }}>
                    <div>
                      <div className="deva" lang="sa" style={{ fontSize: 18 }}>{t.devanagari}</div>
                      <div style={{ fontSize: 16, fontStyle: "italic" }}>{t.iast}</div>
                      <div className="sans muted" style={{ fontSize: 11, marginTop: 2 }}>{t.source}</div>
                    </div>
                    <div style={{ fontSize: 15, lineHeight: 1.5 }}>{t.meaning}</div>
                    <div style={{ fontSize: 15, lineHeight: 1.5 }}>{t.use}</div>
                    <div><span className="sans" style={{ padding: "3px 8px", background: GRADE[t.transfer][0], color: GRADE[t.transfer][1], fontSize: 12 }}>{t.transfer}</span></div>
                  </div>
                  {t.citation && (
                    <div style={{ margin: "0 0 14px", padding: "18px 20px", background: "var(--paper-2)", border: "1px solid var(--rule)", borderLeft: "3px solid var(--copper)" }}>
                      <div className="label" style={{ fontSize: 11, letterSpacing: "0.18em", marginBottom: 10 }}>Primary source · {t.citation.ref}</div>
                      <div lang="sa" style={{ fontFamily: "var(--deva)", fontSize: 19, lineHeight: 1.6 }}>{t.citation.devanagari}</div>
                      <div style={{ fontSize: 16, fontStyle: "italic", lineHeight: 1.6, marginTop: 4 }}>{t.citation.iast}</div>
                      <div style={{ fontSize: 15, lineHeight: 1.6, marginTop: 8 }}>
                        &ldquo;{t.citation.translation}&rdquo; <span className="sans muted" style={{ fontSize: 12 }}>Translation: {t.citation.translator}{t.citation.reviewed ? "" : ", to be reviewed"}</span>
                      </div>
                      <div className="sans" style={{ display: "grid", gridTemplateColumns: "150px minmax(0,1fr)", gap: "6px 14px", marginTop: 14, fontSize: 13, lineHeight: 1.5 }}>
                        <span className="muted">Commentaries</span><span>{t.citation.commentaries.join(" · ")}</span>
                        <span className="muted">Edition used</span><span>{t.citation.edition}</span>
                        <span className="muted">Original domain</span><span>{t.citation.originalDomain}</span>
                        <span className="muted">Why it transfers</span><span>{t.citation.transfer}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </section>
          ))}
          <p className="sans muted" style={{ margin: 0, fontSize: 13 }}>
            Every term will carry a primary-source panel like the one under &ldquo;Six grounds&rdquo;. Source references are to be checked against the texts before launch.
          </p>
        </div>
      </div>
    </>
  );
}
