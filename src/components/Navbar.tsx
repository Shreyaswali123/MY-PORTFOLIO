import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Menu, X } from 'lucide-react';
import { navItems, personalInfo, type NavSectionId } from '../data/portfolioData';

interface NavbarProps {
  activeSection: NavSectionId;
  scrollProgress: number;
  onDownloadResume: () => void;
}

export function Navbar({
  activeSection,
  scrollProgress,
  onDownloadResume,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavClick = (id: NavSectionId) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const clampedProgress = Math.max(0, Math.min(1, scrollProgress));
  const activeIdx = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeSection)
  );

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border-subtle/90 bg-bg-primary/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-base font-semibold tracking-tight text-text-primary whitespace-nowrap shrink-0 transition-colors hover:text-accent-primary"
        >
          {personalInfo.name}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-accent-primary"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu toggle) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDownloadResume}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent-primary px-4 text-xs font-semibold text-[#061018] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle bg-bg-secondary text-text-primary lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Section-Aware Illuminated PCB Signal-Trace Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#627BFF] via-[#00D1FF] to-[#34D399]"
          style={{ transform: `scaleX(${clampedProgress})` }}
        />
        {/* Subtle PCB via node markers along the trace on desktop */}
        <div className="mx-auto hidden max-w-[1200px] items-center justify-between px-8 lg:flex">
          {navItems.map((item, idx) => {
            const passed = idx <= activeIdx;
            return (
              <span
                key={item.id}
                className={`-mt-[4px] h-1.5 w-1.5 rounded-full border transition-colors ${
                  passed
                    ? 'border-accent-primary bg-accent-primary'
                    : 'border-border-subtle bg-bg-primary'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-border-subtle bg-bg-primary/98 px-5 py-4 lg:hidden"
          >
            <ul className="flex flex-col divide-y divide-border-subtle/60">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={`flex min-h-[44px] items-center justify-between text-sm font-medium transition-colors ${
                        isActive ? 'text-accent-primary' : 'text-text-primary'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="font-mono text-xs text-accent-primary">Active</span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
