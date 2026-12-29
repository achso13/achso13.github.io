import { ArrowRight, Download } from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';

interface HomeViewProps {
  profile: ProfileData;
  onExploreProjects: () => void;
}

export default function HomeView({ profile, onExploreProjects }: HomeViewProps) {
  return (
    <div className="panel-enter flex h-full flex-col justify-between gap-6">
      <div className="my-auto">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400 sm:text-[11px] sm:tracking-[0.2em]">
          {profile.role} — {profile.location}
        </p>

        <h1 className="mt-2.5 text-3xl font-extrabold uppercase leading-[1.03] tracking-tight text-white sm:mt-4 sm:text-5xl xl:text-[3.5rem]">
          {profile.name}
        </h1>

        <p className="mt-2.5 max-w-md text-base font-medium leading-snug text-neutral-200 sm:mt-4 sm:text-xl">
          {profile.headline}
        </p>

        <p className="mt-2 max-w-md text-xs leading-relaxed text-neutral-400 sm:mt-3 sm:text-sm">
          {profile.subheadline}
        </p>

        <dl className="mt-4 grid max-w-sm grid-cols-3 border-y border-white/10 py-3 sm:mt-7 sm:py-4">
          {profile.metrics.map((metric, idx) => (
            <div
              key={metric.label}
              className={`flex flex-col justify-between ${idx > 0 ? 'border-l border-white/10 pl-3 sm:pl-4' : 'pr-3'}`}
            >
              <dt className="font-mono text-[9px] uppercase leading-tight tracking-[0.1em] text-neutral-500 sm:text-[10px] sm:tracking-[0.12em]">
                {metric.label}
              </dt>
              <dd className="mt-1 text-lg font-extrabold tracking-tight text-white sm:mt-1.5 sm:text-2xl">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-4">
          <button
            id="home-projects-cta"
            type="button"
            onClick={onExploreProjects}
            className="inline-flex items-center gap-2 bg-red-700 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-red-800 sm:px-5 sm:py-3 sm:text-xs"
          >
            <span>Explore Work</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <a
            id="home-cv-cta"
            href={profile.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-200 transition-colors hover:border-red-600 hover:text-white sm:px-5 sm:py-3 sm:text-xs"
          >
            <Download className="h-4 w-4" />
            <span>Download CV</span>
          </a>
        </div>
      </div>

      <p className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-600 lg:block">
        Drag to inspect chassis · Scroll to zoom · Keys 1–5
      </p>
    </div>
  );
}
