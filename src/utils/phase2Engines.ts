/**
 * Pure, deterministic embedded systems simulation engines for Phase 2 Engineering Lab:
 * - RTOS Scheduler (Priority Preemptive, Round-Robin, Mutex Priority Inversion / Inheritance)
 * - Embedded Finite State Machine (7-state deterministic controller)
 * - PID Control Loop (Second-order damped plant model with RK2 integration)
 * - Fault-Injection State Machine (8 embedded hardware/firmware fault scenarios)
 * - Time-of-Flight (ToF) Synthetic 16x16 Depth Frame Processor & JSON Loader
 * - Conceptual 32-bit MCU Memory Map & Stack Overflow Detector
 * - Educational "Debug This System" Troubleshooting Scenarios
 */

// ============================================================================
// 1. RTOS SCHEDULING SIMULATOR
// ============================================================================

export type RtosPolicy = 'priority' | 'round-robin' | 'priority-inversion' | 'priority-inheritance';

export interface RtosTaskConfig {
  id: string;
  name: string;
  priority: number; // Higher number = higher priority (1..10)
  arrivalTick: number;
  burstTicks: number;
  periodTicks: number; // 0 = one-shot
  usesSharedMutex?: boolean;
  color: string;
}

export interface RtosTickSlice {
  tick: number;
  runningTaskId: string | null; // null = IDLE
  taskStates: Record<string, 'RUNNING' | 'READY' | 'BLOCKED' | 'COMPLETED' | 'WAITING'>;
  mutexOwnerId: string | null;
  effectivePriorities: Record<string, number>;
  event?: string;
}

export interface RtosSimulationResult {
  policy: RtosPolicy;
  totalTicks: number;
  slices: RtosTickSlice[];
  contextSwitches: number;
  cpuUtilizationPercent: number;
  priorityInversionDetected: boolean;
  events: string[];
  assumptions: string;
}

export const DEFAULT_RTOS_TASKS: RtosTaskConfig[] = [
  {
    id: 'T_IMU',
    name: 'IMU_Read (High)',
    priority: 8,
    arrivalTick: 2,
    burstTicks: 3,
    periodTicks: 10,
    usesSharedMutex: true,
    color: '#00D1FF',
  },
  {
    id: 'T_BLE',
    name: 'BLE_Packet (Med)',
    priority: 5,
    arrivalTick: 3,
    burstTicks: 4,
    periodTicks: 14,
    usesSharedMutex: false,
    color: '#627BFF',
  },
  {
    id: 'T_LOG',
    name: 'Flash_Log (Low)',
    priority: 2,
    arrivalTick: 0,
    burstTicks: 5,
    periodTicks: 16,
    usesSharedMutex: true,
    color: '#34D399',
  },
];

