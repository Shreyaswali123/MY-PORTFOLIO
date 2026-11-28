import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  filterProjects,
  resolveActiveSection,
  validateContactDraft,
} from './portfolioLogic';
import { generateResumePdfBytes } from './resumePdf';
import { projects } from '../data/portfolioData';

test('filterProjects returns all 5 projects for "all" and accurate subsets per domain', () => {
  assert.equal(filterProjects(projects, 'all').length, 5);
  assert.equal(filterProjects(projects, 'embedded-iot').length, 2);
  assert.equal(filterProjects(projects, 'robotics-radar').length, 2);
  assert.equal(filterProjects(projects, 'edge-ai').length, 1);

  const radarProject = filterProjects(projects, 'robotics-radar').find(
    (p) => p.id === 'radar-smart-gym'
  );
  assert.equal(radarProject?.status, 'In Development');
  assert.equal(radarProject?.verifiedResults, undefined);
  assert.ok((radarProject?.targetCapabilities?.length ?? 0) === 4);
});

test('resolveActiveSection selects the correct section based on scroll position', () => {
  const offsets = [
    { id: 'home' as const, top: 0 },
    { id: 'about' as const, top: 800 },
    { id: 'skills' as const, top: 1500 },
    { id: 'projects' as const, top: 2200 },
    { id: 'contact' as const, top: 4500 },
  ];

  assert.equal(resolveActiveSection(0, offsets, 120), 'home');
  assert.equal(resolveActiveSection(750, offsets, 120), 'about');
  assert.equal(resolveActiveSection(2150, offsets, 120), 'projects');
  assert.equal(resolveActiveSection(4800, offsets, 120), 'contact');
});

test('validateContactDraft rejects incomplete drafts and accepts valid input', () => {
  const invalid = validateContactDraft({ name: 'A', subject: 'Hi', message: 'Short' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactDraft({
    name: 'Recruiter',
    subject: 'Embedded Firmware Role',
    message: 'We would like to discuss an embedded firmware engineering opportunity.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildMailtoHref builds a properly encoded mailto link', () => {
  const href = buildMailtoHref('walishreyas55@gmail.com', {
    name: 'Alex',
    subject: 'ESP32 & Firmware Role',
    message: 'Interested in collaborating on an embedded project.',
  });
  assert.ok(href.startsWith('mailto:walishreyas55@gmail.com?subject='));
  assert.ok(href.includes('ESP32%20%26%20Firmware%20Role'));
  assert.ok(href.includes('Alex'));
});

test('generateResumePdfBytes outputs a valid PDF-1.4 document containing verified facts', () => {
  const bytes = generateResumePdfBytes();
  const decoded = new TextDecoder().decode(bytes);
  assert.ok(decoded.startsWith('%PDF-1.4\n'));
  assert.ok(decoded.includes('xref\n'));
  assert.ok(decoded.trimEnd().endsWith('%%EOF'));
  assert.ok(decoded.includes('Shreyas P Wali'));
  assert.ok(decoded.includes('8.8/10'));
  assert.ok(decoded.includes('98.7%'));
  assert.ok(decoded.includes('97.53%'));
  assert.ok(decoded.includes('ICACKE 2026'));
  assert.ok(decoded.includes('[In Development]'));
});
