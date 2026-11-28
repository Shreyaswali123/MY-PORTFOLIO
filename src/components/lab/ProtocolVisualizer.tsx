import { useEffect, useMemo, useState } from 'react';
import {
  buildUartFrame,
  generateSpiTiming,
  type UartParity,
} from '../../utils/engineeringSim';

export type ProtocolTab = 'uart' | 'i2c' | 'spi' | 'ble';

interface ProtocolVisualizerProps {
  initialProtocol?: ProtocolTab;
}

const UART_PRESETS = [
  { label: "0x41 ('A')", value: 0x41 },
  { label: "0x53 ('S')", value: 0x53 },
  { label: '0xD0 (ID)', value: 0xd0 },
  { label: '0xAA (SYNC)', value: 0xaa },
];

const SPI_PAYLOAD_PRESETS = [
  { label: 'MOSI 0xA5 / MISO 0x3C', mosi: 0xa5, miso: 0x3c },
  { label: 'MOSI 0xD0 / MISO 0x61 (BME680)', mosi: 0xd0, miso: 0x61 },
  { label: 'MOSI 0x9F / MISO 0xEF (Flash ID)', mosi: 0x9f, miso: 0xef },
  { label: 'MOSI 0x55 / MISO 0xAA (Toggle)', mosi: 0x55, miso: 0xaa },
];