export function simulateRtosSchedule(
  tasks: RtosTaskConfig[],
  policy: RtosPolicy,
  totalTicks = 24,
  quantum = 2
): RtosSimulationResult {
  const safeTicks = Math.max(8, Math.min(48, Math.round(totalTicks)));
  const safeQuantum = Math.max(1, Math.min(6, Math.round(quantum)));

  interface RuntimeTask {
    cfg: RtosTaskConfig;
    remaining: number;
    effectivePriority: number;
    blockedOnMutex: boolean;
    quantumUsed: number;
    completedOnce: boolean;
  }

  const runtime: RuntimeTask[] = tasks.map((cfg) => ({
    cfg,
    remaining: 0,
    effectivePriority: cfg.priority,
    blockedOnMutex: false,
    quantumUsed: 0,
    completedOnce: false,
  }));

  let mutexOwnerId: string | null = null;
  let lastRunningId: string | null = null;
  let contextSwitches = 0;
  let busyTicks = 0;
  let priorityInversionDetected = false;
  let rrQueue: string[] = [];

  const slices: RtosTickSlice[] = [];
  const events: string[] = [];

  const useMutexMechanics =
    policy === 'priority-inversion' || policy === 'priority-inheritance';

  for (let tick = 0; tick < safeTicks; tick++) {
    let tickEvent: string | undefined;

    // 1. Handle task arrivals & periodic releases
    for (const rt of runtime) {
      const isInitialArrival = tick === rt.cfg.arrivalTick;
      const isPeriodicRelease =
        rt.cfg.periodTicks > 0 &&
        tick > rt.cfg.arrivalTick &&
        (tick - rt.cfg.arrivalTick) % rt.cfg.periodTicks === 0;

      if (isInitialArrival || isPeriodicRelease) {
        rt.remaining = rt.cfg.burstTicks;
        rt.effectivePriority = rt.cfg.priority;
        rt.blockedOnMutex = false;
        rt.quantumUsed = 0;
        if (!rrQueue.includes(rt.cfg.id)) {
          rrQueue.push(rt.cfg.id);
        }
        tickEvent = `[t=${tick}] Release ${rt.cfg.id} (prio=${rt.cfg.priority})`;
        events.push(tickEvent);
      }
    }

    // 2. Evaluate mutex contention & priority inheritance
    for (const rt of runtime) {
      rt.effectivePriority = rt.cfg.priority;
      if (rt.remaining > 0 && useMutexMechanics && rt.cfg.usesSharedMutex) {
        if (mutexOwnerId !== null && mutexOwnerId !== rt.cfg.id) {
          rt.blockedOnMutex = true;
        } else {
          rt.blockedOnMutex = false;
        }
      } else {
        rt.blockedOnMutex = false;
      }
    }

    if (useMutexMechanics && mutexOwnerId !== null) {
      const owner = runtime.find((r) => r.cfg.id === mutexOwnerId);
      const blockedHigh = runtime.filter(
        (r) => r.blockedOnMutex && r.remaining > 0
      );
      if (owner && blockedHigh.length > 0) {
        const highestWaiter = blockedHigh.reduce((best, cur) =>
          cur.cfg.priority > best.cfg.priority ? cur : best
        );
        if (highestWaiter.cfg.priority > owner.cfg.priority) {
          if (policy === 'priority-inheritance') {
            owner.effectivePriority = highestWaiter.cfg.priority;
            const inheritMsg = `[t=${tick}] Priority Inheritance: ${owner.cfg.id} boosted ${owner.cfg.priority} -> ${owner.effectivePriority}`;
            if (!events.includes(inheritMsg)) {
              events.push(inheritMsg);
            }
          } else {
            // Check if a medium priority task can preempt the low owner
            const preemptingMed = runtime.find(
              (r) =>
                r.remaining > 0 &&
                !r.blockedOnMutex &&
                r.cfg.priority > owner.cfg.priority &&
                r.cfg.priority < highestWaiter.cfg.priority
            );
            if (preemptingMed) {
              priorityInversionDetected = true;
              const invMsg = `[t=${tick}] PRIORITY INVERSION: ${preemptingMed.cfg.id} preempts mutex owner ${owner.cfg.id} while ${highestWaiter.cfg.id} is blocked`;
              tickEvent = invMsg;
              events.push(invMsg);
            }
          }
        }
      }
    }

    // 3. Pick runnable task
    const runnable = runtime.filter((r) => r.remaining > 0 && !r.blockedOnMutex);
    let chosen: RuntimeTask | null = null;

    if (runnable.length > 0) {
      if (policy === 'round-robin') {
        rrQueue = rrQueue.filter((id) => runnable.some((r) => r.cfg.id === id));
        for (const r of runnable) {
          if (!rrQueue.includes(r.cfg.id)) {
            rrQueue.push(r.cfg.id);
          }
        }
        const headId = rrQueue[0];
        chosen = runnable.find((r) => r.cfg.id === headId) ?? runnable[0];
      } else {
        chosen = runnable.reduce((best, cur) =>
          cur.effectivePriority > best.effectivePriority ? cur : best
        );
      }
    }

    // Acquire mutex if chosen task needs it
    if (chosen && useMutexMechanics && chosen.cfg.usesSharedMutex && mutexOwnerId === null) {
      mutexOwnerId = chosen.cfg.id;
      const lockMsg = `[t=${tick}] ${chosen.cfg.id} acquired SPI/I2C shared mutex`;
      tickEvent = tickEvent ?? lockMsg;
      events.push(lockMsg);
    }

    const runningId = chosen ? chosen.cfg.id : null;
    if (runningId !== lastRunningId && (lastRunningId !== null || runningId !== null)) {
      if (tick > 0) {
        contextSwitches++;
        events.push(`[t=${tick}] Context switch: ${lastRunningId ?? 'IDLE'} -> ${runningId ?? 'IDLE'}`);
      }
      lastRunningId = runningId;
    }

    if (chosen) {
      busyTicks++;
    }

    const taskStates: RtosTickSlice['taskStates'] = {};
    const effectivePriorities: Record<string, number> = {};
    for (const rt of runtime) {
      effectivePriorities[rt.cfg.id] = rt.effectivePriority;
      if (chosen && rt.cfg.id === chosen.cfg.id) {
        taskStates[rt.cfg.id] = 'RUNNING';
      } else if (rt.blockedOnMutex && rt.remaining > 0) {
        taskStates[rt.cfg.id] = 'BLOCKED';
      } else if (rt.remaining > 0) {
        taskStates[rt.cfg.id] = 'READY';
      } else if (rt.completedOnce) {
        taskStates[rt.cfg.id] = 'COMPLETED';
      } else {
        taskStates[rt.cfg.id] = 'WAITING';
      }
    }

    slices.push({
      tick,
      runningTaskId: runningId,
      taskStates,
      mutexOwnerId,
      effectivePriorities,
      event: tickEvent,
    });

    // 4. Advance execution for this tick
    if (chosen) {
      chosen.remaining -= 1;
      chosen.quantumUsed += 1;

      if (chosen.remaining <= 0) {
        chosen.completedOnce = true;
        chosen.quantumUsed = 0;
        rrQueue = rrQueue.filter((id) => id !== chosen!.cfg.id);
        if (mutexOwnerId === chosen.cfg.id) {
          mutexOwnerId = null;
          events.push(`[t=${tick + 1}] ${chosen.cfg.id} released shared mutex`);
        }
      } else if (policy === 'round-robin' && chosen.quantumUsed >= safeQuantum) {
        chosen.quantumUsed = 0;
        rrQueue = rrQueue.filter((id) => id !== chosen!.cfg.id);
        rrQueue.push(chosen.cfg.id);
      }
    }
  }

  return {
    policy,
    totalTicks: safeTicks,
    slices,
    contextSwitches,
    cpuUtilizationPercent: Number(((busyTicks / safeTicks) * 100).toFixed(1)),
    priorityInversionDetected,
    events: events.slice(0, 40),
    assumptions:
      'Idealized single-core discrete-tick educational scheduler (zero ISR/context-switch cycle overhead). Does not emulate a specific FreeRTOS/Zephyr kernel port.',
  };
}

// ============================================================================
// 2. EMBEDDED FINITE STATE MACHINE SIMULATOR
// ============================================================================

export type FsmState =
  | 'INITIALIZATION'
  | 'IDLE'
  | 'RUNNING'
  | 'PAUSED'
  | 'FAULT'
  | 'RECOVERY'
  | 'SHUTDOWN';

export type FsmEvent =
  | 'INIT_OK'
  | 'START'
  | 'STOP'
  | 'PAUSE'
  | 'RESUME'
  | 'SENSOR_ERROR'
  | 'COMM_TIMEOUT'
  | 'EMERGENCY_STOP'
  | 'FAULT_RESET';

export interface FsmTransitionResult {
  accepted: boolean;
  previousState: FsmState;
  nextState: FsmState;
  event: FsmEvent;
  condition: string;
  firmwareAction: string;
}

export const EMBEDDED_FSM_STATES: FsmState[] = [
  'INITIALIZATION',
  'IDLE',
  'RUNNING',
  'PAUSED',
  'FAULT',
  'RECOVERY',
  'SHUTDOWN',
];

