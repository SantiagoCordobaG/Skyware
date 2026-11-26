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
          <h3 className="font-bold text-slate-950">{item.name}</h3>
          <p className="text-lg font-black text-blue-700">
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
      <section id="complementos" className="bg-white py-20">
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
        className="bg-gradient-to-b from-white to-[var(--color-skyware-surface-light)] py-20"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeader
            badge={recurringIntro.badge}
            title={recurringIntro.title}
            description={recurringIntro.description}
          />
          <CatalogList items={recurringServices} />
          <ul className="mt-10 grid gap-2 rounded-2xl border border-slate-200 bg-white/70 p-5 text-sm leading-7 text-slate-600">
            {catalogNotes.map((note) => (
              <li key={note} className="flex gap-3">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500"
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
