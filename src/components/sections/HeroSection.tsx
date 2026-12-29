import { ArrowDownRight, Download } from 'lucide-react';
import type { ArchitectureLayerId, ProfileData, SkillLayer } from '../../types/portfolio';

interface HeroSectionProps {
  profile: ProfileData;
  layers: SkillLayer[];
  activeLayer: ArchitectureLayerId;
  onSelectLayer: (layer: ArchitectureLayerId) => void;
}

export default function HeroSection({
  profile,
  layers,
  activeLayer,
  onSelectLayer,
}: HeroSectionProps) {
  const currentLayer = layers.find((l) => l.id === activeLayer) ?? layers[0];

  return (
    <section
      id="top"
      className="pointer-events-none relative flex min-h-screen items-center px-5 pb-16 pt-28 sm:px-8 lg:pb-20 lg:pt-24"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-12 lg:items-end">
        <div className="pointer-events-auto lg:col-span-7">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-neutral-400">
            {profile.role} · {profile.location}
          </p>

          <h1 className="mt-4 text-4xl font-extrabold uppercase leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {profile.name}
          </h1>

          <p className="mt-4 max-w-xl text-xl font-semibold leading-snug text-neutral-200 sm:text-2xl">
            {profile.headline}
          </p>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-neutral-300 sm:text-base">
            {profile.subheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              id="hero-projects-cta"
              href="#projects"
              className="inline-flex items-center gap-2 rounded-md bg-red-700 px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-red-800"
            >
              <span>View Projects</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              id="hero-cv-cta"
              href={profile.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-neutral-900/80 px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-neutral-100 backdrop-blur-sm transition-colors hover:border-red-700 hover:text-white"
            >
              <Download className="h-4 w-4" />
              <span>Download CV</span>
            </a>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6 sm:gap-6">
            {profile.metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col justify-between">
                <dt className="font-mono text-[10px] uppercase leading-tight tracking-[0.14em] text-neutral-400">
                  {metric.label}
                </dt>
                <dd className="mt-1.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Bottom-right compact HUD synced bidirectionally with the interactive 3D core */}
        <div className="pointer-events-auto lg:col-span-5 lg:justify-self-end">
          <div className="hud-panel w-full max-w-sm rounded-xl p-5">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                  Active Core Node
                </p>
                <p
                  id="hero-hud-layer-label"
                  className="mt-0.5 font-mono text-sm font-semibold text-white"
                >
                  {currentLayer.index} / {currentLayer.label.toUpperCase()}
                </p>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-red-400">
                Interactive 3D
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-neutral-300">
              {currentLayer.summary}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {currentLayer.items.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded bg-white/5 px-2 py-0.5 font-mono text-[11px] text-neutral-200"
                >
                  {tech}
                </span>
              ))}
              {currentLayer.items.length > 4 && (
                <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[11px] text-neutral-400">
                  +{currentLayer.items.length - 4}
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-4 gap-1.5" role="tablist" aria-label="Select 3D architecture layer">
              {layers.map((layer) => {
                const selected = layer.id === activeLayer;
                return (
                  <button
                    key={layer.id}
                    id={`hud-layer-${layer.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectLayer(layer.id)}
                    className={`rounded-md px-2 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                      selected
                        ? 'bg-red-700 text-white'
                        : 'bg-neutral-800/80 text-neutral-400 hover:bg-neutral-700 hover:text-white'
                    }`}
                  >
                    {layer.shortLabel}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 font-mono text-[10px] tracking-[0.06em] text-neutral-500">
              Click any 3D node or layer tab to inspect stack.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
