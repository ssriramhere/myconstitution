import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Crumb from "@/components/Crumb";
import ContentsNav from "@/components/ContentsNav";
import PrintedText from "@/components/PrintedText";
import { schedules, scheduleOf } from "@/lib/content";

export function generateStaticParams() {
  return schedules.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const s = scheduleOf(id);
  return { title: s ? s.name : "Schedule" };
}

export default async function SchedulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = scheduleOf(id);
  if (!s) notFound();
  return (
    <>
      <Crumb>Read · Schedules · {s.name}</Crumb>
      <div className="two-col">
        <ContentsNav current={`schedule-${s.id}`} />
        <div className="main">
          <div className="label">Schedule</div>
          <h1 style={{ margin: "8px 0 6px", fontSize: 40 }}>{s.name}</h1>
          {s.refs && <p className="sans muted" style={{ margin: "0 0 18px", fontSize: 14 }}>{s.refs.replace(/\[\^[^\]]+\]/g, "")}</p>}
          <PrintedText quote={false} a={{ body: s.paragraphs, indent: s.indent, italicSpans: s.italicSpans, footnotes: s.footnotes, printedPages: s.printedPages }} />
        </div>
      </div>
    </>
  );
}