export const EMBEDDED_FSM_EVENTS: { id: FsmEvent; label: string; severity: 'normal' | 'warn' | 'fault' }[] = [
  { id: 'INIT_OK', label: 'Init Complete', severity: 'normal' },
  { id: 'START', label: 'Start', severity: 'normal' },
  { id: 'PAUSE', label: 'Pause', severity: 'normal' },
  { id: 'RESUME', label: 'Resume', severity: 'normal' },
  { id: 'STOP', label: 'Stop', severity: 'normal' },
  { id: 'SENSOR_ERROR', label: 'Sensor Error', severity: 'warn' },
  { id: 'COMM_TIMEOUT', label: 'Comm Timeout', severity: 'warn' },
  { id: 'EMERGENCY_STOP', label: 'Emergency Stop', severity: 'fault' },
  { id: 'FAULT_RESET', label: 'Fault Reset', severity: 'normal' },
];

export function stepEmbeddedFsm(
  currentState: FsmState,
  event: FsmEvent
): FsmTransitionResult {
  // Emergency stop is universally accepted except when already SHUTDOWN
  if (event === 'EMERGENCY_STOP') {
    if (currentState === 'SHUTDOWN') {
      return {
        accepted: false,
        previousState: currentState,
        nextState: currentState,
        event,
        condition: 'System already latched in SHUTDOWN.',
        firmwareAction: 'No-op: outputs remain disabled.',
      };
    }
    return {
      accepted: true,
      previousState: currentState,
      nextState: 'SHUTDOWN',
      event,
      condition: 'Hardware E-STOP interrupt asserted.',
      firmwareAction: 'De-energize actuator PWM outputs immediately; latch safe shutdown.',
    };
  }

  switch (currentState) {
    case 'INITIALIZATION':
      if (event === 'INIT_OK') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'IDLE',
          event,
          condition: 'Clock, GPIO, I2C, and self-test passed.',
          firmwareAction: 'Enable peripheral interrupts and enter low-power IDLE.',
        };
      }
      if (event === 'SENSOR_ERROR' || event === 'COMM_TIMEOUT') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'FAULT',
          event,
          condition: 'Boot self-test detected peripheral failure.',
          firmwareAction: 'Log boot fault code and prevent actuator arming.',
        };
      }
      break;

    case 'IDLE':
      if (event === 'START') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'RUNNING',
          event,
          condition: 'Pre-run checks nominal; start command received.',
          firmwareAction: 'Arm control timer, start sensor sampling & telemetry task.',
        };
      }
      if (event === 'STOP') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'SHUTDOWN',
          event,
          condition: 'Operator requested orderly power-down.',
          firmwareAction: 'Flush NVS buffers and power down peripherals.',
        };
      }
      if (event === 'SENSOR_ERROR' || event === 'COMM_TIMEOUT') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'FAULT',
          event,
          condition: 'Background health monitor flagged fault.',
          firmwareAction: 'Assert fault register and block START transitions.',
        };
      }
      break;

    case 'RUNNING':
      if (event === 'PAUSE') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'PAUSED',
          event,
          condition: 'Pause command received during active loop.',
          firmwareAction: 'Hold safe neutral output while keeping sensor telemetry alive.',
        };
      }
      if (event === 'STOP') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'IDLE',
          event,
          condition: 'Controlled stop requested.',
          firmwareAction: 'Ramp down outputs cleanly and return to IDLE.',
        };
      }
      if (event === 'SENSOR_ERROR' || event === 'COMM_TIMEOUT') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'FAULT',
          event,
          condition:
            event === 'SENSOR_ERROR'
              ? 'Sensor NACK or out-of-range sample exceeded retry budget.'
              : 'Wireless/bus watchdog expired without valid ACK.',
          firmwareAction: 'Disable active actuation, record fault bitmask, enter FAULT.',
        };
      }
      break;

    case 'PAUSED':
      if (event === 'RESUME') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'RUNNING',
          event,
          condition: 'Resume command validated; no active faults.',
          firmwareAction: 'Re-enable control loop from saved setpoint state.',
        };
      }
      if (event === 'STOP') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'IDLE',
          event,
          condition: 'Stop command from PAUSED.',
          firmwareAction: 'Clear active run context and return to IDLE.',
        };
      }
      if (event === 'SENSOR_ERROR' || event === 'COMM_TIMEOUT') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'FAULT',
          event,
          condition: 'Health monitor fault while paused.',
          firmwareAction: 'Transition to FAULT and lock out RESUME.',
        };
      }
      break;

    case 'FAULT':
      if (event === 'FAULT_RESET') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'RECOVERY',
          event,
          condition: 'Operator acknowledged fault; beginning recovery sequence.',
          firmwareAction: 'Reset bus peripheral, clear latched flags, run diagnostics.',
        };
      }
      break;

    case 'RECOVERY':
      if (event === 'INIT_OK' || event === 'FAULT_RESET') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'IDLE',
          event,
          condition: 'Recovery diagnostics passed cleanly.',
          firmwareAction: 'Restore nominal peripheral descriptors; enter IDLE.',
        };
      }
      if (event === 'SENSOR_ERROR' || event === 'COMM_TIMEOUT') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'FAULT',
          event,
          condition: 'Fault recurred during recovery diagnostics.',
          firmwareAction: 'Abort recovery and remain latched in FAULT.',
        };
      }
      break;

    case 'SHUTDOWN':
      if (event === 'FAULT_RESET') {
        return {
          accepted: true,
          previousState: currentState,
          nextState: 'INITIALIZATION',
          event,
          condition: 'Cold reboot initiated from SHUTDOWN.',
          firmwareAction: 'Execute full hardware reset & boot initialization sequence.',
        };
      }
      break;
  }

  return {
    accepted: false,
    previousState: currentState,
    nextState: currentState,
    event,
    condition: `Invalid transition: event "${event}" is not permitted in state ${currentState}.`,
    firmwareAction: 'Transition rejected by FSM guard; state unchanged.',
  };
}

// ============================================================================
// 3. PID CONTROLLER SIMULATOR (Second-Order Plant Model, RK2 Integration)
// ============================================================================

