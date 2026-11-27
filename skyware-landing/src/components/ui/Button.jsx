import { ArrowRight } from "lucide-react";

const variantClasses = {
  primary:
    "rounded-lg bg-[var(--theme-cta)] px-6 py-3 text-sm font-bold text-[var(--theme-cta-ink)] shadow-lg shadow-slate-950/20 hover:-translate-y-0.5 hover:bg-[var(--theme-cta-hover)] focus-visible:ring-[var(--theme-focus)]",
  secondary:
    "rounded-lg border border-[var(--theme-control-border)] bg-[var(--theme-control-bg)] px-6 py-3 text-sm font-bold text-[var(--theme-control-ink)] shadow-sm hover:-translate-y-0.5 hover:border-[var(--theme-cta)] hover:text-[var(--theme-cta)] focus-visible:ring-[var(--theme-focus)]",
  // Superficie intencionalmente oscura: conserva el anillo claro y su texto blanco.
  ghost:
    "rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white shadow-sm hover:-translate-y-0.5 hover:bg-white hover:text-slate-950 focus-visible:ring-blue-100",
  icon:
    "h-14 w-14 rounded-full bg-[var(--theme-cta)] text-[var(--theme-cta-ink)] shadow-2xl shadow-blue-600/30 hover:scale-105 focus-visible:ring-[var(--theme-focus)]",
};

export default function Button({
  children,
  href,
  variant = "primary",
  className = "",
  showArrow,
  ariaLabel,
  type = "button",
  ...props
}) {
  const Component = href ? "a" : "button";
  const shouldShowArrow = showArrow ?? variant === "primary";

  return (
    <Component
      href={href}
      type={href ? undefined : type}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg transition duration-150 ease-out active:translate-y-0 active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--theme-page)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
      {shouldShowArrow && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
    </Component>
  );
}
