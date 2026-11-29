#!/usr/bin/env node
/**
 * Saves files from a pasted model reply into research/, then runs the research validator.
 *
 * Expected format in the reply, one block per file:
 *
 *   File: research/scenarios/WS-A2-machine-speed-cyberattacks.json
 *   ```json
 *   { ... }
 *   ```
 *
 * Usage:
 *   node tools/import-files.mjs reply.md            write files, then validate
 *   node tools/import-files.mjs reply.md --dry-run  list what would be written
 *
 * Only paths under research/ are written. Existing files are overwritten; review with git diff.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [input, ...flags] = process.argv.slice(2);
if (!input) {
  console.error('Usage: node tools/import-files.mjs <reply.md> [--dry-run]');
  process.exit(2);
}
const dryRun = flags.includes('--dry-run');
const text = readFileSync(input, 'utf8').replace(/\r\n/g, '\n');

// "File: path" (optionally bold or in backticks), then a fenced block.
const BLOCK = /^[ \t]*(?:\*\*)?File:(?:\*\*)?[ \t]*`?([^\s`*]+)`?[ \t]*\n+[ \t]*```[\w-]*\n([\s\S]*?)\n[ \t]*```/gm;

let written = 0;
let skipped = 0;
for (const [, rawPath, body] of text.matchAll(BLOCK)) {
  const target = posix.normalize(rawPath.replace(/\\/g, '/'));
  if (target.startsWith('/') || target.startsWith('..') || !target.startsWith('research/')) {
    console.error(`skip   ${rawPath}: only paths under research/ are allowed`);
    skipped++;
    continue;
  }
  if (target.endsWith('.json')) {
    try {
      JSON.parse(body);
    } catch (e) {
      console.error(`skip   ${target}: not valid JSON (${e.message})`);
      skipped++;
      continue;
    }
  }
  if (!dryRun) {
    const abs = join(ROOT, target);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, body.endsWith('\n') ? body : `${body}\n`);
  }
  console.log(`${dryRun ? 'would write' : 'wrote'}  ${target}`);
  written++;
}

if (!written && !skipped) {
  console.error('No "File: research/..." blocks found. Check the paste format in briefs/gemini-research-brief.md.');
  process.exit(1);
}
console.log(`\n${written} file(s) ${dryRun ? 'found' : 'written'}, ${skipped} skipped.\n`);
if (dryRun) process.exit(skipped ? 1 : 0);

const result = spawnSync(process.execPath, [join(ROOT, 'tools/validate-research.mjs')], { stdio: 'inherit' });
process.exit(skipped ? 1 : (result.status ?? 1));
