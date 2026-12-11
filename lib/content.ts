import pagesData from "@/content/pages.json";
import findingsData from "@/content/findings.json";
import reasonData from "@/content/reason.json";
import ontologyData from "@/content/ontology.json";
import a21 from "@/content/articles/21.json";
import coi from "@/data/coi-2026-09-10/constitution.json";

export type ArticleRef = { id: string; title: string; status: string; note?: string };

// ---- the whole Constitution, as printed in the official edition
export type PrintedFootnote = { ref: string; printedPage: number | null; mark: string; pendingAmendment: boolean; text: string | null };
export type PrintedArticle = {
  id: string;
  part: string;
  chapter: string | null;
  group: string | null;
  heading: string | null;
  omitted: boolean;
  printedPages: (number | null)[];
  paragraphs: string[];
  body: string[];
  indent: number[];
  italicSpans: string[];
  footnotes: PrintedFootnote[];
};
type RawChapter = { id: string; name: string; footnotes: PrintedFootnote[] };
type RawPart = { id: string; name: string; omitted: boolean; omissionNote: string | null; chapters: RawChapter[]; footnotes: PrintedFootnote[] };
export type Schedule = {
  id: string;
  name: string;
  refs: string | null;
  printedPages: (number | null)[];
  paragraphs: string[];
  indent: number[];
  italicSpans: string[];
  footnotes: PrintedFootnote[];
};
type Raw = {
  source: { title: string; publisher: string; sha256: string };
  preamble: { paragraphs: string[]; indent: number[]; printedPages: (number | null)[]; footnotes: PrintedFootnote[] };
  parts: RawPart[];
  articles: PrintedArticle[];
  schedules: Schedule[];
};
const raw = coi as unknown as Raw;
export const printedSource = raw.source;
export const preamble = raw.preamble;
export const schedules = raw.schedules;

const MINOR = new Set(["of", "the", "and", "in", "to", "as", "for", "on", "by", "with", "or", "a", "an", "at", "etc."]);
// The edition prints Part and Chapter names in capitals; show them in title case.
export function titleCase(s: string): string {
  if (s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .split(" ")
    .map((w, i) => {
      if (i > 0 && MINOR.has(w)) return w;
      if (w === "co-operative" || w === "co-operative,") return "Co" + w.slice(2);
      return w.replace(/(^|-|\()([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase());
    })
    .join(" ");
}

export type Section = { chapter: string | null; chapterName: string | null; group: string | null; articles: ArticleRef[] };
export type Part = { id: string; name: string; omitted: boolean; omissionNote: string | null; range: string; sections: Section[]; count: number };

function refOf(a: PrintedArticle): ArticleRef {
  return a.omitted
    ? { id: a.id, title: a.heading ?? "", status: "omitted", note: a.body[0]?.replace(/\[\^[^\]]+\]/g, "").replace(/\.$/, "") }
    : { id: a.id, title: a.heading ?? "", status: "in force" };
}

export const parts: Part[] = raw.parts.map((p) => {
  const arts = raw.articles.filter((a) => a.part === p.id);
  const sections: Section[] = [];
  for (const a of arts) {
    const last = sections[sections.length - 1];
    if (last && last.chapter === a.chapter && last.group === a.group) last.articles.push(refOf(a));
    else
      sections.push({
        chapter: a.chapter,
        chapterName: a.chapter ? titleCase(p.chapters.find((c) => c.id === a.chapter)?.name ?? "") : null,
        group: a.group,
        articles: [refOf(a)],
      });
  }
  return {
    id: p.id,
    name: titleCase(p.name),
    omitted: p.omitted,
    omissionNote: p.omissionNote,
    range: arts.length ? (arts.length > 1 ? `${arts[0].id}–${arts[arts.length - 1].id}` : arts[0].id) : "",
    sections,
    count: arts.length,
  };
});

export const allArticles: ArticleRef[] = raw.articles.map(refOf);
export const articleIds: string[] = raw.articles.map((a) => a.id);

export function printedArticle(id: string): PrintedArticle | undefined {
  return raw.articles.find((a) => a.id === id);
}
export function partOf(id: string): Part | undefined {
  const a = printedArticle(id);
  return a ? parts.find((p) => p.id === a.part) : undefined;
}
export function groupOf(id: string): string | undefined {
  const a = printedArticle(id);
  if (!a) return undefined;
  const p = parts.find((x) => x.id === a.part);
  const s = p?.sections.find((x) => x.articles.some((r) => r.id === id));
  return [s?.chapterName ? `Chapter ${s.chapter}: ${s.chapterName}` : null, s?.group].filter(Boolean).join(" · ") || undefined;
}
export function scheduleOf(id: string): Schedule | undefined {
  return schedules.find((s) => s.id === id);
}

export type Term = {
  slug: string;
  devanagari: string;
  iast: string;
  meaning: string;
  use: string;
  transfer: "Direct" | "Analogical" | "Contested";
  source: string;
  citation?: {
    ref: string;
    devanagari: string;
    iast: string;
    translation: string;
    translator: string;
    commentaries: string[];
    edition: string;
    originalDomain: string;
    transfer: string;
    reviewed: boolean;
  };
};
export type Layer = { id: string; n: string; name: string; sanskrit: string; question: string; terms: Term[] };
export const ontology = ontologyData as { reviewed: boolean; layers: Layer[] };
export const terms: Record<string, Term> = Object.fromEntries(
  ontology.layers.flatMap((l) => l.terms.map((t) => [t.slug, t]))
);

export type ArticleDetail = typeof a21;
const details: Record<string, ArticleDetail> = { "21": a21 };
export function articleDetail(id: string): ArticleDetail | undefined {
  return details[id];
}

export type Segment = [string, string];
export type PageBlock = {
  article: string;
  heading: string;
  status?: boolean;
  continues?: number;
  clauses: Segment[][];
  note?: string;
};
export type PageNote = {
  key: string;
  title: string;
  body: string;
  kind?: string;
  terms?: string[];
  link?: string;
  timeline?: string[][];
};
export type ConstitutionPage = {
  page: number;
  part: string;
  pdf: string;
  textSource: string;
  blocks: PageBlock[];
  footnotes: string[];
  notes: PageNote[];
  defects: number;
  reviewed: boolean;
};
export const pages = (pagesData as { pages: ConstitutionPage[] }).pages;

export type Finding = {
  id: string;
  article: string;
  class: string;
  term: string;
  devanagari: string;
  headline: string;
  printed: string;
  law: string;
  why: string;
  fix: string;
  source: string;
  status: string;
};
export const findings = (findingsData as { blindRun: string; findings: Finding[] }).findings;

export type ReasonExample = {
  topic: string;
  situation: string;
  article: string;
  ready: boolean;
  example?: string;
};
export const reasonExamples = (reasonData as { examples: ReasonExample[] }).examples;

