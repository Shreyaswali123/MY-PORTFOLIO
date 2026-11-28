import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProjectHashPath,
  extractProjectSlugFromLocation,
  getBaseUrl,
  resolveAssetUrl,
} from './assetUrl';

test('getBaseUrl defaults safely to root slash outside Vite build', () => {
  assert.equal(getBaseUrl(), '/');
});

test('resolveAssetUrl resolves relative and leading-slash asset paths for root and GitHub Pages base', () => {
  assert.equal(
    resolveAssetUrl('assets/aistudio/image_a9262892.png', '/'),
    '/assets/aistudio/image_a9262892.png'
  );
  assert.equal(
    resolveAssetUrl('/assets/aistudio/image_a9262892.png', '/MY-PORTFOLIO/'),
    '/MY-PORTFOLIO/assets/aistudio/image_a9262892.png'
  );
  assert.equal(
    resolveAssetUrl('resume.pdf', '/MY-PORTFOLIO'),
    '/MY-PORTFOLIO/resume.pdf'
  );
  assert.equal(
    resolveAssetUrl('favicon.svg', '/MY-PORTFOLIO/'),
    '/MY-PORTFOLIO/favicon.svg'
  );
});

test('extractProjectSlugFromLocation handles hash routes, query params, and GitHub Pages pathnames', () => {
  assert.equal(
    extractProjectSlugFromLocation('/MY-PORTFOLIO/', '', '#/projects/motonav'),
    'motonav'
  );
  assert.equal(
    extractProjectSlugFromLocation('/MY-PORTFOLIO/', '', '#projects/rover-platform/'),
    'rover-platform'
  );
  assert.equal(
    extractProjectSlugFromLocation('/MY-PORTFOLIO/', '?project=agrivision', ''),
    'agrivision'
  );
  assert.equal(
    extractProjectSlugFromLocation('/MY-PORTFOLIO/projects/iot-fire-system', '', ''),
    'iot-fire-system'
  );
  assert.equal(
    extractProjectSlugFromLocation('/projects/motonav/', '', ''),
    'motonav'
  );
  assert.equal(
    extractProjectSlugFromLocation('/MY-PORTFOLIO/', '', '#lab'),
    null
  );
});

test('buildProjectHashPath creates static-hosting-compatible hash routes', () => {
  assert.equal(buildProjectHashPath('motonav'), '#/projects/motonav');
  assert.equal(buildProjectHashPath('agrivision'), '#/projects/agrivision');
});
