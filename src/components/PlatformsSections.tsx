import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';

export interface PlatformLayerItem {
  id: 'noventra-os' | 'noventra-ai-platform' | 'noventra-infrastructure';
  title: string;
  description: string;
}

const PLATFORM_LAYERS: PlatformLayerItem[] = [
  {
    id: 'noventra-os',
    title: 'Noventra OS',
    description: 'Internal AI-native company operating system',
  },
  {
    id: 'noventra-ai-platform',
    title: 'Noventra AI Platform',
    description: 'Customer-facing intelligent capabilities',
  },
  {
    id: 'noventra-infrastructure',
    title: 'Noventra Infrastructure',
    description: 'Execution, data, compute, security and operations foundation',
  },
];

interface PlatformsSectionsProps {
  onDiscussProject: () => void;
}

export function PlatformsSections({ onDiscussProject }: PlatformsSectionsProps) {
  const [selectedLayer, setSelectedLayer] = useState<PlatformLayerItem | null>(
    null,
  );
  const [showOverviewModal, setShowOverviewModal] = useState(false);

  return (
    <>
      {/* Platforms Hero Section positioned cleanly beside the 3D Holographic Profile Head */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-82px)] w-full max-w-[1440px] items-center px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
        <div className="flex w-full flex-col justify-between gap-10 lg:flex-row lg:items-center">
          {/* Left Hero Copy from user's exact specification */}
          <div className="max-w-[590px]">
            <div className="flex items-center gap-3">
              <p className="font-label text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#4CD7D0]">
                Platforms
              </p>
              <span className="h-px w-10 bg-[#4CD7D0]/65" aria-hidden="true" />
            </div>

            <h1 className="mt-4 font-display text-[clamp(2.35rem,4.3vw,3.65rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-white [text-wrap:balance]">
              Technology platforms designed to work{' '}
              <span className="text-[#4CD7D0]">together.</span>
            </h1>

            <p className="mt-5 max-w-[530px] text-[15px] sm:text-[16px] leading-[1.6] text-[#D2EEF2]/88">
              Noventra is developing a connected platform architecture that
              brings together intelligent applications, organisational systems
              and the underlying technology foundations required to support the
              next generation of AI-powered organisations.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => setShowOverviewModal(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#4CD7D0] px-6 py-3 text-sm font-semibold text-[#031820] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#68E3E8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
              >
                <span>Explore Our Platforms</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onDiscussProject}
                className="inline-flex items-center gap-2 rounded-full border border-[#4CD7D0]/45 bg-[#031820]/55 px-6 py-3 text-sm font-medium text-[#D2EEF2] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#4CD7D0] hover:bg-[#072833]/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
              >
                <span>Discuss a Project</span>
                <ArrowRight className="h-4 w-4 text-[#4CD7D0]" />
              </button>
            </div>
          </div>

          {/* Right-Margin Connected Architecture Callouts anchored away from the 3D holographic head */}
          <div className="relative flex flex-col gap-6 border-t border-[#4CD7D0]/20 pt-6 lg:max-w-[270px] lg:border-t-0 lg:pt-0">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute left-[5px] top-2.5 bottom-7 w-px bg-[#4CD7D0]/30"
            />
            {PLATFORM_LAYERS.map((layer) => {
              const isSelected = selectedLayer?.id === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setSelectedLayer(layer)}
                  className="group relative flex items-start gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CD7D0]"
                >
                  <span
                    className={`relative z-10 mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border transition-all duration-150 ${
                      isSelected
                        ? 'border-[#B8FAFD] bg-[#68E3E8] shadow-[0_0_12px_rgba(104,227,232,0.8)]'
                        : 'border-[#4CD7D0] bg-[#4CD7D0]/85 group-hover:bg-[#68E3E8] group-hover:shadow-[0_0_10px_rgba(76,215,208,0.65)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-display text-[15px] font-semibold text-white transition-colors group-hover:text-[#68E3E8]">
                      {layer.title}
                    </h2>
                    <p className="mt-1 text-[12.5px] leading-[1.48] text-[#AFC8CE]">
                      {layer.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Individual Platform Layer Modal */}
      {selectedLayer && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#021015]/75 p-4"
          onClick={() => setSelectedLayer(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#4CD7D0]/25 bg-[#05202A] p-6 text-[#D2EEF2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-label text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4CD7D0]">
                  Noventra Platforms
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-white">
                  {selectedLayer.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLayer(null)}
                aria-label="Close platform layer details"
                className="rounded-lg border border-[#4CD7D0]/20 p-1.5 text-[#AFC8CE] transition-colors hover:border-[#4CD7D0]/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#AFC8CE]">
              {selectedLayer.description}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedLayer(null)}
                className="rounded-full border border-[#4CD7D0]/30 px-4 py-2 text-xs font-medium text-[#D2EEF2] hover:border-[#4CD7D0]/60 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedLayer(null);
                  onDiscussProject();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
              >
                <span>Discuss a Project</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Platforms Overview Modal triggered by Explore Our Platforms */}
      {showOverviewModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#021015]/75 p-4"
          onClick={() => setShowOverviewModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#4CD7D0]/25 bg-[#05202A] p-6 text-[#D2EEF2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-label text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4CD7D0]">
                  Platforms
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                  Connected Platform Architecture
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOverviewModal(false)}
                aria-label="Close platforms overview"
                className="rounded-lg border border-[#4CD7D0]/20 p-1.5 text-[#AFC8CE] transition-colors hover:border-[#4CD7D0]/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#AFC8CE]">
              Noventra is developing a connected platform architecture that
              brings together intelligent applications, organisational systems
              and the underlying technology foundations required to support the
              next generation of AI-powered organisations.
            </p>

            <div className="mt-4 space-y-2.5 border-t border-[#4CD7D0]/15 pt-4">
              {PLATFORM_LAYERS.map((layer) => (
                <div
                  key={layer.id}
                  className="rounded-xl border border-[#4CD7D0]/15 bg-[#072833]/75 p-3.5"
                >
                  <h4 className="font-display text-sm font-semibold text-white">
                    {layer.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#AFC8CE]">
                    {layer.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowOverviewModal(false)}
                className="rounded-full border border-[#4CD7D0]/30 px-4 py-2 text-xs font-medium text-[#D2EEF2] hover:border-[#4CD7D0]/60 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowOverviewModal(false);
                  onDiscussProject();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
              >
                <span>Discuss a Project</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
