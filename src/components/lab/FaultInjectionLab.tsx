import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  StepForward,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  FAULT_SCENARIOS,
  createNominalFaultState,
  injectSystemFault,
  stepFaultRecovery,
  type FaultInjectionState,
  type FaultSubsystemId,
  type FaultTypeId,
  type SystemHealthStatus,
} from '../../utils/phase2Engines';

function statusMeta(status: SystemHealthStatus): {
  label: string;
  colorClass: string;
  borderClass: string;
  strokeHex: string;
  Icon: typeof CheckCircle2;
} {
  switch (status) {
    case 'OPERATIONAL':
      return {
        label: 'OPERATIONAL',
        colorClass: 'text-emerald-400',
        borderClass: 'border-emerald-500/40 bg-emerald-500/10',
        strokeHex: '#34D399',
        Icon: CheckCircle2,
      };
    case 'DEGRADED':
      return {
        label: 'DEGRADED',
        colorClass: 'text-amber-300',
        borderClass: 'border-amber-400/45 bg-amber-500/10',
        strokeHex: '#F59E0B',
        Icon: AlertTriangle,
      };
    case 'RECOVERY':
      return {
        label: 'RECOVERY',
        colorClass: 'text-[#00D1FF]',
        borderClass: 'border-[#00D1FF]/45 bg-[#00D1FF]/10',
        strokeHex: '#00D1FF',
        Icon: RefreshCw,
      };
    case 'SAFE STATE':
      return {
        label: 'SAFE STATE',
        colorClass: 'text-amber-200',
        borderClass: 'border-amber-400/50 bg-amber-500/15',
        strokeHex: '#F59E0B',
        Icon: ShieldCheck,
      };
    case 'FAULT':
    default:
      return {
        label: 'FAULT',
        colorClass: 'text-rose-400',
        borderClass: 'border-rose-500/50 bg-rose-500/12',
        strokeHex: '#EF4444',
        Icon: ShieldAlert,
      };
  }
}

const SUBSYSTEM_LABEL: Record<FaultSubsystemId, string> = {
  mcu: 'ESP32-S3 MCU',
  'i2c-sensor': 'I2C / BME680',
  'spi-bus': 'SPI Bus',
  'ble-radio': 'BLE / NimBLE',
  power: '3.3V Power / BOD',
  watchdog: 'Watchdog Timer',
  actuator: 'PWM Actuator',
  diagnostics: 'Diagnostics',
};

