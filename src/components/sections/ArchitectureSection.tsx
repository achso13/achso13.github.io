import { Download, MapPin } from 'lucide-react';
import type { ArchitectureLayerId, ProfileData, SkillLayer } from '../../types/portfolio';

interface ArchitectureSectionProps {
  profile: ProfileData;
  layers: SkillLayer[];
  activeLayer: ArchitectureLayerId;
  onSelectLayer: (layer: ArchitectureLayerId) => void;
}

export default function ArchitectureSection({
  profile,
  layers,
  activeLayer,
  onSelectLayer,
}: ArchitectureSectionProps) {
  const currentLayer = layers.find((l) => l.id === activeLayer) ?? layers[0];

  return (
    <section
      id="architecture"
      className="pointer-events-none relative px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="pointer-events-auto max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-red-500">
            01 / Profile &amp; Stack
          </p>
          <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
            System Architecture
          </h2>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Profile module */}
          <article className="pointer-events-auto hud-panel flex flex-col gap-6 rounded-xl p-6 lg:col-span-5 sm:p-7">
            <div className="flex items-center gap-5">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-800">
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="h-full w-full object-cover object-top grayscale contrast-110"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 h-3 w-3 bg-red-700"
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{profile.name}</h3>
                <p className="text-sm font-medium text-red-400">{profile.role}</p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-neutral-400">
                  <MapPin className="h-3.5 w-3.5 text-neutral-500" />
                  <span>{profile.location}</span>
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-neutral-300">{profile.bio}</p>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                Laravel · VueJS · React · PGSQL
              </span>
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:text-red-400"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Resume PDF</span>
              </a>
            </div>
          </article>

          {/* Interactive 4-Layer Architecture Explorer */}
          <div className="pointer-events-auto hud-panel flex flex-col rounded-xl p-6 lg:col-span-7 sm:p-7">
            <div
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
              role="tablist"
              aria-label="Architecture stack layers"
            >
              {layers.map((layer) => {
                const selected = layer.id === activeLayer;
                return (
                  <button
                    key={layer.id}
                    id={`arch-tab-${layer.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectLayer(layer.id)}
                    className={`rounded-lg px-3 py-3 text-left transition-colors ${
                      selected
                        ? 'bg-red-700 text-white'
                        : 'bg-neutral-800/75 text-neutral-300 hover:bg-neutral-800 hover:text-white'
                    }`}
                  >
                    <span
                      className={`block font-mono text-[10px] tracking-[0.18em] ${
                        selected ? 'text-red-100' : 'text-neutral-500'
                      }`}
                    >
                      {layer.index}
                    </span>
                    <span className="mt-1 block text-xs font-bold sm:text-sm">
                      {layer.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 border-t border-white/10 pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3
                  id="arch-active-title"
                  className="text-xl font-extrabold uppercase tracking-tight text-white"
                >
                  {currentLayer.label}
                </h3>
                <span className="font-mono text-xs text-neutral-500">
                  LAYER {currentLayer.index} / 04
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                {currentLayer.roleNote}
              </p>

              <ul className="mt-6 flex flex-wrap gap-2">
                {currentLayer.items.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md bg-neutral-800/90 px-3.5 py-2 font-mono text-xs font-medium text-neutral-100"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-auto pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
              Synchronized with central 3D system core
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
