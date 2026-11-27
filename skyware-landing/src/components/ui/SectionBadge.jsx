import { Sparkles } from "lucide-react";

export default function SectionBadge({ children, className = "" }) {
  return (
    <div
      className={`mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--theme-badge-border)] bg-[var(--theme-badge-bg)] px-4 py-2 text-sm font-semibold text-[var(--theme-badge-ink)] ${className}`}
    >
      <Sparkles className="h-4 w-4" aria-hidden="true" />
      {children}
    </div>
  );
}