export function FaultInjectionLab() {
  const [selectedFaultId, setSelectedFaultId] = useState<FaultTypeId>('i2c-nack');
  const [simState, setSimState] = useState<FaultInjectionState>(() => createNominalFaultState());
  const [autoRecover, setAutoRecover] = useState(false);

  const selectedScenario =
    FAULT_SCENARIOS.find((f) => f.id === selectedFaultId) ?? FAULT_SCENARIOS[0];
  const activeScenario = simState.activeFaultId
    ? FAULT_SCENARIOS.find((f) => f.id === simState.activeFaultId) ?? null
    : null;
  const displayedScenario = activeScenario ?? selectedScenario;
  const expectedOutcome =
    displayedScenario.steps[displayedScenario.steps.length - 1]?.systemStatus ?? 'OPERATIONAL';

  useEffect(() => {
    if (!autoRecover) {
      return;
    }
    if (!simState.activeFaultId || simState.completed) {
      setAutoRecover(false);
      return;
    }
    const timer = window.setInterval(() => {
      setSimState((prev) => {
        if (!prev.activeFaultId || prev.completed) {
          return prev;
        }
        return stepFaultRecovery(prev);
      });
    }, 1050);
    return () => window.clearInterval(timer);
  }, [autoRecover, simState.activeFaultId, simState.completed]);

  const handleInject = () => {
    setAutoRecover(false);
    setSimState((prev) => injectSystemFault(prev, selectedFaultId));
  };

  const handleStepRecovery = () => {
    setSimState((prev) => stepFaultRecovery(prev));
  };

  const handleReset = () => {
    setAutoRecover(false);
    setSimState(createNominalFaultState());
  };

  const handleClearLog = () => {
    setSimState((prev) => ({ ...prev, logs: [] }));
  };

  const badge = statusMeta(simState.systemStatus);
  const StatusIcon = badge.Icon;

  const isFaulted = (subsystem: FaultSubsystemId) =>
    simState.affectedSubsystem === subsystem && simState.systemStatus !== 'OPERATIONAL';

  const isLinkInterrupted = (linkId: string) => simState.interruptedLink === linkId;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Embedded System Fault-Injection &amp; Recovery Laboratory
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Inject deterministic hardware, bus, power, and firmware faults into a modeled ESP32-S3 embedded architecture and observe watchdog, CRC/ACK retry, brownout, and safe-state recovery behavior.
          </p>
        </div>

        <div
          data-testid="fault-status-badge"
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${badge.borderClass} ${badge.colorClass}`}
        >
          <StatusIcon className="h-4 w-4" aria-hidden="true" />
          <span>STATUS: {badge.label}</span>
        </div>
      </div>

      {/* Fault Scenario Selector Grid (All 8 Faults) */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {FAULT_SCENARIOS.map((fault) => {
          const isChosen = selectedFaultId === fault.id;
          const isActiveFault = simState.activeFaultId === fault.id;
          return (
            <button
              key={fault.id}
              type="button"
              onClick={() => setSelectedFaultId(fault.id)}
              aria-pressed={isChosen}
              className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                isChosen
                  ? 'border-accent-primary bg-surface-card'
                  : 'border-border-subtle bg-bg-secondary/70 hover:border-border-subtle/90'
              }`}
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                <span className="text-accent-primary">{SUBSYSTEM_LABEL[fault.subsystem]}</span>
                {isActiveFault && <span className="text-rose-400">ACTIVE</span>}
              </div>
              <div className="mt-1 font-display text-xs font-semibold text-text-primary">
                {fault.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Action Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-secondary p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleInject}
            data-testid="inject-fault-btn"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 text-xs font-semibold text-white hover:bg-rose-400 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inject: {selectedScenario.label}</span>
          </button>

          <button
            type="button"
            onClick={handleStepRecovery}
            disabled={!simState.activeFaultId || simState.completed}
            data-testid="step-recovery-btn"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent-primary/50 bg-accent-primary/15 px-3 font-mono text-xs text-accent-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step Recovery</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRecover((p) => !p)}
            disabled={!simState.activeFaultId || simState.completed}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-primary px-3 font-mono text-xs text-text-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            {autoRecover ? (
              <>
                <Pause className="h-3.5 w-3.5 text-status-dev" aria-hidden="true" />
                <span>Pause Auto</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />
                <span>Auto-Recover</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearLog}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-primary px-3 font-mono text-xs text-text-secondary hover:text-text-primary cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Log</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            data-testid="reset-fault-btn"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-primary px-3 font-mono text-xs text-text-primary hover:border-accent-primary/50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset System</span>
          </button>
        </div>
      </div>

      {/* Main Split: Live Architecture Fault Diagram + Firmware Log Console */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          data-instrument-dark="true"
          className="rounded-xl border border-[#263544] bg-[#080D14] p-4 lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-[#263544] pb-2.5 font-mono text-[11px]">
            <span className="text-[#94A3B8]">
              SYSTEM ARCHITECTURE MONITOR · FAULT PROPAGATION
            </span>
            <span className="text-[#00D1FF] tabular-nums">
              {activeScenario
                ? `Stage ${simState.stepIndex + 1} / ${activeScenario.steps.length}: ${
                    activeScenario.steps[simState.stepIndex]?.phaseLabel ?? ''
                  }`
                : 'Nominal Standby'}
            </span>
          </div>

          <svg
            viewBox="0 0 540 248"
            className="mt-3 h-auto w-full"
            role="img"
            aria-label={`Embedded fault-injection architecture diagram in ${simState.systemStatus} state`}
          >
            {/* Bus Connections */}
            <line
              x1="138"
              y1="62"
              x2="215"
              y2="108"
              stroke={isFaulted('i2c-sensor') || isLinkInterrupted('mcu-i2c') ? '#EF4444' : '#34D399'}
              strokeWidth="2.2"
              strokeDasharray={isLinkInterrupted('mcu-i2c') ? '4 4' : undefined}
            />
            <line
              x1="138"
              y1="184"
              x2="215"
              y2="142"
              stroke={isFaulted('spi-bus') || isLinkInterrupted('mcu-spi') ? '#EF4444' : '#00D1FF'}
              strokeWidth="2.2"
              strokeDasharray={isLinkInterrupted('mcu-spi') ? '4 4' : undefined}
            />
            <line
              x1="325"
              y1="108"
              x2="402"
              y2="62"
              stroke={isFaulted('ble-radio') || isLinkInterrupted('mcu-ble') ? '#EF4444' : '#627BFF'}
              strokeWidth="2.2"
              strokeDasharray={isLinkInterrupted('mcu-ble') ? '4 4' : undefined}
            />
            <line
              x1="325"
              y1="142"
              x2="402"
              y2="184"
              stroke={isFaulted('actuator') || isLinkInterrupted('mcu-actuator') ? '#EF4444' : '#34D399'}
              strokeWidth="2.2"
              strokeDasharray={isLinkInterrupted('mcu-actuator') ? '4 4' : undefined}
            />
            <line
              x1="270"
              y1="44"
              x2="270"
              y2="86"
              stroke={isFaulted('power') || isLinkInterrupted('mcu-power') ? '#EF4444' : '#F59E0B'}
              strokeWidth="2.2"
              strokeDasharray={isLinkInterrupted('mcu-power') ? '4 4' : undefined}
            />

            {/* Power Rail Node */}
            <rect
              x="212"
              y="10"
              width="116"
              height="34"
              rx="6"
              fill={isFaulted('power') ? '#3B1218' : '#111A26'}
              stroke={isFaulted('power') ? '#EF4444' : '#F59E0B'}
              strokeWidth="1.5"
            />
            <text x="270" y="31" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
              3.3V BOD / LDO
            </text>

            {/* Central MCU + Watchdog */}
            <rect
              x="212"
              y="86"
              width="116"
              height="78"
              rx="8"
              fill={isFaulted('watchdog') || isFaulted('mcu') ? '#3B1218' : '#122030'}
              stroke={badge.strokeHex}
              strokeWidth="2.2"
            />
            <text x="270" y="114" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700">
              ESP32-S3
            </text>
            <text x="270" y="131" textAnchor="middle" fill={badge.strokeHex} fontFamily="JetBrains Mono, monospace" fontSize="9">
              {simState.systemStatus}
            </text>
            <text x="270" y="148" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8">
              WDT · FSM · CRC
            </text>

            {/* I2C / Sensor Node */}
            <rect
              x="22"
              y="34"
              width="116"
              height="56"
              rx="6"
              fill={isFaulted('i2c-sensor') ? '#3B1218' : '#111A26'}
              stroke={isFaulted('i2c-sensor') ? '#EF4444' : '#34D399'}
              strokeWidth="1.5"
            />
            <text x="80" y="59" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="10">
              I2C Sensors
            </text>
            <text x="80" y="75" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
              BME680 0x76
            </text>

            {/* SPI / Display Node */}
            <rect
              x="22"
              y="156"
              width="116"
              height="56"
              rx="6"
              fill={isFaulted('spi-bus') ? '#3B1218' : '#111A26'}
              stroke={isFaulted('spi-bus') ? '#EF4444' : '#00D1FF'}
              strokeWidth="1.5"
            />
            <text x="80" y="181" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="10">
              SPI Peripheral
            </text>
            <text x="80" y="197" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
              OLED / Flash
            </text>

            {/* BLE / Packet Node */}
            <rect
              x="402"
              y="34"
              width="116"
              height="56"
              rx="6"
              fill={isFaulted('ble-radio') ? '#3B1218' : '#111A26'}
              stroke={isFaulted('ble-radio') ? '#EF4444' : '#627BFF'}
              strokeWidth="1.5"
            />
            <text x="460" y="59" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="10">
              BLE / GATT
            </text>
            <text x="460" y="75" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
              NimBLE 62B CRC
            </text>

            {/* Actuator / Safe Shutdown Node */}
            <rect
              x="402"
              y="156"
              width="116"
              height="56"
              rx="6"
              fill={isFaulted('actuator') ? '#3B1218' : '#111A26'}
              stroke={isFaulted('actuator') ? '#EF4444' : '#34D399'}
              strokeWidth="1.5"
            />
            <text x="460" y="181" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="10">
              PWM Actuator
            </text>
            <text x="460" y="197" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
              Safe Cutoff Rail
            </text>
          </svg>

          {/* Selected Fault Engineering Spec */}
          <div className="mt-3 rounded-lg border border-[#263544] bg-[#0D1622] p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="text-[#00D1FF]">
                {activeScenario ? `Active Fault: ${activeScenario.label}` : `Selected Scenario: ${selectedScenario.label}`}
              </span>
              <span className="text-[#94A3B8]">
                Target End State: {expectedOutcome}
              </span>
            </div>
            <p className="mt-1.5 text-[#CBD5E1]">{displayedScenario.summary}</p>
            <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#34D399]">
              Firmware Behavior: {displayedScenario.engineeringExplanation}
            </p>
          </div>
        </div>

        {/* Right: Chronological Simulated Firmware Logs */}
        <div
          data-instrument-dark="true"
          className="flex flex-col rounded-xl border border-[#263544] bg-[#060B12] p-4 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-[#263544] pb-2.5 font-mono text-[11px]">
            <span className="text-[#F1F5F9]">SIMULATED FIRMWARE LOG</span>
            <span className="text-[#94A3B8] tabular-nums">
              {simState.logs.length} entries
            </span>
          </div>

          <div
            data-testid="fault-log-output"
            className="mt-3 flex-1 space-y-2 overflow-y-auto max-h-[300px] pr-1 font-mono text-[11px] leading-relaxed"
          >
            {simState.logs.length === 0 ? (
              <p className="text-[#64748B]">Log cleared. Inject a fault scenario to observe firmware recovery.</p>
            ) : (
              simState.logs.map((entry, idx) => {
                const levelColor =
                  entry.level === 'ERROR'
                    ? 'text-rose-400'
                    : entry.level === 'WARN'
                      ? 'text-amber-300'
                      : entry.level === 'STATE'
                        ? 'text-[#34D399]'
                        : 'text-[#00D1FF]';
                return (
                  <div
                    key={`${entry.level}-${idx}`}
                    className="rounded border border-[#1E2B3B] bg-[#0B121C] px-2.5 py-1.5"
                  >
                    <div className={`text-[10px] font-semibold ${levelColor}`}>
                      {entry.level}
                    </div>
                    <div className="mt-0.5 text-[#CBD5E1]">{entry.text}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FaultInjectionLab;
