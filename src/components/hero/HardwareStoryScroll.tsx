import { useEffect, useRef, useState } from 'react';
import { useReducedMotion, useScroll } from 'motion/react';
import { Cpu, Layers, Radio, Terminal, Workflow } from 'lucide-react';

interface StoryStage {
  index: number;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
}

const STORY_STAGES: StoryStage[] = [
  {
    index: 0,
    code: 'STAGE 01',
    title: 'Hardware Foundation',
    subtitle: '2-Layer PCB Substrate, Ground Return & Power Conditioning',
    description:
      'Every physical-world system begins with clean electrical routing: 2-layer FR-4 layout, solid ground return discipline, decoupling capacitors, and Design Rule Check (DRC) sign-off in Altium Designer.',
    highlights: ['2-layer PCB layout (Altium Designer)', 'DRC sign-off & clearance checks', '3.3V regulated power rail'],
  },
  {
    index: 1,
    code: 'STAGE 02',
    title: 'Hardware Assembly & Sensing',
    subtitle: 'ESP32-S3 Core, BME680, GNSS, 60 GHz mmWave & OLED HMI',
    description:
      'Integrating compute, sensing, and human-machine interfaces onto deterministic hardware buses—from register-level BME680 environmental acquisition to GNSS receivers and IWR6843AOP mmWave radar.',
    highlights: ['ESP32-S3 microcontroller core', 'Register-level BME680 I2C interfacing', 'Standalone OLED handlebar HMI'],
  },
  {
    index: 2,
    code: 'STAGE 03',
    title: 'Firmware Initialization',
    subtitle: 'ESP-IDF C Bring-Up, Peripheral Drivers & Boot Diagnostics',
    description:
      'Deterministic embedded bring-up in C with ESP-IDF: configuring peripheral clocks, verifying sensor chip IDs, initializing NimBLE GATT services, and guarding fault paths before entering the run loop.',
    highlights: ['ESP-IDF C driver bring-up', 'NimBLE GATT server advertising', 'Local binary route storage & parsing'],
  },
  {
    index: 3,
    code: 'STAGE 04',
    title: 'Live Signal & Protocol Flow',
    subtitle: 'I2C · SPI · UART · BLE/GATT Segmented CRC + ACK',
    description:
      'Hardware buses come alive with verified timing and packet integrity: 62-byte segmented BLE route transfer with CRC16 + ACK flow control, I2C sensor bursts, SPI display updates, and UART GNSS NMEA parsing.',
    highlights: ['62B route · 4 GPS pts · 3 maneuvers', 'CRC16 + ACK packet verification', 'Standalone GNSS after phone drop'],
  },
  {
    index: 4,
    code: 'STAGE 05',
    title: 'Integrated Physical-World Intelligence',
    subtitle: 'Sensor Fusion (FAST-LIO2) & Edge AI (YOLOv8s ONNX / OCT CNN)',
    description:
      'Bridging microcontroller hardware into higher-level robotics localization (Velodyne VLP-16 + Xsens MTi in ROS 1/2 & Docker) and portable edge vision (AgriVision 98.7% mAP@0.5 ONNX CPU inference).',
    highlights: ['FAST-LIO2 LiDAR–IMU localization', 'YOLOv8s ONNX ~450 ms CPU inference', 'DenseNet121 OCT Best Paper ICACKE 2026'],
  },
];

const STAGE_ICONS = [Layers, Cpu, Terminal, Radio, Workflow];

