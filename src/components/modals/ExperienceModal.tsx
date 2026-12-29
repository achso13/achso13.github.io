import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { ExperienceItem } from '../../types/portfolio';

interface ExperienceModalProps {
  experience: ExperienceItem | null;
  onClose: () => void;
}

export default function ExperienceModal({ experience, onClose }: ExperienceModalProps) {
  useEffect(() => {
    if (!experience) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [experience, onClose]);

  if (!experience) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exp-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#1c1c1c] p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-red-400">
              {experience.period}
            </p>
            <h3 id="exp-modal-title" className="mt-1 text-2xl font-extrabold text-white">
              {experience.role}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-neutral-300">
              {experience.company}
            </p>
            <p className="mt-1 font-mono text-[11px] text-neutral-500">
              {experience.scope}
            </p>
          </div>
          <button
            id="exp-modal-close"
            type="button"
            aria-label="Close experience details"
            onClick={onClose}
            className="rounded-md bg-neutral-800 p-2 text-neutral-300 transition-colors hover:bg-red-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-6 space-y-3">
          {experience.highlights.map((bullet) => (
            <li key={bullet} className="flex items-start gap-3 text-sm leading-relaxed text-neutral-200">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
            Tools &amp; Stack
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {experience.tools.map((tool) => (
              <span
                key={tool}
                className="rounded bg-neutral-800 px-3 py-1 font-mono text-xs text-neutral-200"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
