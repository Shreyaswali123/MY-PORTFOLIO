import { useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, Copy, Maximize2, X } from 'lucide-react';
import {
  currentlyBuildingItems,
  engineeringJournalNotes,
  engineeringTimelineItems,
  personalInfo,
  type EngineeringNoteDraft,
} from '../data/portfolioData';
import { AccessibleModal } from './motion/MotionPrimitives';

interface EngineeringTimelineAndStatusProps {
  onOpenProject: (projectId: string) => void;
  recruiterMode?: boolean;
}

export function EngineeringTimelineAndStatus({
  onOpenProject,
  recruiterMode = false,
}: EngineeringTimelineAndStatusProps) {
  const [noteFilter, setNoteFilter] = useState<string>('All');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeNote, setActiveNote] = useState<EngineeringNoteDraft | null>(null);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const noteCloseRef = useRef<HTMLButtonElement | null>(null);

  const noteCategories = [
    'All',
    ...Array.from(new Set(engineeringJournalNotes.map((n) => n.category))),
  ];

  const visibleNotes =
    noteFilter === 'All'
      ? engineeringJournalNotes
      : engineeringJournalNotes.filter((n) => n.category === noteFilter);

  const handleCopyNote = async (note: EngineeringNoteDraft) => {
    const markdown = `# ${note.title}\n\n${note.summary}\n\n${note.keyPoints.map((p) => `- ${p}`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedNoteId(note.id);
      window.setTimeout(() => setCopiedNoteId(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <>
      {/* Currently Building & Verified Engineering Timeline */}
      <section
        id="timeline"
        className="border-b border-border-subtle/80 bg-bg-secondary/70 py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left: Currently Building */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-accent-primary">Active Work</p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                Currently Building
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                Verified active development tracks — populated strictly from ongoing project and degree milestones without artificial progress meters.
              </p>

              <div className="mt-6 space-y-4">
                {currentlyBuildingItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-border-subtle bg-surface-card p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="text-text-secondary">{item.category}</span>
                      <span
                        className={
                          item.status === 'In Development'
                            ? 'text-status-dev'
                            : 'text-status-ok'
                        }
                      >
                        Status: {item.status}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-base font-semibold text-text-primary">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                      {item.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
                      <span className="font-mono text-[11px] text-accent-primary">
                        {item.technologies.join(' · ')}
                      </span>
                      {item.relatedProjectId && (
                        <button
                          type="button"
                          onClick={() => onOpenProject(item.relatedProjectId!)}
                          className="inline-flex items-center gap-1 font-mono text-xs text-text-primary hover:text-accent-primary cursor-pointer"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Right: Verified Engineering Timeline */}
            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-accent-primary">Chronology</p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                Verified Engineering Timeline
              </h2>

              <ol className="relative mt-6 space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-border-subtle">
                {engineeringTimelineItems.map((entry, idx) => (
                  <li key={entry.id} className="relative pl-8">
                    <span
                      aria-hidden="true"
                      className={`absolute top-5 left-0 h-[15px] w-[15px] rounded-full border-2 ${
                        idx === 0
                          ? 'border-accent-primary bg-bg-primary'
                          : 'border-text-secondary/50 bg-bg-primary'
                      }`}
                    />
                    <div className="rounded-xl border border-border-subtle bg-surface-card p-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
                        <span className="text-accent-primary">{entry.category}</span>
                        <span className="text-text-secondary tabular-nums">{entry.date}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-semibold text-text-primary">
                        {entry.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-[11px] text-text-secondary">
                        {entry.organization}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                        {entry.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Hardware Workbench & Engineering Journal Infrastructure */}
      {!recruiterMode && (
        <section
          id="journal"
          className="border-b border-border-subtle/80 bg-bg-primary py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8 space-y-16">
            {/* Hardware Workbench Showcase + Lightbox Trigger */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs text-accent-primary">Hardware Workbench</p>
                <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                  System Integration &amp; Architecture Gallery
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  Prepared to showcase assembled PCBs, oscilloscope waveforms, and logic-analyzer bench captures alongside schematic architecture diagrams. Click the figure to open the full-resolution lightbox inspector.
                </p>
                <p className="mt-3 rounded-lg border border-border-subtle bg-bg-secondary p-3.5 font-mono text-[11px] leading-relaxed text-text-secondary">
                  Transparency Note: Displayed artwork represents conceptual system architecture. Authentic bench photographs (ESP32-S3 PCBs, oscilloscope traces, and radar test rigs) can be dropped into{' '}
                  <span className="text-text-primary">public/assets/workbench/</span> when ready.
                </p>
              </div>

              <div className="lg:col-span-7">
                <figure className="overflow-hidden rounded-xl border border-border-subtle bg-surface-card">
                  <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5 font-mono text-[11px] text-text-secondary">
                    <span>Conceptual Hardware-Software Integration Map</span>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="inline-flex items-center gap-1 text-accent-primary hover:underline cursor-pointer"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Inspect Full View</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Open full-screen hardware architecture lightbox"
                    className="block aspect-[16/9] w-full bg-[#040A14] cursor-zoom-in"
                  >
                    <img
                      src={personalInfo.heroImageSrc}
                      alt={personalInfo.heroImageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </button>
                  <figcaption className="border-t border-border-subtle px-4 py-3 text-xs text-text-secondary">
                    Architecture blueprint mapping central microcontroller firmware to environmental/vision sensing, standalone handlebar display, BLE/GNSS wireless links, robotics compute, and motor actuation.
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Engineering Journal & Architecture Notes */}
            <div className="border-t border-border-subtle pt-14">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <p className="font-mono text-xs text-accent-primary">Engineering Journal</p>
                  <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                    Technical Architecture Notes
                  </h2>
                  <p className="mt-2 text-sm text-text-secondary">
                    Structured engineering note reader pre-populated strictly with draft architecture summaries from verified projects — no fabricated published articles.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Filter technical notes by category"
                  className="flex flex-wrap gap-1 rounded-lg border border-border-subtle bg-bg-secondary p-1"
                >
                  {noteCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNoteFilter(cat)}
                      aria-pressed={noteFilter === cat}
                      className={`rounded-md px-2.5 py-1 font-mono text-[11px] whitespace-nowrap cursor-pointer ${
                        noteFilter === cat
                          ? 'bg-surface-card text-accent-primary'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                {visibleNotes.map((note) => (
                  <article
                    key={note.id}
                    className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-card p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-accent-primary">{note.category}</span>
                        <span className="text-text-secondary">{note.statusLabel}</span>
                      </div>
                      <h3 className="mt-2.5 font-display text-base font-semibold leading-snug text-text-primary">
                        {note.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                        {note.summary}
                      </p>
                      <ul className="mt-4 space-y-1.5 border-t border-border-subtle pt-3">
                        {note.keyPoints.map((pt) => (
                          <li key={pt} className="flex items-start gap-2 text-xs text-text-primary/85">
                            <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 bg-accent-primary" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                      <button
                        type="button"
                        onClick={() => setActiveNote(note)}
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-text-primary hover:text-accent-primary cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                        <span>Read Note</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenProject(note.relatedProjectId)}
                        className="inline-flex items-center gap-1 font-mono text-xs text-accent-primary hover:underline cursor-pointer"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Accessible Hardware Workbench Lightbox */}
      <AccessibleModal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        ariaLabelledBy="workbench-lightbox-title"
        initialFocusRef={lightboxCloseRef}
        panelClassName="w-full max-w-5xl overflow-hidden rounded-xl border border-[#263544] bg-[#0B0F14]"
      >
        <div data-instrument-dark="true">
          <div className="flex items-center justify-between border-b border-[#263544] bg-[#10161D] px-5 py-3.5">
            <div>
              <h3 id="workbench-lightbox-title" className="font-display text-sm font-semibold text-[#F1F5F9]">
                Hardware-Software Systems Architecture — Full View
              </h3>
              <p className="font-mono text-[11px] text-[#94A3B8]">
                Conceptual Embedded Integration Map (Illustrative Artwork)
              </p>
            </div>
            <button
              ref={lightboxCloseRef}
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close workbench lightbox"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#263544] bg-[#151E28] text-[#F1F5F9] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="bg-[#040A14] p-4">
            <img
              src={personalInfo.heroImageSrc}
              alt={personalInfo.heroImageAlt}
              referrerPolicy="no-referrer"
              className="mx-auto max-h-[75vh] w-auto object-contain"
            />
          </div>
        </div>
      </AccessibleModal>

      {/* Accessible Engineering Note Reader Modal */}
      <AccessibleModal
        open={Boolean(activeNote)}
        onClose={() => setActiveNote(null)}
        ariaLabelledBy="journal-note-reader-title"
        initialFocusRef={noteCloseRef}
        panelClassName="w-full max-w-2xl overflow-hidden rounded-xl border border-[#263544] bg-[#10161D]"
      >
        {activeNote && (
          <div data-instrument-dark="true">
            <div className="flex items-start justify-between gap-4 border-b border-[#263544] bg-[#151E28] px-6 py-4">
              <div>
                <div className="font-mono text-[11px] text-[#00D1FF]">
                  {activeNote.category} · {activeNote.statusLabel}
                </div>
                <h3
                  id="journal-note-reader-title"
                  className="mt-1 font-display text-lg font-semibold text-[#F1F5F9]"
                >
                  {activeNote.title}
                </h3>
              </div>
              <button
                ref={noteCloseRef}
                type="button"
                onClick={() => setActiveNote(null)}
                aria-label="Close architecture note reader"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#263544] bg-[#10161D] text-[#F1F5F9] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm leading-relaxed text-[#CBD5E1]">
              <p>{activeNote.summary}</p>
              <div className="rounded-lg border border-[#263544] bg-[#0B0F14] p-4">
                <div className="font-mono text-xs text-[#00D1FF]">Key Architecture Points</div>
                <ul className="mt-2.5 space-y-2 text-xs text-[#E2E8F0]">
                  {activeNote.keyPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#34D399]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="font-mono text-[11px] text-[#94A3B8]">
                Note Slug: /journal/{activeNote.slug} · Strictly grounded in verified project implementation details.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#263544] bg-[#0B0F14] px-6 py-3.5">
              <button
                type="button"
                onClick={() => handleCopyNote(activeNote)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#263544] bg-[#151E28] px-3 font-mono text-xs text-[#F1F5F9] hover:border-[#00D1FF]/50 cursor-pointer"
              >
                {copiedNoteId === activeNote.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                    <span>Markdown Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#00D1FF]" aria-hidden="true" />
                    <span>Copy Summary</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = activeNote.relatedProjectId;
                  setActiveNote(null);
                  onOpenProject(target);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#00D1FF] px-4 text-xs font-semibold text-[#061018] cursor-pointer"
              >
                <span>Open Linked Case Study</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </AccessibleModal>
    </>
  );
}
