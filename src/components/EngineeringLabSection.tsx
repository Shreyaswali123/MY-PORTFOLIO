import { Suspense, lazy, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { LabInstrumentId } from '../utils/terminalEngine';
import type { ProtocolTab } from './lab/ProtocolVisualizer';

const PwmSimulator = lazy(() =>
  import('./lab/PwmSimulator').then((m) => ({ default: m.PwmSimulator }))
);
const ProtocolVisualizer = lazy(() => import('./lab/ProtocolVisualizer'));
const MotoNavSimulator = lazy(() =>
  import('./lab/MotoNavSimulator').then((m) => ({ default: m.MotoNavSimulator }))
);
const LidarPointCloudViewer = lazy(() => import('./lab/LidarPointCloudViewer'));
const PcbAndMotorLab = lazy(() =>
  import('./lab/PcbAndMotorLab').then((m) => ({ default: m.PcbAndMotorLab }))
);
const FaultInjectionLab = lazy(() => import('./lab/FaultInjectionLab'));
const RtosVisualizer = lazy(() => import('./lab/RtosVisualizer'));
const FsmSimulator = lazy(() => import('./lab/FsmSimulator'));
const PidSimulator = lazy(() => import('./lab/PidSimulator'));
const MemoryExplorer = lazy(() => import('./lab/MemoryExplorer'));
const TofDepthDashboard = lazy(() => import('./lab/TofDepthDashboard'));
const EdgeAiDemo = lazy(() => import('./lab/EdgeAiDemo'));
const DebugChallenge = lazy(() => import('./lab/DebugChallenge'));

export type LabCategoryId =
  | 'signals'
  | 'hardware'
  | 'firmware'
  | 'sensing';

interface InstrumentTabDef {
  id: LabInstrumentId;
  category: LabCategoryId;
  label: string;
  subtitle: string;
}

const LAB_CATEGORIES: { id: LabCategoryId; label: string }[] = [
  { id: 'signals', label: 'Signals & Protocols' },
  { id: 'firmware', label: 'Firmware & Reliability' },
  { id: 'hardware', label: 'Hardware & Control' },
  { id: 'sensing', label: 'Sensing & Intelligence' },
];

const LAB_INSTRUMENTS: InstrumentTabDef[] = [
  // Signals & Protocols
  { id: 'pwm', category: 'signals', label: 'PWM Oscilloscope', subtitle: 'Timing & DC Avg' },
  { id: 'spi', category: 'signals', label: 'SPI Modes 0–3', subtitle: 'CPOL/CPHA Timing' },
  { id: 'uart', category: 'signals', label: 'UART Analyzer', subtitle: 'Frame & Parity' },
  { id: 'i2c', category: 'signals', label: 'I2C Bus (BME680)', subtitle: 'SDA/SCL Register' },
  { id: 'ble', category: 'signals', label: 'BLE / GATT Layer', subtitle: 'MotoNav NimBLE' },
  // Firmware & Reliability
  { id: 'fault', category: 'firmware', label: 'Fault-Injection Lab', subtitle: '8 Faults & Recovery' },
  { id: 'rtos', category: 'firmware', label: 'RTOS Scheduler', subtitle: 'Inversion & Inheritance' },
  { id: 'fsm', category: 'firmware', label: 'Firmware FSM', subtitle: '7-State Transitions' },
  { id: 'memory', category: 'firmware', label: 'MCU Memory Map', subtitle: 'Flash · Heap · Stack' },
  { id: 'debug', category: 'firmware', label: 'Debug This System', subtitle: 'Troubleshooting' },
  // Hardware & Control
  { id: 'motonav', category: 'hardware', label: 'MotoNav BLE Sim', subtitle: '62B Route + GNSS' },
  { id: 'pid', category: 'hardware', label: 'PID Controller', subtitle: 'Step Response' },
  { id: 'pcb-motor', category: 'hardware', label: 'PCB & BLDC Motor', subtitle: '2-Layer & 6-Step' },
  // Sensing & Intelligence
  { id: 'lidar', category: 'sensing', label: '3D LiDAR Cloud', subtitle: 'FAST-LIO2 Concept' },
  { id: 'tof', category: 'sensing', label: 'ToF Depth Matrix', subtitle: '16×16 Heatmap & JSON' },
  { id: 'edge-ai', category: 'sensing', label: 'Edge AI Bench', subtitle: 'AgriVision ONNX' },
];

function resolveCategory(instrumentId: LabInstrumentId): LabCategoryId {
  return LAB_INSTRUMENTS.find((item) => item.id === instrumentId)?.category ?? 'signals';
}

interface EngineeringLabSectionProps {
  onOpenProject: (projectId: string) => void;
  compact?: boolean;
  activeInstrument?: LabInstrumentId;
  onSelectInstrument?: (instrument: LabInstrumentId) => void;
}

export default function EngineeringLabSection({
  onOpenProject,
  compact = false,
  activeInstrument = 'fault',
  onSelectInstrument,
}: EngineeringLabSectionProps) {
  const [internalInstrument, setInternalInstrument] = useState<LabInstrumentId>(activeInstrument);
  const [activeCategory, setActiveCategory] = useState<LabCategoryId>(() =>
    resolveCategory(activeInstrument)
  );
  const [expandedInRecruiter, setExpandedInRecruiter] = useState(false);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Sync controlled activeInstrument from Command Palette or Terminal
  useEffect(() => {
    setInternalInstrument(activeInstrument);
    setActiveCategory(resolveCategory(activeInstrument));
    if (compact) {
      setExpandedInRecruiter(true);
    }
  }, [activeInstrument, compact]);

  const currentInstrument = internalInstrument;
  const visibleTabs = LAB_INSTRUMENTS.filter((item) => item.category === activeCategory);

  const selectInstrument = (id: LabInstrumentId) => {
    setInternalInstrument(id);
    setActiveCategory(resolveCategory(id));
    onSelectInstrument?.(id);
  };

  const handleSelectCategory = (cat: LabCategoryId) => {
    setActiveCategory(cat);
    const firstInCat = LAB_INSTRUMENTS.find((item) => item.category === cat);
    if (firstInCat) {
      setInternalInstrument(firstInCat.id);
      onSelectInstrument?.(firstInCat.id);
    }
  };

  // Proper WAI-ARIA tablist keyboard navigation (ArrowLeft, ArrowRight, Home, End)
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIdx = (currentIdx + 1) % visibleTabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIdx = (currentIdx - 1 + visibleTabs.length) % visibleTabs.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = visibleTabs.length - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      const target = visibleTabs[nextIdx];
      if (target) {
        selectInstrument(target.id);
        tabRefs.current[target.id]?.focus();
      }
    }
  };

  const protocolInitial: ProtocolTab =
    currentInstrument === 'spi' ||
    currentInstrument === 'uart' ||
    currentInstrument === 'i2c' ||
    currentInstrument === 'ble'
      ? currentInstrument
      : 'spi';

  const activeTabDef =
    LAB_INSTRUMENTS.find((item) => item.id === currentInstrument) ?? LAB_INSTRUMENTS[0];

  return (
    <section
      id="lab"
      className="border-b border-border-subtle/80 bg-bg-primary py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-accent-primary">
              Interactive Engineering Lab · 16 Instruments
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Embedded Systems Workbench &amp; Fault-Injection Suite
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              Explore hardware-accurate SPI Modes 0–3, UART/I2C/BLE protocols, live Fault-Injection recovery, FreeRTOS priority inheritance, Firmware FSM, PID control, MCU Memory Map, 3D LiDAR–IMU point clouds, 16×16 ToF depth matrices, and Edge AI benchmarks.
            </p>
          </div>

          {compact && (
            <button
              type="button"
              onClick={() => setExpandedInRecruiter((prev) => !prev)}
              className="inline-flex h-10 items-center rounded-lg border border-accent-primary/45 bg-surface-card px-4 font-mono text-xs text-accent-primary whitespace-nowrap cursor-pointer"
            >
              {expandedInRecruiter ? 'Hide Interactive Lab' : 'Launch Interactive Lab'}
            </button>
          )}
        </div>

        {(!compact || expandedInRecruiter) && (
          <div className="mt-8 overflow-hidden rounded-xl border border-border-subtle bg-surface-card">
            {/* Category Filter Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-secondary/90 px-3 py-2.5">
              <div
                role="group"
                aria-label="Engineering Lab categories"
                className="flex flex-wrap items-center gap-1"
              >
                {LAB_CATEGORIES.map((cat) => {
                  const selected = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      aria-pressed={selected}
                      className={`rounded-md px-3 py-1.5 font-mono text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        selected
                          ? 'bg-accent-primary text-[#061018]'
                          : 'text-text-secondary hover:bg-surface-card hover:text-text-primary'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <span className="hidden font-mono text-[10px] text-text-secondary sm:inline">
                Use ← / → / Home / End to switch instruments · Ctrl+K jumps directly
              </span>
            </div>

            {/* WAI-ARIA Instrument Tablist */}
            <div
              role="tablist"
              aria-label="Engineering Lab instruments"
              className="flex flex-wrap gap-1 border-b border-border-subtle bg-bg-secondary/50 p-2"
            >
              {visibleTabs.map((tab, idx) => {
                const isActive = currentInstrument === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={`lab-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    aria-controls={`lab-panel-${tab.id}`}
                    onClick={() => selectInstrument(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`flex flex-col items-start rounded-lg border px-3.5 py-2 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-accent-primary/50 bg-surface-card text-accent-primary'
                        : 'border-transparent text-text-secondary hover:bg-bg-primary/50 hover:text-text-primary'
                    }`}
                  >
                    <span className="font-display text-xs font-semibold whitespace-nowrap">
                      {tab.label}
                    </span>
                    <span className="font-mono text-[10px] text-text-secondary whitespace-nowrap">
                      {tab.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Instrument Panel (Lazy-loaded per instrument) */}
            <div
              id={`lab-panel-${activeTabDef.id}`}
              role="tabpanel"
              aria-labelledby={`lab-tab-${activeTabDef.id}`}
              data-active-instrument={activeTabDef.id}
              className="p-5 sm:p-7"
            >
              <Suspense
                fallback={
                  <div className="rounded-lg border border-border-subtle bg-bg-secondary p-6 font-mono text-xs text-text-secondary">
                    Loading {activeTabDef.label}...
                  </div>
                }
              >
                {currentInstrument === 'pwm' && <PwmSimulator />}
                {(currentInstrument === 'spi' ||
                  currentInstrument === 'uart' ||
                  currentInstrument === 'i2c' ||
                  currentInstrument === 'ble') && (
                  <ProtocolVisualizer initialProtocol={protocolInitial} />
                )}
                {currentInstrument === 'fault' && <FaultInjectionLab />}
                {currentInstrument === 'rtos' && <RtosVisualizer />}
                {currentInstrument === 'fsm' && <FsmSimulator />}
                {currentInstrument === 'memory' && <MemoryExplorer />}
                {currentInstrument === 'debug' && <DebugChallenge />}
                {currentInstrument === 'motonav' && (
                  <MotoNavSimulator onOpenCaseStudy={() => onOpenProject('motonav')} />
                )}
                {currentInstrument === 'pid' && <PidSimulator />}
                {currentInstrument === 'pcb-motor' && <PcbAndMotorLab />}
                {currentInstrument === 'lidar' && <LidarPointCloudViewer />}
                {currentInstrument === 'tof' && <TofDepthDashboard />}
                {currentInstrument === 'edge-ai' && (
                  <EdgeAiDemo onOpenProject={onOpenProject} />
                )}
              </Suspense>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
