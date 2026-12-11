export default function DraftBanner({ children }: { children?: React.ReactNode }) {
  return (
    <div className="draft-banner" role="note">
      {children ?? "Draft content, not yet reviewed."}
    </div>
  );
}
