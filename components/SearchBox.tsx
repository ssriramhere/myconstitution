"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const IDS = new Set([
  "12","13","14","15","16","17","18","19","20","21","21A","22","23","24","25","26","27","28","29","30",
  "31","31A","31B","31C","31D","32","32A","33","34","35",
]);

export default function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = q.trim();
    if (!text) {
      setError("Type an article number or a question.");
      return;
    }
    const m = text.match(/^(?:art(?:icle)?\.?\s*)?(\d{1,3}[A-Z]?)$/i);
    if (m) {
      const id = m[1].toUpperCase();
      if (IDS.has(id)) return router.push(`/article/${id}`);
      setError(`Article ${id} is outside Part III, which is all that Phase 1 covers.`);
      return;
    }
    router.push("/reason");
  }
  return (
    <form onSubmit={submit} style={{ width: "100%", maxWidth: 640, marginTop: 6 }}>
      <div style={{ display: "flex", border: "1px solid #bdb39c", background: "#fff" }}>
        <label htmlFor="q" className="sr-only">Search an article or ask a question</label>
        <input
          id="q"
          type="search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setError(""); }}
          placeholder="Enter an article, or ask a question about your rights…"
          style={{ flex: 1, minWidth: 0, minHeight: 60, padding: "0 18px", border: 0, background: "transparent", fontFamily: "var(--serif)", fontSize: 16 }}
        />
        <button type="submit" className="btn" style={{ minHeight: 60, padding: "0 28px", fontFamily: "var(--serif)", fontSize: 17 }}>
          Examine →
        </button>
      </div>
      {error && <div role="alert" className="sans" style={{ marginTop: 8, fontSize: 13, color: "#a32d2d", textAlign: "left" }}>{error}</div>}
    </form>
  );
}
