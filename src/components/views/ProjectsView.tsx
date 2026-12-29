import { ArrowLeft, ArrowRight, ExternalLink, Github } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../../types/portfolio';

export type ProjectFilterValue = 'all' | ProjectCategory;

interface ProjectsViewProps {
  allProjects: ProjectItem[];
  filteredProjects: ProjectItem[];
  filter: ProjectFilterValue;
  activeIndex: number;
  onFilterChange: (filter: ProjectFilterValue) => void;
  onSelectIndex: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

const FILTERS: { value: ProjectFilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'government', label: 'Gov' },
  { value: 'webapp', label: 'Web' },
];

export default function ProjectsView({
  allProjects,
  filteredProjects,
  filter,
  activeIndex,
  onFilterChange,
  onSelectIndex,
  onPrev,
  onNext,
}: ProjectsViewProps) {
  const active = filteredProjects[activeIndex] ?? filteredProjects[0];

  const counts: Record<ProjectFilterValue, number> = {
    all: allProjects.length,
    enterprise: allProjects.filter((p) => p.category === 'enterprise').length,
    government: allProjects.filter((p) => p.category === 'government').length,
    webapp: allProjects.filter((p) => p.category === 'webapp').length,
  };

  return (
    <div className="panel-enter flex h-full flex-col justify-between gap-4">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <h2 className="text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
            Projects
          </h2>

          <div className="flex items-center gap-2">
            <span
              id="project-counter"
              className="mr-1 font-mono text-[11px] text-neutral-400"
            >
              {String(activeIndex + 1).padStart(2, '0')} / {String(filteredProjects.length).padStart(2, '0')}
            </span>
            <button
              id="project-prev"
              type="button"
              aria-label="Previous project"
              onClick={onPrev}
              className="border border-white/15 p-1.5 text-neutral-300 transition-colors hover:border-red-600 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              id="project-next"
              type="button"
              aria-label="Next project"
              onClick={onNext}
              className="border border-white/15 p-1.5 text-neutral-300 transition-colors hover:border-red-600 hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-4" role="tablist" aria-label="Filter projects">
          {FILTERS.map((opt) => {
            const selected = filter === opt.value;
            return (
              <button
                key={opt.value}
                id={`filter-${opt.value}`}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onFilterChange(opt.value)}
                className={`border-b-2 pb-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  selected
                    ? 'border-red-700 text-white'
                    : 'border-transparent text-neutral-500 hover:text-neutral-200'
                }`}
              >
                {opt.label} ({counts[opt.value]})
              </button>
            );
          })}
        </div>

        {/* Active Project Case Study */}
        <div key={active.id} className="panel-enter pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-red-500">
              {active.code} · {active.statusLabel}
            </span>
            <span className="font-mono text-[11px] text-neutral-500">
              {active.year} · {active.role}
            </span>
          </div>

          <h3
            id="active-project-title"
            className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
          >
            {active.title}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-neutral-400 sm:text-sm">
            {active.subtitle}
          </p>

          <ul className="mt-4 space-y-1.5">
            {active.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-neutral-300 sm:text-sm"
              >
                <span className="mt-2 h-1 w-1 shrink-0 bg-red-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {active.techStack.map((tech) => (
              <span
                key={tech}
                className="border border-white/15 px-2.5 py-1 font-mono text-[11px] text-neutral-200"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            {active.liveUrl && (
              <a
                id="active-project-live"
                href={active.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-red-700 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-red-800"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Visit Live</span>
              </a>
            )}
            {active.repoUrl && (
              <a
                id="active-project-repo"
                href={active.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-neutral-200 transition-colors hover:border-red-600 hover:text-white"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            )}
            {!active.liveUrl && !active.repoUrl && (
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                Internal Enterprise System (NDA)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Numbered Project Index Rail */}
      <div className="border-t border-white/10 pt-3">
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Jump to project"
        >
          {filteredProjects.map((project, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={project.id}
                id={`project-index-${project.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                title={project.title}
                onClick={() => onSelectIndex(idx)}
                className={`h-8 w-9 font-mono text-[11px] font-semibold transition-colors ${
                  selected
                    ? 'bg-red-700 text-white'
                    : 'border border-white/10 text-neutral-400 hover:border-white/30 hover:text-white'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
