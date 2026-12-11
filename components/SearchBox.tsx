"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBox({ ids }: { ids: string[] }) {
  const IDS = new Set(ids);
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
    const m = text.match(/^(?:art(?:icle)?\.?\s*)?(\d{1,3}[A-Z]{0,3})$/i);
    if (m) {
      const id = m[1].toUpperCase();
      if (IDS.has(id)) return router.push(`/article/${id}`);
      setError(`There is no Article ${id} in the Constitution.`);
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