export function ProtocolVisualizer({ initialProtocol = 'uart' }: ProtocolVisualizerProps) {
  const [protocol, setProtocol] = useState<ProtocolTab>(initialProtocol);

  useEffect(() => {
    setProtocol(initialProtocol);
  }, [initialProtocol]);

  // UART state
  const [baudRate, setBaudRate] = useState<number>(115200);
  const [uartByte, setUartByte] = useState<number>(0x41);
  const [parity, setParity] = useState<UartParity>('none');

  // SPI state
  const [spiMode, setSpiMode] = useState<0 | 1 | 2 | 3>(0);
  const [spiPresetIdx, setSpiPresetIdx] = useState<number>(0);
  const [spiClockKhz, setSpiClockKhz] = useState<number>(1000);

  const uartSegments = useMemo(
    () => buildUartFrame(uartByte, parity),
    [uartByte, parity]
  );

  const bitDurationUs = 1_000_000 / baudRate;
  const spiPreset = SPI_PAYLOAD_PRESETS[spiPresetIdx] ?? SPI_PAYLOAD_PRESETS[0];
  const spiTiming = useMemo(
    () => generateSpiTiming(spiMode, spiPreset.mosi, spiPreset.miso, spiClockKhz),
    [spiMode, spiPreset.mosi, spiPreset.miso, spiClockKhz]
  );

  // Build exact SVG paths for SCLK, MOSI, MISO from spiTiming
  const spiSvg = useMemo(() => {
    const xOrigin = 66;
    const hcWidth = 28; // 20 half-cycles * 28 = 560px -> viewBox width 650
    const xAt = (hc: number) => xOrigin + hc * hcWidth;

    const csPath = `M ${xAt(0)} 24 H ${xAt(1)} V 44 H ${xAt(19)} V 24 H ${xAt(20)}`;

    const idleY = spiTiming.config.cpol === 1 ? 66 : 92;
    const activeY = spiTiming.config.cpol === 1 ? 92 : 66;
    const sclkParts: string[] = [`M ${xAt(0)} ${idleY} H ${xAt(2)}`];
    for (let k = 0; k < 8; k++) {
      const lead = 2 + k * 2;
      const trail = 3 + k * 2;
      sclkParts.push(`V ${activeY} H ${xAt(trail)} V ${idleY} H ${xAt(lead + 2)}`);
    }
    sclkParts.push(`H ${xAt(20)}`);

    const buildDataPath = (
      pickBit: (w: (typeof spiTiming.bitWindows)[number]) => 0 | 1,
      highY: number,
      lowY: number,
      midY: number
    ) => {
      const first = spiTiming.bitWindows[0];
      const parts: string[] = [`M ${xAt(0)} ${midY} H ${xAt(first.startHalfCycle)}`];
      let prevY = midY;
      for (const w of spiTiming.bitWindows) {
        const y = pickBit(w) === 1 ? highY : lowY;
        const sx = xAt(w.startHalfCycle);
        const ex = xAt(w.endHalfCycle);
        if (y !== prevY) {
          parts.push(`V ${y}`);
        }
        parts.push(`H ${ex}`);
        prevY = y;
      }
      const lastEnd = spiTiming.bitWindows[spiTiming.bitWindows.length - 1].endHalfCycle;
      if (lastEnd < 19) {
        parts.push(`H ${xAt(19)}`);
      }
      parts.push(`V ${midY} H ${xAt(20)}`);
      return parts.join(' ');
    };

    const mosiPath = buildDataPath((w) => w.mosiBit, 118, 144, 131);
    const misoPath = buildDataPath((w) => w.misoBit, 172, 198, 185);

    return { xAt, csPath, sclkPath: sclkParts.join(' '), mosiPath, misoPath };
  }, [spiTiming]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Embedded Communication Protocol Logic Analyzer
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Inspect digital framing across UART, I2C (BME680 register read), hardware-accurate SPI Modes 0–3 (CPOL/CPHA timing), and MotoNav BLE/GATT application layers.
          </p>
        </div>

        <div
          role="group"
          aria-label="Select communication protocol"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-border-subtle bg-bg-primary p-1"
        >
          {(
            [
              { id: 'uart', label: 'UART' },
              { id: 'i2c', label: 'I2C (BME680)' },
              { id: 'spi', label: 'SPI (Modes 0–3)' },
              { id: 'ble', label: 'BLE / GATT' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setProtocol(tab.id)}
              aria-pressed={protocol === tab.id}
              className={`rounded-md px-3 py-1.5 font-mono text-xs whitespace-nowrap transition-colors cursor-pointer ${
                protocol === tab.id
                  ? 'bg-surface-card text-accent-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* UART VIEW */}
      {protocol === 'uart' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border-subtle bg-bg-secondary p-4 text-xs">
            <div className="flex items-center gap-2">
              <label htmlFor="uart-baud" className="font-mono text-text-secondary">
                Baud:
              </label>
              <select
                id="uart-baud"
                value={baudRate}
                onChange={(e) => setBaudRate(Number(e.target.value))}
                className="rounded-md border border-border-subtle bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-primary"
              >
                <option value={9600}>9600 bps</option>
                <option value={115200}>115200 bps</option>
                <option value={921600}>921600 bps</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="uart-byte" className="font-mono text-text-secondary">
                Payload:
              </label>
              <select
                id="uart-byte"
                value={uartByte}
                onChange={(e) => setUartByte(Number(e.target.value))}
                className="rounded-md border border-border-subtle bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-primary"
              >
                {UART_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="uart-parity" className="font-mono text-text-secondary">
                Parity:
              </label>
              <select
                id="uart-parity"
                value={parity}
                onChange={(e) => setParity(e.target.value as UartParity)}
                className="rounded-md border border-border-subtle bg-bg-primary px-2.5 py-1.5 font-mono text-xs text-text-primary"
              >
                <option value="none">None (8N1)</option>
                <option value="even">Even (8E1)</option>
                <option value="odd">Odd (8O1)</option>
              </select>
            </div>

            <span className="ml-auto font-mono text-accent-primary tabular-nums">
              1 bit = {bitDurationUs.toFixed(2)} µs · Frame = {(bitDurationUs * (uartSegments.length - 2)).toFixed(1)} µs
            </span>
          </div>

          <div
            data-instrument-dark="true"
            className="overflow-x-auto rounded-xl border border-[#263544] bg-[#080D14] p-4"
          >
            <svg
              viewBox={`0 0 ${uartSegments.length * 52 + 40} 130`}
              className="min-w-[580px] w-full h-auto"
              role="img"
              aria-label={`UART serial waveform for byte 0x${uartByte.toString(16).toUpperCase()} at ${baudRate} baud`}
            >
              {uartSegments.map((seg, idx) => {
                const x = 20 + idx * 52;
                const y = seg.level === 1 ? 34 : 88;
                const prev = idx > 0 ? uartSegments[idx - 1] : null;
                const prevY = prev ? (prev.level === 1 ? 34 : 88) : y;
                const strokeColor =
                  seg.kind === 'start'
                    ? '#F59E0B'
                    : seg.kind === 'stop'
                    ? '#34D399'
                    : seg.kind === 'parity'
                    ? '#627BFF'
                    : '#00D1FF';

                return (
                  <g key={`${seg.label}-${idx}`}>
                    <rect
                      x={x}
                      y="20"
                      width="52"
                      height="82"
                      fill="none"
                      stroke="rgba(38,53,68,0.45)"
                      strokeWidth="0.7"
                    />
                    {prev && prevY !== y && (
                      <line x1={x} y1={prevY} x2={x} y2={y} stroke={strokeColor} strokeWidth="2.2" />
                    )}
                    <line x1={x} y1={y} x2={x + 52} y2={y} stroke={strokeColor} strokeWidth="2.2" />
                    <text
                      x={x + 26}
                      y="116"
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="9"
                    >
                      {seg.label}
                    </text>
                    <text
                      x={x + 26}
                      y={seg.level === 1 ? 29 : 81}
                      textAnchor="middle"
                      fill="#F1F5F9"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="9"
                    >
                      {seg.level}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* I2C VIEW */}
      {protocol === 'i2c' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4 font-mono text-xs text-text-secondary">
            Register Read Sequence (Smart Fruit Bowl — BME680 Chip ID Register{' '}
            <span className="text-accent-primary">0xD0</span> at 7-bit address{' '}
            <span className="text-accent-primary">0x76</span> → Expected ID{' '}
            <span className="text-status-ok">0x61</span>)
          </div>

          <div
            data-instrument-dark="true"
            className="overflow-x-auto rounded-xl border border-[#263544] bg-[#080D14] p-4"
          >
            <svg
              viewBox="0 0 680 170"
              className="min-w-[600px] w-full h-auto"
              role="img"
              aria-label="I2C SDA and SCL transaction diagram reading register 0xD0 from BME680 address 0x76"
            >
              <text x="14" y="48" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="10">
                SCL
              </text>
              <path
                d="M 54 34 H 92 V 62 H 112 V 34 H 132 V 62 H 152 V 34 H 172 V 62 H 192 V 34 H 212 V 62 H 232 V 34 H 252 V 62 H 272 V 34 H 292 V 62 H 312 V 34 H 332 V 62 H 352 V 34 H 372 V 62 H 392 V 34 H 412 V 62 H 432 V 34 H 452 V 62 H 472 V 34 H 492 V 62 H 512 V 34 H 532 V 62 H 552 V 34 H 572 V 62 H 592 V 34 H 646"
                fill="none"
                stroke="#627BFF"
                strokeWidth="1.8"
              />
              <text x="14" y="116" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="10">
                SDA
              </text>
              <path d="M 54 96 H 78 V 126 H 104" fill="none" stroke="#F59E0B" strokeWidth="2" />
              <rect x="104" y="96" width="128" height="30" rx="3" fill="rgba(0,209,255,0.12)" stroke="#00D1FF" strokeWidth="1.4" />
              <text x="168" y="115" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
                ADDR 0x76 + W(0)
              </text>
              <rect x="236" y="96" width="44" height="30" rx="3" fill="rgba(52,211,153,0.14)" stroke="#34D399" strokeWidth="1.4" />
              <text x="258" y="115" textAnchor="middle" fill="#34D399" fontFamily="JetBrains Mono, monospace" fontSize="9">
                ACK
              </text>
              <rect x="284" y="96" width="128" height="30" rx="3" fill="rgba(0,209,255,0.12)" stroke="#00D1FF" strokeWidth="1.4" />
              <text x="348" y="115" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
                REG 0xD0 (ID)
              </text>
              <rect x="416" y="96" width="44" height="30" rx="3" fill="rgba(52,211,153,0.14)" stroke="#34D399" strokeWidth="1.4" />
              <text x="438" y="115" textAnchor="middle" fill="#34D399" fontFamily="JetBrains Mono, monospace" fontSize="9">
                ACK
              </text>
              <rect x="464" y="96" width="116" height="30" rx="3" fill="rgba(98,123,255,0.14)" stroke="#627BFF" strokeWidth="1.4" />
              <text x="522" y="115" textAnchor="middle" fill="#F1F5F9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
                READ 0x61 + NACK
              </text>
              <path d="M 584 126 H 614 V 96 H 646" fill="none" stroke="#34D399" strokeWidth="2" />
              <text x="78" y="148" textAnchor="middle" fill="#F59E0B" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
                START
              </text>
              <text x="614" y="148" textAnchor="middle" fill="#34D399" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
                STOP
              </text>
              <text x="348" y="148" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8.5">
                Open-drain pull-ups · SDA transitions valid only while SCL is LOW (except START/STOP)
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* HARDWARE-ACCURATE SPI MODES 0-3 VIEW */}
      {protocol === 'spi' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-subtle bg-bg-secondary p-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-text-secondary">SPI Mode:</span>
              {([0, 1, 2, 3] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSpiMode(m)}
                  aria-pressed={spiMode === m}
                  className={`rounded-md border px-2.5 py-1 font-mono text-xs cursor-pointer ${
                    spiMode === m
                      ? 'border-accent-primary bg-accent-primary/15 text-accent-primary'
                      : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Mode {m}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <label htmlFor="spi-payload" className="font-mono text-text-secondary">
                  Bytes:
                </label>
                <select
                  id="spi-payload"
                  value={spiPresetIdx}
                  onChange={(e) => setSpiPresetIdx(Number(e.target.value))}
                  className="rounded-md border border-border-subtle bg-bg-primary px-2 py-1 font-mono text-xs text-text-primary"
                >
                  {SPI_PAYLOAD_PRESETS.map((p, idx) => (
                    <option key={p.label} value={idx}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <label htmlFor="spi-clk" className="font-mono text-text-secondary">
                  SCLK:
                </label>
                <select
                  id="spi-clk"
                  value={spiClockKhz}
                  onChange={(e) => setSpiClockKhz(Number(e.target.value))}
                  className="rounded-md border border-border-subtle bg-bg-primary px-2 py-1 font-mono text-xs text-text-primary"
                >
                  <option value={500}>500 kHz</option>
                  <option value={1000}>1 MHz</option>
                  <option value={4000}>4 MHz</option>
                  <option value={10000}>10 MHz</option>
                </select>
              </div>
            </div>
          </div>

          {/* Timing Specification Readout */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-border-subtle bg-bg-secondary/70 p-3.5 font-mono text-[11px] sm:grid-cols-4">
            <div>
              <span className="text-text-secondary">CPOL / CPHA</span>
              <div className="mt-0.5 font-semibold text-accent-primary tabular-nums">
                CPOL={spiTiming.config.cpol} · CPHA={spiTiming.config.cpha}
              </div>
            </div>
            <div>
              <span className="text-text-secondary">SCLK Idle State</span>
              <div className="mt-0.5 font-semibold text-text-primary">
                {spiTiming.config.cpol === 0 ? 'LOW (0V)' : 'HIGH (3.3V)'}
              </div>
            </div>
            <div>
              <span className="text-text-secondary">Sample Edge (Green)</span>
              <div className="mt-0.5 font-semibold text-status-ok">
                {spiTiming.config.sampleEdge} ({spiTiming.config.cpha === 0 ? 'Leading' : 'Trailing'})
              </div>
            </div>
            <div>
              <span className="text-text-secondary">Shift Edge (Amber)</span>
              <div className="mt-0.5 font-semibold text-status-dev">
                {spiTiming.config.changeEdge} · T={spiTiming.bitPeriodUs.toFixed(2)} µs
              </div>
            </div>
          </div>

          {/* Hardware-Accurate Multi-Channel Timing SVG */}
          <div
            data-instrument-dark="true"
            className="overflow-x-auto rounded-xl border border-[#263544] bg-[#080D14] p-4"
          >
            <svg
              viewBox="0 0 650 232"
              className="min-w-[600px] w-full h-auto"
              data-testid="spi-timing-svg"
              data-spi-mode={spiMode}
              data-cpha={spiTiming.config.cpha}
              data-cpol={spiTiming.config.cpol}
              role="img"
              aria-label={`Hardware-accurate SPI Mode ${spiMode} timing diagram (CPOL=${spiTiming.config.cpol}, CPHA=${spiTiming.config.cpha})`}
            >
              {/* Vertical Clock Edge Markers (Sample = Green dashed, Shift = Amber dotted) */}
              {spiTiming.clockEdges.map((edge) => {
                const x = spiSvg.xAt(edge.halfCycle);
                const isSample = edge.role === 'sample';
                return (
                  <g key={`edge-${edge.halfCycle}`}>
                    <line
                      x1={x}
                      y1="56"
                      x2={x}
                      y2="206"
                      stroke={isSample ? '#34D399' : '#F59E0B'}
                      strokeOpacity={isSample ? 0.52 : 0.28}
                      strokeDasharray={isSample ? '4 3' : '2 4'}
                      strokeWidth={isSample ? 1.2 : 0.9}
                    />
                    {isSample && (
                      <polygon
                        points={`${x},54 ${x - 3.5},60 ${x + 3.5},60`}
                        fill="#34D399"
                      />
                    )}
                  </g>
                );
              })}

              {/* CS# Active Low */}
              <text x="10" y="38" fill="#F59E0B" fontFamily="JetBrains Mono, monospace" fontSize="10">
                CS#
              </text>
              <path d={spiSvg.csPath} fill="none" stroke="#F59E0B" strokeWidth="2" />

              {/* SCLK */}
              <text x="10" y="83" fill="#627BFF" fontFamily="JetBrains Mono, monospace" fontSize="10">
                SCLK
              </text>
              <path d={spiSvg.sclkPath} fill="none" stroke="#627BFF" strokeWidth="2" />

              {/* MOSI */}
              <text x="10" y="135" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="10">
                MOSI
              </text>
              <path d={spiSvg.mosiPath} fill="none" stroke="#00D1FF" strokeWidth="2.1" />
              {spiTiming.bitWindows.map((w) => {
                const cx = spiSvg.xAt((w.startHalfCycle + w.endHalfCycle) / 2);
                const sampleX = spiSvg.xAt(w.sampleHalfCycle);
                return (
                  <g key={`mosi-bit-${w.bitIndex}`}>
                    <text
                      x={cx}
                      y={w.mosiBit === 1 ? 113 : 156}
                      textAnchor="middle"
                      fill="#E2E8F0"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="8.5"
                    >
                      b{w.bitIndex}={w.mosiBit}
                    </text>
                    <circle
                      cx={sampleX}
                      cy={w.mosiBit === 1 ? 118 : 144}
                      r="3"
                      fill="#34D399"
                    />
                  </g>
                );
              })}

              {/* MISO */}
              <text x="10" y="189" fill="#34D399" fontFamily="JetBrains Mono, monospace" fontSize="10">
                MISO
              </text>
              <path d={spiSvg.misoPath} fill="none" stroke="#34D399" strokeWidth="2.1" />
              {spiTiming.bitWindows.map((w) => {
                const cx = spiSvg.xAt((w.startHalfCycle + w.endHalfCycle) / 2);
                const sampleX = spiSvg.xAt(w.sampleHalfCycle);
                return (
                  <g key={`miso-bit-${w.bitIndex}`}>
                    <text
                      x={cx}
                      y={w.misoBit === 1 ? 168 : 210}
                      textAnchor="middle"
                      fill="#A7F3D0"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="8.5"
                    >
                      {w.misoBit}
                    </text>
                    <circle
                      cx={sampleX}
                      cy={w.misoBit === 1 ? 172 : 198}
                      r="2.8"
                      fill="#00D1FF"
                    />
                  </g>
                );
              })}

              {/* Timing Alignment Annotation */}
              <text
                x="66"
                y="226"
                fill="#94A3B8"
                fontFamily="JetBrains Mono, monospace"
                fontSize="8.5"
              >
                {spiTiming.firstBitValidBeforeLeadingEdge
                  ? 'CPHA=0: MSB b7 driven valid at CS# falling edge (BEFORE leading SCLK edge), sampled on leading edge.'
                  : 'CPHA=1: MSB b7 shifted ON leading SCLK edge and sampled on trailing SCLK edge (green dots).'}
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* BLE / GATT APPLICATION LAYER VIEW */}
      {protocol === 'ble' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4 text-xs leading-relaxed text-text-secondary">
            <span className="font-mono text-accent-primary">Simplified Application-Layer GATT View</span> — Represents
            the verified MotoNav NimBLE GATT route-transfer design (not a raw 2.4 GHz PHY packet capture).
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-border-subtle bg-bg-primary p-4">
              <div className="font-mono text-[11px] text-accent-primary">GATT Service (ESP32-S3 NimBLE)</div>
              <div className="mt-1 font-display text-sm font-semibold text-text-primary">
                MotoNav Route Transfer Service
              </div>
              <p className="mt-2 text-xs text-text-secondary">
                Advertises peripheral availability and manages Android connection lifecycle events cleanly.
              </p>
            </div>

            <div className="rounded-xl border border-border-subtle bg-bg-primary p-4">
              <div className="font-mono text-[11px] text-accent-secondary">RX Characteristic (Write)</div>
              <div className="mt-1 font-display text-sm font-semibold text-text-primary">
                Segmented Route Payload (62B)
              </div>
              <p className="mt-2 text-xs text-text-secondary">
                Carries 4 GPS waypoints and 3 navigation maneuvers split into MTU-safe segments with CRC validation.
              </p>
            </div>

            <div className="rounded-xl border border-border-subtle bg-bg-primary p-4">
              <div className="font-mono text-[11px] text-status-ok">TX Characteristic (Notify)</div>
              <div className="mt-1 font-display text-sm font-semibold text-text-primary">
                ACK / CRC Verification Status
              </div>
              <p className="mt-2 text-xs text-text-secondary">
                Confirms segment receipt and checksum integrity before committing the route to local navigation memory.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProtocolVisualizer;
