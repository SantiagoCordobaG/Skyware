import {
  addOns,
  addOnsIntro,
  catalogNotes,
  recurringIntro,
  recurringServices,
} from "../../data/catalog";
import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

function CatalogList({ items }) {
  return (
    <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card as="li" key={item.name} className="flex flex-col gap-2">
          <h3 className="font-bold text-[var(--theme-ink)]">{item.name}</h3>
          <p className="text-lg font-black text-[var(--theme-accent)]">
            <span className="sr-only">Precio: </span>
            {item.price}
          </p>
        </Card>
      ))}
    </ul>
  );
}

export default function AddOnsSection() {
  return (
    <>
      <section id="complementos" className="bg-[var(--theme-page)] py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader
            badge={addOnsIntro.badge}
            title={addOnsIntro.title}
            description={addOnsIntro.description}
          />
          <CatalogList items={addOns} />
        </div>
      </section>

      <section
        id="recurrentes"
        className="bg-gradient-to-b from-[var(--theme-page)] to-[var(--theme-surface-muted)] py-20"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader
            badge={recurringIntro.badge}
            title={recurringIntro.title}
            description={recurringIntro.description}
          />
          <CatalogList items={recurringServices} />
          <ul className="mt-10 grid gap-2 rounded-2xl border border-[var(--theme-line)] bg-[var(--theme-surface-raised)] p-5 text-sm leading-7 text-[var(--theme-ink-muted)]">
            {catalogNotes.map((note) => (
              <li key={note} className="flex gap-3">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--theme-accent-icon)]"
                  aria-hidden="true"
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
