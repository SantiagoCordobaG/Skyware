import { ExternalLink, MapPin, Sparkles } from "lucide-react";
import { socialProofContent } from "../../data/landingContent";
import Button from "../ui/Button";
import SectionHeader from "../ui/SectionHeader";
import { Spotlight, SpotlightCard } from "../ui/Spotlight";

export default function SocialProofSection() {
  return (
    <section id="proyectos" className="bg-[var(--theme-surface-muted)] py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeader
          badge={socialProofContent.badge}
          title={socialProofContent.title}
          description={socialProofContent.description}
        />

        <Spotlight className="mx-auto mt-12 grid gap-6 lg:grid-cols-2">
          {socialProofContent.projects.map((project) => (
            <SpotlightCard key={project.name} className="h-full p-0">
              <article className="flex h-full flex-col overflow-hidden">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Ver página de ${project.name}`}
                  className="project-media group relative block aspect-[16/10] overflow-hidden bg-slate-950"
                >
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/72 via-slate-950/10 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/12 px-4 py-3 text-white backdrop-blur-md">
                    <span className="text-sm font-bold">{project.name}</span>
                    <span className="inline-flex items-center gap-2 text-xs font-semibold">
                      Ver sitio
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </a>

                <div className="flex flex-1 flex-col p-7 text-left md:p-9">
                  <div className="flex flex-wrap gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[var(--theme-badge-ink)]">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[var(--theme-badge-bg)] px-3 py-2">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      {project.type}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-[var(--theme-surface)] px-3 py-2 text-[var(--theme-ink-muted)]">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      {project.location}
                    </span>
                  </div>

                  <div className="mt-7">
                    <h3 className="type-display min-h-[5.5rem] text-3xl text-[var(--theme-ink)] sm:text-4xl">
                      {project.title}
                    </h3>
                    <p className="mt-4 min-h-[8rem] leading-8 text-[var(--theme-ink-muted)]">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {project.highlights.map((highlight) => (
                      <span
                        key={highlight}
                        className="rounded-full border border-[var(--theme-line)] bg-[var(--theme-surface)] px-4 py-2 text-sm font-bold text-[var(--theme-ink)]"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-8">
                    <Button href={project.url} target="_blank" rel="noreferrer">
                      Ver página publicada
                    </Button>
                  </div>
                </div>
              </article>
            </SpotlightCard>
          ))}
        </Spotlight>
      </div>
    </section>
  );
}
