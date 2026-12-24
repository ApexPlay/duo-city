// Checks the shipped files for problems that unit tests do not see.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_TOTAL_KB = 500;

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const scripts = readdirSync('src').map((name) => join('src', name));
const shipped = ['index.html', 'styles.css', 'help.css', 'favicon.svg', ...scripts];
const problems = [];

for (const file of scripts) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (error) {
    problems.push(`${file} does not parse:\n${error.stderr}`);
  }
}

for (const file of shipped) {
  const text = readFileSync(file, 'utf8');

  // The game must not call other sites: it keeps players private and works offline.
  const outside = text.replaceAll('http://www.w3.org/2000/svg', '').match(/(?:https?:)?\/\/[\w-]+\.[\w.-]+/);
  if (outside) problems.push(`${file} points to another site: ${outside[0]}`);

  // The game is served from /metrocity/, so a path from the site root would break.
  const links = [...text.matchAll(/(?:\b(?:src|href)="|\bfrom '|\bimport\('|\burl\(["']?)([^"')]+)/g)];
  for (const [, link] of links) {
    if (/^(#|data:)/.test(link)) continue;
    if (link.startsWith('/')) problems.push(`${file} uses a root path, which breaks on GitHub Pages: ${link}`);
    else if (!existsSync(join(dirname(file), link))) problems.push(`${file} links to a missing file: ${link}`);
  }
}

// The version players see on the menu must be the real one.
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const shown = readFileSync('index.html', 'utf8').match(/id="version"[^>]*>Version ([^<]*)</)?.[1];
if (!/^\d+\.\d+\.\d+$/.test(version)) problems.push(`package.json needs a version like 1.2.3, not ${version}`);
if (shown !== version) problems.push(`index.html shows version ${shown}, but package.json says ${version}`);

const totalKb = shipped.reduce((sum, file) => sum + statSync(file).size, 0) / 1024;
if (totalKb > MAX_TOTAL_KB) problems.push(`The game is ${totalKb.toFixed(0)} KB, over the ${MAX_TOTAL_KB} KB budget.`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Checked ${shipped.length} files, ${totalKb.toFixed(0)} KB in total.`);
