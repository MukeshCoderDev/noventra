import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';

export interface CapabilityItem {
  id:
    | 'strategy'
    | 'solutions'
    | 'partnerships'
    | 'talent'
    | 'platforms'
    | 'data'
    | 'managed';
  title: string;
  tagline: string;
  overview: string;
  deliverables: string[];
  imageSrc?: string;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'strategy',
    title: 'AI Strategy',
    tagline: 'Turn ambition into action.',
    imageSrc: '/src/assets/images/cap_icon_strategy_1796894032089.jpg',
    overview:
      'Align executive vision, technical readiness, and governance roadmaps so AI investments deliver measurable business outcomes.',
    deliverables: [
      'Enterprise AI readiness & architecture assessment',
      'Prioritized use-case portfolio & ROI modeling',
      'Responsible AI governance & risk frameworks',
    ],
  },
  {
    id: 'solutions',
    title: 'AI Solutions & Services',
    tagline: 'Build intelligent solutions.',
    imageSrc: '/src/assets/images/cap_icon_solutions_1796894033612.jpg',
    overview:
      'Design and engineer bespoke intelligent applications, multi-agent workflows, and domain-tuned models integrated into core operations.',
    deliverables: [
      'Custom generative & predictive AI applications',
      'Workflow automation & reasoning pipelines',
      'Enterprise systems & API integration',
    ],
  },
  {
    id: 'partnerships',
    title: 'AI Partnerships',
    tagline: 'Grow together.',
    imageSrc: '/src/assets/images/cap_icon_partnerships_1796894033388.jpg',
    overview:
      'Co-innovate through strategic technology alliances, joint ventures, and ecosystem integrations that accelerate shared growth.',
    deliverables: [
      'Technology ecosystem & cloud alliance co-build',
      'Joint go-to-market solution architectures',
      'Embedded advisory & co-engineering squads',
    ],
  },
  {
    id: 'talent',
    title: 'AI Talent',
    tagline: 'Access global expertise.',
    imageSrc: '/src/assets/images/cap_icon_talent_1796894036608.jpg',
    overview:
      'Augment internal teams with vetted machine learning engineers, data architects, and MLOps specialists ready to ship in production.',
    deliverables: [
      'Dedicated ML & generative AI engineering pods',
      'Architecture leadership & hands-on upskilling',
      'Global delivery across distributed time zones',
    ],
  },
  {
    id: 'platforms',
    title: 'AI Platforms',
    tagline: 'Scale with confidence.',
    overview:
      'Establish modular foundation platforms for model orchestration, evaluation, guardrails, and repeatable deployment across business units.',
    deliverables: [
      'Unified model gateway & routing infrastructure',
      'Automated evaluation & guardrail suites',
      'Multi-cloud deployment & inference scaling',
    ],
  },
  {
    id: 'data',
    title: 'AI Data Services',
    tagline: 'Unlock the value of your data.',
    imageSrc: '/src/assets/images/cap_icon_data_1796894036546.jpg',
    overview:
      'Transform fragmented enterprise data into clean, governed, real-time knowledge foundations built for AI retrieval and training.',
    deliverables: [
      'Modern lakehouse & streaming data pipelines',
      'Vector indexing & enterprise knowledge graphs',
      'Data quality, lineage & privacy controls',
    ],
  },
  {
    id: 'managed',
    title: 'AI Managed Services',
    tagline: 'Operate. Optimise. Innovate.',
    imageSrc: '/src/assets/images/cap_icon_managed_1796894037733.jpg',
    overview:
      'Sustain peak accuracy, latency, and cost efficiency with 24/7 monitoring, drift management, and continuous model optimization.',
    deliverables: [
      'Continuous telemetry, drift & cost optimization',
      '24/7 production reliability & incident response',
      'Ongoing model fine-tuning & lifecycle updates',
    ],
  },
];

const iconCache = new Map<string, string>();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Flood-fills only the outer studio black backdrop starting from image edges so
 * internal dark metallic shadows remain solid while outer black disappears seamlessly.
 */
