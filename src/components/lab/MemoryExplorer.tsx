import { useState } from 'react';
import { AlertTriangle, Cpu, Layers, Plus, RotateCcw } from 'lucide-react';
import {
  allocateMemoryBlock,
  createInitialMemoryState,
  type MemoryState,
} from '../../utils/phase2Engines';

const MMIO_REGISTERS = [
  { addr: '0x60013000', name: 'I2C0_CTR_REG', value: '0x00000014', detail: 'Master mode enabled · Open-drain SDA/SCL' },
  { addr: '0x60004004', name: 'GPIO_OUT_REG', value: '0x00024001', detail: 'OLED CS# & Status LED pins' },
  { addr: '0x6001F000', name: 'TIMG0_WDTCONFIG0', value: '0x80001000', detail: 'Hardware Watchdog Stage 0 armed' },
  { addr: '0x60000000', name: 'UART0_FIFO_REG', value: '0x00000041', detail: 'GNSS / Serial diagnostic TX FIFO' },
];

export function MemoryExplorer() {
  const [mem, setMem] = useState<MemoryState>(() => createInitialMemoryState());
  const [selectedRegion, setSelectedRegion] = useState<'flash' | 'sram' | 'mmio'>('sram');

  const sramUsedKb = mem.staticDataKb + mem.heapUsedKb + mem.stackUsedKb;
  const freeKb = Math.max(0, mem.sramTotalKb - sramUsedKb);

  const staticPct = (mem.staticDataKb / mem.sramTotalKb) * 100;
  const heapPct = (mem.heapUsedKb / mem.sramTotalKb) * 100;
  const stackPct = (mem.stackUsedKb / mem.sramTotalKb) * 100;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            Microcontroller Memory Map &amp; Stack/Heap Explorer
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Conceptual 32-bit ESP32-S3 memory model (Flash, Vector Table, 512 KB SRAM with Heap ↑ / Stack ↓ collision detection, and Peripheral MMIO registers).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMem(createInitialMemoryState())}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary px-3 font-mono text-xs text-text-primary hover:border-accent-primary/50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Memory</span>
        </button>
      </div>

      {/* Overflow Alert */}
      {mem.stackOverflow && (
        <div
          data-testid="memory-overflow-alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/50 bg-rose-500/12 p-3.5 text-xs text-text-primary"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <div>
            <div className="font-mono font-semibold text-rose-400">
              HARD FAULT: SRAM STACK / HEAP COLLISION DETECTED
            </div>
            <p className="mt-0.5 text-text-secondary">{mem.lastEvent}</p>
          </div>
        </div>
      )}

      {/* Allocation Action Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle bg-bg-secondary p-3.5">
        <button
          type="button"
          onClick={() => setMem((prev) => allocateMemoryBlock(prev, 'heap', 48))}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent-primary/50 bg-accent-primary/15 px-3 font-mono text-xs text-accent-primary cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>malloc(48 KB) → Heap ↑</span>
        </button>

        <button
          type="button"
          onClick={() => setMem((prev) => allocateMemoryBlock(prev, 'stack', 64))}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent-secondary/50 bg-accent-secondary/15 px-3 font-mono text-xs text-accent-secondary cursor-pointer"
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Recurse Frame (64 KB) → Stack ↓</span>
        </button>

        <button
          type="button"
          onClick={() => setMem((prev) => allocateMemoryBlock(prev, 'stack', 380))}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-500/90 px-3 font-mono text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Trigger Stack Overflow</span>
        </button>

        <span className="ml-auto font-mono text-[11px] text-text-secondary tabular-nums">
          Free SRAM: {freeKb} KB / {mem.sramTotalKb} KB
        </span>
      </div>

      {/* Main Split: 32-bit Address Map + SRAM Visualizer & MMIO Registers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Conceptual 32-bit Address Space */}
        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4 lg:col-span-5 space-y-2.5">
          <div className="font-mono text-xs text-text-primary">Conceptual 32-bit Address Map</div>
          {[
            {
              id: 'flash' as const,
              addr: '0x4200_0000 – 0x427F_FFFF',
              name: 'Flash (.text / .rodata / Vector Table)',
              size: '8 MB QSPI',
              desc: 'Stores compiled ESP-IDF firmware binary, interrupt vectors, and constant lookup tables.',
            },
            {
              id: 'sram' as const,
              addr: '0x3FC8_8000 – 0x3FD0_7FFF',
              name: 'Internal SRAM (.data / .bss / Heap / Stack)',
              size: '512 KB',
              desc: 'Static globals at low addresses, dynamic Heap growing upward, and RTOS task Stacks growing downward.',
            },
            {
              id: 'mmio' as const,
              addr: '0x6000_0000 – 0x600C_FFFF',
              name: 'Peripheral MMIO Registers',
              size: 'I2C · SPI · UART · WDT',
              desc: 'Memory-mapped hardware control & status registers accessed via volatile pointers.',
            },
          ].map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() => setSelectedRegion(region.id)}
              aria-pressed={selectedRegion === region.id}
              className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                selectedRegion === region.id
                  ? 'border-accent-primary bg-surface-card'
                  : 'border-border-subtle bg-bg-primary/60 hover:border-border-subtle'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-accent-primary">{region.addr}</span>
                <span className="text-text-secondary">{region.size}</span>
              </div>
              <div className="mt-1 font-display text-xs font-semibold text-text-primary">
                {region.name}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">{region.desc}</p>
            </button>
          ))}
        </div>

        {/* Right: Live SRAM Allocation Bar & Peripheral Register Inspector */}
        <div className="space-y-4 lg:col-span-7">
          <div
            data-instrument-dark="true"
            className="rounded-xl border border-[#263544] bg-[#080D14] p-4 space-y-3"
          >
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-[#F1F5F9]">INTERNAL SRAM LAYOUT ({mem.sramTotalKb} KB)</span>
              <span className={mem.stackOverflow ? 'text-rose-400' : 'text-[#34D399]'}>
                {mem.stackOverflow ? 'OVERFLOW FAULT' : 'NOMINAL'}
              </span>
            </div>

            {/* Linear SRAM Bar showing .data/.bss + Heap -> [Free] <- Stack */}
            <div className="flex h-12 w-full overflow-hidden rounded-lg border border-[#263544] bg-[#0D1622] font-mono text-[10px]">
              <div
                style={{ width: `${Math.min(100, staticPct)}%` }}
                className="flex items-center justify-center bg-[#334155] text-[#F1F5F9] truncate px-1"
                title={`.data/.bss: ${mem.staticDataKb} KB`}
              >
                .data {mem.staticDataKb}K
              </div>
              <div
                style={{ width: `${Math.min(100 - staticPct, heapPct)}%` }}
                className="flex items-center justify-center bg-[#00D1FF]/80 text-[#061018] font-semibold truncate px-1"
                title={`Heap: ${mem.heapUsedKb} KB`}
              >
                Heap {mem.heapUsedKb}K →
              </div>
              <div className="flex-1 flex items-center justify-center text-[#64748B] truncate px-1">
                {freeKb > 0 ? `Free ${freeKb}K` : ''}
              </div>
              <div
                style={{ width: `${Math.min(100, stackPct)}%` }}
                className={`flex items-center justify-center font-semibold truncate px-1 ${
                  mem.stackOverflow ? 'bg-rose-500 text-white' : 'bg-[#627BFF]/85 text-white'
                }`}
                title={`Stack: ${mem.stackUsedKb} KB`}
              >
                ← Stack {mem.stackUsedKb}K
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px] text-[#94A3B8]">
              <span>0x3FC8_8000 (Low SRAM)</span>
              <span className="text-[#00D1FF]">{mem.lastEvent}</span>
              <span>0x3FD0_7FFF (Top of Stack)</span>
            </div>
          </div>

          {/* Register Inspector */}
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
            <div className="flex items-center gap-2 font-mono text-xs text-text-primary">
              <Cpu className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
              <span>MMIO Peripheral Register Inspector (Illustrative)</span>
            </div>
            <div className="mt-3 divide-y divide-border-subtle/70 font-mono text-[11px]">
              {MMIO_REGISTERS.map((reg) => (
                <div key={reg.addr} className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-12 sm:items-center">
                  <span className="text-accent-primary sm:col-span-3">{reg.addr}</span>
                  <span className="font-semibold text-text-primary sm:col-span-3">{reg.name}</span>
                  <span className="text-status-ok sm:col-span-2">{reg.value}</span>
                  <span className="text-text-secondary sm:col-span-4">{reg.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MemoryExplorer;
