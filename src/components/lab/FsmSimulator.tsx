import { useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  EMBEDDED_FSM_EVENTS,
  EMBEDDED_FSM_STATES,
  stepEmbeddedFsm,
  type FsmEvent,
  type FsmState,
} from '../../utils/phase2Engines';

const NODE_POSITIONS: Record<FsmState, { x: number; y: number }> = {
  INITIALIZATION: { x: 86, y: 112 },
  IDLE: { x: 220, y: 112 },
  RUNNING: { x: 356, y: 54 },
  PAUSED: { x: 472, y: 112 },
  FAULT: { x: 356, y: 196 },
  RECOVERY: { x: 220, y: 196 },
  SHUTDOWN: { x: 86, y: 196 },
};

const EDGES: [FsmState, FsmState][] = [
  ['INITIALIZATION', 'IDLE'],
  ['INITIALIZATION', 'FAULT'],
  ['IDLE', 'RUNNING'],
  ['IDLE', 'SHUTDOWN'],
  ['IDLE', 'FAULT'],
  ['RUNNING', 'PAUSED'],
  ['RUNNING', 'IDLE'],
  ['RUNNING', 'FAULT'],
  ['PAUSED', 'RUNNING'],
  ['PAUSED', 'IDLE'],
  ['FAULT', 'RECOVERY'],
  ['RECOVERY', 'IDLE'],
  ['SHUTDOWN', 'INITIALIZATION'],
];

interface HistoryEntry {
  from: FsmState;
  event: FsmEvent;
  to: FsmState;
  accepted: boolean;
  action: string;
}

export function FsmSimulator() {
  const [currentState, setCurrentState] = useState<FsmState>('INITIALIZATION');
  const [lastOutcome, setLastOutcome] = useState<{
    accepted: boolean;
    message: string;
  }>({
    accepted: true,
    message: 'Controller powered on in INITIALIZATION state. Dispatch Init Complete to enter IDLE.',
  });
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const handleEvent = (eventId: FsmEvent) => {
    const res = stepEmbeddedFsm(currentState, eventId);
    setCurrentState(res.nextState);
    setLastOutcome({
      accepted: res.accepted,
      message: `${res.condition} ${res.firmwareAction}`,
    });
    setHistory((prev) => [
      {
        from: res.previousState,
        event: eventId,
        to: res.nextState,
        accepted: res.accepted,
        action: res.firmwareAction,
      },
      ...prev.slice(0, 9),
    ]);
  };

  const handleReset = () => {
    setCurrentState('INITIALIZATION');
    setLastOutcome({
      accepted: true,
      message: 'FSM reset to INITIALIZATION state.',
    });
    setHistory([]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Embedded Firmware Finite State Machine (FSM) Simulator
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Step through a 7-state deterministic embedded controller lifecycle covering boot initialization, active execution, pause/resume, guarded fault latching, recovery diagnostics, and safe shutdown.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary px-3 font-mono text-xs text-text-primary hover:border-accent-primary/50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset FSM</span>
        </button>
      </div>

      {/* Transition Status Banner */}
      <div
        className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
          lastOutcome.accepted
            ? 'border-status-ok/40 bg-status-ok/10 text-text-primary'
            : 'border-rose-500/45 bg-rose-500/10 text-text-primary'
        }`}
      >
        {lastOutcome.accepted ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-ok" aria-hidden="true" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
        )}
        <div>
          <span className="font-mono font-semibold">
            CURRENT STATE: {currentState} · {lastOutcome.accepted ? 'TRANSITION VALID' : 'INVALID TRANSITION REJECTED'}
          </span>
          <p className="mt-0.5 text-text-secondary">{lastOutcome.message}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Interactive State Graph SVG */}
        <div
          data-instrument-dark="true"
          className="rounded-xl border border-[#263544] bg-[#080D14] p-4 lg:col-span-7"
        >
          <svg
            viewBox="0 0 550 245"
            className="h-auto w-full"
            role="img"
            aria-label={`Embedded firmware finite state machine currently in ${currentState} state`}
          >
            {EDGES.map(([from, to], idx) => {
              const p1 = NODE_POSITIONS[from];
              const p2 = NODE_POSITIONS[to];
              const activeEdge = from === currentState;
              return (
                <line
                  key={`${from}-${to}-${idx}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={activeEdge ? '#00D1FF' : '#263544'}
                  strokeWidth={activeEdge ? 2 : 1.2}
                  strokeOpacity={activeEdge ? 0.85 : 0.7}
                />
              );
            })}

            {EMBEDDED_FSM_STATES.map((st) => {
              const pos = NODE_POSITIONS[st];
              const isCurrent = st === currentState;
              const isFault = st === 'FAULT' || st === 'SHUTDOWN';
              return (
                <g key={st}>
                  <rect
                    x={pos.x - 58}
                    y={pos.y - 20}
                    width="116"
                    height="40"
                    rx="7"
                    fill={
                      isCurrent
                        ? isFault
                          ? '#45121A'
                          : '#102A3C'
                        : '#0E1722'
                    }
                    stroke={
                      isCurrent
                        ? isFault
                          ? '#EF4444'
                          : '#00D1FF'
                        : '#334155'
                    }
                    strokeWidth={isCurrent ? 2.4 : 1.2}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    fill={isCurrent ? '#F8FAFC' : '#94A3B8'}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="9"
                    fontWeight={isCurrent ? '700' : '500'}
                  >
                    {st}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Event Triggers + History */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
            <div className="font-mono text-xs text-text-primary">Trigger Firmware Event</div>
            <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {EMBEDDED_FSM_EVENTS.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => handleEvent(ev.id)}
                  className={`rounded-md border px-2.5 py-2 text-left font-mono text-[11px] transition-colors cursor-pointer ${
                    ev.severity === 'fault'
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-400 hover:border-rose-400'
                      : ev.severity === 'warn'
                        ? 'border-amber-400/35 bg-amber-500/10 text-text-primary hover:border-amber-400'
                        : 'border-border-subtle bg-bg-primary text-text-primary hover:border-accent-primary/60 hover:text-accent-primary'
                  }`}
                >
                  {ev.label}
                </button>
              ))}
            </div>
          </div>

          <div
            data-instrument-dark="true"
            className="rounded-xl border border-[#263544] bg-[#060B12] p-3.5 font-mono text-[11px]"
          >
            <div className="text-[#94A3B8]">Transition Log</div>
            <div className="mt-2 max-h-[115px] space-y-1 overflow-y-auto">
              {history.length === 0 ? (
                <div className="text-[#64748B]">No events dispatched yet.</div>
              ) : (
                history.map((h, i) => (
                  <div
                    key={i}
                    className={h.accepted ? 'text-[#34D399]' : 'text-rose-400'}
                  >
                    {h.from} --[{h.event}]→ {h.to} {h.accepted ? 'OK' : 'REJECTED'}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FsmSimulator;
