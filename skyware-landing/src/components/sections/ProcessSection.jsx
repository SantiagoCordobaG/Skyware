import { processIntro, processSteps } from "../../data/process";
import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

export default function ProcessSection() {
  return (
    <section id="proceso" className="bg-[var(--theme-page)] py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeader badge={processIntro.badge} title={processIntro.title} />

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((item) => (
            <Card as="article" key={item.step}>
              <div className="mb-6 text-5xl font-black text-[var(--theme-step)]">
                {item.step}
              </div>
              <h3 className="type-display text-xl text-[var(--theme-ink)]">
                {item.title}
              </h3>
              <p className="mt-3 leading-7 text-[var(--theme-ink-muted)]">
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
