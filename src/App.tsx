import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { MotionConfig } from 'motion/react';
import { Terminal } from 'lucide-react';
import {
  navItems,
  personalInfo,
  projects,
  type NavSectionId,
  type ViewingMode,
} from './data/portfolioData';
import { resolveActiveSection } from './utils/portfolioLogic';
import { downloadVerifiedResume } from './utils/resumePdf';
import {
  buildProjectHashPath,
  extractProjectSlugFromLocation,
  getBaseUrl,
} from './utils/assetUrl';
import type { LabInstrumentId } from './utils/terminalEngine';
import { FirmwareBootOverlay } from './components/FirmwareBootOverlay';
import { Navbar } from './components/Navbar';
import { HeroSection, type PortfolioTheme } from './components/HeroSection';
import { HardwareStoryScroll } from './components/hero/HardwareStoryScroll';
import { ProjectsSection } from './components/ProjectsSection';
import { AboutSection } from './components/AboutSection';
import { KnowledgeGraphSection } from './components/KnowledgeGraphSection';
import { SkillsSection } from './components/SkillsSection';
import { ResearchSection } from './components/ResearchSection';
import { EngineeringTimelineAndStatus } from './components/EngineeringTimelineAndStatus';
import { AchievementsSection } from './components/AchievementsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { EducationSection } from './components/EducationSection';
import { LeadershipSection } from './components/LeadershipSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { CommandPalette } from './components/CommandPalette';
import { DeveloperTerminal } from './components/DeveloperTerminal';
import { ResumePreviewModal } from './components/ResumePreviewModal';
import { ProjectCaseStudyModal } from './components/ProjectCaseStudyModal';
import { GuidedTour } from './components/GuidedTour';

const EngineeringLabSection = lazy(() => import('./components/EngineeringLabSection'));

const VIEWING_MODE_STORAGE_KEY = 'shreyas_lab_viewing_mode_v1';
const THEME_STORAGE_KEY = 'shreyas_lab_theme_v1';
const BASE_DOCUMENT_TITLE = 'Shreyas P Wali — Embedded Systems & Engineering Lab';

interface LabErrorBoundaryProps {
  children: ReactNode;
}

interface LabErrorBoundaryState {
  hasError: boolean;
}

