import {
  hostingConditions,
  hostingIntro,
  hostingPlans,
} from "../../data/catalog";
import SectionHeader from "../ui/SectionHeader";

export default function HostingSection() {
  return (
    <section id="hosting" className="bg-[var(--theme-surface-muted)] py-20">
      <div className="mx-auto max-w-5xl px-5 lg:px-8">
        <SectionHeader
          badge={hostingIntro.badge}
          title={hostingIntro.title}
          description={hostingIntro.description}
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {hostingPlans.map((plan) => (
            <article
              key={plan.name}
              className="flex h-full flex-col rounded-[2rem] border border-slate-600/60 bg-[var(--color-skyware-blue-dark)] p-7 text-white shadow-lg shadow-blue-950/10 sm:p-8"
            >
              <h3 className="type-display text-2xl">{plan.name}</h3>

              <div className="mt-7">
                <p className="text-sm font-semibold text-blue-100">
                  {plan.promoLabel}
                </p>
                <p className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                  {plan.promoPrice}
                </p>
              </div>

              <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm font-semibold text-blue-100">
                <span>{plan.monthlyLabel}</span>
                <span className="text-2xl font-black text-white">
                  {plan.monthlyPrice}
                  <span className="text-sm font-semibold text-blue-100">
                    {plan.monthlySuffix}
                  </span>
                </span>
              </p>

              <hr className="my-6 border-t border-white/15" />

              <p className="text-sm font-bold tracking-[0.08em] text-blue-100">
                {plan.annualLabel}
              </p>
              <div className="mt-3">
                <p className="text-sm text-blue-100">
                  {plan.monthlyTotalLabel}
                </p>
                <p className="mt-1 text-lg font-semibold text-blue-200/80 line-through decoration-blue-200/60 decoration-2">
                  {plan.monthlyTotal}
                </p>
              </div>

              <div className="mt-6">
                <p className="text-sm font-semibold text-blue-100">
                  {plan.annualAdvanceLabel}
                </p>
                <p className="mt-1 text-4xl font-black tracking-tight sm:text-5xl">
                  {plan.annualAdvancePrice}
                </p>
                <p className="mt-3 inline-flex rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-black text-emerald-300">
                  {plan.savings}
                </p>
              </div>

              <div className="mt-auto border-t border-white/10 pt-5">
                <p className="text-sm text-blue-100">
                  {plan.equivalentLabel}{" "}
                  <span className="font-black text-white">
                    {plan.equivalentPrice}
                    {plan.equivalentSuffix}
                  </span>
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-200">
                  {plan.equivalentNote}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-[var(--theme-badge-border)] bg-[var(--theme-badge-bg)] p-5 text-sm leading-7 text-[var(--theme-ink-muted)]">
          <h3 className="font-bold text-[var(--theme-ink)]">Condiciones</h3>
          <ul className="mt-2 grid list-disc gap-1 pl-5">
            {hostingConditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
