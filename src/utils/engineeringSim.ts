export interface PwmInput {
  frequencyHz: number;
  dutyPercent: number;
  supplyVoltage: number;
}

export interface PwmResult {
  frequencyHz: number;
  dutyFraction: number;
  periodSeconds: number;
  periodUs: number;
  highTimeUs: number;
  lowTimeUs: number;
  averageVoltage: number;
}

/**
 * Computes exact idealized PWM timing and average DC voltage:
 * Period = 1 / Frequency
 * High Time = Period * Duty Cycle (fractional)
 * Average Voltage = Supply Voltage * Duty Cycle (fractional)
 */
export function calculatePwmMetrics(input: PwmInput): PwmResult {
  const frequencyHz = Math.max(1, input.frequencyHz);
  const clampedDuty = Math.min(100, Math.max(0, input.dutyPercent));
  const dutyFraction = clampedDuty / 100;
  const supplyVoltage = Math.max(0, input.supplyVoltage);

  const periodSeconds = 1 / frequencyHz;
  const periodUs = periodSeconds * 1_000_000;
  const highTimeUs = periodUs * dutyFraction;
  const lowTimeUs = periodUs - highTimeUs;
  const averageVoltage = supplyVoltage * dutyFraction;

  return {
    frequencyHz,
    dutyFraction,
    periodSeconds,
    periodUs,
    highTimeUs,
    lowTimeUs,
    averageVoltage,
  };
}

export type UartParity = 'none' | 'even' | 'odd';

export interface UartBitSegment {
  label: string;
  level: 0 | 1;
  kind: 'idle' | 'start' | 'data' | 'parity' | 'stop';
}

/**
 * Generates an accurate UART serial frame (LSB first) with start, 8 data bits,
 * optional parity bit, and stop bit.
 */
export function buildUartFrame(byteValue: number, parity: UartParity): UartBitSegment[] {
  const byte = byteValue & 0xff;
  const segments: UartBitSegment[] = [
    { label: 'IDLE', level: 1, kind: 'idle' },
    { label: 'START', level: 0, kind: 'start' },
  ];

  let onesCount = 0;
  for (let bitIndex = 0; bitIndex < 8; bitIndex++) {
    const bit = ((byte >> bitIndex) & 1) as 0 | 1;
    onesCount += bit;
    segments.push({
      label: `D${bitIndex}`,
      level: bit,
      kind: 'data',
    });
  }

  if (parity !== 'none') {
    const isEvenOnes = onesCount % 2 === 0;
    const parityBit: 0 | 1 =
      parity === 'even' ? (isEvenOnes ? 0 : 1) : isEvenOnes ? 1 : 0;
    segments.push({
      label: parity === 'even' ? 'PAR(E)' : 'PAR(O)',
      level: parityBit,
      kind: 'parity',
    });
  }

  segments.push({ label: 'STOP', level: 1, kind: 'stop' });
  segments.push({ label: 'IDLE', level: 1, kind: 'idle' });
  return segments;
}

export interface SpiModeConfig {
  mode: 0 | 1 | 2 | 3;
  cpol: 0 | 1;
  cpha: 0 | 1;
  sampleEdge: 'Rising' | 'Falling';
}

export interface SpiDetailedModeConfig extends SpiModeConfig {
  changeEdge: 'Rising' | 'Falling';
  leadingEdge: 'Rising' | 'Falling';
  trailingEdge: 'Rising' | 'Falling';
}

export function getSpiModeConfig(mode: 0 | 1 | 2 | 3): SpiModeConfig {
  const cpol = (mode >= 2 ? 1 : 0) as 0 | 1;
  const cpha = (mode % 2 === 1 ? 1 : 0) as 0 | 1;
  const leadingEdge: 'Rising' | 'Falling' = cpol === 0 ? 'Rising' : 'Falling';
  const trailingEdge: 'Rising' | 'Falling' = cpol === 0 ? 'Falling' : 'Rising';
  const sampleEdge: 'Rising' | 'Falling' = cpha === 0 ? leadingEdge : trailingEdge;
  return { mode, cpol, cpha, sampleEdge };
}

export function getDetailedSpiModeConfig(mode: 0 | 1 | 2 | 3): SpiDetailedModeConfig {
  const base = getSpiModeConfig(mode);
  const leadingEdge: 'Rising' | 'Falling' = base.cpol === 0 ? 'Rising' : 'Falling';
  const trailingEdge: 'Rising' | 'Falling' = base.cpol === 0 ? 'Falling' : 'Rising';
  const changeEdge: 'Rising' | 'Falling' = base.cpha === 0 ? trailingEdge : leadingEdge;
  return { ...base, changeEdge, leadingEdge, trailingEdge };
}

