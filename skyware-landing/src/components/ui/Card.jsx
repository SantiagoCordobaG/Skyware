export default function Card({
  as: Component = "div",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`rounded-[2rem] border border-[var(--theme-line)] bg-[var(--theme-surface)] p-6 shadow-sm ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
