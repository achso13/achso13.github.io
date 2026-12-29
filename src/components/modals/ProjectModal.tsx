import { useEffect } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';
import ProjectBlueprint from '../sections/ProjectBlueprint';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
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
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#1c1c1c] shadow-2xl"
      >
        <div className="relative">
          <ProjectBlueprint
            layer={project.architectureLayer}
            code={project.code}
            statusLabel={project.statusLabel}
            title={project.title}
            image={project.image}
          />
          <button
            id="project-modal-close"
            type="button"
            aria-label="Close project case study"
            onClick={onClose}
            className="absolute right-4 top-12 rounded-md bg-black/75 p-2 text-neutral-200 transition-colors hover:bg-red-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h3 id="project-modal-title" className="text-2xl font-extrabold text-white">
                {project.title}
              </h3>
              <p className="mt-1 text-sm text-neutral-300">{project.subtitle}</p>
            </div>
            <div className="text-right font-mono text-xs text-neutral-400">
              <p>{project.year}</p>
              <p className="mt-0.5 text-red-400">{project.role}</p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-neutral-300">
            {project.summary}
          </p>

          <ul className="mt-5 space-y-2.5">
            {project.highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-neutral-200">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
              Architecture Stack
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded bg-neutral-800 px-3 py-1 font-mono text-xs text-neutral-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {(project.liveUrl || project.repoUrl) && (
            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-red-700 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-red-800"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Visit Live Site</span>
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-neutral-800 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-neutral-100 transition-colors hover:border-red-700 hover:text-white"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>Source Code</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
