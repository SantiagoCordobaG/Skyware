/* global __SKYWARE_BUILD_YEAR__ */
import { Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "../../config/site";
import Logo from "./Logo";

const currentYear =
  typeof __SKYWARE_BUILD_YEAR__ === "number"
    ? __SKYWARE_BUILD_YEAR__
    : new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-[var(--theme-line)] bg-[var(--theme-surface-muted)] py-12">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1.2fr_0.8fr_0.8fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-md leading-7 text-[var(--theme-ink-muted)]">
            {siteConfig.description}
          </p>
        </div>

        <div>
          <h3 className="font-black text-[var(--theme-ink)]">Servicios</h3>
          <div className="mt-4 grid gap-2 text-sm text-[var(--theme-ink-muted)]">
            {siteConfig.footerServiceLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="rounded-lg hover:text-[var(--theme-accent)] focus:outline-none focus:ring-4 focus:ring-[var(--theme-focus)] focus:ring-offset-2 focus:ring-offset-[var(--theme-surface-muted)]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-black text-[var(--theme-ink)]">Contacto</h3>
          <div className="mt-4 grid gap-3 text-sm text-[var(--theme-ink-muted)]">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--theme-accent-icon)]" aria-hidden="true" />
              {siteConfig.city}
            </div>
            <a
              href={siteConfig.emailUrl}
              className="flex items-center gap-2 rounded-lg hover:text-[var(--theme-accent)] focus:outline-none focus:ring-4 focus:ring-[var(--theme-focus)] focus:ring-offset-2 focus:ring-offset-[var(--theme-surface-muted)]"
            >
              <Mail className="h-4 w-4 text-[var(--theme-accent-icon)]" aria-hidden="true" />
              {siteConfig.email}
            </a>
            <a
              href={siteConfig.whatsapp.url}
              className="flex items-center gap-2 rounded-lg hover:text-[var(--theme-accent)] focus:outline-none focus:ring-4 focus:ring-[var(--theme-focus)] focus:ring-offset-2 focus:ring-offset-[var(--theme-surface-muted)]"
            >
              <Phone className="h-4 w-4 text-[var(--theme-accent-icon)]" aria-hidden="true" />
              {siteConfig.whatsapp.label}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-[var(--theme-line)] px-5 pt-6 text-sm text-[var(--theme-ink-muted)] lg:px-8">
        © {currentYear} {siteConfig.name}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