export interface SpiBitWindow {
  bitIndex: number; // 7 down to 0 (MSB first)
  mosiBit: 0 | 1;
  misoBit: 0 | 1;
  /** Half-cycle units from CS# assertion (each full clock period = 2 half-cycles) */
  startHalfCycle: number;
  endHalfCycle: number;
  sampleHalfCycle: number;
  transitionHalfCycle: number;
}

export interface SpiClockEdge {
  halfCycle: number;
  kind: 'leading' | 'trailing';
  direction: 'Rising' | 'Falling';
  role: 'sample' | 'shift';
}

export interface SpiTimingDiagram {
  config: SpiDetailedModeConfig;
  mosiByte: number;
  misoByte: number;
  clockFreqKhz: number;
  bitPeriodUs: number;
  totalHalfCycles: number;
  firstBitValidBeforeLeadingEdge: boolean;
  clockEdges: SpiClockEdge[];
  bitWindows: SpiBitWindow[];
}

/**
 * Generates an accurate 8-bit MSB-first SPI timing model across Modes 0–3.
 * - Leading clock edge for bit k (k=0..7) occurs at halfCycle = 2 + k*2
 * - Trailing clock edge for bit k occurs at halfCycle = 3 + k*2
 * - CPHA = 0: data bit 0 is driven valid upon CS# low (halfCycle 1, BEFORE first leading edge),
 *   sampled on the leading edge (2 + k*2), and shifted on the trailing edge (3 + k*2).
 * - CPHA = 1: data bit 0 is shifted ON the leading edge (2 + k*2) and sampled on the
 *   trailing edge (3 + k*2), remaining held through the final half-cycle before CS# rises.
 */
export function generateSpiTiming(
  mode: 0 | 1 | 2 | 3,
  mosiByte: number,
  misoByte: number,
  clockFreqKhz = 1000
): SpiTimingDiagram {
  const config = getDetailedSpiModeConfig(mode);
  const safeFreq = Math.max(10, clockFreqKhz);
  const bitPeriodUs = 1000 / safeFreq;
  const mosi = mosiByte & 0xff;
  const miso = misoByte & 0xff;

  const clockEdges: SpiClockEdge[] = [];
  const bitWindows: SpiBitWindow[] = [];

  for (let k = 0; k < 8; k++) {
    const bitIndex = 7 - k;
    const mosiBit = ((mosi >> bitIndex) & 1) as 0 | 1;
    const misoBit = ((miso >> bitIndex) & 1) as 0 | 1;

    const leadingHc = 2 + k * 2;
    const trailingHc = 3 + k * 2;

    clockEdges.push({
      halfCycle: leadingHc,
      kind: 'leading',
      direction: config.leadingEdge,
      role: config.cpha === 0 ? 'sample' : 'shift',
    });
    clockEdges.push({
      halfCycle: trailingHc,
      kind: 'trailing',
      direction: config.trailingEdge,
      role: config.cpha === 0 ? 'shift' : 'sample',
    });

    const startHalfCycle = config.cpha === 0 ? leadingHc - 1 : leadingHc;
    const endHalfCycle = startHalfCycle + 2;
    const sampleHalfCycle = config.cpha === 0 ? leadingHc : trailingHc;
    const transitionHalfCycle = config.cpha === 0 ? trailingHc : leadingHc;

    bitWindows.push({
      bitIndex,
      mosiBit,
      misoBit,
      startHalfCycle,
      endHalfCycle,
      sampleHalfCycle,
      transitionHalfCycle,
    });
  }

  return {
    config,
    mosiByte: mosi,
    misoByte: miso,
    clockFreqKhz: safeFreq,
    bitPeriodUs,
    totalHalfCycles: 20,
    firstBitValidBeforeLeadingEdge: config.cpha === 0,
    clockEdges,
    bitWindows,
  };
}

export interface MotoNavManeuver {
  index: number;
  instruction: string;
  direction: 'straight' | 'right' | 'left' | 'arrive';
  gpsLabel: string;
  segmentBytes: string;
}

