import Link from "next/link";
import { parts, schedules } from "@/lib/content";

// Left-hand contents for the Read section: Preamble, every Part, the Schedules.
export default function ContentsNav({ current }: { current?: string }) {
  // On phones the contents list is shown only on the main Read page, so a Part or Schedule opens on its text.
  const item = (key: string, href: string | null, left: string, name: string, sub?: string) => {
    const on = current === key;
    const style: React.CSSProperties = {
      display: "grid", gridTemplateColumns: "52px minmax(0,1fr)", gap: 8, padding: "7px 12px", fontSize: 14, textDecoration: "none",
      ...(on ? { background: "var(--navy)", color: "#fff" } : { color: href ? "var(--ink)" : "#8a8270" }),
    };
    const inner = (
      <>
        <span>{left}</span>
        <span>
          {name}
          {sub && (<><br /><span className="sans" style={{ fontSize: 11, opacity: 0.8 }}>{sub}</span></>)}
        </span>
      </>
    );
    return <li key={key}>{href ? <Link href={href} aria-current={on ? "page" : undefined} style={style}>{inner}</Link> : <div style={style}>{inner}</div>}</li>;
  };
  return (
    <nav className={current ? "side hide-sm" : "side"} aria-label="Contents">
      <div className="label" style={{ marginBottom: 12 }}>Contents</div>
      <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 2 }}>
        {item("preamble", "/read/preamble", "", "Preamble")}
        {parts.map((p) => item(`part-${p.id}`, p.omitted ? null : `/read/part/${p.id.toLowerCase()}`, p.id, p.name, p.omitted ? "Omitted" : p.range))}
      </ol>
      <div className="label" style={{ margin: "20px 0 12px" }}>Schedules</div>
      <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 2 }}>
        {schedules.map((s, i) => item(`schedule-${s.id}`, `/read/schedule/${s.id}`, String(i + 1), s.name))}
      </ol>
    </nav>
  );
}
