import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { siteConfig } from "../../config/site";
import { navigationItems } from "../../data/navigation";
import Button from "../ui/Button";
import Logo from "./Logo";
import useScrolledHeader from "./useScrolledHeader";
import "./HeaderSurface.css";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const menuToggleRef = useRef(null);
  const isScrolled = useScrolledHeader();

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

  return (
    <header
      className="site-header fixed inset-x-0 top-0 z-50 border-b"
      data-scrolled={isScrolled}
      data-menu-open={isOpen}
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8"
        aria-label="Navegación principal"
      >
        <Logo />

        <div className="hidden items-center gap-4 lg:flex xl:gap-8">
          {navigationItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="site-header__nav-link nav-link rounded-lg text-sm font-medium text-slate-700 transition-colors duration-150 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden lg:block">
          <Button
            href={siteConfig.whatsapp.url}
            ariaLabel={siteConfig.whatsapp.ariaLabel}
          >
            {siteConfig.whatsapp.label}
          </Button>
        </div>

        <button
          type="button"
          ref={menuToggleRef}
          onClick={() => setIsOpen((current) => !current)}
          className="site-header__menu-toggle inline-flex h-11 w-11 items-center justify-center rounded-lg border transition duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 lg:hidden"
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
              {navigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="site-header__menu-link rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
                >
                  {item.label}
                </a>
              ))}
              <Button
                href={siteConfig.whatsapp.url}
                ariaLabel={siteConfig.whatsapp.ariaLabel}
                className="mt-2 w-full"
              >
                {siteConfig.whatsapp.label}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
