import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { siteConfig } from "../../config/site";
import { navigationItems } from "../../data/navigation";
import Button from "../ui/Button";
import Logo from "./Logo";
import ThemeSwitch from "../ui/ThemeSwitch";
import useScrolledHeader from "./useScrolledHeader";
import "./HeaderSurface.css";

const HOME_PATH = "/";

// R2: el CTA de la cabecera usa un nombre propio. El pie conserva el label
// global de `siteConfig.whatsapp`; aquí solo se elige texto y nombre accesible.
const HEADER_CTA_LABEL = "whatsapp";
const HEADER_CTA_ARIA_LABEL = "Escríbeme por WhatsApp con Skyware";

/**
 * Compara rutas ignorando la barra final. Las rutas se declaran en
 * `data/navigation.js` y las entrega cada página al montar el Header, así que
 * la comparación es exacta en caja y contenido; solo la barra final se tolera
 * para no perder el estado activo por un enlace escrito a mano.
 *
 * @param {string} path Ruta actual de la página.
 * @param {string} href Destino del enlace de menú.
 * @returns {boolean} true si ambos apuntan a la misma página.
 */
function isCurrentPath(path, href) {
  const canonical = (value) => String(value ?? "").replace(/\/+$/, "") || HOME_PATH;

  return canonical(path) === canonical(href);
}

/**
 * Cabecera fija del sitio.
 *
 * @param {{ currentPath?: string }} props
 *   `currentPath` es la ruta canónica de la página que monta el Header
 *   (`/`, `/servicios/`, `/proyectos/` o `/Nosotros/`). Con `/` la cabecera se
 *   mantiene transparente arriba y sólida al desplazarse; en el resto de rutas
 *   usa siempre la superficie clara sólida. Por defecto se asume inicio.
 */
export default function Header({ currentPath = HOME_PATH }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuToggleRef = useRef(null);
  const isScrolled = useScrolledHeader();
  const isHome = isCurrentPath(currentPath, HOME_PATH);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuToggleRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const renderMenuItem = (item, className, onNavigate) => {
    const isCurrent = isCurrentPath(currentPath, item.href);

    return (
      <a
        key={item.href}
        href={item.href}
        aria-current={isCurrent ? "page" : undefined}
        onClick={onNavigate}
        className={className}
      >
        {item.label}
      </a>
    );
  };

  return (
    <header
      className="site-header fixed inset-x-0 top-0 z-50 border-b"
      data-scrolled={isScrolled}
      data-menu-open={isOpen}
      data-surface={isHome ? "home" : "internal"}
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8"
        aria-label="Navegación principal"
      >
        <Logo />

        <div className="hidden items-center gap-4 lg:flex xl:gap-8">
          {navigationItems.map((item) =>
            renderMenuItem(
              item,
              "site-header__nav-link nav-link rounded-lg text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--theme-page)]",
            ),
          )}
        </div>

        <div className="hidden lg:flex lg:items-center lg:gap-3">
          <ThemeSwitch />
          <Button
            href={siteConfig.whatsapp.url}
            ariaLabel={HEADER_CTA_ARIA_LABEL}
          >
            {HEADER_CTA_LABEL}
          </Button>
        </div>

        <button
          type="button"
          ref={menuToggleRef}
          onClick={() => setIsOpen((current) => !current)}
          className="site-header__menu-toggle inline-flex h-11 w-11 items-center justify-center rounded-lg border transition duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--theme-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--theme-page)] lg:hidden"
          aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      <div
        id="mobile-navigation"
        className={`mobile-menu lg:hidden ${isOpen ? "is-open" : ""}`}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div>
          <div className="site-header__menu-panel px-5 py-4">
            <div className="grid gap-3">
              {navigationItems.map((item) =>
                renderMenuItem(
                  item,
                  "site-header__menu-link rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--theme-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--theme-page)]",
                  () => setIsOpen(false),
                ),
              )}
              <div className="mt-2 flex items-center gap-3">
                <ThemeSwitch />
                <Button
                  href={siteConfig.whatsapp.url}
                  ariaLabel={HEADER_CTA_ARIA_LABEL}
                  className="min-w-0 flex-1"
                >
                  {HEADER_CTA_LABEL}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
