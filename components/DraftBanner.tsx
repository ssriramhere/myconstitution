export default function DraftBanner({ children }: { children?: React.ReactNode }) {
  return (
    <div className="draft-banner" role="note">
      {children ?? "Draft content, not yet reviewed. Text to be re-extracted from the official 2026 edition before launch."}
    </div>
  );
}
