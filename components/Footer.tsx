import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      Sourced, neutral, open. Reasoning, not legal advice. · <Link href="/method">Method</Link> ·{" "}
      <Link href="/method/ontology">Ontology</Link>
    </footer>
  );
}
