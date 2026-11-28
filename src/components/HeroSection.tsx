import { Suspense, lazy, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  Download,
  FileText,
  Github,
  Linkedin,
  Mail,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  Terminal,
} from 'lucide-react';
import {
  heroMetrics,
  heroSubsystemNodes,
  personalInfo,
  type ViewingMode,
} from '../data/portfolioData';
import { EXTRA_SUBSYSTEM_DETAILS } from './hero/HardwareAssembly3D';
import { MagneticButton } from './motion/MotionPrimitives';

const HardwareAssembly3D = lazy(() => import('./hero/HardwareAssembly3D'));

export type PortfolioTheme = 'dark' | 'blueprint';

interface HeroSectionProps {
  viewingMode: ViewingMode;
  onChangeViewingMode: (mode: ViewingMode) => void;
  theme: PortfolioTheme;
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
  onOpenTerminal: () => void;
  onStartTour: () => void;
  onPreviewResume: () => void;
  onDownloadResume: () => void;
  onOpenProject: (projectId: string) => void;
}

export function HeroSection({
  viewingMode,
  onChangeViewingMode,
  theme,
  onToggleTheme,
  onOpenCommandPalette,
  onOpenTerminal,
  onStartTour,
  onPreviewResume,
  onDownloadResume,
  onOpenProject,
}: HeroSectionProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(heroSubsystemNodes[0].id);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const selectedNode =
    heroSubsystemNodes.find((node) => node.id === selectedNodeId) ??
    (selectedNodeId === 'power'
      ? EXTRA_SUBSYSTEM_DETAILS.power
      : selectedNodeId === 'memory'
        ? EXTRA_SUBSYSTEM_DETAILS.memory
        : heroSubsystemNodes[0]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const hardwarePanel = (compact: boolean) => (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface-card">
      <Suspense
        fallback={
          <div
            data-instrument-dark="true"
            className={`flex w-full items-center justify-center bg-[#060C14] font-mono text-xs text-[#94A3B8] ${
              compact ? 'h-[260px]' : 'h-[360px]'
            }`}
          >
            Initializing 3D Embedded Hardware Assembly...
          </div>
        }
      >
        <HardwareAssembly3D
          selectedId={selectedNode.id}
          onSelectSubsystem={setSelectedNodeId}
          compact={compact}
        />
      </Suspense>

      {/* Active Subsystem Contextual Technical Panel */}
      <div className="border-t border-border-subtle bg-surface-card px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="font-display text-sm font-semibold text-text-primary">
              {selectedNode.label}
            </h2>
            <span className="text-xs text-text-secondary" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-xs text-accent-primary">
              {selectedNode.domain}
            </span>
          </div>
          <span className="font-mono text-[11px] text-text-secondary">
            {selectedNode.protocols}
          </span>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
          {selectedNode.summary}
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border-subtle/70 pt-2.5">
          <span className="font-mono text-[10px] text-text-secondary">
            Click 3D subsystem or button above to inspect
          </span>
          <button
            type="button"
            onClick={() => onOpenProject(selectedNode.associatedProjectId)}
            className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-accent-primary whitespace-nowrap hover:underline cursor-pointer"
          >
            <span>Case Study: {selectedNode.associatedProjectName}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="home"
      className="relative border-b border-border-subtle/80 bg-bg-primary bg-engineering-grid"
    >
      {/* Subtle atmospheric lighting without harsh neon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_65%_55%_at_72%_18%,rgba(0,209,255,0.1),transparent_70%)]"
      />

      {/* Desktop Engineering Lab Workspace Utility Strip */}
      <div className="relative border-b border-border-subtle/70 bg-bg-secondary/90">
        <div className="mx-auto max-w-[1200px] px-5 py-2 sm:px-6 lg:px-8">
          {/* Mobile Compact Utility Toggle (keeps mobile hero focused and above the fold) */}
          <div className="flex items-center justify-between gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setMobileToolsOpen((prev) => !prev)}
              aria-expanded={mobileToolsOpen}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-primary px-2.5 font-mono text-[11px] text-text-primary cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
              <span>Lab Controls</span>
              {mobileToolsOpen ? (
                <ChevronUp className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
              )}
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Open Command Palette"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-primary px-2.5 font-mono text-[11px] text-text-secondary cursor-pointer"
              >
                <Search className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                <span>Search</span>
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to Light Engineering Blueprint Theme' : 'Switch to Dark Engineering Lab Theme'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle bg-bg-primary text-text-secondary cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5 text-status-dev" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Expandable Lab Utility Panel */}
          {mobileToolsOpen && (
            <div className="mt-2.5 space-y-2 border-t border-border-subtle/70 pt-2.5 md:hidden">
              <div
                role="group"
                aria-label="Portfolio viewing mode mobile"
                className="grid grid-cols-2 gap-1 rounded-lg border border-border-subtle bg-bg-primary p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onChangeViewingMode('engineering')}
                  aria-pressed={viewingMode === 'engineering'}
                  className={`rounded-md px-2 py-1.5 font-mono text-[11px] font-medium cursor-pointer ${
                    viewingMode === 'engineering'
                      ? 'bg-surface-card text-accent-primary'
                      : 'text-text-secondary'
                  }`}
                >
                  Engineering Mode
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewingMode('recruiter')}
                  aria-pressed={viewingMode === 'recruiter'}
                  className={`rounded-md px-2 py-1.5 font-mono text-[11px] font-medium cursor-pointer ${
                    viewingMode === 'recruiter'
                      ? 'bg-surface-card text-status-ok'
                      : 'text-text-secondary'
                  }`}
                >
                  Recruiter Mode
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileToolsOpen(false);
                    onOpenTerminal();
                  }}
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-md border border-border-subtle bg-bg-primary font-mono text-[11px] text-text-secondary cursor-pointer"
                >
                  <Terminal className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />
                  <span>Terminal</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileToolsOpen(false);
                    onStartTour();
                  }}
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-md border border-border-subtle bg-bg-primary font-mono text-[11px] text-text-secondary cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                  <span>Tour</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileToolsOpen(false);
                    onPreviewResume();
                  }}
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-md border border-border-subtle bg-bg-primary font-mono text-[11px] text-text-secondary cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
                  <span>ATS View</span>
                </button>
              </div>
            </div>
          )}

          {/* Desktop Utility Strip */}
          <div className="hidden md:flex flex-wrap items-center justify-between gap-3">
            {/* Viewing Mode Switcher */}
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] text-text-secondary">Mode:</span>
              <div
                role="group"
                aria-label="Portfolio viewing mode"
                className="inline-flex items-center rounded-lg border border-border-subtle bg-bg-primary p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onChangeViewingMode('engineering')}
                  aria-pressed={viewingMode === 'engineering'}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    viewingMode === 'engineering'
                      ? 'bg-surface-card text-accent-primary'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Engineering Mode
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewingMode('recruiter')}
                  aria-pressed={viewingMode === 'recruiter'}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    viewingMode === 'recruiter'
                      ? 'bg-surface-card text-status-ok'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Recruiter Mode
                </button>
              </div>
            </div>

            {/* Interactive Lab Tools */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Open Command Palette (Ctrl+K)"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-primary px-2.5 font-mono text-[11px] text-text-secondary whitespace-nowrap transition-colors hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
              >
                <Search className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                <span>Search &amp; Q&amp;A</span>
                <kbd className="rounded border border-border-subtle bg-surface-card px-1.5 py-0.5 text-[10px] text-text-secondary">
                  Ctrl+K
                </kbd>
              </button>

              <button
                type="button"
                onClick={onOpenTerminal}
                aria-label="Open Developer Terminal"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-primary px-2.5 font-mono text-[11px] text-text-secondary whitespace-nowrap transition-colors hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
              >
                <Terminal className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />
                <span>Terminal</span>
              </button>

              <button
                type="button"
                onClick={onStartTour}
                aria-label="Start Guided Lab Tour"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-primary px-2.5 font-mono text-[11px] text-text-secondary whitespace-nowrap transition-colors hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                <span>Tour</span>
              </button>

              <button
                type="button"
                onClick={onPreviewResume}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-primary px-2.5 font-mono text-[11px] text-text-secondary whitespace-nowrap transition-colors hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
                <span>ATS Preview</span>
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-pressed={theme === 'blueprint'}
                aria-label={theme === 'dark' ? 'Switch to Light Engineering Blueprint Theme' : 'Switch to Dark Engineering Lab Theme'}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-primary px-2.5 font-mono text-[11px] text-text-secondary whitespace-nowrap transition-colors hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-status-dev" aria-hidden="true" />
                    <span>Blueprint</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                    <span>Dark Lab</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Hero Canvas */}
      <div className="relative mx-auto max-w-[1200px] px-5 pt-6 pb-10 sm:px-6 lg:px-8 lg:pt-10 lg:pb-12">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-stretch lg:gap-9">
          {/* Left Column: Engineering Identity & Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-5"
          >
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.05em] text-accent-primary">
                {personalInfo.heroKicker}
              </p>

              <h1 className="mt-2.5 font-display text-[clamp(1.85rem,3.05vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-text-primary">
                {personalInfo.heroHeadline}
              </h1>

              <p className="mt-2.5 font-mono text-xs font-medium text-accent-secondary sm:text-sm">
                {personalInfo.heroSubheadline}
              </p>

              {/* Mobile-First Embedded Hardware Placement: single WebGL instance mounted on <lg */}
              {!isDesktop && <div className="mt-4 lg:hidden">{hardwarePanel(true)}</div>}

              <p className="mt-4 font-display text-base font-medium text-text-primary sm:text-lg">
                {personalInfo.heroGreeting}
              </p>

              <p className="mt-2 max-w-[54ch] text-sm leading-[1.68] text-text-secondary sm:text-[15px]">
                {personalInfo.heroDescription}
              </p>

              <p className="mt-3 font-mono text-xs text-text-secondary">
                {personalInfo.institution} · {personalInfo.location} · 2023–2027
              </p>
            </div>

            <div className="mt-6 space-y-5">
              {/* Mobile: Single Dominant CTA + Compact Secondary Row; Desktop: Inline Tactical CTAs */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <MagneticButton
                  type="button"
                  onClick={() => scrollToSection('projects')}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent-primary px-5 text-sm font-semibold text-[#061018] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 cursor-pointer sm:w-auto"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>

                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
                  <MagneticButton
                    type="button"
                    onClick={() => scrollToSection('lab')}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-accent-primary/40 bg-surface-card px-4 text-sm font-medium text-text-primary whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-accent-primary cursor-pointer"
                  >
                    <Cpu className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                    <span>Engineering Lab</span>
                  </MagneticButton>

                  <button
                    type="button"
                    onClick={onDownloadResume}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border-subtle bg-bg-secondary px-4 text-sm font-medium text-text-secondary whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                    <span>Resume PDF</span>
                  </button>
                </div>
              </div>

              {/* Clean Social Links */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-subtle/80 pt-4 text-sm text-text-secondary">
                <a
                  href={personalInfo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-text-primary"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a
                  href={personalInfo.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-text-primary"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-text-primary"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{personalInfo.email}</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Desktop Right Column: Interactive 3D Hardware Assembly (single WebGL instance on >=lg) */}
          {isDesktop && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block lg:col-span-7"
            >
              {hardwarePanel(false)}
            </motion.div>
          )}
        </div>

        {/* Full-Width Verified Engineering Highlights Strip */}
        <div
          aria-label="Verified engineering highlights"
          className="mt-8 grid grid-cols-2 divide-y divide-border-subtle/80 border-y border-border-subtle/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0"
        >
          {heroMetrics.map((metric) => (
            <div key={metric.label} className="px-4 py-4 first:pl-0 sm:px-6 sm:first:pl-0">
              <div className="font-display text-xl font-semibold tracking-tight text-text-primary tabular-nums sm:text-2xl">
                {metric.value}
              </div>
              <div className="mt-1 text-sm font-medium text-text-primary/90">
                {metric.label}
              </div>
              <div className="mt-0.5 font-mono text-xs text-text-secondary">
                {metric.context}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
