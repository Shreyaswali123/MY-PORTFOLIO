import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Terminal, X } from 'lucide-react';
import {
  autocompleteTerminalInput,
  executeTerminalCommand,
  type LabInstrumentId,
} from '../utils/terminalEngine';

interface DeveloperTerminalProps {
  open: boolean;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenProject: (projectId: string) => void;
  onOpenLabInstrument: (instrumentId: LabInstrumentId) => void;
  onDownloadResume: () => void;
}

interface HistoryEntry {
  id: number;
  command: string;
  lines: string[];
  isError?: boolean;
}

const QUICK_COMMANDS = [
  'help',
  'whoami',
  'lab fault',
  'lab spi',
  'lab rtos',
  'open motonav',
  'diag',
];

export function DeveloperTerminal({
  open,
  onClose,
  onNavigateSection,
  onOpenProject,
  onOpenLabInstrument,
  onDownloadResume,
}: DeveloperTerminalProps) {
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<HistoryEntry[]>([
    {
      id: 0,
      command: 'welcome',
      lines: [
        'Engineering Lab Terminal — Shreyas P Wali (Allowlisted Read-Only Shell)',
        'Try "lab fault", "lab spi", "lab rtos", "open motonav", "diag", or press Tab to autocomplete.',
      ],
    },
  ]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) {
      return;
    }

    const result = executeTerminalCommand(trimmed);
    setCommandHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryCursor(-1);

    if (result.action.type === 'clear') {
      setEntries([]);
    } else {
      setEntries((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          command: trimmed,
          lines: result.lines,
          isError: result.isError,
        },
      ]);
    }

    if (result.action.type === 'exit') {
      onClose();
    } else if (
      result.action.type === 'open-lab-instrument' &&
      result.action.instrumentId
    ) {
      onOpenLabInstrument(result.action.instrumentId);
    } else if (result.action.type === 'navigate') {
      const sectionTarget = result.action.sectionId ?? result.action.target;
      if (sectionTarget) {
        onNavigateSection(sectionTarget);
      }
    } else if (result.action.type === 'open-project' && result.action.target) {
      onOpenProject(result.action.target);
    } else if (result.action.type === 'download-resume') {
      onDownloadResume();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      onClose();
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const completed = autocompleteTerminalInput(input);
      if (completed) {
        setInput(completed);
      }
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (commandHistory.length > 0) {
        const nextIdx = Math.min(commandHistory.length - 1, historyCursor + 1);
        setHistoryCursor(nextIdx);
        setInput(commandHistory[nextIdx]);
      }
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInput('');
      } else {
        const nextIdx = historyCursor - 1;
        setHistoryCursor(nextIdx);
        setInput(commandHistory[nextIdx]);
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          data-instrument-dark="true"
          role="dialog"
          aria-modal="false"
          aria-label="Engineering Lab Developer Terminal"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-2xl overflow-hidden rounded-xl border border-[#263544] bg-[#0B0F14]/98 shadow-2xl sm:left-auto sm:w-[640px]"
        >
          {/* Titlebar */}
          <div className="flex items-center justify-between border-b border-[#263544] bg-[#10161D] px-4 py-2.5">
            <div className="flex items-center gap-2 font-mono text-xs text-[#F1F5F9]">
              <Terminal className="h-3.5 w-3.5 text-[#00D1FF]" aria-hidden="true" />
              <span>visitor@engineering-lab:~</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close developer terminal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#263544] text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Quick Command Shortcuts */}
          <div className="flex flex-wrap gap-1.5 border-b border-[#263544] bg-[#10161D]/60 px-4 py-2">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => runCommand(cmd)}
                className="rounded border border-[#263544] bg-[#151E28] px-2 py-0.5 font-mono text-[11px] text-[#94A3B8] hover:border-[#00D1FF]/50 hover:text-[#00D1FF] cursor-pointer"
              >
                {cmd}
              </button>
            ))}
          </div>

          {/* Scrollable Output */}
          <div
            ref={scrollRef}
            data-testid="terminal-output"
            className="h-64 overflow-y-auto p-4 font-mono text-xs leading-relaxed"
          >
            {entries.map((entry) => (
              <div key={entry.id} className="mb-3">
                {entry.command !== 'welcome' && (
                  <div className="text-[#00D1FF]">
                    <span className="text-[#34D399]">visitor@engineering-lab:~$</span> {entry.command}
                  </div>
                )}
                <div className={`mt-1 space-y-0.5 whitespace-pre-wrap ${entry.isError ? 'text-amber-300' : 'text-[#F1F5F9]/90'}`}>
                  {entry.lines.map((line, idx) => (
                    <div key={`${entry.id}-${idx}`}>{line}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Command Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#263544] bg-[#10161D] px-4 py-2.5 font-mono text-xs"
          >
            <label htmlFor="lab-terminal-input" className="shrink-0 text-[#34D399]">
              visitor@engineering-lab:~$
            </label>
            <input
              ref={inputRef}
              id="lab-terminal-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck={false}
              placeholder="lab fault, lab spi, lab rtos, open motonav, diag..."
              className="w-full bg-transparent text-[#F1F5F9] placeholder:text-[#94A3B8]/60 focus:outline-none"
            />
          </form>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