export interface PidParams {
  kp: number;
  ki: number;
  kd: number;
  setpoint: number;
  disturbance: number; // Step disturbance injected at 50% duration
  durationSec: number;
}

export interface PidSample {
  timeSec: number;
  setpoint: number;
  output: number;
  error: number;
  control: number;
}

export interface PidSimulationResult {
  samples: PidSample[];
  overshootPercent: number;
  settlingTimeSec: number | null;
  steadyStateError: number;
  peakOutput: number;
  modelNote: string;
}

export const PID_PRESETS: Record<string, { label: string; params: PidParams }> = {
  tuned: {
    label: 'Well-Tuned',
    params: { kp: 14, ki: 6, kd: 5.5, setpoint: 1.0, disturbance: 0, durationSec: 6 },
  },
  underdamped: {
    label: 'Underdamped',
    params: { kp: 28, ki: 12, kd: 2.2, setpoint: 1.0, disturbance: 0, durationSec: 6 },
  },
  overdamped: {
    label: 'Overdamped',
    params: { kp: 3.5, ki: 0.8, kd: 6.0, setpoint: 1.0, disturbance: 0, durationSec: 6 },
  },
  oscillatory: {
    label: 'Oscillatory',
    params: { kp: 40, ki: 28, kd: 0.4, setpoint: 1.0, disturbance: 0.25, durationSec: 6 },
  },
};

/**
 * Simulates a discrete PID controller driving a normalized second-order plant:
 *   y''(t) + 2*zeta*wn*y'(t) + wn^2*y(t) = u(t) + d(t)
 * with wn = 1.8 rad/s, zeta = 0.35, actuator saturation u in [-60, 60],
 * anti-windup clamping on integral state, and fixed dt = 0.02s.
 */
export function simulatePidControl(raw: PidParams): PidSimulationResult {
  const kp = Math.max(0, Math.min(80, raw.kp));
  const ki = Math.max(0, Math.min(60, raw.ki));
  const kd = Math.max(0, Math.min(30, raw.kd));
  const setpoint = Math.max(0.1, Math.min(5, raw.setpoint));
  const disturbance = Math.max(-2, Math.min(2, raw.disturbance));
  const durationSec = Math.max(2, Math.min(12, raw.durationSec));

  const dt = 0.02;
  const steps = Math.round(durationSec / dt);
  const wn = 1.8;
  const dampingCoeff = 2 * 0.35 * wn;
  const stiffness = wn * wn;

  let y = 0;
  let vy = 0;
  let integral = 0;
  let prevError = setpoint;

  const samples: PidSample[] = [];
  let peakOutput = 0;

  for (let i = 0; i <= steps; i++) {
    const t = Number((i * dt).toFixed(3));
    const error = setpoint - y;

    // Anti-windup integral clamping
    integral = Math.max(-25, Math.min(25, integral + error * dt));
    const derivative = i === 0 ? 0 : (error - prevError) / dt;
    prevError = error;

    const rawControl = kp * error + ki * integral + kd * derivative;
    const control = Math.max(-60, Math.min(60, rawControl));

    if (y > peakOutput) {
      peakOutput = y;
    }

    // Record every 2nd step to keep SVG crisp (~150 points for 6s)
    if (i % 2 === 0 || i === steps) {
      samples.push({
        timeSec: t,
        setpoint,
        output: Number(y.toFixed(4)),
        error: Number(error.toFixed(4)),
        control: Number(control.toFixed(3)),
      });
    }

    const activeDisturbance = t >= durationSec * 0.5 ? disturbance * 8 : 0;

    // RK2 midpoint integration for numerical stability
    const a1 = control + activeDisturbance - dampingCoeff * vy - stiffness * y;
    const yMid = y + 0.5 * dt * vy;
    const vMid = vy + 0.5 * dt * a1;
    const a2 = control + activeDisturbance - dampingCoeff * vMid - stiffness * yMid;

    y += dt * vMid;
    vy += dt * a2;
  }

  const finalSample = samples[samples.length - 1];
  const steadyStateError = Number((setpoint - finalSample.output).toFixed(4));
  const overshootPercent = Number(
    Math.max(0, ((peakOutput - setpoint) / setpoint) * 100).toFixed(1)
  );

  // 2% settling band (evaluated prior to mid-run disturbance if disturbance != 0)
  const evalSamples =
    disturbance !== 0
      ? samples.filter((s) => s.timeSec < durationSec * 0.5)
      : samples;
  const band = setpoint * 0.02;
  let settlingTimeSec: number | null = null;
  for (let i = evalSamples.length - 1; i >= 0; i--) {
    if (Math.abs(evalSamples[i].output - setpoint) > band) {
      settlingTimeSec =
        i + 1 < evalSamples.length ? Number(evalSamples[i + 1].timeSec.toFixed(2)) : null;
      break;
    }
  }

  return {
    samples,
    overshootPercent,
    settlingTimeSec,
    steadyStateError,
    peakOutput: Number(peakOutput.toFixed(3)),
    modelNote:
      'Idealized 2nd-order linear plant (ωn=1.8 rad/s, ζ=0.35) with RK2 integration (dt=20ms) and actuator saturation ±60. Educational simulation — not empirical motor data.',
  };
}

// ============================================================================
// 4. SIGNATURE FAULT-INJECTION LABORATORY
// ============================================================================

export type FaultTypeId =
  | 'i2c-nack'
  | 'spi-error'
  | 'ble-disconnect'
  | 'crc-corrupt'
  | 'firmware-deadlock'
  | 'brownout'
  | 'sensor-oor'
  | 'actuator-fault';

export type SystemHealthStatus =
  | 'OPERATIONAL'
  | 'DEGRADED'
  | 'RECOVERY'
  | 'FAULT'
  | 'SAFE STATE';

export type FaultSubsystemId =
  | 'mcu'
  | 'i2c-sensor'
  | 'spi-bus'
  | 'ble-radio'
  | 'power'
  | 'watchdog'
  | 'actuator'
  | 'diagnostics';

