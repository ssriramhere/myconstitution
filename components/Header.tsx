"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { label: "Read", href: "/read", match: ["/read", "/article"] },
  { label: "Reason", href: "/reason", match: ["/reason"] },
  { label: "Audit", href: "/audit", match: ["/audit"] },
  { label: "Method", href: "/method", match: ["/method"] },
];

export default function Header() {
  const path = usePathname() || "/";
  return (
    <>
      <div className="tricolour" aria-hidden="true" />
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Saṃvid home">
          <span>
            <span className="brand-name">SAṂVID</span>
            <span className="brand-deva" lang="sa">संविद्</span>
          </span>
          <span className="brand-tag">Indian reasoning for the Indian Constitution</span>
        </Link>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={n.match.some((m) => path.startsWith(m)) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="lang" role="group" aria-label="Language">
          <button type="button" aria-pressed="true">EN</button>
          <button type="button" disabled title="Coming in Phase 2" lang="hi">हिन्दी</button>
          <button type="button" disabled title="Coming in Phase 2" lang="ta">தமிழ்</button>
        </div>
      </header>
    </>
  );
}
