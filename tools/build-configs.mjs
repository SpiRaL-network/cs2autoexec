// Writes the ready-to-use files of configs/ from the profiles next to them.
//   node tools/build-configs.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import * as core from '../ui/core.js';
const at = n => new URL('../configs/' + n, import.meta.url);
const load = n => core.normalize(JSON.parse(readFileSync(at(n), 'utf8')));
const base = core.files(load('default.cs2profile')), spiral = core.files(load('spiral.cs2profile'));
const out = { 'autoexec.cfg': base['autoexec.cfg'], 'autoexec-spiral.cfg': spiral['autoexec.cfg'] };
for (const [name, text] of Object.entries(base)) if (name.startsWith('practice')) out[name] = text;
let stale = 0;
for (const [name, text] of Object.entries(out)) {
  if (process.argv.includes('--check')) { let now = ''; try { now = readFileSync(at(name), 'utf8'); } catch { /* missing */ } if (now !== text) { stale++; console.error('outdated: configs/' + name); } }
  else writeFileSync(at(name), text);
}
process.exit(stale ? 1 : 0);