function extractStudioObject(img: HTMLImageElement): string {
  const maxDim = 280;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const total = w * h;

  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isNearBlack = (pixelIdx: number, thresh: number) => {
    const o = pixelIdx * 4;
    const lum = Math.max(data[o], data[o + 1], data[o + 2]);
    return lum <= thresh;
  };

  const enqueueSeed = (p: number) => {
    if (!isBg[p] && isNearBlack(p, 22)) {
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueueSeed(x);
    enqueueSeed((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    enqueueSeed(y * w);
    enqueueSeed(y * w + (w - 1));
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;

    if (x > 0) enqueueSeed(p - 1);
    if (x < w - 1) enqueueSeed(p + 1);
    if (y > 0) enqueueSeed(p - w);
    if (y < h - 1) enqueueSeed(p + w);
  }

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const o = p * 4;

      if (isBg[p]) {
        data[o] = 0;
        data[o + 1] = 0;
        data[o + 2] = 0;
        data[o + 3] = 0;
        continue;
      }

      // Soften 1px anti-aliased edge pixels touching the transparent exterior
      const touchesBg =
        (x > 0 && isBg[p - 1]) ||
        (x < w - 1 && isBg[p + 1]) ||
        (y > 0 && isBg[p - w]) ||
        (y < h - 1 && isBg[p + w]);

      if (touchesBg) {
        const lum = Math.max(data[o], data[o + 1], data[o + 2]);
        const alphaNorm = smoothstep(8, 56, lum);
        data[o + 3] = Math.round(alphaNorm * 255);
      }

      if (data[o + 3] > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    return canvas.toDataURL('image/png');
  }

  const pad = 4;
  const tx = Math.max(0, minX - pad);
  const ty = Math.max(0, minY - pad);
  const tw = Math.min(w - tx, maxX - minX + 1 + pad * 2);
  const th = Math.min(h - ty, maxY - minY + 1 + pad * 2);

  const side = Math.max(tw, th);
  const out = document.createElement('canvas');
  out.width = side;
  out.height = side;
  const oCtx = out.getContext('2d');
  if (!oCtx) return canvas.toDataURL('image/png');

  const ox = Math.round((side - tw) / 2);
  const oy = Math.round((side - th) / 2);
  oCtx.drawImage(canvas, tx, ty, tw, th, ox, oy, tw, th);

  return out.toDataURL('image/png');
}

function Studio3DPlatformsVisual() {
  return (
    <div
      className="relative flex h-[74px] w-[74px] items-center justify-center"
      style={{ perspective: '420px' }}
      aria-hidden="true"
    >
      <div
        className="relative h-12 w-12"
        style={{ transformStyle: 'preserve-3d', transform: 'rotateX(58deg) rotateZ(45deg)' }}
      >
        {[
          {
            z: '-12px',
            bg: 'linear-gradient(135deg, #2CC4C4 0%, #0E5663 55%, #062C34 100%)',
            shadow: '0 6px 14px rgba(2, 16, 21, 0.7)',
            border: 'rgba(104, 227, 232, 0.35)',
          },
          {
            z: '0px',
            bg: 'linear-gradient(135deg, #68E3E8 0%, #249FA6 55%, #093F49 100%)',
            shadow: '0 6px 14px rgba(2, 16, 21, 0.6)',
            border: 'rgba(139, 233, 238, 0.5)',
          },
          {
            z: '12px',
            bg: 'linear-gradient(135deg, #CCF9FB 0%, #4CD7D0 42%, #187C87 100%)',
            shadow: '0 6px 16px rgba(76, 215, 208, 0.25)',
            border: 'rgba(218, 250, 252, 0.85)',
          },
        ].map((plate, i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-[9px] transition-transform duration-300 group-hover:scale-105"
            style={{
              transform: `translateZ(${plate.z})`,
              background: plate.bg,
              boxShadow: `${plate.shadow}, inset 0 1px 2px ${plate.border}`,
              border: `1px solid ${plate.border}`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function CapabilityStudioIcon({
  cap,
}: {
  cap: CapabilityItem;
}) {
  const [transparentUrl, setTransparentUrl] = useState<string | null>(() =>
    cap.imageSrc ? iconCache.get(cap.imageSrc) ?? null : null,
  );

  useEffect(() => {
    const src = cap.imageSrc;
    if (!src) return;
    if (iconCache.has(src)) {
      setTransparentUrl(iconCache.get(src) ?? null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      try {
        const extracted = extractStudioObject(img);
        iconCache.set(src, extracted);
        setTransparentUrl(extracted);
      } catch {
        setTransparentUrl(null);
      }
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [cap.imageSrc]);

  if (!cap.imageSrc) {
    return <Studio3DPlatformsVisual />;
  }

  return (
    <img
      src={transparentUrl ?? cap.imageSrc}
      alt=""
      aria-hidden="true"
      className={`h-[74px] w-[74px] object-contain select-none pointer-events-none transition-transform duration-300 group-hover:scale-110 ${
        transparentUrl
          ? 'drop-shadow-[0_10px_16px_rgba(2,16,21,0.75)]'
          : 'mix-blend-screen rounded-xl'
      }`}
    />
  );
}

function CapabilityInteractiveCard({
  cap,
  index,
  onSelect,
}: {
  cap: CapabilityItem;
  index: number;
  onSelect: (cap: CapabilityItem) => void;
}) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const spotRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = (x / Math.max(1, rect.width)) * 2 - 1;
    const ny = (y / Math.max(1, rect.height)) * 2 - 1;

    card.style.transform = `perspective(720px) translate3d(0, -3px, 0) rotateX(${(-ny * 5.5).toFixed(2)}deg) rotateY(${(nx * 6.5).toFixed(2)}deg)`;

    if (spotRef.current) {
      spotRef.current.style.opacity = '1';
      spotRef.current.style.background = `radial-gradient(150px circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(104, 227, 232, 0.22), rgba(76, 215, 208, 0.06) 45%, transparent 72%)`;
    }
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (card) {
      card.style.transform = '';
    }
    if (spotRef.current) {
      spotRef.current.style.opacity = '0';
    }
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onSelect(cap)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group relative flex h-full flex-col items-start justify-start overflow-hidden rounded-2xl border border-[#4CD7D0]/20 bg-[#05202A]/95 px-3.5 py-4 text-left transition-[transform,border-color,background-color,box-shadow] duration-200 hover:border-[#4CD7D0]/65 hover:bg-[#072833] hover:shadow-[0_14px_30px_rgba(2,16,21,0.55),0_0_24px_rgba(76,215,208,0.14)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
    >
      {/* Dynamic cursor-tracked studio spotlight */}
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
      />

      {/* Ambient top key-light rim on the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#68E3E8]/55 to-transparent opacity-60 transition-opacity duration-200 group-hover:opacity-100"
      />

      {/* Diagonal specular shine sweep */}
      <div
        aria-hidden="true"
        className="cap-shine-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#8BE9EE]/14 to-transparent"
        style={{ animationDelay: `${index * 0.75}s` }}
      />

      {/* Floating 3D studio-lit icon with radial halo */}
      <div className="relative z-10 flex h-[78px] w-full items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-16 w-16 rounded-full bg-[radial-gradient(circle,rgba(76,215,208,0.28)_0%,rgba(44,196,196,0.08)_50%,transparent_72%)] blur-[2px] transition-transform duration-300 group-hover:scale-125"
        />
        <div
          className="cap-float-anim relative"
          style={{ animationDelay: `${index * 0.45}s` }}
        >
          <CapabilityStudioIcon cap={cap} />
        </div>
      </div>

      {/* Aligned Capability Text */}
      <div className="relative z-10 mt-3.5 w-full">
        <h3 className="text-[13px] font-semibold leading-[1.26] text-white transition-colors group-hover:text-[#68E3E8]">
          {cap.title}
        </h3>
        <p className="mt-1.5 text-[11.5px] leading-[1.42] text-[#AFC8CE]">
          {cap.tagline}
        </p>
      </div>
    </button>
  );
}

export function CapabilitiesSection() {
  const [selectedCapability, setSelectedCapability] =
    useState<CapabilityItem | null>(null);

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative z-10 w-full border-t border-[#4CD7D0]/15 bg-[#031820]/96 py-12 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[292px_1fr] xl:items-stretch xl:gap-8">
          {/* Left Intro Column */}
          <div className="flex max-w-md flex-col justify-between py-1 xl:max-w-none">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[#4CD7D0]" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#4CD7D0]">
                Our Capabilities
              </p>
            </div>

            <div className="mt-6 xl:mt-10">
              <h2
                id="capabilities-heading"
                className="font-display text-[clamp(1.65rem,2.2vw,2rem)] font-semibold leading-[1.14] tracking-[-0.015em] text-white [text-wrap:balance]"
              >
                End-to-End AI Technology Ecosystem
              </h2>

              <p className="mt-3 text-[13px] leading-[1.55] text-[#AFC8CE]">
                A unified ecosystem of capabilities to help organisations
                innovate, scale and thrive in the AI era.
              </p>
            </div>
          </div>

          {/* 7 Interactive Studio-Lit Capability Cards */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 xl:gap-3">
            {CAPABILITIES.map((cap, idx) => (
              <CapabilityInteractiveCard
                key={cap.id}
                cap={cap}
                index={idx}
                onSelect={setSelectedCapability}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Capability Detail Modal */}
      {selectedCapability && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#021015]/75 p-4"
          onClick={() => setSelectedCapability(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#4CD7D0]/25 bg-[#05202A] p-6 text-[#D2EEF2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="shrink-0 rounded-xl border border-[#4CD7D0]/20 bg-[#031820] p-2">
                  <CapabilityStudioIcon cap={selectedCapability} />
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4CD7D0]">
                    Our Capabilities
                  </p>
                  <h3 className="mt-0.5 font-display text-xl font-semibold text-white">
                    {selectedCapability.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCapability(null)}
                aria-label="Close capability details"
                className="rounded-lg border border-[#4CD7D0]/20 p-1.5 text-[#AFC8CE] transition-colors hover:border-[#4CD7D0]/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#AFC8CE]">
              {selectedCapability.overview}
            </p>

            <ul className="mt-4 space-y-2 border-t border-[#4CD7D0]/15 pt-4">
              {selectedCapability.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[#D2EEF2]"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4CD7D0]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCapability(null)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
              >
                <span>Done</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
