import { CheckCircle2 } from "lucide-react";
import { siteConfig } from "../../config/site";
import { plans, plansIntro, plansScope } from "../../data/plans";
import Button from "../ui/Button";
import SectionHeader from "../ui/SectionHeader";

export default function PlansSection() {
  return (
    <section
      id="planes"
      className="bg-gradient-to-b from-[var(--color-skyware-surface-light)] to-white py-20"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeader
          badge={plansIntro.badge}
          title={plansIntro.title}
          description={plansIntro.description}
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex h-full flex-col rounded-[2rem] border p-7 shadow-sm ${
                plan.featured
                  ? "border-blue-200 bg-[var(--color-skyware-blue-dark)] text-white shadow-2xl shadow-blue-900/10"
                  : "border-slate-100 bg-white text-slate-950"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="type-display text-2xl">{plan.name}</h3>
                {plan.featured && (
                  <span className="rounded-full bg-[var(--color-skyware-blue-primary)] px-3 py-1 text-xs font-black text-white">
                    {plan.featuredLabel}
                  </span>
                )}
              </div>
              <p
                className={`mt-2 text-sm font-semibold ${
                  plan.featured ? "text-blue-100" : "text-slate-600"
                }`}
              >
                {plan.subtitle}
              </p>
              <div className="mt-6">
                <p className="text-3xl font-black tracking-tight">
                  {plan.price}
                </p>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    plan.featured ? "text-blue-100" : "text-slate-600"
                  }`}
                >
                  {plan.priceNote}
                </p>
              </div>
              <ul className="mb-8 mt-6 grid gap-3">
                {plan.includes.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm font-semibold"
                  >
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${
                        plan.featured
                          ? "text-[var(--color-skyware-sky-blue)]"
                          : "text-blue-600"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Button
                href={siteConfig.whatsapp.url}
                className="mt-auto w-full"
                ariaLabel={`${plan.cta} por WhatsApp`}
              >
                {plan.cta}
              </Button>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white/70 p-5 text-sm leading-7 text-slate-600">
          <p>{plansScope.alcance}</p>
          <p className="mt-2">{plansScope.servicios}</p>
        </div>
      </div>
    </section>
  );
}
