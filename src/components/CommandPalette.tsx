import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  buildPaletteCommands,
  groundedQaItems,
  searchCommands,
  type GroundedQaItem,
  type PaletteCommand,
} from '../utils/commandSearch';
import type { LabInstrumentId } from '../utils/terminalEngine';
import { AccessibleModal } from './motion/MotionPrimitives';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenProject: (projectId: string) => void;
  onOpenLabInstrument: (instrumentId: LabInstrumentId) => void;
  onOpenTerminal: () => void;
  onToggleMode: () => void;
  onToggleTheme: () => void;
  onStartTour: () => void;
  onPreviewResume: () => void;
  onDownloadResume: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigateSection,
  onOpenProject,
  onOpenLabInstrument,
  onOpenTerminal,
  onToggleMode,
  onToggleTheme,
  onStartTour,
  onPreviewResume,
  onDownloadResume,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedQa, setSelectedQa] = useState<GroundedQaItem | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allCommands = useMemo(() => buildPaletteCommands(), []);
  const results = useMemo(() => searchCommands(allCommands, query), [allCommands, query]);

  useEffect(() => {
    if (!open) {
      return;
    }
    setQuery('');
    setActiveIndex(0);
    setSelectedQa(null);
  }, [open]);

  const executeCommand = (cmd: PaletteCommand) => {
    if (cmd.kind === 'qa') {
      const qa = groundedQaItems.find((item) => item.id === cmd.target) ?? null;
      setSelectedQa(qa);
      return;
    }

    onClose();

    if (cmd.kind === 'lab' && cmd.instrumentId) {
      onOpenLabInstrument(cmd.instrumentId);
      return;
    }

    if (cmd.kind === 'navigation' || cmd.kind === 'lab' || cmd.kind === 'skill') {
      if (cmd.target) {
        onNavigateSection(cmd.target);
      }
      return;
    }

    if (cmd.kind === 'project' && cmd.target) {
      onOpenProject(cmd.target);
      return;
    }

    if (cmd.kind === 'action') {
      if (cmd.target === 'terminal') {
        onOpenTerminal();
      } else if (cmd.target === 'toggle-mode') {
        onToggleMode();
      } else if (cmd.target === 'toggle-theme') {
        onToggleTheme();
      } else if (cmd.target === 'start-tour') {
        onStartTour();
      } else if (cmd.target === 'resume-preview') {
        onPreviewResume();
      } else if (cmd.target === 'resume-download') {
        onDownloadResume();
      }
    }
  };

  const resultsRef = useRef(results);
  resultsRef.current = results;
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const executeCommandRef = useRef(executeCommand);
  executeCommandRef.current = executeCommand;

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const currentResults = resultsRef.current;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) =>
          currentResults.length > 0 ? (prev + 1) % currentResults.length : 0
        );
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          currentResults.length > 0
            ? (prev - 1 + currentResults.length) % currentResults.length
            : 0
        );
      } else if (event.key === 'Enter' && currentResults[activeIndexRef.current]) {
        event.preventDefault();
        executeCommandRef.current(currentResults[activeIndexRef.current]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <AccessibleModal
      open={open}
      onClose={onClose}
      ariaLabelledBy="command-palette-title"
      initialFocusRef={inputRef}
      overlayClassName="fixed inset-0 z-50 flex items-start justify-center bg-[#06090D]/80 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      panelClassName="w-full max-w-2xl overflow-hidden rounded-xl border border-[#263544] bg-[#10161D] shadow-2xl"
    >
      <div data-instrument-dark="true">
        <span id="command-palette-title" className="sr-only">
          Command Palette and Verified Portfolio Search
        </span>

        {/* Search Bar */}
        <div className="flex items-center gap-3 border-b border-[#263544] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#00D1FF]" aria-hidden="true" />
          <input
            ref={inputRef}
            data-testid="command-palette-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
              setSelectedQa(null);
            }}
            placeholder="Search SPI, Fault Lab, RTOS, PID, ToF, projects, skills, or ask a question..."
            aria-label="Search commands and portfolio"
            className="w-full bg-transparent text-sm text-[#F1F5F9] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#263544] text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Grounded Q&A Answer Panel */}
        {selectedQa && (
          <div className="border-b border-[#263544] bg-[#151E28] p-4">
            <div className="font-mono text-[11px] text-[#00D1FF]">
              Verified Portfolio Answer (Grounded in Local Portfolio Data)
            </div>
            <p className="mt-1.5 font-display text-sm font-semibold text-[#F1F5F9]">
              {selectedQa.question}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
              {selectedQa.answer}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedQa.relatedProjectId && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProject(selectedQa.relatedProjectId!);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#00D1FF] px-3 text-xs font-semibold text-[#0B0F14] cursor-pointer"
                >
                  <span>Open Related Case Study</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              {selectedQa.relatedSectionId && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateSection(selectedQa.relatedSectionId!);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#263544] bg-[#0B0F14] px-3 text-xs font-medium text-[#F1F5F9] cursor-pointer"
                >
                  <span>Jump to Section</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Results List */}
        <div className="max-h-[54vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[#94A3B8]">
              No matching commands or verified entries for &ldquo;{query}&rdquo;. Try &ldquo;spi&rdquo;, &ldquo;fault&rdquo;, &ldquo;rtos&rdquo;, &ldquo;motonav&rdquo;, or &ldquo;research&rdquo;.
            </div>
          ) : (
            <ul role="listbox" aria-label="Matching commands" className="space-y-1">
              {results.map((cmd, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={cmd.id} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeCommand(cmd)}
                      className={`flex w-full items-center justify-between gap-4 rounded-lg px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#151E28] text-[#F1F5F9]'
                          : 'text-[#94A3B8] hover:bg-[#151E28]/60 hover:text-[#F1F5F9]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[#F1F5F9]">
                          {cmd.title}
                        </div>
                        <div className="truncate font-mono text-[11px] text-[#94A3B8]">
                          {cmd.subtitle}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#00D1FF]">
                        {cmd.kind}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263544] bg-[#0B0F14] px-4 py-2 font-mono text-[11px] text-[#94A3B8]">
          <span>↑↓ Navigate · Enter Select · Esc Close</span>
          <span>Shortcut: Ctrl+K / ⌘K</span>
        </div>
      </div>
    </AccessibleModal>
  );
}
