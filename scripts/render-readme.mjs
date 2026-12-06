import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseYaml } from './yaml-mini.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_PATH = path.join(ROOT, 'data', 'projects.yaml');
const README_PATH = path.join(ROOT, 'README.md');

export function renderReadme(data) {
  const { profile, principles, stack, technical_writing, open_source_interests, projects } = data;
  const featuredCards = projects.filter((p) => p.card_svg);

  const lines = [];
  lines.push('<!-- GENERATED FROM data/projects.yaml BY scripts/render-readme.mjs — DO NOT EDIT MANUALLY -->');
  lines.push('<div align="center">');
  lines.push('');
  lines.push(`# ${profile.name}`);
  lines.push('');
  lines.push(`### ${profile.role} · ${profile.location}`);
  lines.push('');
  lines.push(
    'I build verified multi-agent developer tools, ledger-backed financial apps, and self-hosted creative web experiences.',
  );
  lines.push('');
  lines.push(
    `<a href="${profile.github_url}"><img src="https://img.shields.io/badge/GitHub-${profile.handle}-384DC5?style=flat-square&logo=github&logoColor=white" alt="GitHub: ${profile.handle}" /></a>`,
  );
  lines.push(
    `<a href="${profile.linkedin_url}"><img src="https://img.shields.io/badge/LinkedIn-connect-F2694E?style=flat-square&logo=linkedin&logoColor=white" alt="Connect on LinkedIn" /></a>`,
  );
  lines.push('');
  lines.push(
    '<img src="https://raw.githubusercontent.com/noodlestack/noodlestack/main/assets/profile-card-screenprint-v2.svg" width="100%" alt="Screen-printed builder card in cobalt, coral, and marigold, with an original pixel cat at a laptop." />',
  );
  lines.push('');
  lines.push(
    '[Current focus](#current-focus) · [Featured projects](#featured-projects) · [Engineering principles](#engineering-principles) · [Contact](#collaboration-status--contact)',
  );
  lines.push('');
  lines.push('</div>');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Current focus');
  lines.push('');
  lines.push(`- **Now:** ${profile.current_focus}`);
  lines.push(`- **Availability:** ${profile.availability}`);
  lines.push(`- **Response window:** ${profile.response_window}`);
  lines.push('');
  lines.push('## Featured projects');
  lines.push('');
  lines.push('<table>');
  lines.push('  <tr>');
  for (const card of featuredCards) {
    lines.push('    <td align="center" width="33%">');
    lines.push(`      <a href="${card.repo}">`);
    lines.push(
      `        <img src="https://raw.githubusercontent.com/noodlestack/noodlestack/main/${card.card_svg}" width="100%" alt="${card.card_alt}" />`,
    );
    lines.push('      </a>');
    lines.push('    </td>');
  }
  lines.push('  </tr>');
  lines.push('  <tr>');
  for (const card of featuredCards) {
    lines.push(`    <td align="center"><a href="${card.repo}"><strong>${card.name}</strong></a></td>`);
  }
  lines.push('  </tr>');
  lines.push('</table>');
  lines.push('');

  for (const proj of projects) {
    lines.push(`### [${proj.name}](${proj.repo}) · \`${proj.status}\``);
    lines.push('');
    lines.push(`> ${proj.tagline}`);
    lines.push('');
    lines.push(`- **Problem:** ${proj.problem}`);
    lines.push(`- **Technologies:** ${proj.technologies}`);
    lines.push(`- **Architecture:** ${proj.architecture}`);
    lines.push(`- **Key decision:** ${proj.key_decision}`);
    lines.push(`- **Lessons learned:** ${proj.lessons_learned}`);
    lines.push(`- **Next milestone:** ${proj.next_milestone}`);
    lines.push(`- **Evidence:** ${proj.evidence}`);
    lines.push(`- **Demo / Reference:** ${proj.live_demo}`);
    lines.push('');
  }

  lines.push('## Engineering principles');
  lines.push('');
  for (const item of principles) {
    lines.push(`- ${item}`);
  }
  lines.push('');

  lines.push('## Stack');
  lines.push('');
  for (const item of stack) {
    lines.push(`- ${item}`);
  }
  lines.push('');

  lines.push('## Technical writing');
  lines.push('');
  for (const doc of technical_writing) {
    lines.push(`- [${doc.title}](${doc.url})`);
  }
  lines.push('');

  lines.push('## Open-source interests');
  lines.push('');
  for (const item of open_source_interests) {
    lines.push(`- ${item}`);
  }
  lines.push('');

  lines.push('## Contribution garden');
  lines.push('');
  lines.push('<a href="https://github.com/noodlestack?tab=overview">');
  lines.push(
    '  <img src="https://raw.githubusercontent.com/noodlestack/noodlestack/output/contribution-garden-print.svg" width="100%" alt="Animated Cagayan Valley night garden in cobalt, coral, and marigold, with one flower for each week of GitHub activity and a pixel cat walking along the path." />',
  );
  lines.push('</a>');
  lines.push('');
  lines.push('## Collaboration status & Contact');
  lines.push('');
  lines.push(`- **Collaboration:** ${profile.availability}`);
  lines.push(`- **Response window:** ${profile.response_window}`);
  lines.push(`- **GitHub:** ${profile.github_url}`);
  lines.push(`- **LinkedIn:** ${profile.linkedin_url}`);
  lines.push('');
  lines.push('## Accessibility and privacy');
  lines.push('');
  lines.push(profile.accessibility_note);
  lines.push('');

  return lines.join('\n');
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const data = parseYaml(fs.readFileSync(DATA_PATH, 'utf8'));
  const expected = renderReadme(data);
  if (checkOnly) {
    const current = fs.existsSync(README_PATH) ? fs.readFileSync(README_PATH, 'utf8') : '';
    if (current.replace(/\r\n/g, '\n') !== expected.replace(/\r\n/g, '\n')) {
      console.error('README.md is out of sync with data/projects.yaml. Run: node scripts/render-readme.mjs');
      process.exit(1);
    }
    console.log('README.md matches data/projects.yaml');
    return;
  }
  fs.writeFileSync(README_PATH, expected, 'utf8');
  console.log('Rendered README.md from data/projects.yaml');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
