import type { PageId } from '../../types/portfolio';

interface MobileBottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const ITEMS: { id: PageId; short: string; index: string }[] = [
  { id: 'home', short: 'Home', index: '01' },
  { id: 'about', short: 'About', index: '02' },
  { id: 'experience', short: 'Exp', index: '03' },
  { id: 'projects', short: 'Work', index: '04' },
  { id: 'contact', short: 'Talk', index: '05' },
];

export default function MobileBottomNav({ activePage, onNavigate }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="relative z-30 grid h-14 shrink-0 grid-cols-5 border-t border-white/10 bg-[#141414] lg:hidden"
    >
      {ITEMS.map((item) => {
        const active = activePage === item.id;
        return (
          <button
            key={item.id}
            id={`mobile-tab-${item.id}`}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center justify-center gap-0.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
              active ? 'text-white' : 'text-neutral-500'
            }`}
          >
            {active && <span className="absolute inset-x-0 top-0 h-[2px] bg-red-700" />}
            <span className={active ? 'text-[9px] text-red-500' : 'text-[9px] text-neutral-700'}>
              {item.index}
            </span>
            <span>{item.short}</span>
          </button>
        );
      })}
    </nav>
  );
}