function StageHardwareDiagram({ activeStage }: { activeStage: number }) {
  const showComponents = activeStage >= 1;
  const showFirmware = activeStage >= 2;
  const showSignals = activeStage >= 3;
  const showSystemHalo = activeStage >= 4;

  const bootLines = [
    '[BOOT] ESP32-S3 Rev0 · ESP-IDF C Runtime',
    '[INIT] I2C0 400kHz → BME680 ID OK (0x61)',
    '[BLE]  NimBLE GATT Service · CRC16+ACK Ready',
    '[GNSS] UART1 9600bps · Local Route Buffer 62B',
    '[READY] System Operational · Watchdog Armed',
  ];

  return (
    <div
      data-instrument-dark="true"
      className="overflow-hidden rounded-xl border border-[#263544] bg-[#080F18]"
    >
      <div className="flex items-center justify-between border-b border-[#263544] bg-[#0E1621] px-4 py-2.5">
        <span className="font-mono text-xs text-[#00D1FF]">
          {STORY_STAGES[activeStage].code} · {STORY_STAGES[activeStage].title}
        </span>
        <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
          {activeStage + 1} / {STORY_STAGES.length}
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <svg
          viewBox="0 0 540 280"
          className="h-auto w-full"
          role="img"
          aria-label={`Hardware assembly stage ${activeStage + 1}: ${STORY_STAGES[activeStage].title}`}
        >
          <defs>
            <pattern id="story-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(0,209,255,0.08)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="540" height="280" rx="8" fill="#060C14" />
          <rect width="540" height="280" rx="8" fill="url(#story-grid)" />

          {/* Stage 1: PCB Foundation Substrate */}
          <rect
            x="34"
            y="24"
            width="472"
            height="232"
            rx="12"
            fill="#0C2122"
            stroke={showSystemHalo ? '#34D399' : '#00D1FF'}
            strokeOpacity={showSystemHalo ? 0.75 : 0.45}
            strokeWidth="2"
          />
          {/* Mounting Holes */}
          {[
            [52, 42],
            [488, 42],
            [52, 238],
            [488, 238],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="7" fill="#060C14" stroke="#D4AF37" strokeWidth="2.5" />
            </g>
          ))}
          {/* Ground Plane Silkscreen */}
          <text
            x="72"
            y="45"
            fill="#94A3B8"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            GND PLANE · 2-LAYER FR4 · 3.3V RAIL
          </text>

          {/* Stage 4: Live Signal & Protocol Traces */}
          <g opacity={showSignals ? 1 : 0.2}>
            {/* I2C Trace (MCU -> BME680) */}
            <path
              d="M 220 120 L 160 120 L 160 95 L 138 95"
              fill="none"
              stroke="#34D399"
              strokeWidth={showSignals ? 2.5 : 1.2}
              className={showSignals ? 'animate-signal-flow' : undefined}
            />
            {/* SPI Trace (MCU -> OLED) */}
            <path
              d="M 220 162 L 160 162 L 160 192 L 138 192"
              fill="none"
              stroke="#00D1FF"
              strokeWidth={showSignals ? 2.5 : 1.2}
              className={showSignals ? 'animate-signal-flow' : undefined}
            />
            {/* BLE/GATT Trace (MCU -> RF) */}
            <path
              d="M 320 118 L 378 118 L 378 92 L 400 92"
              fill="none"
              stroke="#627BFF"
              strokeWidth={showSignals ? 2.5 : 1.2}
              className={showSignals ? 'animate-signal-flow' : undefined}
            />
            {/* ROS / Edge AI Trace (MCU -> Edge) */}
            <path
              d="M 320 164 L 378 164 L 378 192 L 400 192"
              fill="none"
              stroke="#F59E0B"
              strokeWidth={showSignals ? 2.5 : 1.2}
              className={showSignals ? 'animate-signal-flow' : undefined}
            />

            {showSignals && (
              <>
                <text x="150" y="84" fill="#34D399" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  I2C
                </text>
                <text x="148" y="210" fill="#00D1FF" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  SPI / GNSS
                </text>
                <text x="342" y="84" fill="#A5B4FC" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  BLE CRC+ACK
                </text>
                <text x="342" y="210" fill="#FBBF24" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  ROS / ONNX
                </text>
              </>
            )}
          </g>

          {/* Stage 2: Surface-Mount Components */}
          <g opacity={showComponents ? 1 : 0.14}>
            {/* Central ESP32-S3 MCU */}
            <rect
              x="220"
              y="98"
              width="100"
              height="84"
              rx="6"
              fill="#121C29"
              stroke={showFirmware ? '#00D1FF' : '#475569'}
              strokeWidth="2"
            />
            <text
              x="270"
              y="134"
              textAnchor="middle"
              fill="#F1F5F9"
              fontSize="12"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              ESP32-S3
            </text>
            <text
              x="270"
              y="152"
              textAnchor="middle"
              fill="#00D1FF"
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {showFirmware ? 'FIRMWARE RUN' : 'MCU CORE'}
            </text>

            {/* BME680 Sensor */}
            <rect x="56" y="68" width="82" height="54" rx="5" fill="#101A26" stroke="#34D399" strokeOpacity="0.7" />
            <text x="97" y="92" textAnchor="middle" fill="#F1F5F9" fontSize="10" fontFamily="JetBrains Mono, monospace">
              BME680
            </text>
            <text x="97" y="108" textAnchor="middle" fill="#34D399" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
              mmWave / Env
            </text>

            {/* OLED HMI */}
            <rect x="56" y="164" width="82" height="54" rx="5" fill="#101A26" stroke="#00D1FF" strokeOpacity="0.7" />
            <text x="97" y="188" textAnchor="middle" fill="#F1F5F9" fontSize="10" fontFamily="JetBrains Mono, monospace">
              OLED HMI
            </text>
            <text x="97" y="204" textAnchor="middle" fill="#00D1FF" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
              MotoNav Nav
            </text>

            {/* RF / BLE Stage */}
            <rect x="400" y="68" width="86" height="54" rx="5" fill="#101A26" stroke="#627BFF" strokeOpacity="0.8" />
            <text x="443" y="92" textAnchor="middle" fill="#F1F5F9" fontSize="10" fontFamily="JetBrains Mono, monospace">
              NimBLE RF
            </text>
            <text x="443" y="108" textAnchor="middle" fill="#A5B4FC" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
              2.4GHz GATT
            </text>

            {/* Edge AI / Robotics Co-Processor */}
            <rect x="400" y="164" width="86" height="54" rx="5" fill="#101A26" stroke="#F59E0B" strokeOpacity="0.8" />
            <text x="443" y="188" textAnchor="middle" fill="#F1F5F9" fontSize="10" fontFamily="JetBrains Mono, monospace">
              Edge / ROS
            </text>
            <text x="443" y="204" textAnchor="middle" fill="#FBBF24" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
              ONNX · LIO2
            </text>
          </g>

          {/* Stage 5: Integrated System Ring */}
          {showSystemHalo && (
            <rect
              x="26"
              y="16"
              width="488"
              height="248"
              rx="16"
              fill="none"
              stroke="#34D399"
              strokeOpacity="0.45"
              strokeDasharray="6 5"
              strokeWidth="1.5"
            />
          )}
        </svg>

        {/* Stage 3+ Live Firmware Boot Console */}
        <div className="mt-4 rounded-lg border border-[#263544] bg-[#050A11] p-3 font-mono text-[11px] leading-relaxed">
          <div className="flex items-center justify-between text-[10px] text-[#94A3B8]">
            <span>SERIAL TELEMETRY // 115200 8N1 (ILLUSTRATIVE)</span>
            <span className={showFirmware ? 'text-[#34D399]' : 'text-[#94A3B8]'}>
              {showFirmware ? 'ACTIVE' : 'POWER STANDBY'}
            </span>
          </div>
          <div className="mt-2 space-y-0.5">
            {bootLines.map((line, idx) => {
              const visible = activeStage >= 2 && (activeStage >= 3 || idx <= 3);
              return (
                <div
                  key={line}
                  className={
                    visible
                      ? idx === bootLines.length - 1
                        ? 'text-[#34D399]'
                        : 'text-[#CBD5E1]'
                      : 'text-[#334155]'
                  }
                >
                  {visible ? line : '... awaiting stage progression'}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HardwareStoryScroll() {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [manualLock, setManualLock] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 72%', 'end 55%'],
  });

  useEffect(() => {
    if (reducedMotion || manualLock) {
      return;
    }
    let rafId = 0;
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      if (rafId) {
        return;
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const idx = Math.min(
          STORY_STAGES.length - 1,
          Math.max(0, Math.floor(latest * STORY_STAGES.length))
        );
        setActiveStage((prev) => (prev === idx ? prev : idx));
      });
    });
    return () => {
      unsubscribe();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [scrollYProgress, reducedMotion, manualLock]);

  const handleSelectStage = (idx: number) => {
    setManualLock(true);
    setActiveStage(idx);
  };

  const currentStage = STORY_STAGES[activeStage] ?? STORY_STAGES[0];

  return (
    <section
      aria-label="Embedded Hardware Lifecycle Storytelling"
      className="border-b border-border-subtle/80 bg-bg-primary py-16 lg:py-20"
    >
      <div ref={containerRef} className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-accent-primary">
              Full-Stack Hardware Bring-Up Architecture
            </p>
            <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              From 2-Layer PCB Trace to Physical-World Intelligence
            </h2>
          </div>

          <div
            role="group"
            aria-label="Select hardware storytelling stage"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-border-subtle bg-bg-secondary p-1"
          >
            {STORY_STAGES.map((stage) => {
              const isSelected = activeStage === stage.index;
              return (
                <button
                  key={stage.code}
                  type="button"
                  onClick={() => handleSelectStage(stage.index)}
                  aria-pressed={isSelected}
                  className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-surface-card text-accent-primary'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  0{stage.index + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Non-hijacking scroll progression: Sticky visual on right, scannable engineering stages on left */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: 5 Engineering Stages (fixed height — zero CLS / zero scroll feedback loop) */}
          <div className="space-y-3 lg:col-span-5">
            {STORY_STAGES.map((stage) => {
              const Icon = STAGE_ICONS[stage.index];
              const isActive = activeStage === stage.index;
              return (
                <button
                  key={stage.code}
                  type="button"
                  onClick={() => handleSelectStage(stage.index)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'border-accent-primary/70 bg-surface-card'
                      : 'border-border-subtle/70 bg-bg-secondary/60 hover:border-border-subtle'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium text-accent-primary">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{stage.code}</span>
                    </span>
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? 'text-status-ok' : 'text-text-secondary/60'
                      }`}
                    >
                      {isActive ? 'Active Stage' : `0${stage.index + 1} / 05`}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-text-primary">
                    {stage.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-text-secondary">
                    {stage.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky Hardware & Telemetry Progression Canvas + Active Stage Engineering Brief */}
          <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-7">
            <StageHardwareDiagram activeStage={activeStage} />

            <div className="rounded-xl border border-border-subtle bg-surface-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-accent-primary">
                  {currentStage.code} · {currentStage.title}
                </span>
                <span className="text-text-secondary">{currentStage.subtitle}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
                {currentStage.description}
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border-subtle/70 pt-3">
                {currentStage.highlights.map((h) => (
                  <li
                    key={h}
                    className="font-mono text-[11px] text-text-primary/90"
                  >
                    · {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
