export default function SectionBadge({ children, className = "" }) {
  return (
    <div
      className={`mb-4 inline-flex items-center text-sm font-semibold text-[var(--theme-badge-ink)] ${className}`}
    >
      {children}
    </div>
  );
}
