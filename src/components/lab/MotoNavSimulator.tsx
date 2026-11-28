import { useState } from 'react';
import { ArrowRight, ArrowUp, CheckCircle2, CornerUpLeft, CornerUpRight, RotateCcw, Smartphone, WifiOff } from 'lucide-react';
import { MOTONAV_DEMO_MANEUVERS } from '../../utils/engineeringSim';

interface MotoNavSimulatorProps {
  onOpenCaseStudy?: () => void;
}

export function MotoNavSimulator({ onOpenCaseStudy }: MotoNavSimulatorProps) {
  const [phoneConnected, setPhoneConnected] = useState(false);
  const [routeTransferred, setRouteTransferred] = useState(false);
  const [maneuverIndex, setManeuverIndex] = useState(0);
  const [logs, setLogs] = useState<string[]>([
    '[BLE] ESP32-S3 NimBLE advertising active — waiting for Android client.',
  ]);

  const appendLog = (entry: string) => {
    setLogs((prev) => [...prev.slice(-4), entry]);
  };

  const handleTogglePhone = () => {
    if (!phoneConnected) {
      setPhoneConnected(true);
      appendLog('[BLE] Android client connected to MotoNav GATT server.');
    } else {
      setPhoneConnected(false);
      if (routeTransferred) {
        appendLog('[BLE] Phone disconnected — local GNSS standalone navigation active.');
      } else {
        appendLog('[BLE] Phone disconnected before route transfer. Resuming advertising.');
      }
    }
  };

  const handleTransferRoute = () => {
    if (!phoneConnected) {
      return;
    }
    setRouteTransferred(true);
    setManeuverIndex(0);
    appendLog('[GATT] RX segmented route: 62 bytes · 4 GPS pts · 3 maneuvers · CRC OK · ACK sent.');
  };

  const handleNextWaypoint = () => {
    if (!routeTransferred) {
      return;
    }
    const next = Math.min(MOTONAV_DEMO_MANEUVERS.length - 1, maneuverIndex + 1);
    setManeuverIndex(next);
    appendLog(`[GNSS] Local tracker advanced → ${MOTONAV_DEMO_MANEUVERS[next].instruction}`);
  };

  const handleReset = () => {
    setPhoneConnected(false);
    setRouteTransferred(false);
    setManeuverIndex(0);
    setLogs(['[BLE] ESP32-S3 NimBLE advertising active — waiting for Android client.']);
  };

  const activeManeuver = MOTONAV_DEMO_MANEUVERS[maneuverIndex];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#F1F5F9]">
            MotoNav Flagship Interactive Simulation
          </h3>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Simulate the verified ESP32-S3 NimBLE 62-byte route transfer (4 GPS points, 3 maneuvers), disconnect the phone, and continue local GNSS guidance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onOpenCaseStudy && (
            <button
              type="button"
              onClick={onOpenCaseStudy}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#00D1FF]/40 bg-[#00D1FF]/10 px-3 font-mono text-xs text-[#00D1FF] hover:bg-[#00D1FF] hover:text-[#0B0F14] transition-colors cursor-pointer"
            >
              <span>Full MotoNav Case Study</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#263544] bg-[#10161D] px-3 font-mono text-xs text-[#F1F5F9] hover:border-[#00D1FF]/50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Smartphone BLE Controller */}
        <div className="flex flex-col justify-between rounded-xl border border-[#263544] bg-[#10161D] p-5 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#00D1FF]">1. Android BLE Client</span>
              <span className="font-mono text-xs text-[#94A3B8]">
                {phoneConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleTogglePhone}
                className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  phoneConnected
                    ? 'border-amber-400/50 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20'
                    : 'border-[#00D1FF] bg-[#00D1FF] text-[#0B0F14] hover:bg-[#38DCFF]'
                }`}
              >
                {phoneConnected ? (
                  <>
                    <WifiOff className="h-4 w-4" aria-hidden="true" />
                    <span>Disconnect Smartphone (Test Standalone)</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span>Connect Smartphone over BLE/GATT</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleTransferRoute}
                disabled={!phoneConnected}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#263544] bg-[#151E28] text-xs font-medium text-[#F1F5F9] transition-colors enabled:hover:border-[#00D1FF]/50 enabled:hover:text-[#00D1FF] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Transfer Verified 62-Byte Route (CRC + ACK)</span>
              </button>

              <button
                type="button"
                onClick={handleNextWaypoint}
                disabled={!routeTransferred || maneuverIndex >= MOTONAV_DEMO_MANEUVERS.length - 1}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#263544] bg-[#0B0F14] text-xs font-medium text-[#F1F5F9] transition-colors enabled:hover:border-[#34D399]/60 enabled:hover:text-[#34D399] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Advance Local GNSS Waypoint</span>
              </button>
            </div>
          </div>

          {/* Protocol Log Console */}
          <div className="mt-5 rounded-lg border border-[#263544] bg-[#0B0F14] p-3 font-mono text-[11px] leading-relaxed text-[#94A3B8]">
            <div className="mb-1.5 text-[#00D1FF]">Firmware Event Trace (Simulated)</div>
            <div className="space-y-1">
              {logs.map((entry, idx) => (
                <div key={`${entry}-${idx}`} className="break-words">
                  {entry}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Standalone Handlebar Display + Payload Breakdown */}
        <div className="flex flex-col justify-between rounded-xl border border-[#263544] bg-[#0B0F14] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263544] pb-3 font-mono text-xs">
            <span className="text-[#F1F5F9]">ESP32-S3 Handlebar Unit</span>
            <span
              data-testid="motonav-status"
              className={
                routeTransferred && !phoneConnected
                  ? 'text-[#34D399]'
                  : routeTransferred
                  ? 'text-[#00D1FF]'
                  : 'text-[#94A3B8]'
              }
            >
              {routeTransferred && !phoneConnected
                ? 'Standalone Local GNSS Active (Phone Offline)'
                : routeTransferred
                ? 'Route Stored · BLE Linked'
                : 'Awaiting Route Sync'}
            </span>
          </div>

          <div className="my-6 flex flex-col items-center justify-center text-center">
            {!routeTransferred ? (
              <div className="space-y-2 py-6">
                <p className="font-display text-lg font-semibold text-[#F1F5F9]">
                  No Local Route Stored
                </p>
                <p className="max-w-md text-xs text-[#94A3B8]">
                  Connect the simulated Android client and transfer the 62-byte route payload to initialize standalone GNSS maneuver tracking.
                </p>
              </div>
            ) : (
              <div className="space-y-3 py-2">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl border border-[#00D1FF]/40 bg-[#151E28] text-[#00D1FF]">
                  {activeManeuver.direction === 'straight' && <ArrowUp className="h-8 w-8" aria-hidden="true" />}
                  {activeManeuver.direction === 'right' && <CornerUpRight className="h-8 w-8" aria-hidden="true" />}
                  {activeManeuver.direction === 'left' && <CornerUpLeft className="h-8 w-8" aria-hidden="true" />}
                  {activeManeuver.direction === 'arrive' && <CheckCircle2 className="h-8 w-8 text-[#34D399]" aria-hidden="true" />}
                </div>
                <p
                  data-testid="motonav-instruction"
                  className="font-display text-xl font-semibold text-[#F1F5F9]"
                >
                  {activeManeuver.instruction}
                </p>
                <p className="font-mono text-xs text-[#94A3B8]">
                  {activeManeuver.gpsLabel}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[#263544] pt-4 font-mono text-[11px] sm:grid-cols-4">
            <div>
              <div className="text-[#94A3B8]">Payload Size</div>
              <div className="mt-0.5 text-[#F1F5F9] tabular-nums">62 bytes</div>
            </div>
            <div>
              <div className="text-[#94A3B8]">Stored Waypoints</div>
              <div className="mt-0.5 text-[#F1F5F9] tabular-nums">4 GPS pts</div>
            </div>
            <div>
              <div className="text-[#94A3B8]">Parsed Maneuvers</div>
              <div className="mt-0.5 text-[#F1F5F9] tabular-nums">3 turns</div>
            </div>
            <div>
              <div className="text-[#94A3B8]">Frame Segment</div>
              <div className="mt-0.5 break-all text-[#00D1FF]">
                {routeTransferred ? activeManeuver.segmentBytes : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
