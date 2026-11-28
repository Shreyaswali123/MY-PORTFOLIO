import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import type { LabInstrumentId } from '../utils/terminalEngine';

interface TourStep {
  title: string;
  description: string;
  sectionId: string;
  instrumentId?: LabInstrumentId;
  tag: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    tag: '01 · 3D Hardware Hero',
    title: 'Interactive Embedded System Architecture',
    description:
      'Rotate the 3D PCB, click subsystems like the ESP32-S3, BME680, OLED, or mmWave radar, and toggle Exploded View to inspect each hardware layer.',
    sectionId: 'home',
  },
  {
    tag: '02 · Flagship Case Study',
    title: 'MotoNav Standalone BLE & GNSS Showcase',
    description:
      'Test the live embedded flow: connect BLE, transfer the verified 62-byte route (4 GPS points, 3 maneuvers), disconnect the phone, and advance local GNSS turns.',
    sectionId: 'projects',
  },
  {
    tag: '03 · Reliability Engineering',
    title: 'Fault-Injection & Recovery Laboratory',
    description:
      'Inject 8 embedded faults—including I2C NACK, SPI sentinel errors, BLE drops, CRC corruption, watchdog deadlock, and brownouts—and step through firmware recovery.',
    sectionId: 'lab',
    instrumentId: 'fault',
  },
  {
    tag: '04 · Digital Timing',
    title: 'Hardware-Accurate SPI Modes 0–3 Analyzer',
    description:
      'Switch between SPI Modes 0–3 to inspect exact CPOL idle clock polarity, CPHA leading/trailing sampling edges, and MOSI/MISO bit alignment.',
    sectionId: 'lab',
    instrumentId: 'spi',
  },
  {
    tag: '05 · Real-Time Systems',
    title: 'RTOS Scheduler & Priority Inheritance',
    description:
      'Observe classic Priority Inversion on a shared mutex and switch to Priority Inheritance to see bounded latency restoration in the Gantt timeline.',
    sectionId: 'lab',
    instrumentId: 'rtos',
  },
  {
    tag: '06 · Research & Credentials',
    title: 'ICACKE 2026 Best Paper & Verified Profile',
    description:
      'Review the DenseNet121 multi-task OCT retinal CNN paper (83,484 scans, 97.53% accuracy, 0.9911 AUC-ROC) or press Ctrl+K anytime to jump directly.',
    sectionId: 'research',
  },
];

interface GuidedTourProps {
  open: boolean;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenLabInstrument: (instrumentId: LabInstrumentId) => void;
}

export function GuidedTour({
  open,
  onClose,
  onNavigateSection,
  onOpenLabInstrument,
}: GuidedTourProps) {
  const [stepIdx, setStepIdx] = useState(0);

  // Keep callbacks in refs so parent re-renders (e.g. scroll progress updates) never re-trigger effects
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const onNavigateRef = useRef(onNavigateSection);
  onNavigateRef.current = onNavigateSection;
  const onOpenLabRef = useRef(onOpenLabInstrument);
  onOpenLabRef.current = onOpenLabInstrument;

  useEffect(() => {
    if (!open) {
      return;
    }
    setStepIdx((prev) => (prev === 0 ? prev : 0));

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const step = TOUR_STEPS[stepIdx];
    if (!step) {
      return;
    }
    if (step.instrumentId) {
      onOpenLabRef.current(step.instrumentId);
    } else {
      onNavigateRef.current(step.sectionId);
    }
  }, [open, stepIdx]);

  const current = TOUR_STEPS[stepIdx] ?? TOUR_STEPS[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          data-instrument-dark="true"
          role="dialog"
          aria-modal="false"
          aria-label="Guided Engineering Lab Tour"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-4 left-4 z-40 w-[calc(100%-2rem)] max-w-sm rounded-xl border border-[#00D1FF]/45 bg-[#0D1520]/96 p-4 shadow-2xl sm:bottom-6 sm:left-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#00D1FF]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Guided Lab Tour · {stepIdx + 1}/{TOUR_STEPS.length}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close guided tour"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#263544] text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2 font-mono text-[10px] text-[#34D399]">{current.tag}</div>
          <h3 className="mt-1 font-display text-sm font-semibold text-[#F1F5F9]">
            {current.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
            {current.description}
          </p>

          {/* Progress Dots */}
          <div className="mt-3 flex items-center gap-1.5">
            {TOUR_STEPS.map((s, i) => (
              <button
                key={s.tag}
                type="button"
                onClick={() => setStepIdx(i)}
                aria-label={`Jump to tour step ${i + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === stepIdx ? 'w-6 bg-[#00D1FF]' : 'w-2 bg-[#263544] hover:bg-[#475569]'
                }`}
              />
            ))}
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#263544] pt-3">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#263544] bg-[#10161D] px-2.5 font-mono text-[11px] text-[#CBD5E1] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              <span>Prev</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="font-mono text-[11px] text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
              >
                Skip
              </button>
              {stepIdx < TOUR_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-[#00D1FF] px-3 font-mono text-[11px] font-semibold text-[#061018] cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-[#34D399] px-3 font-mono text-[11px] font-semibold text-[#061018] cursor-pointer"
                >
                  <span>Finish Tour</span>
                </button>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

export default GuidedTour;