export interface FaultScenarioStep {
  phaseLabel: string;
  systemStatus: SystemHealthStatus;
  affectedSubsystem: FaultSubsystemId;
  interruptedLink: string | null;
  logLevel: 'INFO' | 'WARN' | 'ERROR' | 'STATE';
  message: string;
}

export interface FaultScenario {
  id: FaultTypeId;
  label: string;
  subsystem: FaultSubsystemId;
  summary: string;
  engineeringExplanation: string;
  steps: FaultScenarioStep[];
}

export const FAULT_SCENARIOS: FaultScenario[] = [
  {
    id: 'i2c-nack',
    label: 'I2C Sensor Failure (NACK)',
    subsystem: 'i2c-sensor',
    summary: 'Simulated BME680 I2C bus NACK, bounded retries, timeout, and graceful degraded telemetry.',
    engineeringExplanation:
      'When an I2C slave fails to pull SDA low during the 9th clock cycle (NACK), firmware retries up to 3 times with bus recovery before flagging the sensor offline and entering DEGRADED mode without crashing the main loop.',
    steps: [
      { phaseLabel: 'Fault Injected', systemStatus: 'FAULT', affectedSubsystem: 'i2c-sensor', interruptedLink: 'mcu-i2c', logLevel: 'WARN', message: '[WARN] I2C transaction to 0x76 returned NACK' },
      { phaseLabel: 'Retry #1–#3', systemStatus: 'RECOVERY', affectedSubsystem: 'i2c-sensor', interruptedLink: 'mcu-i2c', logLevel: 'INFO', message: '[INFO] Retrying I2C read (attempt 3/3) + SCL clock pulse recovery' },
      { phaseLabel: 'Timeout', systemStatus: 'FAULT', affectedSubsystem: 'i2c-sensor', interruptedLink: 'mcu-i2c', logLevel: 'ERROR', message: '[ERROR] Retry limit reached — BME680 sensor timeout' },
      { phaseLabel: 'Graceful Fallback', systemStatus: 'DEGRADED', affectedSubsystem: 'diagnostics', interruptedLink: 'mcu-i2c', logLevel: 'STATE', message: '[STATE] DEGRADED operation — cached telemetry flagged stale; core tasks nominal' },
    ],
  },
  {
    id: 'spi-error',
    label: 'SPI Communication Failure',
    subsystem: 'spi-bus',
    summary: 'Invalid 0xFF/0x00 MISO response, framing timeout, and automatic bus transaction retry.',
    engineeringExplanation:
      'Floating MISO lines or de-asserted chip-select cause all-ones (0xFF) reads. Firmware validates expected response headers, re-asserts CS#, and retries the DMA transfer.',
    steps: [
      { phaseLabel: 'Corrupt MISO', systemStatus: 'FAULT', affectedSubsystem: 'spi-bus', interruptedLink: 'mcu-spi', logLevel: 'ERROR', message: '[ERROR] SPI MISO returned invalid sentinel 0xFF during register burst' },
      { phaseLabel: 'Bus Reset', systemStatus: 'RECOVERY', affectedSubsystem: 'spi-bus', interruptedLink: 'mcu-spi', logLevel: 'INFO', message: '[INFO] Re-initializing SPI peripheral & re-asserting CS# line' },
      { phaseLabel: 'Retry Success', systemStatus: 'RECOVERY', affectedSubsystem: 'spi-bus', interruptedLink: null, logLevel: 'INFO', message: '[INFO] SPI transaction retry succeeded — valid device ID verified' },
      { phaseLabel: 'Recovered', systemStatus: 'OPERATIONAL', affectedSubsystem: 'mcu', interruptedLink: null, logLevel: 'STATE', message: '[STATE] OPERATIONAL — SPI peripheral back online' },
    ],
  },
  {
    id: 'ble-disconnect',
    label: 'BLE Link Disconnection',
    subsystem: 'ble-radio',
    summary: 'Smartphone BLE link drops mid-session; system preserves local state and restarts advertising.',
    engineeringExplanation:
      'Inspired by MotoNav’s standalone design: losing the Android BLE connection must never halt local embedded execution. Firmware updates link state, continues local operation, and re-enables NimBLE advertising.',
    steps: [
      { phaseLabel: 'Link Lost', systemStatus: 'DEGRADED', affectedSubsystem: 'ble-radio', interruptedLink: 'mcu-ble', logLevel: 'WARN', message: '[WARN] BLE GAP disconnect event (supervision timeout)' },
      { phaseLabel: 'Local Fallback', systemStatus: 'DEGRADED', affectedSubsystem: 'mcu', interruptedLink: 'mcu-ble', logLevel: 'INFO', message: '[INFO] Switching to standalone local route memory & GNSS tracking' },
      { phaseLabel: 'Re-Advertising', systemStatus: 'RECOVERY', affectedSubsystem: 'ble-radio', interruptedLink: 'mcu-ble', logLevel: 'INFO', message: '[INFO] NimBLE peripheral advertising restarted for reconnection' },
      { phaseLabel: 'Standalone OK', systemStatus: 'DEGRADED', affectedSubsystem: 'ble-radio', interruptedLink: 'mcu-ble', logLevel: 'STATE', message: '[STATE] DEGRADED (BLE Offline) — local embedded operation fully sustained' },
    ],
  },
  {
    id: 'crc-corrupt',
    label: 'Corrupted Data Packet (CRC)',
    subsystem: 'ble-radio',
    summary: 'Bit-flip detected via CRC16 mismatch; packet rejected and retransmission requested via NACK.',
    engineeringExplanation:
      'Wireless payloads can suffer RF interference. Checking CRC16 before committing a segmented route prevents corrupt waypoint coordinates from ever reaching the parser.',
    steps: [
      { phaseLabel: 'CRC Mismatch', systemStatus: 'FAULT', affectedSubsystem: 'ble-radio', interruptedLink: 'mcu-ble', logLevel: 'ERROR', message: '[ERROR] Packet CRC16 mismatch (expected 0x4E2A, got 0x91C0) — frame discarded' },
      { phaseLabel: 'Request Retry', systemStatus: 'RECOVERY', affectedSubsystem: 'ble-radio', interruptedLink: 'mcu-ble', logLevel: 'WARN', message: '[WARN] Transmitting GATT NACK — requesting segment retransmission' },
      { phaseLabel: 'Valid Frame', systemStatus: 'RECOVERY', affectedSubsystem: 'ble-radio', interruptedLink: null, logLevel: 'INFO', message: '[INFO] Retransmitted 62-byte frame passed CRC16; ACK 0x06 sent' },
      { phaseLabel: 'Recovered', systemStatus: 'OPERATIONAL', affectedSubsystem: 'mcu', interruptedLink: null, logLevel: 'STATE', message: '[STATE] OPERATIONAL — verified payload committed to buffer' },
    ],
  },
  {
    id: 'firmware-deadlock',
    label: 'Firmware Deadlock & Watchdog',
    subsystem: 'watchdog',
    summary: 'Control task stalls without feeding the hardware watchdog, triggering a supervised reset.',
    engineeringExplanation:
      'When a task enters an infinite loop or mutex deadlock, it stops kicking the Task Watchdog Timer (TWDT). Watchdog expiry forces a deterministic hardware reset and clean re-initialization.',
    steps: [
      { phaseLabel: 'Task Stall', systemStatus: 'FAULT', affectedSubsystem: 'mcu', interruptedLink: 'mcu-wdt', logLevel: 'ERROR', message: '[ERROR] Control task unresponsive for 1500 ms — watchdog feed missed' },
      { phaseLabel: 'WDT Expiry', systemStatus: 'FAULT', affectedSubsystem: 'watchdog', interruptedLink: 'mcu-wdt', logLevel: 'ERROR', message: '[ERROR] Hardware Watchdog Timer expired — asserting MCU reset' },
      { phaseLabel: 'Re-Booting', systemStatus: 'RECOVERY', affectedSubsystem: 'mcu', interruptedLink: null, logLevel: 'INFO', message: '[INFO] Cold boot complete — reset reason logged (ESP_RST_TASK_WDT)' },
      { phaseLabel: 'Recovered', systemStatus: 'OPERATIONAL', affectedSubsystem: 'mcu', interruptedLink: null, logLevel: 'STATE', message: '[STATE] OPERATIONAL — clean task scheduler restored' },
    ],
  },
  {
    id: 'brownout',
    label: 'Supply Brownout (< 2.85V)',
    subsystem: 'power',
    summary: 'Rail voltage droops below brownout threshold; actuators cut immediately and safe state latched.',
    engineeringExplanation:
      'Voltage dips during RF TX bursts or motor stalls risk flash corruption and erratic logic. The Brownout Detector (BOD) trips hardware protection and forces a controlled safe state until rail stability returns.',
    steps: [
      { phaseLabel: 'Rail Droop', systemStatus: 'FAULT', affectedSubsystem: 'power', interruptedLink: 'mcu-power', logLevel: 'ERROR', message: '[ERROR] VDD rail dropped to 2.68 V (below 2.85 V brownout threshold)' },
      { phaseLabel: 'BOD Trigger', systemStatus: 'SAFE STATE', affectedSubsystem: 'actuator', interruptedLink: 'mcu-power', logLevel: 'WARN', message: '[WARN] Brownout Detector triggered — cutting actuator & RF TX loads' },
      { phaseLabel: 'Rail Stabilized', systemStatus: 'RECOVERY', affectedSubsystem: 'power', interruptedLink: null, logLevel: 'INFO', message: '[INFO] VDD stabilized at 3.30 V — verifying flash & peripheral integrity' },
      { phaseLabel: 'Safe Hold', systemStatus: 'SAFE STATE', affectedSubsystem: 'power', interruptedLink: null, logLevel: 'STATE', message: '[STATE] SAFE STATE — awaiting manual operator re-arm after brownout' },
    ],
  },
  {
    id: 'sensor-oor',
    label: 'Sensor Data Out of Range',
    subsystem: 'i2c-sensor',
    summary: 'Implausible reading (-273°C / NaN) caught by sanity bounds filter before entering control loop.',
    engineeringExplanation:
      'Firmware must never blindly trust raw ADC or sensor registers. Range-checking and rate-of-change guards reject corrupt samples while keeping the control loop safe.',
    steps: [
      { phaseLabel: 'Invalid Sample', systemStatus: 'FAULT', affectedSubsystem: 'i2c-sensor', interruptedLink: 'mcu-i2c', logLevel: 'WARN', message: '[WARN] Sensor sample rejected: value out of physical range (-99.9°C)' },
      { phaseLabel: 'Filter Active', systemStatus: 'DEGRADED', affectedSubsystem: 'diagnostics', interruptedLink: null, logLevel: 'INFO', message: '[INFO] Holding last valid filtered reading; incrementing fault counter' },
      { phaseLabel: 'Diagnostic Report', systemStatus: 'DEGRADED', affectedSubsystem: 'diagnostics', interruptedLink: null, logLevel: 'STATE', message: '[STATE] DEGRADED — sample validation active; actuator protected from spike' },
    ],
  },
  {
    id: 'actuator-fault',
    label: 'Actuator Overcurrent Fault',
    subsystem: 'actuator',
    summary: 'Driver fault pin asserted; PWM outputs disabled immediately and system enters SAFE STATE.',
    engineeringExplanation:
      'Motor drivers report overcurrent or thermal shutdown via an active-low nFAULT pin. Hardware interrupt immediately zeroes PWM duty cycle and transitions the controller into a latched SAFE STATE.',
    steps: [
      { phaseLabel: 'nFAULT Asserted', systemStatus: 'FAULT', affectedSubsystem: 'actuator', interruptedLink: 'mcu-actuator', logLevel: 'ERROR', message: '[ERROR] Motor driver nFAULT interrupt asserted (overcurrent / stall)' },
      { phaseLabel: 'PWM Kill', systemStatus: 'SAFE STATE', affectedSubsystem: 'actuator', interruptedLink: 'mcu-actuator', logLevel: 'WARN', message: '[WARN] Hardware PWM brake engaged — actuator outputs forced LOW' },
      { phaseLabel: 'Safe Latched', systemStatus: 'SAFE STATE', affectedSubsystem: 'diagnostics', interruptedLink: 'mcu-actuator', logLevel: 'STATE', message: '[STATE] SAFE STATE — actuator disabled; manual reset required after inspection' },
    ],
  },
];

