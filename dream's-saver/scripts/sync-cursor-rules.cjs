/**
 * Syncs all .cursorrules from awesome-cursorrules repo into .cursor/rules as .mdc files.
 * Run from project root: node scripts/sync-cursor-rules.cjs
 * Requires: awesome-cursorrules cloned at Desktop/awesome-cursorrules (or set RULES_SOURCE).
 */

const fs = require('fs');
const path = require('path');

const DESKTOP = path.join(process.env.USERPROFILE || '', 'OneDrive', 'Desktop');
const SOURCE = process.env.RULES_SOURCE || path.join(DESKTOP, 'awesome-cursorrules', 'rules');
const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(PROJECT_ROOT, '.cursor', 'rules');

function slugToDescription(slug) {
  return slug
    .replace(/-cursorrules-prompt-file$/, '')
    .replace(/-cursorrules-pro$/, '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

ensureDir(OUT_DIR);

if (!fs.existsSync(SOURCE)) {
  console.error('Rules source not found:', SOURCE);
  console.error('Clone with: git clone https://github.com/PatrickJS/awesome-cursorrules.git');
  process.exit(1);
}

const dirs = fs.readdirSync(SOURCE, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

let count = 0;
for (const dir of dirs) {
  const cursorrulesPath = path.join(SOURCE, dir, '.cursorrules');
  if (!fs.existsSync(cursorrulesPath)) continue;
  const content = fs.readFileSync(cursorrulesPath, 'utf8');
  const description = slugToDescription(dir);
  const safeName = dir.length > 80 ? dir.slice(0, 76) + '.mdc' : dir + '.mdc';
  const mdc = `---
description: ${description}
alwaysApply: false
---

# ${description}

${content}
`;
  const outPath = path.join(OUT_DIR, safeName);
  fs.writeFileSync(outPath, mdc, 'utf8');
  count++;
}

console.log(`Wrote ${count} rules to ${OUT_DIR}`);
