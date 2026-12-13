import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Lock, Menu, X } from 'lucide-react';
import { CapabilitiesSection } from './CapabilitiesSection';
import { EcosystemSection } from './EcosystemSection';
import { HowWeWorkSection } from './HowWeWorkSection';
import { CtaFooterSection, type FooterNavKey } from './CtaFooterSection';
import { PlatformsSections } from './PlatformsSections';
import { NoventraCornerLogo } from './NoventraCornerLogo';

export type SitePage = 'home' | 'platforms';

type NavKey =
  | 'home'
  | 'ecosystem'
  | 'solutions'
  | 'how-we-work'
  | 'platforms'
  | 'insights'
  | 'company'
  | 'careers';

type ActiveModal =
  | null
  | { type: 'info'; key: NavKey }
  | { type: 'portal' }
  | { type: 'project' };

interface NavItemConfig {
  key: NavKey;
  label: string;
  hasMenu?: boolean;
  summary: string;
  highlights: { title: string; detail: string }[];
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    key: 'home',
    label: 'Home',
    hasMenu: false,
    summary:
      'Noventra builds an interconnected global AI technology ecosystem spanning strategy, engineering, platforms, and managed operations.',
    highlights: [],
  },
  {
    key: 'ecosystem',
    label: 'Ecosystem',
    hasMenu: true,
    summary:
      'An interconnected architecture combining intelligent systems, core engineering, data infrastructure, and ongoing operations.',
    highlights: [
      {
        title: 'Intelligent Systems',
        detail: 'Applied machine intelligence, reasoning pipelines, and domain agents.',
      },
      {
        title: 'Engineering & Platforms',
        detail: 'Resilient cloud foundations built for scale, governance, and throughput.',
      },
      {
        title: 'Data & Technology Operations',
        detail: 'Continuous observability, lifecycle automation, and enterprise reliability.',
      },
    ],
  },
  {
    key: 'solutions',
    label: 'Solutions',
    hasMenu: true,
    summary:
      'Production-ready AI architectures tailored to operational workflows, decision intelligence, and enterprise modernization.',
    highlights: [
      {
        title: 'Enterprise AI Integration',
        detail: 'Connecting foundation models safely with internal knowledge and systems.',
      },
      {
        title: 'Data Architecture Modernization',
        detail: 'Unified streaming and analytical pipelines built for real-time intelligence.',
      },
      {
        title: 'Autonomous Operations',
        detail: 'Workflow orchestration that reduces manual bottlenecks across teams.',
      },
    ],
  },
  {
    key: 'how-we-work',
    label: 'How We Work',
    hasMenu: false,
    summary:
      'From architectural discovery to production rollout, every engagement is engineered around measurable operational outcomes.',
    highlights: [
      {
        title: '01. Architecture & Discovery',
        detail: 'Aligning technical design with business constraints and data readiness.',
      },
      {
        title: '02. Systems Engineering',
        detail: 'Iterative build cycles with security, testing, and observability built in.',
      },
      {
        title: '03. Continuous Evolution',
        detail: 'Managed operations and model tuning as your organization scales.',
      },
    ],
  },
  {
    key: 'platforms',
    label: 'Platforms',
    hasMenu: false,
    summary:
      'Noventra is developing a connected platform architecture that brings together intelligent applications, organisational systems and the underlying technology foundations required to support the next generation of AI-powered organisations.',
    highlights: [
      {
        title: 'Noventra OS',
        detail: 'Internal AI-native company operating system.',
      },
      {
        title: 'Noventra AI Platform',
        detail: 'Customer-facing intelligent capabilities.',
      },
      {
        title: 'Noventra Infrastructure',
        detail: 'Execution, data, compute, security and operations foundation.',
      },
    ],
  },
  {
    key: 'insights',
    label: 'Insights',
    hasMenu: true,
    summary:
      'Perspectives from Noventra architects and researchers on building durable, accountable AI systems.',
    highlights: [
      {
        title: 'Designing Resilient AI Infrastructure',
        detail: 'Patterns for latency budgets, fallback routing, and auditability.',
      },
      {
        title: 'From Prototypes to Production Systems',
        detail: 'Bridging experimentation with enterprise reliability standards.',
      },
      {
        title: 'Governance in an AI-Driven World',
        detail: 'Practical controls for data privacy, traceability, and model risk.',
      },
    ],
  },
  {
    key: 'company',
    label: 'Company',
    hasMenu: true,
    summary:
      'Noventra Technologies brings together multidisciplinary engineers, researchers, and systems architects worldwide.',
    highlights: [
      {
        title: 'Global Engineering Network',
        detail: 'Distributed teams partnering with organizations across continents.',
      },
      {
        title: 'Research & Craftsmanship',
        detail: 'Long-term investment in foundational systems engineering.',
      },
      {
        title: 'Leadership & Partnerships',
        detail: 'Strategic collaboration with enterprise and technology leaders.',
      },
    ],
  },
  {
    key: 'careers',
    label: 'Careers',
    hasMenu: false,
    summary:
      'Join engineers, AI researchers, and systems builders shaping the intelligence infrastructure behind tomorrow.',
    highlights: [
      {
        title: 'AI & Systems Engineers',
        detail: 'Build production reasoning pipelines, distributed services, and data platforms.',
      },
      {
        title: 'Platform & Infrastructure Architects',
        detail: 'Design resilient, high-throughput environments for global deployments.',
      },
      {
        title: 'Product & Technical Designers',
        detail: 'Craft clear, human-centered interfaces for complex intelligent systems.',
      },
    ],
  },
];

