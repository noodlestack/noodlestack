import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { renderReadme } from '../scripts/render-readme.mjs';
import { validatePortfolio } from '../scripts/validate-readme.mjs';
import { parseYaml } from '../scripts/yaml-mini.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

test('data/projects.yaml parses cleanly and includes all 6 repositories', () => {
  const data = parseYaml(fs.readFileSync(path.join(ROOT, 'data', 'projects.yaml'), 'utf8'));
  assert.equal(data.profile.handle, 'noodlestack');
  assert.equal(data.projects.length, 6);
  const slugs = new Set(data.projects.map((p) => p.slug));
  for (const expected of ['beehaven', 'clearithm', 'kuventory', 'google-ai-hub', 'hoho-xo', 'noodlestack']) {
    assert.ok(slugs.has(expected), `Missing slug ${expected}`);
  }
});

test('README.md is synchronized with data/projects.yaml and passes portfolio validation', () => {
  const data = parseYaml(fs.readFileSync(path.join(ROOT, 'data', 'projects.yaml'), 'utf8'));
  const rendered = renderReadme(data).replace(/\r\n/g, '\n');
  const current = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(current, rendered);
  assert.deepEqual(validatePortfolio(ROOT), []);
});

test('validator rejects missing alt text and broken asset paths', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'noodlestack-val-'));
  try {
    fs.mkdirSync(path.join(tmp, 'data'));
    fs.copyFileSync(path.join(ROOT, 'data', 'projects.yaml'), path.join(tmp, 'data', 'projects.yaml'));
    fs.writeFileSync(
      path.join(tmp, 'README.md'),
      '<img src="https://raw.githubusercontent.com/noodlestack/noodlestack/main/assets/missing.svg" alt="" />\nTODO',
      'utf8',
    );
    const errors = validatePortfolio(tmp);
    assert.ok(errors.some((e) => e.includes('missing descriptive alt text')));
    assert.ok(errors.some((e) => e.includes('missing repo asset')));
    assert.ok(errors.some((e) => e.includes('placeholder text')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
