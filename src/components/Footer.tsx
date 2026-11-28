import { Compass, Moon, Sun } from 'lucide-react';
import { navItems, personalInfo } from '../data/portfolioData';
import type { PortfolioTheme } from './HeroSection';

interface FooterProps {
  theme: PortfolioTheme;
  onToggleTheme: () => void;
  onStartTour: () => void;
}

export function Footer({ theme, onToggleTheme, onStartTour }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border-subtle/80 bg-bg-primary py-12">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        {/* Closing Signature Statement */}
        <div className="flex flex-col justify-between gap-6 border-b border-border-subtle/80 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-display text-lg font-semibold tracking-tight text-text-primary sm:text-xl">
              Built with engineering precision. Designed for the physical world.
            </p>
            <p className="mt-1.5 font-mono text-xs text-text-secondary">
              {personalInfo.name} · {personalInfo.professionalTitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-secondary px-3 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
              <span>Guided Lab Tour</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-secondary px-3 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-status-dev" aria-hidden="true" />
                  <span>Blueprint Theme</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                  <span>Dark Lab Theme</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation & Build Metadata */}
        <div className="mt-6 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-secondary"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="whitespace-nowrap transition-colors hover:text-text-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-5 text-xs text-text-secondary">
            <a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent-primary"
            >
              GitHub
            </a>
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent-primary"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${personalInfo.email}`}
              className="transition-colors hover:text-accent-primary"
            >
              Email
            </a>
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-2 border-t border-border-subtle/50 pt-4 font-mono text-[11px] text-text-secondary sm:flex-row sm:items-center">
          <p className="tabular-nums">
            © {currentYear} {personalInfo.name}. All rights reserved.
          </p>
          <p>React 19 · TypeScript · Three.js · Tailwind CSS · Vite 8</p>
        </div>
      </div>
    </footer>
  );
}