interface HomeOverlayProps {
  activePage: SitePage;
  onNavigate: (page: SitePage, sectionId?: string) => void;
}

export function HomeOverlay({ activePage, onNavigate }: HomeOverlayProps) {
  const [openDropdown, setOpenDropdown] = useState<NavKey | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const [portalEmail, setPortalEmail] = useState('');
  const [portalWorkspace, setPortalWorkspace] = useState('');
  const [portalFeedback, setPortalFeedback] = useState<string | null>(null);

  const [projectName, setProjectName] = useState('');
  const [projectEmail, setProjectEmail] = useState('');
  const [projectScope, setProjectScope] = useState('');
  const [projectSubmitted, setProjectSubmitted] = useState(false);
  const [projectError, setProjectError] = useState<string | null>(null);

  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
        setActiveModal(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavClick = (item: NavItemConfig) => {
    if (item.key === 'home') {
      setOpenDropdown(null);
      setMobileMenuOpen(false);
      setActiveModal(null);
      onNavigate('home');
      return;
    }

    if (item.key === 'platforms') {
      setOpenDropdown(null);
      setMobileMenuOpen(false);
      setActiveModal(null);
      onNavigate('platforms');
      return;
    }

    if (item.hasMenu) {
      setOpenDropdown((prev) => (prev === item.key ? null : item.key));
    } else if (item.key === 'how-we-work') {
      setOpenDropdown(null);
      setMobileMenuOpen(false);
      onNavigate('home', 'how-we-work');
    } else {
      setOpenDropdown(null);
      setMobileMenuOpen(false);
      setActiveModal({ type: 'info', key: item.key });
    }
  };

  const activeNavConfig =
    activeModal?.type === 'info'
      ? NAV_ITEMS.find((item) => item.key === activeModal.key) ?? null
      : null;

  const openProjectModal = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setProjectSubmitted(false);
    setProjectError(null);
    setActiveModal({ type: 'project' });
  };

  const openPortalModal = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setPortalFeedback(null);
    setActiveModal({ type: 'portal' });
  };

  const handlePortalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portalEmail.trim() || !portalEmail.includes('@')) {
      setPortalFeedback('Please enter a valid work email address.');
      return;
    }
    setPortalFeedback(
      `Access verification link queued for ${portalEmail.trim()}${portalWorkspace.trim() ? ` (${portalWorkspace.trim()})` : ''}.`,
    );
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !projectEmail.trim() || !projectEmail.includes('@')) {
      setProjectError('Please provide your name and a valid work email.');
      return;
    }
    setProjectError(null);
    setProjectSubmitted(true);
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between">
      {/* Subtle left-side & top readability scrim keeping the 3D visual crisp on the right */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-r from-[#031820]/85 via-[#031820]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-28 bg-gradient-to-b from-[#031820]/85 via-[#031820]/45 to-transparent"
      />

      {/* Top Navigation Bar */}
      <header
        ref={navRef}
        className="relative z-20 w-full border-b border-[#4CD7D0]/12 bg-[#031820]/55"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-12">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setOpenDropdown(null);
              setActiveModal(null);
              onNavigate('home');
            }}
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CD7D0]"
            aria-label="Noventra Technologies Home"
          >
            <NoventraCornerLogo />
          </a>

          {/* Primary Desktop Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-5 2xl:gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isOpen = openDropdown === item.key;
              const isActivePage =
                (item.key === 'home' && activePage === 'home') ||
                (item.key === 'platforms' && activePage === 'platforms');
              return (
                <div key={item.key} className="relative">
                  <button
                    type="button"
                    onClick={() => handleNavClick(item)}
                    aria-expanded={item.hasMenu ? isOpen : undefined}
                    aria-current={isActivePage ? 'page' : undefined}
                    className={`inline-flex items-center gap-1 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CD7D0] ${
                      isOpen || isActivePage
                        ? 'text-[#4CD7D0]'
                        : 'text-[#D2EEF2]/90 hover:text-[#4CD7D0]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.hasMenu && (
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#4CD7D0]' : 'text-[#AFC8CE]'
                        }`}
                      />
                    )}
                  </button>

                  {item.hasMenu && isOpen && (
                    <div className="absolute left-0 top-full mt-3.5 w-80 rounded-xl border border-[#4CD7D0]/20 bg-[#05202A] p-4 shadow-2xl">
                      <p className="text-xs leading-relaxed text-[#AFC8CE]">
                        {item.summary}
                      </p>
                      <div className="mt-3 space-y-2.5 border-t border-[#4CD7D0]/12 pt-3">
                        {item.highlights.map((h) => (
                          <button
                            key={h.title}
                            type="button"
                            onClick={() => {
                              setOpenDropdown(null);
                              setActiveModal({ type: 'info', key: item.key });
                            }}
                            className="block w-full rounded-lg p-2 text-left transition-colors hover:bg-[#072833] cursor-pointer"
                          >
                            <div className="text-[13px] font-medium text-[#D2EEF2]">
                              {h.title}
                            </div>
                            <div className="mt-0.5 text-xs leading-snug text-[#AFC8CE]">
                              {h.detail}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openPortalModal}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#4CD7D0]/30 px-4 py-2 text-[13px] font-medium text-[#D2EEF2] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#4CD7D0]/70 hover:bg-[#072833]/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
            >
              <Lock className="h-3.5 w-3.5 text-[#4CD7D0]" />
              <span>Client Portal</span>
            </button>

            <button
              type="button"
              onClick={openProjectModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-[13px] font-semibold text-[#031820] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#68E3E8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
            >
              <span>Discuss a Project</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex xl:hidden items-center justify-center rounded-lg border border-[#4CD7D0]/25 p-2 text-[#D2EEF2] transition-colors hover:border-[#4CD7D0]/60 hover:bg-[#072833] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile Menu Trigger on narrow phones */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex sm:hidden items-center justify-center rounded-lg border border-[#4CD7D0]/25 p-2 text-[#D2EEF2] transition-colors hover:border-[#4CD7D0]/60 hover:bg-[#072833] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Responsive Menu Drawer for <1280px viewports */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-[#4CD7D0]/15 bg-[#05202A] px-5 py-4 sm:px-8">
            <div className="grid gap-1 sm:grid-cols-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (item.key === 'home') {
                      onNavigate('home');
                    } else if (item.key === 'platforms') {
                      onNavigate('platforms');
                    } else if (item.key === 'how-we-work') {
                      onNavigate('home', 'how-we-work');
                    } else {
                      setActiveModal({ type: 'info', key: item.key });
                    }
                  }}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#D2EEF2] hover:bg-[#072833] hover:text-[#4CD7D0] cursor-pointer"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#79949B]" />
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#4CD7D0]/12 pt-4 sm:hidden">
              <button
                type="button"
                onClick={openPortalModal}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4CD7D0]/30 px-4 py-2 text-xs font-medium text-[#D2EEF2] cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-[#4CD7D0]" />
                <span>Client Portal</span>
              </button>
              <button
                type="button"
                onClick={openProjectModal}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-4 py-2 text-xs font-semibold text-[#031820] cursor-pointer"
              >
                <span>Discuss a Project</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </header>

      {activePage === 'platforms' ? (
        <PlatformsSections onDiscussProject={openProjectModal} />
      ) : (
        <>
          {/* Home Hero Content */}
          <section className="relative z-10 mx-auto flex min-h-[calc(100vh-82px)] w-full max-w-[1440px] items-center px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
            <div className="max-w-[590px]">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-[#4CD7D0]" aria-hidden="true" />
                <p className="font-label text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#4CD7D0]">
                  Global AI Technology Ecosystem
                </p>
              </div>

              <h1 className="mt-4 font-display text-[clamp(2.35rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-white [text-wrap:balance]">
                Building the intelligence behind{' '}
                <span className="text-[#4CD7D0]">tomorrow.</span>
              </h1>

              <p className="mt-5 max-w-[520px] text-[15px] sm:text-[16px] leading-[1.6] text-[#D2EEF2]/88">
                Noventra is building a global AI technology ecosystem that brings
                together intelligent systems, engineering, platforms, data and
                technology operations to help organisations build and evolve for an
                AI-driven world.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('capabilities')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#4CD7D0] px-6 py-3 text-sm font-semibold text-[#031820] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#68E3E8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
                >
                  <span>Explore Our Ecosystem</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={openProjectModal}
                  className="inline-flex items-center rounded-full border border-[#4CD7D0]/45 bg-[#031820]/50 px-6 py-3 text-sm font-medium text-[#D2EEF2] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#4CD7D0] hover:bg-[#072833]/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
                >
                  <span>Discuss a Project</span>
                </button>
              </div>
            </div>
          </section>

          {/* Our Capabilities Section */}
          <CapabilitiesSection />

          {/* Our Ecosystem Section */}
          <EcosystemSection />

          {/* How We Work Section */}
          <HowWeWorkSection />
        </>
      )}

      {/* Final Conversion CTA Banner & Site Footer */}
      <CtaFooterSection
        onDiscussProject={openProjectModal}
        onExploreEcosystem={() => onNavigate('home', 'ecosystem')}
        onSelectNav={(key: FooterNavKey) => {
          setOpenDropdown(null);
          if (key === 'platforms') {
            onNavigate('platforms');
            return;
          }
          setActiveModal({ type: 'info', key });
        }}
      />

      {/* Interactive Modal for Navigation Items, Careers, Client Portal & Project Inquiry */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#021015]/75 p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#4CD7D0]/25 bg-[#05202A] p-6 text-[#D2EEF2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4CD7D0]">
                  Noventra Technologies
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-white">
                  {activeModal.type === 'info' && activeNavConfig?.label}
                  {activeModal.type === 'portal' && 'Client Portal'}
                  {activeModal.type === 'project' && 'Discuss a Project'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close dialog"
                className="rounded-lg border border-[#4CD7D0]/20 p-1.5 text-[#AFC8CE] transition-colors hover:border-[#4CD7D0]/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeModal.type === 'info' && activeNavConfig && (
              <div className="mt-4">
                <p className="text-sm leading-relaxed text-[#AFC8CE]">
                  {activeNavConfig.summary}
                </p>
                <div className="mt-5 space-y-3 border-t border-[#4CD7D0]/15 pt-4">
                  {activeNavConfig.highlights.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-[#4CD7D0]/15 bg-[#072833]/70 p-3.5"
                    >
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#AFC8CE]">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="rounded-full border border-[#4CD7D0]/30 px-4 py-2 text-xs font-medium text-[#D2EEF2] hover:border-[#4CD7D0]/60 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={openProjectModal}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
                  >
                    <span>
                      {activeNavConfig.key === 'careers'
                        ? 'Apply or Connect'
                        : 'Discuss a Project'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {activeModal.type === 'portal' && (
              <form onSubmit={handlePortalSubmit} className="mt-4 space-y-4">
                <p className="text-sm leading-relaxed text-[#AFC8CE]">
                  Sign in with your organization workspace to review active
                  deployments, technical documentation, and operations reports.
                </p>
                <div>
                  <label
                    htmlFor="portal-email"
                    className="block text-xs font-medium text-[#AFC8CE]"
                  >
                    Work Email
                  </label>
                  <input
                    id="portal-email"
                    type="email"
                    value={portalEmail}
                    onChange={(e) => setPortalEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-1.5 w-full rounded-lg border border-[#4CD7D0]/25 bg-[#031820] px-3.5 py-2.5 text-sm text-white placeholder:text-[#79949B] focus:border-[#4CD7D0] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="portal-workspace"
                    className="block text-xs font-medium text-[#AFC8CE]"
                  >
                    Workspace ID (optional)
                  </label>
                  <input
                    id="portal-workspace"
                    type="text"
                    value={portalWorkspace}
                    onChange={(e) => setPortalWorkspace(e.target.value)}
                    placeholder="e.g. noventra-enterprise"
                    className="mt-1.5 w-full rounded-lg border border-[#4CD7D0]/25 bg-[#031820] px-3.5 py-2.5 text-sm text-white placeholder:text-[#79949B] focus:border-[#4CD7D0] focus:outline-none"
                  />
                </div>
                {portalFeedback && (
                  <p className="rounded-lg border border-[#4CD7D0]/30 bg-[#072833] px-3.5 py-2.5 text-xs text-[#68E3E8]">
                    {portalFeedback}
                  </p>
                )}
                <div className="flex justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="rounded-full border border-[#4CD7D0]/30 px-4 py-2 text-xs font-medium text-[#D2EEF2] hover:border-[#4CD7D0]/60 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Continue to Portal</span>
                  </button>
                </div>
              </form>
            )}

            {activeModal.type === 'project' &&
              (projectSubmitted ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-[#4CD7D0]/30 bg-[#072833] p-4">
                    <p className="text-sm font-medium text-white">
                      Inquiry received for {projectName.trim()}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#AFC8CE]">
                      Our engineering team will follow up at{' '}
                      <span className="text-[#4CD7D0]">{projectEmail.trim()}</span>{' '}
                      to schedule an architecture discussion.
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProjectSubmit} className="mt-4 space-y-4">
                  <p className="text-sm leading-relaxed text-[#AFC8CE]">
                    Share a brief overview of your goals and our solutions
                    architects will connect with you.
                  </p>
                  <div>
                    <label
                      htmlFor="project-name"
                      className="block text-xs font-medium text-[#AFC8CE]"
                    >
                      Your Name
                    </label>
                    <input
                      id="project-name"
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1.5 w-full rounded-lg border border-[#4CD7D0]/25 bg-[#031820] px-3.5 py-2.5 text-sm text-white placeholder:text-[#79949B] focus:border-[#4CD7D0] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="project-email"
                      className="block text-xs font-medium text-[#AFC8CE]"
                    >
                      Work Email
                    </label>
                    <input
                      id="project-email"
                      type="email"
                      value={projectEmail}
                      onChange={(e) => setProjectEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="mt-1.5 w-full rounded-lg border border-[#4CD7D0]/25 bg-[#031820] px-3.5 py-2.5 text-sm text-white placeholder:text-[#79949B] focus:border-[#4CD7D0] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="project-scope"
                      className="block text-xs font-medium text-[#AFC8CE]"
                    >
                      Project Focus (optional)
                    </label>
                    <textarea
                      id="project-scope"
                      rows={3}
                      value={projectScope}
                      onChange={(e) => setProjectScope(e.target.value)}
                      placeholder="Intelligent systems, platform engineering, or data operations..."
                      className="mt-1.5 w-full resize-none rounded-lg border border-[#4CD7D0]/25 bg-[#031820] px-3.5 py-2.5 text-sm text-white placeholder:text-[#79949B] focus:border-[#4CD7D0] focus:outline-none"
                    />
                  </div>
                  {projectError && (
                    <p className="text-xs text-[#FFB4AB]">{projectError}</p>
                  )}
                  <div className="flex justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="rounded-full border border-[#4CD7D0]/30 px-4 py-2 text-xs font-medium text-[#D2EEF2] hover:border-[#4CD7D0]/60 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
                    >
                      <span>Submit Inquiry</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
