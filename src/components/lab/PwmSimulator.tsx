import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { calculatePwmMetrics } from '../../utils/engineeringSim';

const DEFAULT_FREQ = 1000;
const DEFAULT_DUTY = 45;
const DEFAULT_VCC = 3.3;
const DEFAULT_CYCLES = 3;

export function PwmSimulator() {
  const [frequencyHz, setFrequencyHz] = useState(DEFAULT_FREQ);
  const [dutyPercent, setDutyPercent] = useState(DEFAULT_DUTY);
  const [supplyVoltage, setSupplyVoltage] = useState(DEFAULT_VCC);
  const [cyclesVisible, setCyclesVisible] = useState(DEFAULT_CYCLES);

  const metrics = useMemo(
    () => calculatePwmMetrics({ frequencyHz, dutyPercent, supplyVoltage }),
    [frequencyHz, dutyPercent, supplyVoltage]
  );

  const waveformPath = useMemo(() => {
    const startX = 48;
    const width = 520;
    const highY = 42;
    const lowY = 148;
    const cycleWidth = width / cyclesVisible;
    const highWidth = cycleWidth * metrics.dutyFraction;

    if (metrics.dutyFraction <= 0) {
      return `M ${startX} ${lowY} H ${startX + width}`;
    }
    if (metrics.dutyFraction >= 1) {
      return `M ${startX} ${highY} H ${startX + width}`;
    }

    const parts: string[] = [`M ${startX} ${lowY}`];
    for (let i = 0; i < cyclesVisible; i++) {
      const x0 = startX + i * cycleWidth;
      const xFall = x0 + highWidth;
      const xNext = x0 + cycleWidth;
      parts.push(`V ${highY} H ${xFall.toFixed(2)} V ${lowY} H ${xNext.toFixed(2)}`);
    }
    return parts.join(' ');
  }, [cyclesVisible, metrics.dutyFraction]);

  const avgLineY = 148 - metrics.dutyFraction * (148 - 42);

  const handleReset = () => {
    setFrequencyHz(DEFAULT_FREQ);
    setDutyPercent(DEFAULT_DUTY);
    setSupplyVoltage(DEFAULT_VCC);
    setCyclesVisible(DEFAULT_CYCLES);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#F1F5F9]">
            PWM Signal Generator &amp; Oscilloscope
          </h3>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Adjust frequency, duty cycle, and logic supply rail to inspect real-time pulse timing and average DC voltage.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#94A3B8]">
            Idealized Simulation
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#263544] bg-[#10161D] px-3 font-mono text-xs text-[#F1F5F9] transition-colors hover:border-[#00D1FF]/50 hover:text-[#00D1FF] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Oscilloscope Waveform Display */}
        <div className="lg:col-span-7 space-y-4">
          <div className="overflow-hidden rounded-xl border border-[#263544] bg-[#0B0F14] p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[#94A3B8]">
              <span>CH1: PWM_OUT ({supplyVoltage.toFixed(1)}V CMOS)</span>
              <span>
                Time-base: {cyclesVisible} cycles ({((metrics.periodUs * cyclesVisible) / 1000).toFixed(2)} ms span)
              </span>
            </div>

            <svg
              viewBox="0 0 600 185"
              className="w-full h-auto"
              role="img"
              aria-label={`PWM square wave at ${frequencyHz} Hz and ${dutyPercent} percent duty cycle with ${metrics.averageVoltage.toFixed(2)} volts average`}
            >
              {/* Oscilloscope Graticule */}
              <g stroke="rgba(38,53,68,0.65)" strokeWidth="0.8">
                {[42, 77, 113, 148].map((y) => (
                  <line key={y} x1="48" y1={y} x2="568" y2={y} />
                ))}
                {[48, 134, 221, 308, 394, 481, 568].map((x) => (
                  <line key={x} x1={x} y1="24" x2={x} y2="164" />
                ))}
              </g>

              {/* Y-Axis Voltage Labels */}
              <text x="40" y="45" textAnchor="end" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="9">
                {supplyVoltage.toFixed(1)}V
              </text>
              <text x="40" y="151" textAnchor="end" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="9">
                0.0V
              </text>

              {/* Average Voltage Dashed Line */}
              <line
                x1="48"
                y1={avgLineY}
                x2="568"
                y2={avgLineY}
                stroke="#34D399"
                strokeWidth="1.2"
                strokeDasharray="5 4"
              />
              <text
                x="568"
                y={Math.max(34, avgLineY - 6)}
                textAnchor="end"
                fill="#34D399"
                fontFamily="JetBrains Mono, monospace"
                fontSize="8.5"
              >
                V_avg = {metrics.averageVoltage.toFixed(2)}V
              </text>

              {/* Square Wave Trace */}
              <path
                d={waveformPath}
                fill="none"
                stroke="#00D1FF"
                strokeWidth="2.2"
                strokeLinejoin="miter"
              />

              {/* X-axis Legend */}
              <text x="48" y="176" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
                t = 0
              </text>
              <text x="308" y="176" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
                T = {metrics.periodUs >= 1000 ? `${(metrics.periodUs / 1000).toFixed(2)} ms` : `${metrics.periodUs.toFixed(1)} µs`}
              </text>
              <text x="568" y="176" textAnchor="end" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
                Duty: {dutyPercent}%
              </text>
            </svg>
          </div>

          {/* Derived Measurements Strip */}
          <div
            data-testid="pwm-readouts"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            <div className="rounded-lg border border-[#263544] bg-[#10161D] p-3.5">
              <div className="font-mono text-[11px] text-[#94A3B8]">Period (1/f)</div>
              <div className="mt-1 font-display text-base font-semibold text-[#F1F5F9] tabular-nums">
                {metrics.periodUs >= 1000
                  ? `${(metrics.periodUs / 1000).toFixed(2)} ms`
                  : `${metrics.periodUs.toFixed(1)} µs`}
              </div>
            </div>
            <div className="rounded-lg border border-[#263544] bg-[#10161D] p-3.5">
              <div className="font-mono text-[11px] text-[#94A3B8]">High Time</div>
              <div className="mt-1 font-display text-base font-semibold text-[#00D1FF] tabular-nums">
                {metrics.highTimeUs >= 1000
                  ? `${(metrics.highTimeUs / 1000).toFixed(2)} ms`
                  : `${metrics.highTimeUs.toFixed(1)} µs`}
              </div>
            </div>
            <div className="rounded-lg border border-[#263544] bg-[#10161D] p-3.5">
              <div className="font-mono text-[11px] text-[#94A3B8]">Low Time</div>
              <div className="mt-1 font-display text-base font-semibold text-[#F1F5F9] tabular-nums">
                {metrics.lowTimeUs >= 1000
                  ? `${(metrics.lowTimeUs / 1000).toFixed(2)} ms`
                  : `${metrics.lowTimeUs.toFixed(1)} µs`}
              </div>
            </div>
            <div className="rounded-lg border border-[#263544] bg-[#10161D] p-3.5">
              <div className="font-mono text-[11px] text-[#94A3B8]">Average Voltage</div>
              <div className="mt-1 font-display text-base font-semibold text-[#34D399] tabular-nums">
                {metrics.averageVoltage.toFixed(2)} V
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Instrument Controls */}
        <div className="flex flex-col justify-between rounded-xl border border-[#263544] bg-[#10161D] p-5 lg:col-span-5">
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pwm-frequency" className="font-mono text-[#F1F5F9]">
                  Frequency
                </label>
                <span className="font-mono text-[#00D1FF] tabular-nums">
                  {frequencyHz >= 1000
                    ? `${(frequencyHz / 1000).toFixed(1)} kHz`
                    : `${frequencyHz} Hz`}
                </span>
              </div>
              <input
                id="pwm-frequency"
                type="range"
                min={100}
                max={20000}
                step={100}
                value={frequencyHz}
                onChange={(e) => setFrequencyHz(Number(e.target.value))}
                className="lab-slider mt-2.5 w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pwm-duty" className="font-mono text-[#F1F5F9]">
                  Duty Cycle
                </label>
                <span className="font-mono text-[#00D1FF] tabular-nums">{dutyPercent}%</span>
              </div>
              <input
                id="pwm-duty"
                type="range"
                min={5}
                max={95}
                step={5}
                value={dutyPercent}
                onChange={(e) => setDutyPercent(Number(e.target.value))}
                className="lab-slider mt-2.5 w-full"
              />
            </div>

            <div>
              <span className="block font-mono text-xs text-[#F1F5F9]">
                Logic Supply Rail (V_cc)
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[3.3, 5.0, 12.0].map((rail) => (
                  <button
                    key={rail}
                    type="button"
                    onClick={() => setSupplyVoltage(rail)}
                    aria-pressed={supplyVoltage === rail}
                    className={`h-9 rounded-lg border font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                      supplyVoltage === rail
                        ? 'border-[#00D1FF] bg-[#00D1FF]/15 text-[#00D1FF]'
                        : 'border-[#263544] bg-[#0B0F14] text-[#94A3B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    {rail.toFixed(1)}V
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pwm-timebase" className="font-mono text-[#F1F5F9]">
                  Horizontal Time-Base (Cycles Shown)
                </label>
                <span className="font-mono text-[#94A3B8] tabular-nums">{cyclesVisible}T</span>
              </div>
              <input
                id="pwm-timebase"
                type="range"
                min={1}
                max={6}
                step={1}
                value={cyclesVisible}
                onChange={(e) => setCyclesVisible(Number(e.target.value))}
                className="lab-slider mt-2.5 w-full"
              />
            </div>
          </div>

          <div className="mt-6 border-t border-[#263544] pt-4 text-xs leading-relaxed text-[#94A3B8]">
            <p className="font-mono text-[11px] text-[#F1F5F9]">
              LED Dimming &amp; Motor Control Context
            </p>
            <p className="mt-1">
              Higher duty cycles raise average delivered voltage ({metrics.averageVoltage.toFixed(2)}V),
              increasing perceived LED brightness (typically ≥200 Hz to avoid flicker) and DC/BLDC
              motor drive effort (typically 10–20 kHz to stay above audible coil whine).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
