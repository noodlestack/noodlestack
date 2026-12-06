import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseYaml } from './yaml-mini.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWED_STATUSES = new Set(['active', 'maintained', 'prototype', 'archived']);
const REQUIRED_REPOS = ['beehaven', 'clearithm', 'KUVENTORY', 'google-ai-hub', 'Hoho.xo', 'noodlestack'];

export function validatePortfolio(rootDir = ROOT) {
  const errors = [];
  const dataPath = path.join(rootDir, 'data', 'projects.yaml');
  const readmePath = path.join(rootDir, 'README.md');

  if (!fs.existsSync(dataPath)) {
    return ['Missing data/projects.yaml'];
  }
  if (!fs.existsSync(readmePath)) {
    return ['Missing README.md'];
  }

  const data = parseYaml(fs.readFileSync(dataPath, 'utf8'));
  const readme = fs.readFileSync(readmePath, 'utf8');

  if (!Array.isArray(data.projects) || data.projects.length < 6) {
    errors.push('Expected at least 6 projects in data/projects.yaml');
  } else {
    for (const p of data.projects) {
      if (!ALLOWED_STATUSES.has(p.status)) {
        errors.push(`Project ${p.slug} has invalid status: ${p.status}`);
      }
      for (const reqField of ['name', 'repo', 'tagline', 'problem', 'architecture', 'key_decision', 'evidence']) {
        if (!p[reqField]) {
          errors.push(`Project ${p.slug} missing required field: ${reqField}`);
        }
      }
      if (p.card_svg && !fs.existsSync(path.join(rootDir, p.card_svg))) {
        errors.push(`Missing local asset for ${p.slug}: ${p.card_svg}`);
      }
      if (!readme.includes(p.repo)) {
        errors.push(`README.md missing project link: ${p.repo}`);
      }
    }
    for (const repoName of REQUIRED_REPOS) {
      if (!data.projects.some((p) => String(p.repo).endsWith(`/${repoName}`))) {
        errors.push(`Missing required repository entry: ${repoName}`);
      }
    }
  }

  // Check every <img> tag has non-empty alt text
  const imgTags = readme.match(/<img\b[^>]*>/gi) ?? [];
  for (const tag of imgTags) {
    const altMatch = tag.match(/\balt="([^"]*)"/i);
    if (!altMatch || altMatch[1].trim().length < 3) {
      errors.push(`Image missing descriptive alt text: ${tag}`);
    }
    const srcMatch = tag.match(/\bsrc="([^"]+)"/i);
    if (srcMatch) {
      const src = srcMatch[1];
      const prefix = 'https://raw.githubusercontent.com/noodlestack/noodlestack/main/';
      if (src.startsWith(prefix)) {
        const rel = src.slice(prefix.length);
        if (!fs.existsSync(path.join(rootDir, rel))) {
          errors.push(`README references missing repo asset: ${rel}`);
        }
      }
    }
  }

  // Check no placeholders or broken relative links
  if (/\b(TODO|FIXME|TBD|example\.com)\b/i.test(readme)) {
    errors.push('README.md contains placeholder text (TODO/FIXME/TBD/example.com)');
  }

  const urls = readme.match(/https?:\/\/[^\s)"'<>]+/g) ?? [];
  for (const u of urls) {
    try {
      const parsed = new URL(u);
      if (parsed.protocol !== 'https:') {
        errors.push(`Non-HTTPS URL in README.md: ${u}`);
      }
    } catch {
      errors.push(`Malformed URL in README.md: ${u}`);
    }
  }

  return errors;
}

async function checkRemoteLinks(readme) {
  const urls = Array.from(new Set(readme.match(/https:\/\/[^\s)"'<>]+/g) ?? []));
  const failures = [];
  for (const url of urls) {
    if (url.includes('/output/contribution-garden-print.svg')) continue;
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok && res.status !== 405 && res.status !== 999) {
        failures.push(`${url} -> HTTP ${res.status}`);
      }
    } catch (err) {
      failures.push(`${url} -> ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return failures;
}

async function main() {
  const errors = validatePortfolio(ROOT);
  if (process.argv.includes('--check-remote')) {
    const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
    errors.push(...(await checkRemoteLinks(readme)));
  }
  if (errors.length > 0) {
    for (const err of errors) console.error(`ERROR: ${err}`);
    process.exit(1);
  }
  console.log('Portfolio validation passed (6 projects, assets, alt text, HTTPS URLs).');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
