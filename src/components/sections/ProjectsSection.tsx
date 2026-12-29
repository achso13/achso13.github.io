import { useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../../types/portfolio';
import ProjectBlueprint from './ProjectBlueprint';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onInspectProject: (project: ProjectItem) => void;
}

type FilterValue = 'all' | ProjectCategory;

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'government', label: 'Government' },
  { value: 'webapp', label: 'Web Apps' },
];

export default function ProjectsSection({ projects, onInspectProject }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<FilterValue>('all');

  const counts = useMemo(
    () => ({
      all: projects.length,
      enterprise: projects.filter((p) => p.category === 'enterprise').length,
      government: projects.filter((p) => p.category === 'government').length,
      webapp: projects.filter((p) => p.category === 'webapp').length,
    }),
    [projects],
  );

  const visibleProjects = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)),
    [filter, projects],
  );

  return (
    <section
      id="projects"
      className="pointer-events-none relative px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="pointer-events-auto flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-red-500">
              03 / Selected Work
            </p>
            <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
              Project Showcase
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = filter === option.value;
              return (
                <button
                  key={option.value}
                  id={`filter-${option.value}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.value)}
                  className={`rounded-md px-3.5 py-2 font-mono text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'bg-red-700 text-white'
                      : 'border border-white/10 bg-[#1d1d1d]/85 text-neutral-300 hover:border-red-700/70 hover:text-white'
                  }`}
                >
                  {option.label} ({counts[option.value]})
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              id={`project-card-${project.id}`}
              className="pointer-events-auto hud-panel group flex h-full flex-col overflow-hidden rounded-xl transition-colors duration-200 hover:bg-[#232323]/92"
            >
              <button
                type="button"
                onClick={() => onInspectProject(project)}
                className="block w-full text-left"
              >
                <ProjectBlueprint
                  layer={project.architectureLayer}
                  code={project.code}
                  statusLabel={project.statusLabel}
                  title={project.title}
                  image={project.image}
                />
              </button>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-white transition-colors group-hover:text-red-400">
                      <button
                        type="button"
                        onClick={() => onInspectProject(project)}
                        className="text-left"
                      >
                        {project.title}
                      </button>
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-neutral-400">
                      {project.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-neutral-500">
                    {project.year}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                  {project.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="rounded bg-white/5 px-2.5 py-1 font-mono text-[11px] text-neutral-200"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.techStack.length > 5 && (
                    <span className="rounded bg-white/5 px-2.5 py-1 font-mono text-[11px] text-neutral-500">
                      +{project.techStack.length - 5}
                    </span>
                  )}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <button
                    id={`inspect-project-${project.id}`}
                    type="button"
                    onClick={() => onInspectProject(project)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:text-red-400"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="h-4 w-4 text-red-500" />
                  </button>

                  <div className="flex items-center gap-3">
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} source code on GitHub`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-400 transition-colors hover:text-white"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>Code</span>
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${project.title} live site`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-400 transition-colors hover:text-red-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
