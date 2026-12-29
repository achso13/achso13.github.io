import { useState } from 'react';
import type { EducationItem, ExperienceItem } from '../../types/portfolio';

interface ExperienceViewProps {
  experiences: ExperienceItem[];
  education: EducationItem[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

export default function ExperienceView({
  experiences,
  education,
  activeIndex,
  onSelectIndex,
}: ExperienceViewProps) {
  const [mode, setMode] = useState<'work' | 'edu'>('work');
  const active = experiences[activeIndex] ?? experiences[0];

  return (
    <div className="panel-enter flex h-full flex-col justify-between gap-5">
      <div className="space-y-5">
        <div className="flex items-end justify-between border-b border-white/10 pb-3">
          <h2 className="text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
            {mode === 'work' ? 'Experience' : 'Education'}
          </h2>
          <div className="flex items-center gap-4" role="tablist" aria-label="Experience section view">
            <button
              id="exp-mode-work"
              type="button"
              role="tab"
              aria-selected={mode === 'work'}
              onClick={() => setMode('work')}
              className={`border-b-2 pb-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                mode === 'work'
                  ? 'border-red-700 text-white'
                  : 'border-transparent text-neutral-500 hover:text-neutral-200'
              }`}
            >
              Work ({experiences.length})
            </button>
            <button
              id="exp-mode-edu"
              type="button"
              role="tab"
              aria-selected={mode === 'edu'}
              onClick={() => setMode('edu')}
              className={`border-b-2 pb-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                mode === 'edu'
                  ? 'border-red-700 text-white'
                  : 'border-transparent text-neutral-500 hover:text-neutral-200'
              }`}
            >
              Education ({education.length})
            </button>
          </div>
        </div>

        {mode === 'work' ? (
          <>
            <div className="grid grid-cols-3 border-l border-t border-white/10" role="tablist" aria-label="Select work role">
              {experiences.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    id={`exp-select-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectIndex(idx)}
                    className={`border-b border-r border-white/10 px-3 py-2.5 text-left transition-colors ${
                      selected
                        ? 'bg-red-700 text-white'
                        : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className={`block font-mono text-[10px] ${selected ? 'text-red-100' : 'text-neutral-600'}`}>
                      SLOT 0{idx + 1}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-bold">
                      {item.company.replace(/PT |Sekretariat Jenderal /g, '').split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-red-400">
                  {active.period}
                </p>
                {active.isCurrent && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-300">
                    Current Role
                  </span>
                )}
              </div>

              <h3 id="exp-active-role" className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
                {active.role}
              </h3>
              <p className="text-sm font-medium text-neutral-300">{active.company}</p>
              <p className="mt-0.5 font-mono text-[11px] text-neutral-500">{active.scope}</p>

              <ul className="mt-4 space-y-2">
                {active.highlights.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-neutral-300 sm:text-sm"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 bg-red-600" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {active.tools.map((tool) => (
                  <span
                    key={tool}
                    className="border border-white/15 px-2.5 py-1 font-mono text-[11px] text-neutral-200"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="divide-y divide-white/10">
            {education.map((edu) => (
              <div key={edu.id} className="py-5 first:pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-red-400">
                    {edu.period}
                  </span>
                  <span className="border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-200">
                    {edu.badge}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-white">{edu.program}</h3>
                <p className="mt-0.5 text-sm font-medium text-neutral-300">{edu.institution}</p>
                <p className="mt-2 text-xs leading-relaxed text-neutral-400 sm:text-sm">
                  {edu.note}
                </p>
                {edu.tools && edu.tools.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {edu.tools.map((tool) => (
                      <span
                        key={tool}
                        className="border border-white/10 px-2.5 py-0.5 font-mono text-[11px] text-neutral-300"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="hidden border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-600 lg:block">
        Click rack slot in 3D or use ← / → keys
      </p>
    </div>
  );
}
