import type { Metadata } from "next";
import Crumb from "@/components/Crumb";
import ContentsNav from "@/components/ContentsNav";
import PrintedText from "@/components/PrintedText";
import { preamble } from "@/lib/content";

export const metadata: Metadata = { title: "The Preamble" };

export default function PreamblePage() {
  return (
    <>
      <Crumb>Read · Preamble</Crumb>
      <div className="two-col">
        <ContentsNav current="preamble" />
        <div className="main">
          <div className="label">The Constitution of India</div>
          <h1 style={{ margin: "8px 0 18px", fontSize: 40 }}>Preamble</h1>
          <PrintedText a={{ body: preamble.paragraphs, indent: preamble.indent, italicSpans: [], footnotes: preamble.footnotes, printedPages: preamble.printedPages }} />
        </div>
      </div>
    </>
  );
}
