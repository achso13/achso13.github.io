import { ArrowUpRight, RotateCcw } from 'lucide-react';
import type { PageId, ProfileData } from '../../types/portfolio';

interface TopNavProps {
  profile: ProfileData;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  showResetView: boolean;
  onResetView: () => void;
}

const NAV_ITEMS: { id: PageId; index: string; label: string }[] = [
  { id: 'home', index: '01', label: 'Home' },
  { id: 'about', index: '02', label: 'About' },
  { id: 'experience', index: '03', label: 'Experience' },
  { id: 'projects', index: '04', label: 'Projects' },
  { id: 'contact', index: '05', label: 'Contact' },
];

export default function TopNav({
  profile,
  activePage,
  onNavigate,
  showResetView,
  onResetView,
}: TopNavProps) {
  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#141414] px-5 lg:px-8">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="flex items-center gap-3 text-left text-white transition-opacity hover:opacity-85"
      >
        <img
          src={profile.logoUrl}
          alt={profile.name}
          className="h-7 w-7 rounded-full object-contain"
        />
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-200">
          {profile.shortName}
        </span>
      </button>

      <nav aria-label="Primary" className="hidden h-full items-center lg:flex">
        {NAV_ITEMS.map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
              className={`relative flex h-full items-center gap-2 px-5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                active ? 'text-white' : 'text-neutral-500 hover:text-neutral-200'
              }`}
            >
              <span className={active ? 'text-red-500' : 'text-neutral-700'}>{item.index}</span>
              <span>{item.label}</span>
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-red-700" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-4">
        {showResetView && (
          <button
            id="reset-camera-btn"
            type="button"
            onClick={onResetView}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-red-400 transition-colors hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset View</span>
          </button>
        )}
        <a
          href={profile.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 border-b border-white/30 pb-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-200 transition-colors hover:border-red-600 hover:text-white"
        >
          <span>CV</span>
          <ArrowUpRight className="h-3 w-3 text-red-500" />
        </a>
      </div>
    </header>
  );
}
