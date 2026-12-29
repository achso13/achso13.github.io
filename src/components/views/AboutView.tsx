import { Download } from 'lucide-react';
import type { ArchitectureLayerId, ProfileData, SkillLayer } from '../../types/portfolio';

interface AboutViewProps {
  profile: ProfileData;
  layers: SkillLayer[];
  activeLayer: ArchitectureLayerId;
  onSelectLayer: (layer: ArchitectureLayerId) => void;
}

export default function AboutView({
  profile,
  layers,
  activeLayer,
  onSelectLayer,
}: AboutViewProps) {
  const currentLayer = layers.find((l) => l.id === activeLayer) ?? layers[0];

  return (
    <div className="panel-enter flex h-full flex-col justify-between gap-6">
      <div className="space-y-6">
        <div className="flex items-start gap-4 border-b border-white/10 pb-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-neutral-900">
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="h-full w-full object-cover object-top grayscale contrast-125"
            />
            <span aria-hidden="true" className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-red-700" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
              About
            </h2>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-red-400">
              {profile.role} · {profile.location}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-neutral-300 sm:text-sm">
              {profile.bio}
            </p>
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
            Stack Modules — Select to pull blade
          </p>

          <div
            className="mt-3 grid grid-cols-2 border-l border-t border-white/10 sm:grid-cols-4"
            role="tablist"
            aria-label="Stack blade modules"
          >
            {layers.map((layer) => {
              const selected = layer.id === activeLayer;
              return (
                <button
                  key={layer.id}
                  id={`about-layer-${layer.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectLayer(layer.id)}
                  className={`border-b border-r border-white/10 px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? 'bg-red-700 text-white'
                      : 'bg-transparent text-neutral-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span
                    className={`block font-mono text-[10px] ${
                      selected ? 'text-red-100' : 'text-neutral-600'
                    }`}
                  >
                    {layer.index}
                  </span>
                  <span className="mt-0.5 block text-xs font-bold">{layer.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <h3
              id="about-active-layer-title"
              className="text-lg font-extrabold uppercase tracking-tight text-white"
            >
              {currentLayer.label}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
              {currentLayer.roleNote}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {currentLayer.items.map((tech) => (
                <li
                  key={tech}
                  className="border border-white/15 px-3 py-1.5 font-mono text-xs text-neutral-100"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-500">
          Click any 3D blade in viewport
        </span>
        <a
          href={profile.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:text-red-400"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Full CV</span>
        </a>
      </div>
    </div>
  );
}
