import { useMemo, useState } from 'react';
import { PID_PRESETS, simulatePidControl } from '../../utils/phase2Engines';

export function PidSimulator() {
  const initial = PID_PRESETS.tuned.params;
  const [kp, setKp] = useState(initial.kp);
  const [ki, setKi] = useState(initial.ki);
  const [kd, setKd] = useState(initial.kd);
  const [setpoint, setSetpoint] = useState(initial.setpoint);
  const [disturbance, setDisturbance] = useState(initial.disturbance);
  const durationSec = 6;

  const sim = useMemo(
    () =>
      simulatePidControl({
        kp,
        ki,
        kd,
        setpoint,
        disturbance,
        durationSec,
      }),
    [kp, ki, kd, setpoint, disturbance]
  );

  // Build SVG polylines for setpoint, plant response, and error
  const svgPaths = useMemo(() => {
    const w = 520;
    const h = 190;
    const padX = 36;
    const padY = 20;
    const plotW = w - padX - 14;
    const plotH = h - padY * 2;
    const maxVal = Math.max(1.8, setpoint * 1.5, sim.peakOutput * 1.08);
    const minVal = -0.35;

    const mapX = (idx: number) =>
      padX + (idx / Math.max(1, sim.samples.length - 1)) * plotW;
    const mapY = (val: number) => {
      const clamped = Math.max(minVal, Math.min(maxVal, val));
      const norm = (clamped - minVal) / (maxVal - minVal);
      return padY + plotH - norm * plotH;
    };

    const outputPts = sim.samples
      .map((s, i) => `${mapX(i).toFixed(1)},${mapY(s.output).toFixed(1)}`)
      .join(' ');
    const errorPts = sim.samples
      .map((s, i) => `${mapX(i).toFixed(1)},${mapY(s.error).toFixed(1)}`)
      .join(' ');
    const spY = mapY(setpoint);
    const zeroY = mapY(0);

    return { outputPts, errorPts, spY, zeroY, padX, plotW };
  }, [sim, setpoint]);

  const presetEntries = Object.entries(PID_PRESETS);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Closed-Loop PID Control System Simulator
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Tune proportional, integral, and derivative gains on a second-order electromechanical plant model with mid-run step disturbance injection and RK2 numerical integration.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {presetEntries.map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setKp(preset.params.kp);
                setKi(preset.params.ki);
                setKd(preset.params.kd);
                setSetpoint(preset.params.setpoint);
                setDisturbance(preset.params.disturbance);
              }}
              className="rounded-md border border-border-subtle bg-bg-secondary px-2.5 py-1 font-mono text-[11px] text-text-secondary hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[11px] text-text-secondary">Overshoot</div>
          <div className="mt-1 font-display text-lg font-semibold text-accent-primary tabular-nums">
            {sim.overshootPercent.toFixed(1)}%
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[11px] text-text-secondary">Settling Time (±2%)</div>
          <div className="mt-1 font-display text-lg font-semibold text-status-ok tabular-nums">
            {sim.settlingTimeSec !== null ? `${sim.settlingTimeSec.toFixed(2)} s` : 'Unsettled'}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[11px] text-text-secondary">Steady-State Error</div>
          <div className="mt-1 font-display text-lg font-semibold text-text-primary tabular-nums">
            {sim.steadyStateError.toFixed(3)}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[11px] text-text-secondary">Peak Output</div>
          <div className="mt-1 font-display text-lg font-semibold text-accent-secondary tabular-nums">
            {sim.peakOutput.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Live Step Response SVG Plot */}
        <div
          data-instrument-dark="true"
          className="rounded-xl border border-[#263544] bg-[#080D14] p-4 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#94A3B8]">
            <span>STEP RESPONSE · 2ND-ORDER PLANT ({durationSec}.0s HORIZON)</span>
            <span className="text-[#00D1FF]">Cyan: Output · Amber: Error</span>
          </div>

          <svg
            viewBox="0 0 520 190"
            className="mt-3 h-auto w-full"
            role="img"
            aria-label={`PID step response plot with Kp=${kp}, Ki=${ki}, Kd=${kd}`}
          >
            {/* Zero baseline */}
            <line
              x1={svgPaths.padX}
              y1={svgPaths.zeroY}
              x2={svgPaths.padX + svgPaths.plotW}
              y2={svgPaths.zeroY}
              stroke="#334155"
              strokeWidth="1"
            />
            {/* Target Setpoint dashed line */}
            <line
              x1={svgPaths.padX}
              y1={svgPaths.spY}
              x2={svgPaths.padX + svgPaths.plotW}
              y2={svgPaths.spY}
              stroke="#34D399"
              strokeDasharray="5 4"
              strokeWidth="1.4"
            />
            <text
              x="6"
              y={svgPaths.spY + 3}
              fill="#34D399"
              fontFamily="JetBrains Mono, monospace"
              fontSize="8.5"
            >
              SP
            </text>
            <text
              x="6"
              y={svgPaths.zeroY + 3}
              fill="#94A3B8"
              fontFamily="JetBrains Mono, monospace"
              fontSize="8.5"
            >
              0.0
            </text>

            {/* Error curve */}
            <polyline
              fill="none"
              stroke="#F59E0B"
              strokeOpacity="0.65"
              strokeWidth="1.5"
              points={svgPaths.errorPts}
            />
            {/* Process output curve */}
            <polyline
              fill="none"
              stroke="#00D1FF"
              strokeWidth="2.4"
              points={svgPaths.outputPts}
            />
          </svg>
          <p className="mt-2 font-mono text-[10px] text-[#94A3B8]">{sim.modelNote}</p>
        </div>

        {/* Gain & Plant Controls */}
        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4 lg:col-span-5 space-y-3.5">
          {[
            { id: 'pid-kp', label: 'Proportional Gain (Kp)', value: kp, set: setKp, min: 0, max: 50, step: 0.5 },
            { id: 'pid-ki', label: 'Integral Gain (Ki)', value: ki, set: setKi, min: 0, max: 35, step: 0.2 },
            { id: 'pid-kd', label: 'Derivative Gain (Kd)', value: kd, set: setKd, min: 0, max: 12, step: 0.1 },
            { id: 'pid-sp', label: 'Target Setpoint', value: setpoint, set: setSetpoint, min: 0.4, max: 2.0, step: 0.1 },
            { id: 'pid-dist', label: 'Load Disturbance (at t=3.0s)', value: disturbance, set: setDisturbance, min: -1.0, max: 1.0, step: 0.05 },
          ].map((ctrl) => (
            <div key={ctrl.id}>
              <div className="flex justify-between font-mono text-xs">
                <label htmlFor={ctrl.id} className="text-text-primary">
                  {ctrl.label}
                </label>
                <span className="text-accent-primary tabular-nums">{ctrl.value.toFixed(2)}</span>
              </div>
              <input
                id={ctrl.id}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.value}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="lab-slider mt-1.5 w-full"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PidSimulator;