export interface FaultInjectionState {
  activeFaultId: FaultTypeId | null;
  stepIndex: number;
  systemStatus: SystemHealthStatus;
  affectedSubsystem: FaultSubsystemId | null;
  interruptedLink: string | null;
  logs: { level: 'INFO' | 'WARN' | 'ERROR' | 'STATE'; text: string }[];
  completed: boolean;
}

export function createNominalFaultState(): FaultInjectionState {
  return {
    activeFaultId: null,
    stepIndex: -1,
    systemStatus: 'OPERATIONAL',
    affectedSubsystem: null,
    interruptedLink: null,
    logs: [
      {
        level: 'INFO',
        text: '[INFO] System operating normally (simulated embedded diagnostics ready)',
      },
    ],
    completed: false,
  };
}

export function injectSystemFault(
  prevState: FaultInjectionState,
  faultId: FaultTypeId
): FaultInjectionState {
  const scenario = FAULT_SCENARIOS.find((s) => s.id === faultId);
  if (!scenario) {
    return prevState;
  }
  const firstStep = scenario.steps[0];
  return {
    activeFaultId: faultId,
    stepIndex: 0,
    systemStatus: firstStep.systemStatus,
    affectedSubsystem: firstStep.affectedSubsystem,
    interruptedLink: firstStep.interruptedLink,
    logs: [
      ...prevState.logs.slice(-14),
      { level: firstStep.logLevel, text: firstStep.message },
    ],
    completed: scenario.steps.length <= 1,
  };
}

