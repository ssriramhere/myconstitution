import Link from "next/link";
import { terms } from "@/lib/content";

export default function TermLink({ slug, children }: { slug: string; children?: React.ReactNode }) {
  const t = terms[slug];
  if (!t) return <>{children}</>;
  return (
    <Link href={`/method/ontology#${slug}`} className="term" title={`${t.iast}: ${t.meaning}`}>
      {children ?? t.iast}
    </Link>
  );
}
