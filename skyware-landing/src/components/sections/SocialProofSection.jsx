import { ArrowUpRight, ExternalLink } from "lucide-react";
import { socialProofContent } from "../../data/landingContent";
import SectionHeader from "../ui/SectionHeader";
import "./SocialProofSection.css";

// Cuatro proyectos visibles; Manjares Inventario se omite de la galería sin
// borrar sus datos ni su imagen del contenido.
const featuredProjects = socialProofContent.projects
  .filter((project) => project.name !== "Manjares Inventario")
  .slice(0, 4);

export default function SocialProofSection({ projectsHref }) {
  return (
    <section id="proyectos" className="bg-[var(--theme-surface-muted)] py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeader
          badge={socialProofContent.badge}
          title={socialProofContent.title}
          description={socialProofContent.description}
        />

        <ul className="mx-auto mt-10 grid max-w-[46rem] grid-cols-2 gap-3 sm:mt-12 sm:gap-6">
          {featuredProjects.map((project) => (
            <li key={project.name} className="min-w-0">
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--theme-line)] bg-[var(--theme-surface)] shadow-sm transition-colors hover:border-[var(--theme-spotlight-hover-border)] focus-within:border-[var(--theme-spotlight-hover-border)] sm:rounded-2xl">
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />

                <div className="flex min-w-0 flex-1 items-center justify-between gap-1 px-2 py-2.5 sm:gap-3 sm:px-4 sm:py-3.5">
                  <h3 className="min-w-0 break-words font-display text-[0.8125rem] font-semibold leading-snug tracking-tight text-[var(--theme-ink)] min-[360px]:text-sm md:text-[0.9375rem]">
                    {project.name}
                  </h3>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver página de ${project.name} (se abre en otra pestaña)`}
                    className="focus-ring-inset inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--theme-ink-muted)] transition-colors hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-cta)]"
                  >
                    <ExternalLink className="h-4 w-4 md:h-[18px] md:w-[18px]" aria-hidden="true" />
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>

        {projectsHref ? (
          <div className="mx-auto mt-6 flex max-w-[46rem] justify-center sm:mt-8">
            <a href={projectsHref} className="project-more-link">
              Explorar todos los proyectos
              <ArrowUpRight className="project-more-link__icon" aria-hidden="true" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
