import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUartFrame,
  calculatePwmMetrics,
  createSyntheticLidarCloud,
  getSpiModeConfig,
  projectPoint3D,
} from './engineeringSim';
import {
  autocompleteTerminalInput,
  executeTerminalCommand,
} from './terminalEngine';
import { buildPaletteCommands, searchCommands } from './commandSearch';

test('calculatePwmMetrics computes exact Period, High Time, Low Time, and Average Voltage', () => {
  const result = calculatePwmMetrics({
    frequencyHz: 1000,
    dutyPercent: 25,
    supplyVoltage: 3.3,
  });

  assert.equal(result.periodUs, 1000);
  assert.equal(result.highTimeUs, 250);
  assert.equal(result.lowTimeUs, 750);
  assert.ok(Math.abs(result.averageVoltage - 0.825) < 1e-6);

  const half = calculatePwmMetrics({
    frequencyHz: 2000,
    dutyPercent: 50,
    supplyVoltage: 5,
  });
  assert.equal(half.periodUs, 500);
  assert.equal(half.highTimeUs, 250);
  assert.equal(half.averageVoltage, 2.5);
});

test('buildUartFrame emits start bit, LSB-first data bits, accurate parity, and stop bit', () => {
  // 0x41 ('A') = 0b01000001 -> two 1s
  const evenFrame = buildUartFrame(0x41, 'even');
  assert.equal(evenFrame[1].kind, 'start');
  assert.equal(evenFrame[1].level, 0);
  assert.equal(evenFrame[2].label, 'D0');
  assert.equal(evenFrame[2].level, 1);
  assert.equal(evenFrame[8].label, 'D6');
  assert.equal(evenFrame[8].level, 1);
  assert.equal(evenFrame[10].kind, 'parity');
  assert.equal(evenFrame[10].level, 0); // even parity with two 1s -> 0
  assert.equal(evenFrame[11].kind, 'stop');
  assert.equal(evenFrame[11].level, 1);
});

test('getSpiModeConfig maps CPOL, CPHA, and sampling edge accurately', () => {
  assert.deepEqual(getSpiModeConfig(0), { mode: 0, cpol: 0, cpha: 0, sampleEdge: 'Rising' });
  assert.deepEqual(getSpiModeConfig(1), { mode: 1, cpol: 0, cpha: 1, sampleEdge: 'Falling' });
  assert.deepEqual(getSpiModeConfig(2), { mode: 2, cpol: 1, cpha: 0, sampleEdge: 'Falling' });
  assert.deepEqual(getSpiModeConfig(3), { mode: 3, cpol: 1, cpha: 1, sampleEdge: 'Rising' });
});

test('createSyntheticLidarCloud and projectPoint3D produce valid typed-array geometry', () => {
  const cloud = createSyntheticLidarCloud();
  assert.ok(cloud.pointCount > 400);
  assert.equal(cloud.points.length, cloud.pointCount * 4);
  assert.equal(cloud.trajectory.length, cloud.trajectorySteps * 3);

  const projected = projectPoint3D(0, 0, 0, 0.4, 0.3, 1.0, 600, 320);
  assert.equal(projected.visible, true);
  assert.ok(projected.screenX > 250 && projected.screenX < 350);
});

test('executeTerminalCommand handles allowlisted commands and rejects unknown commands safely', () => {
  const whoami = executeTerminalCommand('whoami');
  assert.ok(whoami.lines.some((l) => l.includes('Shreyas P Wali')));

  const openMoto = executeTerminalCommand('open motonav');
  assert.equal(openMoto.action.type, 'open-project');
  assert.equal(openMoto.action.target, 'motonav');

  const aboutMd = executeTerminalCommand('cat about.md');
  assert.equal(aboutMd.isError, undefined);
  assert.ok(aboutMd.lines[0].includes('Shreyas P Wali'));

  const unknown = executeTerminalCommand('rm -rf /');
  assert.equal(unknown.isError, true);
  assert.equal(unknown.action.type, 'none');

  assert.equal(autocompleteTerminalInput('open moto'), 'open motonav');
  assert.equal(autocompleteTerminalInput('res'), 'research');
});

test('searchCommands finds projects, lab tools, and grounded Q&A accurately', () => {
  const commands = buildPaletteCommands();
  const motoResults = searchCommands(commands, 'motonav');
  assert.ok(motoResults.some((c) => c.id === 'proj-motonav'));

  const labResults = searchCommands(commands, 'oscilloscope');
  assert.ok(labResults.some((c) => c.id === 'nav-lab'));

  const pcbResults = searchCommands(commands, 'altium pcb');
  assert.ok(pcbResults.length >= 2);
});
