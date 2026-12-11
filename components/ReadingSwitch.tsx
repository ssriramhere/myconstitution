"use client";
import { useEffect, useState } from "react";

// Shows or hides the reading beside each clause. The choice is remembered on this device.
export default function ReadingSwitch({ children }: { children: React.ReactNode }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    try {
      if (localStorage.getItem("reading") === "off") setOn(false);
    } catch {}
  }, []);
  const set = (v: boolean) => {
    setOn(v);
    try {
      localStorage.setItem("reading", v ? "on" : "off");
    } catch {}
  };
  const btn = (active: boolean): React.CSSProperties => ({
    padding: "6px 12px", border: "1px solid var(--navy)", cursor: "pointer", font: "inherit",
    background: active ? "var(--navy)" : "transparent", color: active ? "#fff" : "var(--navy)",
  });
  return (
    <div className={on ? "reading-on" : "reading-off"}>
      <div className="sans" role="group" aria-label="Show the reading" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", margin: "0 0 12px", fontSize: 13 }}>
        <button type="button" aria-pressed={!on} onClick={() => set(false)} style={btn(!on)}>Text only</button>
        <button type="button" aria-pressed={on} onClick={() => set(true)} style={btn(on)}>Text with reading</button>
        <span className="muted" style={{ padding: "6px 12px" }}>Beside each clause: how it works, in the terms of Mīmāṃsā. Tap a term for its source.</span>
      </div>
      {children}
    </div>
  );
}