export const MOTONAV_DEMO_MANEUVERS: MotoNavManeuver[] = [
  {
    index: 0,
    instruction: 'Proceed Straight — Waypoint 1 → 2',
    direction: 'straight',
    gpsLabel: 'GPS Pt 1–2 (Stored Local)',
    segmentBytes: '0xAA 0x3E 0x01 0x04 0x03',
  },
  {
    index: 1,
    instruction: 'Turn Right — Maneuver 2 of 3',
    direction: 'right',
    gpsLabel: 'GPS Pt 2–3 (GNSS Tracking)',
    segmentBytes: '0x12 0x48 0x7A 0x02 0x9F',
  },
  {
    index: 2,
    instruction: 'Turn Left — Maneuver 3 of 3',
    direction: 'left',
    gpsLabel: 'GPS Pt 3–4 (GNSS Tracking)',
    segmentBytes: '0x14 0x62 0x5C 0x03 0xC4',
  },
  {
    index: 3,
    instruction: 'Destination Reached (4 GPS Points Complete)',
    direction: 'arrive',
    gpsLabel: 'GPS Pt 4 (Route Complete)',
    segmentBytes: 'CRC16: 0x4E2A · ACK: 0x06',
  },
];

export interface SyntheticPointCloud {
  /** Interleaved [x, y, z, intensity] stored in Float32Array */
  points: Float32Array;
  pointCount: number;
  /** Interleaved [x, y, z] trajectory positions */
  trajectory: Float32Array;
  trajectorySteps: number;
}

/**
 * Deterministically builds a synthetic LiDAR corridor point cloud and vehicle
 * trajectory in Float32Array buffers (explicitly synthetic demonstration data).
 */
export function createSyntheticLidarCloud(): SyntheticPointCloud {
  const trajectorySteps = 60;
  const trajectory = new Float32Array(trajectorySteps * 3);

  for (let i = 0; i < trajectorySteps; i++) {
    const t = i / (trajectorySteps - 1);
    const x = -18 + t * 36;
    const z = Math.sin(t * Math.PI * 1.4) * 4.2;
    const y = 0.4 + Math.sin(t * Math.PI) * 0.25;
    trajectory[i * 3] = x;
    trajectory[i * 3 + 1] = y;
    trajectory[i * 3 + 2] = z;
  }

  const pointList: number[] = [];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Corridor walls & roadside structures along trajectory
  for (let i = 0; i < trajectorySteps; i++) {
    const cx = trajectory[i * 3];
    const cz = trajectory[i * 3 + 2];

    for (let side = -1; side <= 1; side += 2) {
      const wallOffset = 6.2 + (rand() - 0.5) * 1.1;
      for (let layer = 0; layer < 5; layer++) {
        const px = cx + (rand() - 0.5) * 0.85;
        const py = 0.2 + layer * 0.82 + (rand() - 0.5) * 0.2;
        const pz = cz + side * wallOffset + (rand() - 0.5) * 0.35;
        const intensity = 0.45 + layer * 0.11;
        pointList.push(px, py, pz, intensity);
      }
    }

    // Ground plane returns
    for (let g = 0; g < 3; g++) {
      const px = cx + (rand() - 0.5) * 1.4;
      const pz = cz + (rand() - 0.5) * 9.5;
      const py = (rand() - 0.5) * 0.08;
      pointList.push(px, py, pz, 0.22);
    }
  }

  return {
    points: new Float32Array(pointList),
    pointCount: pointList.length / 4,
    trajectory,
    trajectorySteps,
  };
}

export interface ProjectedPoint {
  screenX: number;
  screenY: number;
  depth: number;
  visible: boolean;
}

/**
 * Pure 3D yaw/pitch perspective projection for Canvas rendering.
 */
export function projectPoint3D(
  x: number,
  y: number,
  z: number,
  yawRad: number,
  pitchRad: number,
  zoom: number,
  width: number,
  height: number
): ProjectedPoint {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const cosP = Math.cos(pitchRad);
  const sinP = Math.sin(pitchRad);

  // Rotate around Y (yaw)
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  // Rotate around X (pitch)
  const y2 = y * cosP - z1 * sinP;
  const z2 = y * sinP + z1 * cosP;

  const cameraDist = 34 / Math.max(0.4, zoom);
  const depth = z2 + cameraDist;
  if (depth <= 1.2) {
    return { screenX: 0, screenY: 0, depth, visible: false };
  }

  const focal = Math.min(width, height) * 1.05;
  const scale = focal / depth;

  return {
    screenX: width * 0.5 + x1 * scale,
    screenY: height * 0.54 - y2 * scale,
    depth,
    visible: true,
  };
}