export function stepFaultRecovery(state: FaultInjectionState): FaultInjectionState {
  if (!state.activeFaultId || state.completed) {
    return state;
  }
  const scenario = FAULT_SCENARIOS.find((s) => s.id === state.activeFaultId);
  if (!scenario) {
    return state;
  }
  const nextIndex = state.stepIndex + 1;
  if (nextIndex >= scenario.steps.length) {
    return { ...state, completed: true };
  }
  const step = scenario.steps[nextIndex];
  return {
    activeFaultId: state.activeFaultId,
    stepIndex: nextIndex,
    systemStatus: step.systemStatus,
    affectedSubsystem: step.affectedSubsystem,
    interruptedLink: step.interruptedLink,
    logs: [
      ...state.logs.slice(-14),
      { level: step.logLevel, text: step.message },
    ],
    completed: nextIndex >= scenario.steps.length - 1,
  };
}

// ============================================================================
// 5. TIME-OF-FLIGHT (ToF) SYNTHETIC DEPTH VISUALIZATION ENGINE
// ============================================================================

export interface TofFramePayload {
  frameIndex: number;
  width: number;
  height: number;
  /** Depth in millimeters; <= 0 denotes invalid / out-of-range pixel */
  depthsMm: number[];
  sourceLabel: string;
}

export interface TofRoiBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface TofFrameAnalysis {
  centerDistanceMm: number | null;
  roiMeanMm: number | null;
  minMm: number | null;
  maxMm: number | null;
  validPixelCount: number;
  invalidPixelCount: number;
  totalPixels: number;
}

/**
 * Deterministically synthesizes a 16x16 ToF depth map frame (clearly labeled synthetic)
 * simulating a moving hand/object passing in front of a 2200 mm lab wall with realistic
 * invalid edge pixels.
 */
export function generateSyntheticTofFrame(frameIndex: number): TofFramePayload {
  const width = 16;
  const height = 16;
  const depthsMm: number[] = [];

  const phase = (frameIndex % 40) / 40;
  const targetX = 3.5 + Math.sin(phase * Math.PI * 2) * 4.5 + 4;
  const targetY = 7.5 + Math.cos(phase * Math.PI * 2) * 2.2;
  const targetDepth = 480 + Math.sin(phase * Math.PI * 2) * 180;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Simulate occasional invalid grazing pixels in corners
      if ((x === 0 && y === 0) || (x === 15 && y === 15) || (x === 15 && y === 0 && frameIndex % 3 === 0)) {
        depthsMm.push(0);
        continue;
      }

      const dx = x - targetX;
      const dy = y - targetY;
      const dist = Math.hypot(dx, dy);

      if (dist < 3.4) {
        const dome = dist * 28;
        depthsMm.push(Math.round(targetDepth + dome));
      } else {
        // Background bench wall with gentle perspective gradient
        const wall = 2150 + (x - 8) * 14 + (y - 8) * 10;
        depthsMm.push(Math.round(wall));
      }
    }
  }

  return {
    frameIndex,
    width,
    height,
    depthsMm,
    sourceLabel: 'Synthetic 16×16 ToF Depth Simulation (JSON loader ready for real VL53L9 captures)',
  };
}

export function analyzeTofRoi(
  frame: TofFramePayload,
  roi: TofRoiBox
): TofFrameAnalysis {
  const cx = Math.floor(frame.width / 2);
  const cy = Math.floor(frame.height / 2);
  const centerRaw = frame.depthsMm[cy * frame.width + cx] ?? 0;
  const centerDistanceMm = centerRaw > 0 ? centerRaw : null;

  let validPixelCount = 0;
  let invalidPixelCount = 0;
  let minMm: number | null = null;
  let maxMm: number | null = null;
  let roiSum = 0;
  let roiCount = 0;

  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      const val = frame.depthsMm[y * frame.width + x] ?? 0;
      if (val > 0) {
        validPixelCount++;
        if (minMm === null || val < minMm) minMm = val;
        if (maxMm === null || val > maxMm) maxMm = val;

        if (x >= roi.x0 && x <= roi.x1 && y >= roi.y0 && y <= roi.y1) {
          roiSum += val;
          roiCount++;
        }
      } else {
        invalidPixelCount++;
      }
    }
  }

  return {
    centerDistanceMm,
    roiMeanMm: roiCount > 0 ? Math.round(roiSum / roiCount) : null,
    minMm,
    maxMm,
    validPixelCount,
    invalidPixelCount,
    totalPixels: frame.width * frame.height,
  };
}

