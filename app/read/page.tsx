import type { Metadata } from "next";
import Link from "next/link";
import Crumb from "@/components/Crumb";
import { part, pages, findings } from "@/lib/content";

export const metadata: Metadata = { title: "Read: Part III, Fundamental Rights" };

const PARTS: [string, string, string][] = [
  ["", "Preamble", ""],
  ["I", "The Union and its territory", "1–4"],
  ["II", "Citizenship", "5–11"],
  ["III", "Fundamental Rights", "12–35"],
  ["IV", "Directive Principles of State Policy", "36–51"],
  ["IVA", "Fundamental Duties", "51A"],
  ["V", "The Union", "52–151"],
  ["VI", "The States", "152–237"],
  ["VIII", "The Union Territories", "239–242"],
  ["IX", "The Panchayats", "243–243O"],
  ["IXA", "The Municipalities", "243P–243ZG"],
  ["IXB", "The Co-operative Societies", "243ZH–243ZT"],
  ["X", "The Scheduled and Tribal Areas", "244–244A"],
  ["XI", "Relations between the Union and the States", "245–263"],
  ["XII", "Finance, Property, Contracts and Suits", "264–300A"],
  ["XIII", "Trade, Commerce and Intercourse", "301–307"],
  ["XIV", "Services under the Union and the States", "308–323"],
  ["XIVA", "Tribunals", "323A–323B"],
  ["XV", "Elections", "324–329A"],
  ["XVI", "Special Provisions for Certain Classes", "330–342A"],
  ["XVII", "Official Language", "343–351"],
  ["XVIII", "Emergency Provisions", "352–360"],
  ["XIX", "Miscellaneous", "361–367"],
  ["XX", "Amendment of the Constitution", "368"],
  ["XXI", "Temporary, Transitional and Special Provisions", "369–392"],
  ["XXII", "Short title, commencement, Hindi text and repeals", "393–395"],
];

export default function ReadPage() {
  const count = (id: string) => findings.filter((f) => f.article === id).length;
  return (
    <>
      <Crumb>Read · The Constitution of India</Crumb>
      <div className="two-col">
        <nav className="side" aria-label="Parts">
          <div className="label" style={{ marginBottom: 12 }}>Parts</div>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 2 }}>
            {PARTS.map(([n, name, range]) => {
              const live = n === "III";
              return (
                <li
                  key={name}
                  aria-current={live ? "page" : undefined}
                  style={{ display: "grid", gridTemplateColumns: "52px minmax(0,1fr)", gap: 8, padding: "8px 12px", fontSize: 14, ...(live ? { background: "var(--navy)", color: "#fff" } : { color: "#8a8270" }) }}
                >
                  <span>{n}</span>
                  <span>
                    {name}
                    <br />
                    <span className="sans" style={{ fontSize: 11 }}>{range}{live ? "" : " · coming later"}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="sans muted" style={{ fontSize: 12, lineHeight: 1.5, marginTop: 14 }}>Part VII was omitted in 1956. Schedules follow the Parts.</p>
        </nav>
        <div className="main">
          <div className="label">Part {part.part}</div>
          <h1 style={{ margin: "8px 0", fontSize: 40 }}>{part.name}</h1>
          <p className="lede" style={{ margin: "0 0 18px" }}>
            Articles {part.range}. Open any article for its text, its rule, and how courts have read it, or read the Part page by page as printed.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
            {pages.length > 0 ? <Link href={`/read/page/${pages[0].page}`} className="btn">Read Part III page by page →</Link> : <span className="sans muted" style={{ fontSize: 13 }}>Page-by-page reading opens once the text is extracted from the official PDF.</span>}
            <Link href="/audit" className="btn btn-outline">Findings in this Part</Link>
          </div>
          {part.groups.map((g) => (
            <div key={g.name}>
              <div className="label" style={{ padding: "18px 0 6px" }}>{g.name}</div>
              {g.articles.map((a) => {
                const omitted = a.status === "omitted";
                const n = count(a.id);
                const inner = (
                  <>
                    <span style={{ color: omitted ? undefined : "var(--navy)", fontWeight: omitted ? 400 : 600 }}>{a.id}</span>
                    <span>{a.title || "Heading to come from the official text"}</span>
                    <span className="sans" style={{ fontSize: 12 }}>
                      {omitted ? "Omitted" : n > 0 ? <span style={{ padding: "2px 8px", background: "#f2e7d8", color: "var(--copper-dark)" }}>{n} finding{n > 1 ? "s" : ""}</span> : null}
                    </span>
                  </>
                );
                const style: React.CSSProperties = { display: "grid", gridTemplateColumns: "70px minmax(0,1fr) 120px", gap: 16, padding: "10px 0", borderBottom: "1px solid var(--rule-2)", fontSize: 15, textDecoration: "none", color: omitted ? "#8a8270" : "var(--ink)" };
                return omitted ? (
                  <div key={a.id} style={style} title={a.note}>{inner}</div>
                ) : (
                  <Link key={a.id} href={`/article/${a.id}`} style={style}>{inner}</Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
