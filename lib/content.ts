import part3 from "@/content/part3.json";
import pagesData from "@/content/pages.json";
import findingsData from "@/content/findings.json";
import reasonData from "@/content/reason.json";
import ontologyData from "@/content/ontology.json";
import a21 from "@/content/articles/21.json";
import printedPart3 from "@/data/coi-2026-09-10/partiii.json";

export type ArticleRef = { id: string; title: string; status: string; note?: string };
export type Group = { name: string; articles: ArticleRef[] };

export const part = part3 as {
  part: string;
  name: string;
  range: string;
  textSource: string;
  groups: Group[];
};

export const allArticles: ArticleRef[] = part.groups.flatMap((g) => g.articles);

export function groupOf(id: string): string | undefined {
  return part.groups.find((g) => g.articles.some((a) => a.id === id))?.name;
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

export type PrintedFootnote = { ref: string; printedPage: number; mark: string; pendingAmendment: boolean; text: string | null };
export type PrintedArticle = {
  id: string;
  heading: string | null;
  omitted: boolean;
  printedPages: number[];
  body: string[];
  indent: number[];
  italicSpans: string[];
  footnotes: PrintedFootnote[];
};
export const printedSource = (printedPart3 as { source: { title: string; publisher: string; sha256: string } }).source;
const printed = (printedPart3 as unknown as { articles: PrintedArticle[] }).articles;
export function printedArticle(id: string): PrintedArticle | undefined {
  return printed.find((a) => a.id === id);
}
