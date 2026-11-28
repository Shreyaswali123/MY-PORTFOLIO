import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSpiTiming } from './engineeringSim.ts';
import {
  DEFAULT_RTOS_TASKS,
  allocateMemoryBlock,
  analyzeTofRoi,
  createInitialMemoryState,
  createNominalFaultState,
  generateSyntheticTofFrame,
  injectSystemFault,
  PID_PRESETS,
  simulatePidControl,
  simulateRtosSchedule,
  stepEmbeddedFsm,
  stepFaultRecovery,
} from './phase2Engines.ts';
import { autocompleteTerminalInput, executeTerminalCommand } from './terminalEngine.ts';
import { buildPaletteCommands, searchCommands } from './commandSearch.ts';

test('generateSpiTiming produces exact CPOL/CPHA bit alignment and sampling edges for all 4 SPI modes', () => {
  const m0 = generateSpiTiming(0, 0xaa, 0x55, 1000);
  const m1 = generateSpiTiming(1, 0xaa, 0x55, 1000);
  const m2 = generateSpiTiming(2, 0xaa, 0x55, 1000);
  const m3 = generateSpiTiming(3, 0xaa, 0x55, 1000);

  // Mode 0: CPOL=0, CPHA=0 -> sample Rising (leading edge), first bit valid BEFORE leading edge
  assert.equal(m0.config.cpol, 0);
  assert.equal(m0.config.cpha, 0);
  assert.equal(m0.config.sampleEdge, 'Rising');
  assert.equal(m0.firstBitValidBeforeLeadingEdge, true);
  assert.equal(m0.bitWindows[0].startHalfCycle, 1);
  assert.equal(m0.bitWindows[0].sampleHalfCycle, 2);

  // Mode 1: CPOL=0, CPHA=1 -> sample Falling (trailing edge), first bit shifts ON leading edge
  assert.equal(m1.config.cpol, 0);
  assert.equal(m1.config.cpha, 1);
  assert.equal(m1.config.sampleEdge, 'Falling');
  assert.equal(m1.firstBitValidBeforeLeadingEdge, false);
  assert.equal(m1.bitWindows[0].startHalfCycle, 2);
  assert.equal(m1.bitWindows[0].sampleHalfCycle, 3);

  // Mode 2: CPOL=1, CPHA=0 -> sample Falling (leading edge)
  assert.equal(m2.config.cpol, 1);
  assert.equal(m2.config.cpha, 0);
  assert.equal(m2.config.sampleEdge, 'Falling');
  assert.equal(m2.bitWindows[0].sampleHalfCycle, 2);

  // Mode 3: CPOL=1, CPHA=1 -> sample Rising (trailing edge)
  assert.equal(m3.config.cpol, 1);
  assert.equal(m3.config.cpha, 1);
  assert.equal(m3.config.sampleEdge, 'Rising');
  assert.equal(m3.bitWindows[0].sampleHalfCycle, 3);
});

test('simulateRtosSchedule demonstrates priority inversion and resolves it with priority inheritance', () => {
  const inversionRun = simulateRtosSchedule(DEFAULT_RTOS_TASKS, 'priority-inversion', 20, 2);
  const inheritanceRun = simulateRtosSchedule(DEFAULT_RTOS_TASKS, 'priority-inheritance', 20, 2);

  assert.equal(inversionRun.slices.length, 20);
  assert.equal(inversionRun.priorityInversionDetected, true);
  assert.equal(inheritanceRun.priorityInversionDetected, false);
  assert.ok(inheritanceRun.cpuUtilizationPercent > 0);
});

test('stepEmbeddedFsm enforces valid transitions and rejects invalid transitions deterministically', () => {
  const initToIdle = stepEmbeddedFsm('INITIALIZATION', 'INIT_OK');
  assert.equal(initToIdle.accepted, true);
  assert.equal(initToIdle.nextState, 'IDLE');

  // Cannot PAUSE from IDLE
  const invalidPause = stepEmbeddedFsm('IDLE', 'PAUSE');
  assert.equal(invalidPause.accepted, false);
  assert.equal(invalidPause.nextState, 'IDLE');

  // Emergency stop from RUNNING -> SHUTDOWN
  const estop = stepEmbeddedFsm('RUNNING', 'EMERGENCY_STOP');
  assert.equal(estop.accepted, true);
  assert.equal(estop.nextState, 'SHUTDOWN');

  // Recovery path: FAULT -> FAULT_RESET -> RECOVERY -> INIT_OK -> IDLE
  const toRec = stepEmbeddedFsm('FAULT', 'FAULT_RESET');
  assert.equal(toRec.nextState, 'RECOVERY');
  const toIdle = stepEmbeddedFsm('RECOVERY', 'INIT_OK');
  assert.equal(toIdle.nextState, 'IDLE');
});

test('simulatePidControl computes overshoot, settling behavior, and steady-state accuracy', () => {
  const tuned = simulatePidControl(PID_PRESETS.tuned.params);
  const oscillatory = simulatePidControl(PID_PRESETS.oscillatory.params);

  assert.ok(tuned.samples.length > 50);
  assert.ok(Math.abs(tuned.steadyStateError) < 0.05);
  assert.ok(oscillatory.overshootPercent > tuned.overshootPercent);
});

test('fault injection state machine transitions through fault, recovery, and degraded/operational states', () => {
  const nominal = createNominalFaultState();
  assert.equal(nominal.systemStatus, 'OPERATIONAL');

  let state = injectSystemFault(nominal, 'i2c-nack');
  assert.equal(state.systemStatus, 'FAULT');
  assert.equal(state.interruptedLink, 'mcu-i2c');

  while (!state.completed) {
    state = stepFaultRecovery(state);
  }
  assert.equal(state.systemStatus, 'DEGRADED');
  assert.ok(state.logs.length >= 4);
});

test('ToF depth frame processor computes valid/invalid counts and ROI statistics accurately', () => {
  const frame = generateSyntheticTofFrame(5);
  assert.equal(frame.depthsMm.length, 256);

  const analysis = analyzeTofRoi(frame, { x0: 4, y0: 4, x1: 11, y1: 11 });
  assert.equal(analysis.validPixelCount + analysis.invalidPixelCount, 256);
  assert.ok(analysis.invalidPixelCount >= 2);
  assert.ok(analysis.roiMeanMm !== null && analysis.roiMeanMm > 200);
  assert.ok(analysis.minMm !== null && analysis.maxMm !== null && analysis.minMm < analysis.maxMm);
});

test('MCU memory map detects stack/heap overflow cleanly', () => {
  let mem = createInitialMemoryState();
  assert.equal(mem.stackOverflow, false);
  mem = allocateMemoryBlock(mem, 'stack', 400);
  assert.equal(mem.stackOverflow, true);
  assert.ok(mem.lastEvent.includes('COLLISION'));
});

test('Terminal and Command Palette support direct instrument-specific routing', () => {
  const spiTerm = executeTerminalCommand('lab spi');
  assert.equal(spiTerm.action.type, 'open-lab-instrument');
  assert.equal(spiTerm.action.instrumentId, 'spi');

  const faultTerm = executeTerminalCommand('lab fault');
  assert.equal(faultTerm.action.instrumentId, 'fault');

  assert.equal(autocompleteTerminalInput('lab f'), 'lab fsm');

  const palette = buildPaletteCommands();
  const spiMatches = searchCommands(palette, 'SPI');
  assert.ok(spiMatches.length > 0);
  assert.equal(spiMatches[0].instrumentId, 'spi');
});
