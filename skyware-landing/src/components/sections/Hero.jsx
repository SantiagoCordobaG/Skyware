import { useRef } from "react";
import { siteConfig } from "../../config/site";
import { heroContent } from "../../data/landingContent";
import useMediaQuery from "../../hooks/useMediaQuery";
import useStickyHero from "../../hooks/useStickyHero";
import Button from "../ui/Button";
import CursorGrid from "../ui/CursorGrid";
import DepthText from "../ui/DepthText";

const heroTitleLines = heroContent.title.split("\n");
const [heroTitleLead, heroTitleAccent] = heroTitleLines;

export default function Hero() {
  const heroRef = useRef(null);
  const isCompactViewport = useMediaQuery("(max-width: 767px)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  // El movimiento reducido es la única causa de reposo: en móvil los efectos
  // siguen activos (sin seguimiento de puntero táctil en los componentes).
  const isDepthStatic = prefersReducedMotion;
  const { isSticky, isCovered } = useStickyHero(heroRef, {
    enabled: !isCompactViewport && !prefersReducedMotion,
  });

  const revealHeroOnFocus = (event) => {
    const scrollTop = window.scrollY || window.pageYOffset || 0;

    if (scrollTop <= 0 || !(event.target instanceof Element)) {
      return;
    }

    const heroHeight = heroRef.current?.offsetHeight ?? 0;
    const contentTop = heroHeight - scrollTop;
    const focusRect = event.target.getBoundingClientRect();

    // Basta con que el borde inferior del control entre en la zona cubierta.
    if (isCovered || focusRect.bottom > contentTop) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  };

  return (
    <section
      ref={heroRef}
      id="inicio"
      onFocusCapture={revealHeroOnFocus}
      data-sticky-hero={isSticky ? "true" : "false"}
      data-hero-covered={isCovered ? "true" : "false"}
      className={`${isSticky ? "sticky top-0" : "relative"} ${isCovered ? "-translate-y-full" : ""} isolate flex min-h-svh flex-col justify-center overflow-hidden bg-[var(--theme-hero-bg)] py-32 text-[var(--theme-hero-ink)]`}
    >
      <div
        aria-hidden="true"
        className="hero-backdrop pointer-events-none absolute inset-0"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <CursorGrid
          className="cursor-grid--layer opacity-75"
          staticMode={isDepthStatic}
          cellSize={60}
          color="#1976ff"
          gridColor="#1976ff"
          gridOpacity={0.16}
          fillOpacity={0.05}
          spotlight={0.6}
          clickPulse
          ambient={0}
          pulseInterval={8000}
          intro
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="hero-enter hero-enter-brand type-display text-[0.8rem] uppercase tracking-[0.28em] text-[var(--theme-hero-brand)]">
            {siteConfig.name}
          </p>

          <h1
            id="hero-title"
            aria-label={heroContent.title.replace(/\n/g, " ")}
            className="hero-title type-display hero-enter hero-enter-title mx-auto mt-7 text-[var(--theme-hero-ink)]"
          >
            <span aria-hidden="true" className="hero-title-line">
              {heroTitleLead}
            </span>
            <span aria-hidden="true" className="hero-title-line hero-title-depth">
              <DepthText
                key={isDepthStatic ? "depth-static" : "depth-live"}
                text={heroTitleAccent}
                layers={34}
                depth={2.4}
                tilt={7.5}
                smoothing={0.14}
                perspective={900}
                autoOrbit
                orbitSpeed={0.35}
                pointerTracking
                faceColor="var(--theme-hero-depth-face)"
                depthColor="var(--theme-hero-depth-layer)"
                shadow
                intro
                fontSize="inherit"
                fontWeight={620}
                paused={isDepthStatic}
                className="hero-depth-text"
              />
            </span>
          </h1>

          <p className="hero-enter hero-enter-copy mx-auto mt-6 max-w-2xl text-lg leading-8 text-[var(--theme-hero-muted)]">
            {heroContent.subtitle}
          </p>

          <div className="hero-enter hero-enter-actions mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              href={siteConfig.whatsapp.url}
              ariaLabel="Solicitar una página web profesional por WhatsApp"
            >
              {heroContent.primaryCta}
            </Button>
            <Button href={heroContent.secondaryHref} variant="secondary">
              {heroContent.secondaryCta}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