// ============================================================================
// 6. CONCEPTUAL MCU MEMORY MAP EXPLORER
// ============================================================================

export interface MemoryState {
  sramTotalKb: number;
  staticDataKb: number;
  heapUsedKb: number;
  stackUsedKb: number;
  stackOverflow: boolean;
  lastEvent: string;
}

export function createInitialMemoryState(): MemoryState {
  return {
    sramTotalKb: 512,
    staticDataKb: 64,
    heapUsedKb: 96,
    stackUsedKb: 48,
    stackOverflow: false,
    lastEvent: 'Nominal SRAM layout: .data/.bss = 64 KB, Heap = 96 KB, Stack = 48 KB.',
  };
}

export function allocateMemoryBlock(
  state: MemoryState,
  target: 'heap' | 'stack',
  deltaKb: number
): MemoryState {
  const nextHeap =
    target === 'heap' ? Math.max(16, state.heapUsedKb + deltaKb) : state.heapUsedKb;
  const nextStack =
    target === 'stack' ? Math.max(16, state.stackUsedKb + deltaKb) : state.stackUsedKb;

  const totalUsed = state.staticDataKb + nextHeap + nextStack;
  const overflow = totalUsed > state.sramTotalKb;

  return {
    ...state,
    heapUsedKb: nextHeap,
    stackUsedKb: nextStack,
    stackOverflow: overflow,
    lastEvent: overflow
      ? `STACK/HEAP COLLISION DETECTED (${totalUsed} KB > ${state.sramTotalKb} KB SRAM) — MPU Guard Fault triggered!`
      : `Updated ${target.toUpperCase()} allocation: ${totalUsed} / ${state.sramTotalKb} KB SRAM used.`,
  };
}

// ============================================================================
// 7. EDUCATIONAL "DEBUG THIS SYSTEM" SCENARIOS
// ============================================================================

export interface DebugScenario {
  id: string;
  title: string;
  symptom: string;
  options: { id: string; label: string; isCorrect: boolean; explanation: string }[];
}

export const DEBUG_SCENARIOS: DebugScenario[] = [
  {
    id: 'dbg-spi',
    title: 'Bit-Shifted SPI Sensor Reads',
    symptom:
      'Your ESP32-S3 reads a known WHO_AM_I register (expected 0x61), but consistently receives 0xC2 (shifted left by 1 bit) on every SPI transaction.',
    options: [
      {
        id: 'opt-cpha',
        label: 'SPI CPHA / CPOL mode mismatch causing sampling on the wrong clock edge',
        isCorrect: true,
        explanation:
          'Correct! Sampling on the shifting edge instead of the valid mid-bit edge (e.g. Mode 0 vs Mode 1 or Mode 3) commonly shifts every received byte by one bit.',
      },
      {
        id: 'opt-pullup',
        label: 'Missing 4.7 kΩ pull-up resistors on MOSI and MISO',
        isCorrect: false,
        explanation:
          'SPI uses push-pull drivers, not open-drain like I2C. Missing pull-ups do not cause a consistent 1-bit shift.',
      },
      {
        id: 'opt-baud',
        label: 'Incorrect UART parity setting',
        isCorrect: false,
        explanation:
          'UART parity does not affect synchronous SPI transfers.',
      },
    ],
  },
  {
    id: 'dbg-i2c',
    title: 'BME680 Returns Immediate I2C NACK',
    symptom:
      'Every I2C probe to address 0x76 returns NACK immediately after the address byte, even though SDA/SCL have 4.7 kΩ pull-ups and power is 3.3V.',
    options: [
      {
        id: 'opt-sdo',
        label: 'SDO address-select pin is tied HIGH, placing the BME680 at 0x77 instead of 0x76',
        isCorrect: true,
        explanation:
          'Correct! On the BME680, SDO=GND selects 0x76 while SDO=VDDIO selects 0x77. Probing the alternate address confirms the wiring immediately.',
      },
      {
        id: 'opt-pwm',
        label: 'PWM duty cycle is set too low',
        isCorrect: false,
        explanation:
          'PWM timers are unrelated to I2C slave address acknowledgement.',
      },
      {
        id: 'opt-heap',
        label: 'Heap fragmentation in FreeRTOS',
        isCorrect: false,
        explanation:
          'An immediate hardware NACK on the 9th clock pulse indicates no slave matched the address on the bus.',
      },
    ],
  },
  {
    id: 'dbg-wdt',
    title: 'Periodic ESP32-S3 Watchdog Resets',
    symptom:
      'After adding a tight polling loop waiting for a sensor ready flag inside a high-priority FreeRTOS task, the MCU resets every 5 seconds with ESP_RST_TASK_WDT.',
    options: [
      {
        id: 'opt-yield',
        label: 'High-priority busy-wait loop starves the IDLE task so the Task Watchdog is never fed',
        isCorrect: true,
        explanation:
          'Correct! Replacing busy-wait polling with vTaskDelay() or an interrupt-driven semaphore yields the CPU so IDLE and lower-priority tasks run and feed the watchdog.',
      },
      {
        id: 'opt-sclk',
        label: 'SPI clock frequency is slightly below 1 MHz',
        isCorrect: false,
        explanation:
          'Slower SPI clocks do not starve the RTOS scheduler for 5 continuous seconds.',
      },
      {
        id: 'opt-ble',
        label: 'BLE advertising interval is set to 100 ms',
        isCorrect: false,
        explanation:
          'Standard BLE advertising intervals run asynchronously in the controller and do not trigger TWDT resets.',
      },
    ],
  },
];
