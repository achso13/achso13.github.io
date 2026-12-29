import { ArrowUpRight, GraduationCap } from 'lucide-react';
import type { EducationItem, ExperienceItem } from '../../types/portfolio';

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
  education: EducationItem[];
  onInspectExperience: (item: ExperienceItem) => void;
}

export default function ExperienceSection({
  experiences,
  education,
  onInspectExperience,
}: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="pointer-events-none relative px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="pointer-events-auto flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-red-500">
              02 / Career Trajectory
            </p>
            <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
              Experience &amp; Education
            </h2>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-neutral-400">
            Select any role to inspect deliverables, architecture scope, and engineering impact.
          </p>
        </div>

        {/* Career Timeline Cards */}
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {experiences.map((exp, idx) => (
            <button
              key={exp.id}
              id={`exp-card-${exp.id}`}
              type="button"
              onClick={() => onInspectExperience(exp)}
              className="pointer-events-auto hud-panel group flex h-full flex-col rounded-xl p-6 text-left transition-colors duration-200 hover:bg-[#252525]/90"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-400">
                  {exp.period}
                </span>
                {exp.isCurrent ? (
                  <span className="rounded bg-red-700/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red-400">
                    Current
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-neutral-600">
                    0{experiences.length - idx}
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-lg font-bold leading-snug text-white group-hover:text-red-400 transition-colors">
                {exp.role}
              </h3>
              <p className="mt-1 text-sm font-medium text-neutral-300">{exp.company}</p>
              <p className="mt-1 font-mono text-[11px] text-neutral-500">{exp.scope}</p>

              <p className="mt-4 text-sm leading-relaxed text-neutral-400">{exp.summary}</p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {exp.tools.slice(0, 4).map((tool) => (
                  <span
                    key={tool}
                    className="rounded bg-white/5 px-2 py-0.5 font-mono text-[11px] text-neutral-300"
                  >
                    {tool}
                  </span>
                ))}
                {exp.tools.length > 4 && (
                  <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[11px] text-neutral-500">
                    +{exp.tools.length - 4}
                  </span>
                )}
              </div>

              <div className="mt-auto flex w-full items-center justify-between border-t border-white/10 pt-4 text-xs font-bold uppercase tracking-[0.1em] text-neutral-300 transition-colors group-hover:text-white">
                <span>Inspect Impact</span>
                <ArrowUpRight className="h-4 w-4 text-red-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>

        {/* Compact Education Strip */}
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="pointer-events-auto hud-panel flex items-start gap-4 rounded-xl p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-700/15 text-red-500">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                    {edu.period}
                  </span>
                  <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-200">
                    {edu.badge}
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-white sm:text-base">
                  {edu.program}
                </h3>
                <p className="text-xs font-medium text-neutral-400">{edu.institution}</p>
                <p className="mt-2 text-xs leading-relaxed text-neutral-500">{edu.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
