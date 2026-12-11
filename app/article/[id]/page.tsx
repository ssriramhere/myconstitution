import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crumb from "@/components/Crumb";
import DraftBanner from "@/components/DraftBanner";
import TermLink from "@/components/TermLink";
import { allArticles, articleDetail, groupOf, partOf, findings, printedArticle } from "@/lib/content";
import PrintedText from "@/components/PrintedText";
import { IksStatus, IksAudit, SideNote } from "@/components/IksReading";
import { iksFor } from "@/lib/iks";
import ReadingSwitch from "@/components/ReadingSwitch";

export function generateStaticParams() {
  return allArticles.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const a = allArticles.find((x) => x.id === id);
  return { title: a ? (a.title ? `Article ${a.id}: ${a.title}` : `Article ${a.id}`) : "Article" };
}

const box: React.CSSProperties = { borderBottom: "1px solid var(--rule)" };

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ref = allArticles.find((a) => a.id === id);
  if (!ref) notFound();
  const d = articleDetail(id);
  const pa = printedArticle(id);
  const own = findings.filter((f) => f.article === id);
  const iks = iksFor(id);

  return (
    <>
      <Crumb>
        <Link href={`/read/part/${partOf(id)?.id.toLowerCase()}`} style={{ color: "inherit" }}>Part {partOf(id)?.id} · {partOf(id)?.name}</Link>
        {groupOf(id) ? ` · ${groupOf(id)}` : ""} · Article {id}
      </Crumb>
      <DraftBanner />
      <section className="section bordered">
        <div className="label">Article {id}</div>
        <h1 style={{ margin: "10px 0 18px", fontSize: "clamp(32px, 5vw, 44px)", lineHeight: 1.15 }}>{ref.title || `Article ${id}`}</h1>
        {iks && <IksStatus iks={iks} />}
        {ref.status === "omitted" ? (
          <p className="lede">This article is no longer in the Constitution. {ref.note}.</p>
        ) : pa ? (
          <>
            {iks ? (
              <ReadingSwitch>
                <PrintedText a={pa} side={(i) => <SideNote n={iks.notes[String(i)]} />} />
              </ReadingSwitch>
            ) : (
              <PrintedText a={pa} />
            )}
            {iks && (
              <>
                <h2 style={{ margin: "34px 0 10px", fontSize: 26 }}>Audit</h2>
                <IksAudit iks={iks} />
              </>
            )}
          </>
        ) : (
          <p className="lede">The text of this article is being extracted from the official PDF of the Constitution.</p>
        )}
      </section>

      {d && (
        <div className="two-col">
          <nav className="side" aria-label="On this page" style={{ fontFamily: "var(--sans)", fontSize: 14, display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="label" style={{ color: "var(--ink-3)", fontSize: 11 }}>Three questions</div>
            <a href="#says" style={{ color: "var(--ink)", textDecoration: "none" }}><span style={{ color: "var(--copper)" }}>1</span>&nbsp; What does it say?</a>
            <a href="#consistent" style={{ color: "var(--ink)", textDecoration: "none" }}><span style={{ color: "var(--copper)" }}>2</span>&nbsp; Is the reasoning consistent?</a>
            {d.debate && <a href="#ought" style={{ color: "var(--ink)", textDecoration: "none" }}><span style={{ color: "var(--copper)" }}>3</span>&nbsp; What ought it to say?</a>}
            <div className="label" style={{ color: "var(--ink-3)", fontSize: 11, marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--rule)" }}>Related</div>
            {d.related.map((r) => (
              <div key={r.id + r.type} style={{ fontSize: 13, lineHeight: 1.4 }}>
                {allArticles.some((a) => a.id === r.id) ? <Link href={`/article/${r.id}`}><strong>Art. {r.id}</strong></Link> : <strong>Art. {r.id}</strong>} · {r.label}
              </div>
            ))}
            <div className="label" style={{ color: "var(--ink-3)", fontSize: 11, marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--rule)" }}>In the printed text</div>
            <span className="muted" style={{ fontSize: 13 }}>Printed page {pa?.printedPages.filter(Boolean).join(", ")}</span>
          </nav>

          <div className="main" style={{ padding: 0 }}>
            <section id="says" className="qsection" style={box}>
              <div className="label" style={{ letterSpacing: "0.2em" }}>1 · What does it say?</div>
              <h2 style={{ margin: "8px 0 16px", fontSize: 26 }}>The text, and how courts have read it</h2>
              <div className="sans" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18, fontSize: 14 }}>
                {d.printedEqualsLaw && <span style={{ padding: "8px 12px", background: "#e3ebdd", color: "#1f4d1a" }}>As printed = as the law stands</span>}
                <span style={{ padding: "8px 12px", background: "var(--paper-3)" }}>{d.amended}</span>
                <span style={{ padding: "8px 12px", background: "var(--paper-3)" }}>Audit: {own.length ? `${own.length} finding(s)` : "no textual defects"}</span>
              </div>
              <ol style={{ margin: 0, padding: 0, listStyle: "none", borderTop: "1px solid var(--rule)" }}>
                {d.timeline.map((t) => (
                  <li key={t.year} style={{ display: "grid", gridTemplateColumns: "70px minmax(0,1fr)", gap: 16, padding: "12px 0", borderBottom: "1px solid var(--rule)", fontSize: 16, lineHeight: 1.5 }}>
                    <span className="sans" style={{ color: "var(--copper)" }}>{t.year}</span>
                    <span><em>{t.case}</em>: {t.holding}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section id="consistent" className="qsection" style={box}>
              <div className="label" style={{ letterSpacing: "0.2em" }}>2 · Is the reasoning consistent?</div>
              <h2 style={{ margin: "8px 0 18px", fontSize: 26 }}>The rule, and the reading that won</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", border: "1px solid var(--rule)", marginBottom: 22 }}>
                {([
                  ["Covers", "adhikara", d.frame.covers],
                  ["Applies when", "", d.frame.trigger],
                  ["Rule", "nisedha", d.frame.rule],
                  ["Exception", "utsarga-apavada", d.frame.exception],
                ] as [string, string, string][]).map(([k, term, v]) => (
                  <div key={k} style={{ padding: "14px 16px", borderRight: "1px solid var(--rule)" }}>
                    <div className="sans" style={{ fontSize: 11, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--ink-3)" }}>
                      {k}{term && <> · <TermLink slug={term} /></>}
                    </div>
                    <div style={{ marginTop: 6, fontSize: 15, lineHeight: 1.45 }}>{v}</div>
                  </div>
                ))}
              </div>
              <h3 style={{ margin: "0 0 10px", fontSize: 19, fontWeight: 600 }}>{d.grading.question}</h3>
              <div className="grid-auto" style={{ marginBottom: 16 }}>
                {d.grading.readings.map((r) => (
                  <div key={r.label} className="card" style={{ padding: "16px 18px" }}>
                    <div className="sans muted" style={{ fontSize: 12 }}>{r.label}</div>
                    <div style={{ marginTop: 6, fontSize: 16, lineHeight: 1.5 }}>{r.text} <span className="sans muted" style={{ fontSize: 12 }}>Ground: {r.ground}</span></div>
                  </div>
                ))}
              </div>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>
                <strong>Grade.</strong> {d.grading.result}{" "}
                <span className="sans" style={{ fontSize: 13 }}>
                  See {d.grading.terms.map((t, i) => <span key={t}>{i ? ", " : ""}<TermLink slug={t} /></span>)}.
                </span>
              </p>
            </section>

            {d.reason.length > 0 && (
              <section id="reason" className="qsection" style={box}>
                <div className="label" style={{ letterSpacing: "0.2em" }}>Worked example</div>
                {d.reason.map((ex) => (
                  <div key={ex.id} id={ex.id}>
                    <h2 style={{ margin: "8px 0 14px", fontSize: 22 }}>&ldquo;{ex.situation}&rdquo;</h2>
                    <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                      {ex.steps.map(([en, sa, body]) => (
                        <li key={en} style={{ display: "grid", gridTemplateColumns: "minmax(110px, 170px) minmax(0,1fr)", gap: 16, fontSize: 16, lineHeight: 1.5 }}>
                          <span><strong>{en}</strong> <span className="muted" style={{ fontStyle: "italic" }}>{sa}</span></span>
                          <span>{body}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="sans muted" style={{ fontSize: 13, marginTop: 14 }}>This shows the reasoning, not legal advice.</p>
                  </div>
                ))}
              </section>
            )}

            {d.debate && (
              <section id="ought" className="qsection" style={{ ...box, borderBottom: 0 }}>
                <div className="label" style={{ letterSpacing: "0.2em" }}>3 · What ought it to say?</div>
                <h2 style={{ margin: "8px 0 6px", fontSize: 26 }}>{d.debate.question}</h2>
                <p className="sans muted" style={{ margin: "0 0 18px", fontSize: 14 }}>Vāda: each side stated at its strongest. This site takes no position.</p>
                <div className="grid-auto">
                  <div style={{ borderTop: "3px solid var(--navy)", paddingTop: 12 }}>
                    <div className="sans" style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--navy)" }}>Pūrvapakṣa · for</div>
                    <p style={{ margin: "8px 0 0", fontSize: 16, lineHeight: 1.6 }}>{d.debate.for}</p>
                  </div>
                  <div style={{ borderTop: "3px solid var(--copper)", paddingTop: 12 }}>
                    <div className="sans" style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--copper)" }}>Uttarapakṣa · against</div>
                    <p style={{ margin: "8px 0 0", fontSize: 16, lineHeight: 1.6 }}>{d.debate.against}</p>
                  </div>
                </div>
                <p className="sans muted" style={{ margin: "20px 0 0", fontSize: 14 }}>Siddhānta: left to the reader.</p>
              </section>
            )}
          </div>
        </div>
      )}

      {own.length > 0 && (
        <section className="section">
          <div className="label" style={{ marginBottom: 12 }}>Audit findings on this article</div>
          {own.map((f) => (
            <div key={f.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--rule)" }}>
              <Link href={`/audit/${f.id}`}>{f.headline}</Link> <span className="sans muted" style={{ fontSize: 13 }}>· <TermLink slug={f.term}>{f.class}</TermLink></span>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
