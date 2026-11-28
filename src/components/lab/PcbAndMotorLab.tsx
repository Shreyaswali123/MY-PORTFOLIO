import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface PcbLayerState {
  topCopper: boolean;
  bottomCopper: boolean;
  silkscreen: boolean;
  solderMask: boolean;
  schematic: boolean;
}

const DEFAULT_LAYERS: PcbLayerState = {
  topCopper: true,
  bottomCopper: true,
  silkscreen: true,
  solderMask: true,
  schematic: false,
};

const COMMUTATION_STEPS = [
  { step: 1, a: '+V', b: 'GND', c: 'OFF' },
  { step: 2, a: '+V', b: 'OFF', c: 'GND' },
  { step: 3, a: 'OFF', b: '+V', c: 'GND' },
  { step: 4, a: 'GND', b: '+V', c: 'OFF' },
  { step: 5, a: 'GND', b: 'OFF', c: '+V' },
  { step: 6, a: 'OFF', b: 'GND', c: '+V' },
];

export function PcbAndMotorLab() {
  // PCB Layer Inspector state
  const [layers, setLayers] = useState<PcbLayerState>(DEFAULT_LAYERS);
  const [selectedRefDes, setSelectedRefDes] = useState<'U1' | 'U2' | 'J1'>('U1');

  // Idealized BLDC/PWM Motor Commutation state
  const [motorRunning, setMotorRunning] = useState(false);
  const [motorDuty, setMotorDuty] = useState(40);
  const [direction, setDirection] = useState<'CW' | 'CCW'>('CW');
  const [commStep, setCommStep] = useState(0);

  useEffect(() => {
    if (!motorRunning) {
      return;
    }
    const intervalMs = Math.max(90, 420 - motorDuty * 3.2);
    const id = window.setInterval(() => {
      setCommStep((prev) =>
        direction === 'CW' ? (prev + 1) % 6 : (prev + 5) % 6
      );
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [motorRunning, motorDuty, direction]);

  const toggleLayer = (key: keyof PcbLayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const refDescriptions: Record<'U1' | 'U2' | 'J1', { title: string; detail: string }> = {
    U1: {
      title: 'U1 — ESP32-S3 Microcontroller (Illustrative Footprint)',
      detail: 'Central embedded processor managing I2C sensor polling, BLE/Wi-Fi RF, and power-aware firmware states.',
    },
    U2: {
      title: 'U2 — BME680 Environmental Sensor (I2C 0x76)',
      detail: 'Environmental sensing node connected over SDA/SCL traces with 4.7k pull-ups and local decoupling.',
    },
    J1: {
      title: 'J1 — Power & UART Debug Header',
      detail: '3.3V regulated power rail entry and UART TX/RX test points for ESP-IDF flashing and serial diagnostics.',
    },
  };

  const activePhase = COMMUTATION_STEPS[commStep];
  const rotorAngle = commStep * 60;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Illustrative 2-Layer PCB Layer Inspector */}
      <div className="rounded-xl border border-[#263544] bg-[#10161D] p-5 lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
              2-Layer PCB Stackup &amp; Layer Inspector
            </h3>
            <p className="mt-1 font-mono text-[11px] text-amber-300">
              Illustrative Reference Architecture (Production Gerber / Altium Source Files Not Bundled)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLayers(DEFAULT_LAYERS)}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#263544] bg-[#0B0F14] px-2.5 font-mono text-[11px] text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Layer Toggles */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'solderMask', label: 'Solder Mask' },
              { key: 'topCopper', label: 'Top Copper (L1)' },
              { key: 'bottomCopper', label: 'Bottom Copper (L2)' },
              { key: 'silkscreen', label: 'Silkscreen' },
              { key: 'schematic', label: 'Schematic Netlist' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => toggleLayer(item.key)}
              aria-pressed={layers[item.key]}
              className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                layers[item.key]
                  ? 'border-[#00D1FF]/60 bg-[#00D1FF]/15 text-[#00D1FF]'
                  : 'border-[#263544] bg-[#0B0F14] text-[#94A3B8]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Interactive SVG PCB Board */}
        <div className="overflow-hidden rounded-lg border border-[#263544] bg-[#080C12] p-3">
          <svg
            viewBox="0 0 480 210"
            className="w-full h-auto"
            role="img"
            aria-label="Illustrative 2-layer PCB viewer with toggleable copper, solder mask, silkscreen, and schematic netlist layers"
          >
            {/* Board Substrate / Solder Mask */}
            <rect
              x="24"
              y="18"
              width="432"
              height="174"
              rx="10"
              fill={layers.solderMask ? '#0D1E22' : '#1A2029'}
              stroke="#263544"
              strokeWidth="1.5"
            />

            {/* Bottom Copper Pour / Ground Return (L2) */}
            {layers.bottomCopper && (
              <g stroke="#627BFF" strokeOpacity="0.45" strokeWidth="2.2" fill="none">
                <path d="M 88 152 H 214 V 134" />
                <path d="M 380 152 H 268 V 134" />
                <circle cx="88" cy="152" r="4" fill="#627BFF" />
                <circle cx="380" cy="152" r="4" fill="#627BFF" />
              </g>
            )}

            {/* Top Copper Signal Traces (L1) */}
            {layers.topCopper && (
              <g stroke="#00D1FF" strokeWidth="2" fill="none">
                <path d="M 134 94 H 196" />
                <path d="M 134 114 H 196" />
                <path d="M 284 104 H 348" />
                <circle cx="164" cy="94" r="3" fill="#0B0F14" stroke="#00D1FF" strokeWidth="1.2" />
                <circle cx="164" cy="114" r="3" fill="#0B0F14" stroke="#00D1FF" strokeWidth="1.2" />
              </g>
            )}

            {/* Schematic Netlist Overlay */}
            {layers.schematic && (
              <g fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#34D399">
                <text x="165" y="88" textAnchor="middle">I2C_SDA</text>
                <text x="165" y="128" textAnchor="middle">I2C_SCL</text>
                <text x="316" y="96" textAnchor="middle">3V3 / UART</text>
              </g>
            )}

            {/* Clickable Components */}
            <g
              onClick={() => setSelectedRefDes('U2')}
              className="cursor-pointer"
            >
              <rect
                x="62"
                y="76"
                width="72"
                height="56"
                rx="4"
                fill="#151E28"
                stroke={selectedRefDes === 'U2' ? '#00D1FF' : '#94A3B8'}
                strokeWidth={selectedRefDes === 'U2' ? 1.8 : 1}
              />
              {layers.silkscreen && (
                <>
                  <text x="98" y="102" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="600">U2</text>
                  <text x="98" y="116" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8">BME680</text>
                </>
              )}
            </g>

            <g
              onClick={() => setSelectedRefDes('U1')}
              className="cursor-pointer"
            >
              <rect
                x="196"
                y="62"
                width="88"
                height="84"
                rx="5"
                fill="#151E28"
                stroke={selectedRefDes === 'U1' ? '#00D1FF' : '#94A3B8'}
                strokeWidth={selectedRefDes === 'U1' ? 1.8 : 1}
              />
              {layers.silkscreen && (
                <>
                  <text x="240" y="99" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="600">U1</text>
                  <text x="240" y="115" textAnchor="middle" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="8.5">ESP32-S3</text>
                </>
              )}
            </g>

            <g
              onClick={() => setSelectedRefDes('J1')}
              className="cursor-pointer"
            >
              <rect
                x="348"
                y="78"
                width="70"
                height="52"
                rx="4"
                fill="#151E28"
                stroke={selectedRefDes === 'J1' ? '#00D1FF' : '#94A3B8'}
                strokeWidth={selectedRefDes === 'J1' ? 1.8 : 1}
              />
              {layers.silkscreen && (
                <>
                  <text x="383" y="102" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="600">J1</text>
                  <text x="383" y="116" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8">PWR/UART</text>
                </>
              )}
            </g>
          </svg>
        </div>

        {/* Component Selector Buttons (keyboard accessible) */}
        <div className="flex flex-wrap items-center gap-2">
          {(['U1', 'U2', 'J1'] as const).map((refDes) => (
            <button
              key={refDes}
              type="button"
              onClick={() => setSelectedRefDes(refDes)}
              aria-pressed={selectedRefDes === refDes}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs cursor-pointer ${
                selectedRefDes === refDes
                  ? 'border-[#00D1FF] bg-[#00D1FF]/15 text-[#00D1FF]'
                  : 'border-[#263544] bg-[#0B0F14] text-[#94A3B8]'
              }`}
            >
              Inspect {refDes}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-[#263544] bg-[#0B0F14] p-3.5 text-xs">
          <div className="font-mono text-[#F1F5F9]">{refDescriptions[selectedRefDes].title}</div>
          <p className="mt-1 text-[#94A3B8]">{refDescriptions[selectedRefDes].detail}</p>
        </div>
      </div>

      {/* Right: Idealized 3-Phase BLDC / PWM Motor Commutation Visualizer */}
      <div className="flex flex-col justify-between rounded-xl border border-[#263544] bg-[#10161D] p-5 lg:col-span-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
            6-Step BLDC Motor Commutation Model
          </h3>
          <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
            Educational Kinematic Simulation (Does Not Model Torque, BEMF, or Thermal Load)
          </p>
        </div>

        <div className="flex items-center justify-center rounded-lg border border-[#263544] bg-[#0B0F14] p-4">
          <svg
            viewBox="0 0 220 180"
            className="w-full max-w-[220px] h-auto"
            role="img"
            aria-label={`BLDC motor commutation step ${activePhase.step}, direction ${direction}`}
          >
            {/* Stator Ring */}
            <circle cx="110" cy="90" r="66" fill="none" stroke="#263544" strokeWidth="8" />
            {/* Phase A, B, C Stator Coils */}
            <circle cx="110" cy="24" r="10" fill={activePhase.a === '+V' ? '#00D1FF' : activePhase.a === 'GND' ? '#627BFF' : '#151E28'} stroke="#F1F5F9" strokeWidth="1" />
            <text x="110" y="10" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="9">A ({activePhase.a})</text>

            <circle cx="168" cy="124" r="10" fill={activePhase.b === '+V' ? '#00D1FF' : activePhase.b === 'GND' ? '#627BFF' : '#151E28'} stroke="#F1F5F9" strokeWidth="1" />
            <text x="190" y="148" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="9">B ({activePhase.b})</text>

            <circle cx="52" cy="124" r="10" fill={activePhase.c === '+V' ? '#00D1FF' : activePhase.c === 'GND' ? '#627BFF' : '#151E28'} stroke="#F1F5F9" strokeWidth="1" />
            <text x="30" y="148" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="9">C ({activePhase.c})</text>

            {/* Rotor Arrow */}
            <g transform={`translate(110, 90) rotate(${rotorAngle})`}>
              <circle cx="0" cy="0" r="30" fill="#151E28" stroke="#00D1FF" strokeWidth="1.5" />
              <line x1="0" y1="22" x2="0" y2="-22" stroke="#00D1FF" strokeWidth="3" strokeLinecap="round" />
              <polygon points="0,-27 -5,-17 5,-17" fill="#00D1FF" />
            </g>
          </svg>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMotorRunning((r) => !r)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#00D1FF] px-3 text-xs font-semibold text-[#0B0F14] hover:bg-[#38DCFF] cursor-pointer"
            >
              {motorRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDirection((d) => (d === 'CW' ? 'CCW' : 'CW'))}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#263544] bg-[#0B0F14] px-3 font-mono text-xs text-[#F1F5F9] hover:border-[#00D1FF]/50 cursor-pointer"
            >
              Dir: {direction}
            </button>
          </div>

          <div>
            <div className="flex justify-between font-mono text-xs">
              <label htmlFor="motor-duty" className="text-[#F1F5F9]">PWM Drive Duty</label>
              <span className="text-[#00D1FF] tabular-nums">{motorDuty}% · Step {activePhase.step}/6</span>
            </div>
            <input
              id="motor-duty"
              type="range"
              min={10}
              max={95}
              step={5}
              value={motorDuty}
              onChange={(e) => setMotorDuty(Number(e.target.value))}
              className="lab-slider mt-2 w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
