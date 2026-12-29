import type { ArchitectureLayerId } from '../../types/portfolio';

interface ProjectBlueprintProps {
  layer: ArchitectureLayerId;
  code: string;
  statusLabel: string;
  title: string;
  image?: string;
}

export default function ProjectBlueprint({
  layer,
  code,
  statusLabel,
  title,
  image,
}: ProjectBlueprintProps) {
  if (image) {
    return (
      <div className="relative h-40 overflow-hidden bg-neutral-900">
        <img src={image} alt={title} className="h-full w-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-transparent to-black/40" />
        <div className="absolute inset-x-4 top-3 flex items-center justify-between">
          <span className="rounded bg-black/70 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-neutral-200">
            {code}
          </span>
          <span className="rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-300">
            {statusLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-40 flex-col justify-between overflow-hidden bg-[#141414] p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 82% 28%, rgba(185, 28, 28, 0.2), rgba(20, 20, 20, 0) 58%)',
        }}
      />

      {/* Minimalist schematic glyph tailored per system architecture layer */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 h-28 w-44 -translate-y-1/2 opacity-80"
        viewBox="0 0 180 110"
        fill="none"
      >
        {layer === 'backend' && (
          <>
            <rect x="26" y="18" width="46" height="24" rx="3" stroke="#525252" strokeWidth="1.2" />
            <rect x="108" y="18" width="46" height="24" rx="3" stroke="#b91c1c" strokeWidth="1.3" />
            <rect x="66" y="68" width="48" height="24" rx="3" stroke="#e5e5e5" strokeOpacity="0.55" strokeWidth="1.2" />
            <path d="M72 30H108M49 42V56H90V68M131 42V56H90" stroke="#b91c1c" strokeOpacity="0.7" strokeWidth="1.2" />
            <circle cx="90" cy="56" r="3.5" fill="#ef4444" />
          </>
        )}
        {layer === 'frontend' && (
          <>
            <rect x="22" y="16" width="112" height="72" rx="4" stroke="#525252" strokeWidth="1.2" />
            <line x1="22" y1="30" x2="134" y2="30" stroke="#404040" strokeWidth="1.1" />
            <rect x="34" y="42" width="44" height="34" rx="2" stroke="#b91c1c" strokeWidth="1.2" />
            <rect x="86" y="42" width="36" height="14" rx="2" stroke="#e5e5e5" strokeOpacity="0.45" strokeWidth="1" />
            <rect x="86" y="62" width="36" height="14" rx="2" stroke="#404040" strokeWidth="1" />
            <rect x="118" y="34" width="44" height="58" rx="4" fill="#181818" stroke="#b91c1c" strokeWidth="1.2" />
            <line x1="126" y1="48" x2="154" y2="48" stroke="#ef4444" strokeWidth="1.4" />
            <line x1="126" y1="58" x2="148" y2="58" stroke="#525252" strokeWidth="1.2" />
          </>
        )}
        {layer === 'database' && (
          <>
            <ellipse cx="90" cy="28" rx="44" ry="12" stroke="#b91c1c" strokeWidth="1.3" />
            <path d="M46 28V54C46 60.6 65.7 66 90 66C114.3 66 134 60.6 134 54V28" stroke="#525252" strokeWidth="1.2" />
            <path d="M46 54V80C46 86.6 65.7 92 90 92C114.3 92 134 86.6 134 80V54" stroke="#525252" strokeWidth="1.2" />
            <ellipse cx="90" cy="54" rx="44" ry="12" stroke="#b91c1c" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx="134" cy="40" r="3" fill="#ef4444" />
          </>
        )}
        {layer === 'devops' && (
          <>
            <circle cx="38" cy="55" r="14" stroke="#525252" strokeWidth="1.2" />
            <circle cx="90" cy="55" r="16" stroke="#b91c1c" strokeWidth="1.4" />
            <circle cx="142" cy="55" r="14" stroke="#e5e5e5" strokeOpacity="0.55" strokeWidth="1.2" />
            <line x1="52" y1="55" x2="74" y2="55" stroke="#b91c1c" strokeWidth="1.3" />
            <line x1="106" y1="55" x2="128" y2="55" stroke="#b91c1c" strokeWidth="1.3" />
            <path d="M90 39V22H142V41" stroke="#404040" strokeDasharray="3 3" strokeWidth="1.1" />
            <circle cx="90" cy="55" r="4" fill="#ef4444" />
          </>
        )}
      </svg>

      <div className="relative flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-red-500">
          {code}
        </span>
        <span className="rounded bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-300">
          {statusLabel}
        </span>
      </div>

      <div className="relative">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
          {layer} module
        </span>
      </div>
    </div>
  );
}