class LabErrorBoundary extends Component<LabErrorBoundaryProps, LabErrorBoundaryState> {
  constructor(props: LabErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): LabErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Graceful fallback rendered below
  }

  render() {
    if (this.state.hasError) {
      return (
        <section
          id="lab"
          className="border-b border-border-subtle/80 bg-bg-primary py-16"
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
            <div className="rounded-xl border border-border-subtle bg-surface-card p-6">
              <p className="font-mono text-xs text-status-dev">Engineering Lab Fallback</p>
              <p className="mt-2 text-sm text-text-secondary">
                The interactive lab module encountered an unexpected rendering issue. Reload the
                page to reinitialize the simulators.
              </p>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

/**
 * Supports static-hosting-safe hash routes (#/projects/<id>), ?project=<id> query URLs,
 * and legacy /projects/<id> paths so refreshes and deep links work cleanly on GitHub Pages.
 */
function readInitialProjectId(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const slug = extractProjectSlugFromLocation(
    window.location.pathname,
    window.location.search,
    window.location.hash
  );
  if (slug && projects.some((p) => p.id === slug)) {
    return slug;
  }
  return null;
}

function readInitialViewingMode(): ViewingMode {
  if (typeof window === 'undefined') {
    return 'engineering';
  }
  try {
    const stored = window.localStorage.getItem(VIEWING_MODE_STORAGE_KEY);
    if (stored === 'recruiter' || stored === 'engineering') {
      return stored;
    }
  } catch {
    // Ignore storage restrictions
  }
  return 'engineering';
}

function readInitialTheme(): PortfolioTheme {
  if (typeof window === 'undefined') {
    return 'dark';
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'blueprint' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage restrictions
  }
  return 'dark';
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [viewingMode, setViewingMode] = useState<ViewingMode>(readInitialViewingMode);
  const [theme, setTheme] = useState<PortfolioTheme>(readInitialTheme);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(readInitialProjectId);
  const [activeLabInstrument, setActiveLabInstrument] = useState<LabInstrumentId>('fault');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [resumePreviewOpen, setResumePreviewOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? null,
    [activeProjectId]
  );

  // Sync root theme class (Dark Engineering Lab vs Light Engineering Blueprint)
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('blueprint-theme', theme === 'blueprint');
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  // Sync scroll progress & active navigation section (RAF-throttled + equality guarded)
  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      setScrollProgress((prev) =>
        Math.abs(prev - nextProgress) < 0.002 ? prev : nextProgress
      );

      const offsets = navItems
        .map((item) => {
          const el = document.getElementById(item.id);
          return el ? { id: item.id, top: el.offsetTop } : null;
        })
        .filter((entry): entry is { id: NavSectionId; top: number } => entry !== null);

      const nextActive = resolveActiveSection(scrollY, offsets, 130);
      setActiveSection((prev) => (prev === nextActive ? prev : nextActive));
    };

    const handleScroll = () => {
      if (rafId) {
        return;
      }
      rafId = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [viewingMode]);

  // Persist viewingMode in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(VIEWING_MODE_STORAGE_KEY, viewingMode);
    } catch {
      // Ignore storage restrictions
    }
  }, [viewingMode]);

  // Sync browser Back/Forward & hash edits across #/projects/<id>, ?project=<id>, and legacy paths
  useEffect(() => {
    const syncProjectFromUrl = () => {
      setActiveProjectId(readInitialProjectId());
    };
    window.addEventListener('popstate', syncProjectFromUrl);
    window.addEventListener('hashchange', syncProjectFromUrl);
    return () => {
      window.removeEventListener('popstate', syncProjectFromUrl);
      window.removeEventListener('hashchange', syncProjectFromUrl);
    };
  }, []);

  useEffect(() => {
    if (activeProject) {
      document.title = `${activeProject.title} — ${personalInfo.name}`;
    } else {
      document.title = BASE_DOCUMENT_TITLE;
    }
  }, [activeProject]);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleOpenProject = useCallback((projectId: string) => {
    if (!projects.some((p) => p.id === projectId)) {
      return;
    }
    setActiveProjectId(projectId);
    const base = getBaseUrl();
    window.history.pushState({ projectId }, '', `${base}${buildProjectHashPath(projectId)}`);
  }, []);

  const handleCloseProject = useCallback(() => {
    setActiveProjectId(null);
    const base = getBaseUrl();
    if (
      window.location.hash.startsWith('#/projects/') ||
      /(?:^|\/)projects\//i.test(window.location.pathname) ||
      new URLSearchParams(window.location.search).has('project')
    ) {
      window.history.pushState({}, '', base);
    }
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleOpenLabInstrument = useCallback((instrumentId: LabInstrumentId) => {
    setActiveLabInstrument(instrumentId);
    const el = document.getElementById('lab');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleDownloadResume = useCallback(() => {
    void downloadVerifiedResume();
  }, []);

  const handleToggleMode = useCallback(() => {
    setViewingMode((prev) => (prev === 'engineering' ? 'recruiter' : 'engineering'));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'blueprint' : 'dark'));
  }, []);

  const handleOpenTour = useCallback(() => setTourOpen(true), []);
  const handleCloseTour = useCallback(() => setTourOpen(false), []);
  const handleOpenCommandPalette = useCallback(() => setCommandPaletteOpen(true), []);
  const handleCloseCommandPalette = useCallback(() => setCommandPaletteOpen(false), []);
  const handleOpenTerminal = useCallback(() => setTerminalOpen(true), []);
  const handleCloseTerminal = useCallback(() => setTerminalOpen(false), []);
  const handleOpenResumePreview = useCallback(() => setResumePreviewOpen(true), []);
  const handleCloseResumePreview = useCallback(() => setResumePreviewOpen(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-bg-primary text-text-primary">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent-primary focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#061018]"
        >
          Skip to main content
        </a>

        <FirmwareBootOverlay />

        <Navbar
          activeSection={activeSection}
          scrollProgress={scrollProgress}
          onDownloadResume={handleDownloadResume}
        />

        <main id="main-content">
          <HeroSection
            viewingMode={viewingMode}
            onChangeViewingMode={setViewingMode}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenCommandPalette={handleOpenCommandPalette}
            onOpenTerminal={handleOpenTerminal}
            onStartTour={handleOpenTour}
            onPreviewResume={handleOpenResumePreview}
            onDownloadResume={handleDownloadResume}
            onOpenProject={handleOpenProject}
          />

          {viewingMode === 'engineering' && <HardwareStoryScroll />}

          <ProjectsSection
            onOpenProject={handleOpenProject}
            onEnterLab={() => handleOpenLabInstrument('motonav')}
          />

          <LabErrorBoundary>
            <Suspense
              fallback={
                <section
                  id="lab"
                  className="border-b border-border-subtle/80 bg-bg-primary py-20"
                >
                  <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
                    <div className="rounded-xl border border-border-subtle bg-bg-secondary p-8 font-mono text-xs text-text-secondary">
                      Loading Engineering Lab simulators...
                    </div>
                  </div>
                </section>
              }
            >
              <EngineeringLabSection
                onOpenProject={handleOpenProject}
                compact={viewingMode === 'recruiter'}
                activeInstrument={activeLabInstrument}
                onSelectInstrument={setActiveLabInstrument}
              />
            </Suspense>
          </LabErrorBoundary>

          <AboutSection />

          {viewingMode === 'engineering' ? (
            <KnowledgeGraphSection onOpenProject={handleOpenProject} />
          ) : (
            <SkillsSection />
          )}

          <ResearchSection />

          <EngineeringTimelineAndStatus
            onOpenProject={handleOpenProject}
            recruiterMode={viewingMode === 'recruiter'}
          />

          <AchievementsSection />
          <CertificationsSection />
          <EducationSection />
          <LeadershipSection />
          <ContactSection />
        </main>

        <Footer
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onStartTour={handleOpenTour}
        />

        {/* Subtle Floating Terminal Launcher when Terminal is Closed */}
        {!terminalOpen && (
          <button
            type="button"
            onClick={() => setTerminalOpen(true)}
            aria-label="Launch Developer Terminal"
            className="fixed right-4 bottom-4 z-30 inline-flex h-10 items-center gap-2 rounded-lg border border-border-subtle bg-bg-secondary/95 px-3.5 font-mono text-xs text-text-primary shadow-lg backdrop-blur-md transition-colors hover:border-accent-primary/60 hover:text-accent-primary cursor-pointer sm:right-6 sm:bottom-6"
          >
            <Terminal className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />
            <span className="hidden sm:inline">Terminal</span>
          </button>
        )}

        {/* Overlays, Tour & Focus-Trapped Modals */}
        <GuidedTour
          open={tourOpen}
          onClose={handleCloseTour}
          onNavigateSection={handleNavigateSection}
          onOpenLabInstrument={handleOpenLabInstrument}
        />

        <CommandPalette
          open={commandPaletteOpen}
          onClose={handleCloseCommandPalette}
          onNavigateSection={handleNavigateSection}
          onOpenProject={handleOpenProject}
          onOpenLabInstrument={handleOpenLabInstrument}
          onOpenTerminal={handleOpenTerminal}
          onToggleMode={handleToggleMode}
          onToggleTheme={handleToggleTheme}
          onStartTour={handleOpenTour}
          onPreviewResume={handleOpenResumePreview}
          onDownloadResume={handleDownloadResume}
        />

        <DeveloperTerminal
          open={terminalOpen}
          onClose={handleCloseTerminal}
          onNavigateSection={handleNavigateSection}
          onOpenProject={handleOpenProject}
          onOpenLabInstrument={handleOpenLabInstrument}
          onDownloadResume={handleDownloadResume}
        />

        <ResumePreviewModal
          open={resumePreviewOpen}
          onClose={handleCloseResumePreview}
          onDownloadPdf={handleDownloadResume}
        />

        <ProjectCaseStudyModal
          project={activeProject}
          onClose={handleCloseProject}
        />
      </div>
    </MotionConfig>
  );
}
