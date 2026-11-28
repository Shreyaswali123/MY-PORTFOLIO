import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_RTOS_TASKS,
  simulateRtosSchedule,
  type RtosPolicy,
  type RtosTaskConfig,
} from '../../utils/phase2Engines';

const POLICIES: { id: RtosPolicy; label: string; summary: string }[] = [
  {
    id: 'priority',
    label: 'Priority Preemptive',
    summary: 'Highest numeric priority task preempts lower-priority tasks immediately upon release.',
  },
  {
    id: 'round-robin',
    label: 'Round-Robin (q=2ms)',
    summary: 'Ready tasks share CPU time slices fairly in FIFO order regardless of static priority.',
  },
  {
    id: 'priority-inversion',
    label: 'Priority Inversion (Bug)',
    summary: 'Medium-priority BLE_Packet preempts Low-priority Flash_Log holding shared mutex, blocking High-priority IMU_Read.',
  },
  {
    id: 'priority-inheritance',
    label: 'Priority Inheritance (Fix)',
    summary: 'Kernel temporarily boosts mutex holder priority to match blocked High-priority IMU_Read, preventing medium-priority preemption.',
  },
];

export function RtosVisualizer() {
  const [policy, setPolicy] = useState<RtosPolicy>('priority-inversion');
  const [tasks, setTasks] = useState<RtosTaskConfig[]>(() =>
    DEFAULT_RTOS_TASKS.map((t) => ({ ...t }))
  );

  const result = useMemo(
    () => simulateRtosSchedule(tasks, policy, 24, 2),
    [tasks, policy]
  );

  const inversionTickCount = useMemo(
    () => result.slices.filter((s) => Boolean(s.event?.includes('PRIORITY INVERSION'))).length,
    [result.slices]
  );

  const updateTaskPriority = (id: string, priority: number) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, priority } : t)));
  };

  const activePolicyMeta = POLICIES.find((p) => p.id === policy) ?? POLICIES[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            RTOS Task Scheduling &amp; Priority Inheritance Visualizer
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Explore deterministic single-core RTOS task scheduling across Priority Preemptive, Round-Robin, Priority Inversion, and Priority Inheritance protocols.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPolicy('priority-inversion');
            setTasks(DEFAULT_RTOS_TASKS.map((t) => ({ ...t })));
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary px-3 font-mono text-xs text-text-primary hover:border-accent-primary/50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Tasks</span>
        </button>
      </div>

      {/* Policy Switcher */}
      <div className="flex flex-wrap gap-2">
        {POLICIES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPolicy(p.id)}
            aria-pressed={policy === p.id}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
              policy === p.id
                ? 'border-accent-primary bg-accent-primary/15 text-accent-primary'
                : 'border-border-subtle bg-bg-secondary text-text-secondary hover:text-text-primary'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-border-subtle bg-bg-secondary/70 px-4 py-2.5 text-xs text-text-secondary">
        <span className="font-mono text-accent-primary">Policy Note:</span> {activePolicyMeta.summary}
      </div>

      {/* Summary Telemetry Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[11px] text-text-secondary">CPU Utilization</div>
          <div className="mt-1 font-display text-lg font-semibold text-text-primary tabular-nums">
            {result.cpuUtilizationPercent}%
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[11px] text-text-secondary">Context Switches</div>
          <div className="mt-1 font-display text-lg font-semibold text-accent-primary tabular-nums">
            {result.contextSwitches}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[11px] text-text-secondary">Priority Inversion</div>
          <div
            data-testid="rtos-inversion-status"
            className={`mt-1 font-display text-lg font-semibold tabular-nums ${
              result.priorityInversionDetected ? 'text-rose-400' : 'text-status-ok'
            }`}
          >
            {result.priorityInversionDetected ? `Detected (${inversionTickCount}t)` : 'None'}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
          <div className="font-mono text-[11px] text-text-secondary">Scheduler Horizon</div>
          <div className="mt-1 font-display text-lg font-semibold text-text-primary tabular-nums">
            {result.totalTicks} ticks
          </div>
        </div>
      </div>

      {/* Gantt Chart Timeline */}
      <div
        data-instrument-dark="true"
        className="overflow-x-auto rounded-xl border border-[#263544] bg-[#080D14] p-4"
      >
        <div className="min-w-[600px] space-y-2.5">
          {/* Header ticks */}
          <div className="grid grid-cols-[140px_1fr] items-center gap-2 font-mono text-[10px] text-[#94A3B8]">
            <span>TASK / PRI</span>
            <div className="grid grid-cols-24 gap-0.5 text-center">
              {Array.from({ length: result.totalTicks }, (_, i) => (
                <span key={i} className="tabular-nums">
                  {i % 2 === 0 ? i : ''}
                </span>
              ))}
            </div>
          </div>

          {/* Per-Task Swimlanes */}
          {tasks.map((task) => (
            <div key={task.id} className="grid grid-cols-[140px_1fr] items-center gap-2">
              <div className="flex items-center justify-between gap-1 font-mono text-[11px]">
                <span className="truncate font-semibold" style={{ color: task.color }}>
                  {task.name}
                </span>
                <span className="text-[10px] text-[#94A3B8]">P{task.priority}</span>
              </div>
              <div className="grid grid-cols-24 gap-0.5">
                {result.slices.map((slice) => {
                  const isRunning = slice.runningTaskId === task.id;
                  const state = slice.taskStates[task.id];
                  const isBlocked = state === 'BLOCKED';
                  const effPrio = slice.effectivePriorities[task.id] ?? task.priority;
                  const isInherited = isRunning && effPrio > task.priority;
                  const isInverted =
                    isRunning && Boolean(slice.event?.includes('PRIORITY INVERSION'));
                  return (
                    <div
                      key={`${task.id}-${slice.tick}`}
                      title={`t=${slice.tick}: ${task.name} ${state}${
                        isInherited ? ` (Inherited P${effPrio})` : ''
                      }`}
                      className="h-6 rounded-[2px] border border-[#1B2838]"
                      style={{
                        backgroundColor: isRunning
                          ? isInverted
                            ? '#EF4444'
                            : task.color
                          : isBlocked
                            ? 'rgba(239, 68, 68, 0.25)'
                            : '#0E1722',
                        outline: isInherited ? '1px solid #F59E0B' : undefined,
                        opacity: isRunning ? 0.92 : 1,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ))}

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 border-t border-[#1E2E40] pt-2.5 font-mono text-[10px] text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#00D1FF]" /> Running Task
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-500/30 border border-rose-500/60" /> Blocked on Mutex
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" /> Priority Inversion Preemption
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs border border-[#F59E0B] bg-[#34D399]" /> Inherited Priority Boost
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Split: Task Priority Controls + Scheduler Event Log */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4 lg:col-span-5 space-y-3">
          <div className="font-mono text-xs text-text-primary">Task Priority Controls</div>
          {tasks.map((t) => (
            <div key={t.id} className="flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-mono font-semibold" style={{ color: t.color }}>
                  {t.name}
                </span>
                <span className="ml-2 font-mono text-[10px] text-text-secondary">
                  Burst {t.burstTicks}t · Period {t.periodTicks}t
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono">
                <label htmlFor={`pri-${t.id}`} className="text-[10px] text-text-secondary">
                  Pri
                </label>
                <select
                  id={`pri-${t.id}`}
                  value={t.priority}
                  onChange={(e) => updateTaskPriority(t.id, Number(e.target.value))}
                  disabled={policy === 'priority-inversion' || policy === 'priority-inheritance'}
                  className="rounded border border-border-subtle bg-bg-primary px-2 py-0.5 text-xs text-text-primary disabled:opacity-50"
                >
                  <option value={2}>2 (Low)</option>
                  <option value={5}>5 (Med)</option>
                  <option value={8}>8 (High)</option>
                </select>
              </div>
            </div>
          ))}
          <p className="text-[11px] leading-relaxed text-text-secondary">
            {result.assumptions}
          </p>
        </div>

        <div
          data-instrument-dark="true"
          className="rounded-xl border border-[#263544] bg-[#060B12] p-4 lg:col-span-7"
        >
          <div className="font-mono text-xs text-[#F1F5F9]">Kernel Scheduler Event Log</div>
          <div className="mt-2.5 max-h-[160px] space-y-1.5 overflow-y-auto font-mono text-[11px]">
            {result.events.slice(0, 14).map((line, idx) => (
              <div
                key={idx}
                className={
                  line.includes('PRIORITY INVERSION')
                    ? 'text-rose-400'
                    : line.includes('Priority Inheritance')
                      ? 'text-[#34D399]'
                      : 'text-[#CBD5E1]'
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RtosVisualizer;
