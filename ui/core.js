// Pure logic: reading CS2 files, the profile, and the files it generates. No DOM, no disk access.
import { TABS, MODES, MOVEMENT_KEYS, PRACTICE_BINDS, PRACTICE_COMMON, SETTING_KEYS, VIDEO_KEYS, MENU_COMMANDS, rowKeys } from './catalog.js';
import { DEFAULTS, BUILD } from './defaults.js';
import { keyId, keyLabel } from './keys.js';

export const FORMAT = 'cs2-config';
const PRACTICE_KEY = 'scancode68'; // F11
const NEXT = 'practice_next';
// Default binds that are development leftovers, not worth writing in an autoexec.
const INERT = new Set(['jpeg', 'save quick', 'load quick', 'buyammo1', 'buyammo2', 'cs_quit_prompt', 'cancelselect']);
const RESERVED = new Set(['ESCAPE', 'scancode41']);
export const DEFAULT_KEYS = { TAB: '+showscores', SPACE: '+jump', 0: 'slot10', 1: 'slot1', 2: 'slot2', 3: 'slot3', 4: 'slot4', 5: 'slot5', 6: 'slot6', 7: 'slot7', 8: 'slot8', 9: 'slot9', a: '+left', b: 'buymenu', c: '+radialradio', d: '+right', e: '+use', f: '+lookatweapon', g: 'drop', h: 'switchhands', i: 'show_loadout_toggle', m: 'teammenu', q: 'lastinv', r: '+reload', s: '+back', t: '+spray_menu', u: 'messagemode2', v: '+radialradio2', w: '+forward', x: 'slot12', y: 'messagemode', z: 'radio', '`': 'toggleconsole', CTRL: '+duck', SHIFT: '+sprint', F3: 'autobuy', F4: 'rebuy', MWHEELDOWN: 'invnext', MWHEELUP: 'invprev', MOUSE1: '+attack', MOUSE2: '+attack2', MOUSE3: 'player_ping', MOUSE4: '+voicerecord', DEL: 'sellbackall' };

// ---------- Valve KeyValues ----------

/** Flat list of [section, key, value]; enough for the .vcfg and video files. */
export function parseKV(text) {
  const out = [], path = [];
  const re = /\/\/[^\n]*|"((?:\\.|[^"\\])*)"|([{}])|([^\s{}"]+)/g;
  let pending = null, m;
  while ((m = re.exec(text))) {
    if (m[0].startsWith('//')) continue;
    if (m[2] === '{') { path.push(pending ?? ''); pending = null; continue; }
    if (m[2] === '}') { path.pop(); pending = null; continue; }
    const tok = m[1] !== undefined ? m[1].replace(/\\(["\\])/g, '$1') : m[3];
    if (pending === null) pending = tok;
    else { out.push([path.at(-1) ?? '', pending, tok]); pending = null; }
  }
  return out;
}
const bool = v => ({ true: '1', false: '0' })[v] ?? v;

/** Splits a console line into statements, honouring quotes and // comments. */
export function parseCfg(text) {
  const out = [];
  for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    let args = [], raw = '';
    const flush = () => { if (args.length) out.push({ args, raw: raw.trim() }); args = []; raw = ''; };
    const re = /\/\/.*|"([^"]*)"?|(;)|([^\s";]+)|(\s+)/g;
    let m;
    while ((m = re.exec(line))) {
      if (m[0].startsWith('//')) break;
      if (m[2]) { flush(); continue; }
      raw += m[0];
      if (m[4]) continue;
      args.push(m[1] ?? m[3]);
    }
    flush();
  }
  return out;
}

// ---------- Profile ----------

export function newProfile(name = 'CS2') {
  return {
    format: FORMAT, version: 1, name,
    settings: Object.fromEntries(SETTING_KEYS.map(k => [k, DEFAULTS[k].d])),
    video: {}, binds: bindsFrom(Object.entries(DEFAULT_KEYS)), extra: '',
    practice: {
      key: PRACTICE_KEY, cycle: MODES.map(m => m.id), announce: true,
      binds: Object.fromEntries(PRACTICE_BINDS.map(b => [b.id, b.key])),
      modes: Object.fromEntries(MODES.map(m => [m.id, { ...m.base }])),
    },
  };
}
function bindsFrom(entries, base = {}) {
  const binds = { ...base };
  for (const [name, command] of entries) {
    const key = keyId(name);
    if (RESERVED.has(name.toUpperCase()) || RESERVED.has(key)) continue;
    if (!command || command === '<unbound>') delete binds[key];
    else if (!INERT.has(command)) binds[key] = command;
  }
  return binds;
}

/** Builds a profile from what CS2 saved. Every argument is the text of a file, or empty. */
export function fromGame({ machine = '', user = '', keys = '', video = '', defaultKeys = '', autoexec = '' }, name) {
  const p = newProfile(name);
  for (const [, key, value] of [...parseKV(machine), ...parseKV(user)]) {
    const k = key.replace(/\$\d+$/, '').toLowerCase(); // "hud_scaling$3": the suffix is a storage version
    if (k in p.settings) p.settings[k] = bool(value);
  }
  for (const [, key, value] of parseKV(video)) if (/^setting\./.test(key)) p.video[key] = value;
  // The user file only holds the differences from the game's default keys.
  const only = t => parseKV(t).filter(e => e[0] === 'bindings').map(e => [e[1], e[2]]);
  const defaults = only(defaultKeys);
  p.binds = bindsFrom(only(keys), defaults.length ? bindsFrom(defaults) : p.binds);

  const aliases = parseCfg(autoexec).filter(s => s.args[0]?.toLowerCase() === 'alias' && !/^practice_/.test(s.args[1] ?? ''));
  p.extra = aliases.map(s => s.raw).join('\n');
  // Practice keys live in their own tab.
  const taken = new Set();
  for (const [key, command] of Object.entries(p.binds)) {
    const action = PRACTICE_BINDS.find(b => b.command === command);
    if (action && !taken.has(action.id)) { p.practice.binds[action.id] = key; taken.add(action.id); delete p.binds[key]; }
    else if (command === NEXT || /^exec (pracc|practice)(\.cfg)?$/.test(command)) { p.practice.key = key; delete p.binds[key]; }
  }
  // A default practice key never takes over a key the player already uses.
  for (const b of PRACTICE_BINDS) if (!taken.has(b.id) && p.binds[p.practice.binds[b.id]]) p.practice.binds[b.id] = '';
  return normalize(p);
}

/**
 * What the app shows for an account: the game's own files, plus what they can't hold. The practice
 * modes only exist in the applied profile, and CS2 saves an applied setup only once it has run.
 */
export function load(game, name) {
  const p = fromGame(game, name);
  if (!game.applied) return p;
  let applied;
  try { applied = normalize(JSON.parse(game.applied)); } catch { return p; }
  if (game.pending) return { ...applied, video: p.video };
  return { ...p, practice: applied.practice, extra: p.extra || applied.extra };
}

const NUMBER = /^-?\d+(\.\d+)?$/;
const okCommand = v => typeof v === 'string' && v.length <= 512 && !/["\x00-\x1f\x7f]/.test(v);
const okKey = v => typeof v === 'string' && v.length <= 32 && /^[^\s"\x00-\x1f\x7f]+$/.test(v);
const okValue = (k, v) => typeof v === 'string' && (NUMBER.test(v) || (k === 'cl_scoreboard_mouse_enable_binding' && /^[+\w]{1,32}$/.test(v)));

/** Accepts a profile from disk and keeps only what the app knows how to write. Throws if it isn't one. */
export function normalize(input) {
  if (!input || typeof input !== 'object') throw Error('not-a-profile');
  if (input.format === 'cs2-profile-studio') input = fromStudio(input);
  if (input.format !== FORMAT) throw Error('not-a-profile');
  if (!(input.version <= 1)) throw Error('newer-profile');
  const p = newProfile(String(input.name || 'CS2').replace(/[\x00-\x1f\x7f]/g, '').slice(0, 60) || 'CS2');
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  for (const [k, v] of Object.entries(obj(input.settings))) if (Object.hasOwn(p.settings, k) && okValue(k, bool(v))) p.settings[k] = clamp(k, bool(v));
  for (const [k, v] of Object.entries(obj(input.video))) if (/^setting\.\w+$/.test(k) && NUMBER.test(v)) p.video[k] = String(v);
  if (input.binds) {
    p.binds = {};
    for (const [k, v] of Object.entries(obj(input.binds))) if (okKey(k) && okCommand(v) && v) p.binds[keyId(k)] = v;
  }
  p.extra = typeof input.extra === 'string' ? input.extra.replace(/[^\S\n]*\r?\n/g, '\n').replace(/[\x00-\x08\x0b-\x1f\x7f]/g, '').slice(0, 20000) : '';
  const pr = obj(input.practice);
  if (typeof pr.key === 'string' && (pr.key === '' || okKey(pr.key))) p.practice.key = pr.key && keyId(pr.key);
  if (Array.isArray(pr.cycle)) { const c = pr.cycle.filter((id, i, a) => p.practice.modes[id] && a.indexOf(id) === i); if (c.length) p.practice.cycle = c; }
  if (typeof pr.announce === 'boolean') p.practice.announce = pr.announce;
  for (const b of PRACTICE_BINDS) { const k = obj(pr.binds)[b.id]; if (k === '' || okKey(k)) p.practice.binds[b.id] = k && keyId(k); }
  for (const m of MODES) for (const k of Object.keys(m.base)) { const v = obj(obj(pr.modes)[m.id])[k]; if (typeof v === 'string' && NUMBER.test(v)) p.practice.modes[m.id][k] = clamp(k, v); }
  return p;
}
export function clamp(key, value) {
  const { min, max } = DEFAULTS[key] ?? {};
  const n = Number(value);
  if (!NUMBER.test(value)) return value;
  if (min !== undefined && n < min) return String(min);
  if (max !== undefined && n > max) return String(max);
  return value;
}
/** Profiles saved by version 3 hold the raw game files plus a list of edits. */
function fromStudio(old) {
  const text = n => { const f = (old.files || []).find(f => f.name === n); return f ? new TextDecoder().decode(Uint8Array.from(atob(f.content), c => c.charCodeAt(0))) : ''; };
  const slot = /^\d+_slot\d+$/.test(old.activeSlot) ? old.activeSlot : '0_slot0';
  const names = { machine: 'cs2_machine_convars.vcfg', user: `cs2_user_convars_${slot}.vcfg`, keys: `cs2_user_keys_${slot}.vcfg`, video: 'cs2_video.txt', autoexec: 'original-autoexec.cfg' };
  const p = fromGame(Object.fromEntries(Object.entries(names).map(([k, n]) => [k, text(n)])), old.name);
  const mine = ([id]) => Object.values(names).includes(JSON.parse(id)[0]);
  for (const [id, value] of Object.entries(old.changes || {}).filter(mine)) {
    const [, group, key] = JSON.parse(id), k = key.replace(/\$\d+$/, '');
    if (group === 'video') p.video[key] = value; else if (group === 'convars') p.settings[k] = value; else if (group === 'bindings') p.binds[keyId(key)] = value;
  }
  for (const [id, to] of Object.entries(old.rebindings || {}).filter(mine)) {
    const from = keyId(JSON.parse(id)[2]);
    if (p.binds[from]) { p.binds[keyId(to)] = p.binds[from]; delete p.binds[from]; }
  }
  return p;
}

/** Practice keys that also have a use in normal play. */
export function conflicts(p) {
  const out = {};
  for (const id of [...PRACTICE_BINDS.map(b => b.id), 'key']) {
    const key = id === 'key' ? p.practice.key : p.practice.binds[id];
    if (!key) continue;
    if (p.binds[key]) out[id] = p.binds[key];
    else if (id !== 'key' && key === p.practice.key) out[id] = NEXT;
    else { const twin = PRACTICE_BINDS.find(b => b.id !== id && id !== 'key' && p.practice.binds[b.id] === key); if (twin) out[id] = twin.command; }
  }
  return out;
}

// ---------- Generated files ----------

const pad = (a, b) => a.padEnd(46) + ` "${b}"`;
const head = (title, lines) => ['// ' + '='.repeat(66), '// ' + title, ...lines.map(l => '// ' + l), '// ' + '='.repeat(66), ''];
const bindLine = (key, command, note) => `bind ${`"${key}"`.padEnd(14)} ${`"${command}"`.padEnd(28)} // ${note}`;
const keyNote = key => { const q = keyLabel(key, 'qwerty'), a = keyLabel(key, 'azerty'); return q === a ? q : `${a} / ${q}`; };

export function autoexec(p) {
  const out = head(`${p.name} - CS2 autoexec`, [
    'https://github.com/SpiRaL-network/cs2autoexec',
    'Place in game/csgo/cfg, then add to the CS2 launch options:  +exec autoexec.cfg',
    'Keys are physical positions: same file on AZERTY and QWERTY.']);
  const done = new Set();
  for (const tab of TABS) for (const section of tab.sections) {
    const lines = [];
    for (const row of section.rows) for (const key of row.type === 'bind' ? [] : rowKeys(row)) {
      if (done.has(key)) continue;
      done.add(key); lines.push(pad(key, p.settings[key]));
    }
    if (lines.length) out.push(`// ${tab.label[1]} > ${section.label[1]}`, ...lines, '');
  }
  if (p.extra.trim()) out.push('// Custom lines', p.extra.trim(), '');
  if (Object.values(p.binds).includes('+fastswitch') && !/alias\s+"?\+fastswitch/i.test(p.extra)) {
    out.push('// Quick knife: hold for the knife, release for the previous weapon', 'alias "+fastswitch" "slot3"', 'alias "-fastswitch" "lastinv"', '');
  }
  out.push('// Keys');
  const written = new Set();
  const write = (key, command, note) => { written.add(key); out.push(bindLine(key, command, `${keyNote(key)}: ${note}`)); };
  for (const section of TABS.find(t => t.id === 'keyboard').sections) for (const row of section.rows) {
    if (row.type === 'bind') for (const [key, command] of Object.entries(p.binds)) if (command === row.command) write(key, command, row.label[1]);
  }
  for (const [key, command] of Object.entries(p.binds)) if (!written.has(key)) write(key, command, 'custom');
  const practiceKeys = new Set([p.practice.key, ...Object.values(p.practice.binds)]);
  const free = Object.keys(DEFAULT_KEYS).map(keyId).filter(k => !p.binds[k] && !practiceKeys.has(k));
  if (free.length) out.push('', '// Default keys left unused in this profile', ...free.map(k => `unbind "${k}"`));
  if (p.practice.key) {
    out.push('', '// Practice: each press loads the next mode', `alias "${NEXT}" "exec ${modeFile(p.practice.cycle[0])}"`, bindLine(p.practice.key, NEXT, keyNote(p.practice.key)));
  }
  out.push('', 'host_writeconfig', `echo "[autoexec] ${p.name.replace(/["\\;]/g, '')} loaded"`, '');
  return out.join('\n');
}

const mode = id => MODES.find(m => m.id === id);
const modeFile = id => mode(id).file;

export function practice(p, id) {
  const m = mode(id), { cycle, announce, binds, modes } = p.practice;
  const at = cycle.indexOf(id), next = cycle[(at + 1) % cycle.length], first = at <= 0;
  const values = { ...Object.fromEntries(MOVEMENT_KEYS.map(k => [k, DEFAULTS[k].d])), ...modes[id] };
  const out = head(`CS2 practice - ${m.label[1]}`, [
    'https://github.com/SpiRaL-network/cs2autoexec',
    'Your own local server only: sv_cheats has no effect on official servers.',
    ...(at >= 0 && cycle.length > 1 ? [`${keyNote(p.practice.key || PRACTICE_KEY)} loads the next mode: ${[...cycle.slice(at + 1), ...cycle.slice(0, at)].map(i => mode(i).label[1]).join(' > ')}`] : [])]);
  out.push('sv_cheats "1"', '', '// Server rules', ...Object.entries(PRACTICE_COMMON).map(e => pad(...e)), 'bot_kick', '');
  if (id !== 'practice') out.push('// Practice helpers back to default', ...Object.keys(mode('practice').base).map(k => pad(k, DEFAULTS[k].d)), '');
  out.push(`// ${m.label[1]}`, ...Object.entries(values).map(e => pad(...e)), '');
  const own = PRACTICE_BINDS.filter(b => binds[b.id]);
  if (own.length) out.push('// Practice keys', ...own.map(b => bindLine(binds[b.id], b.command, `${keyNote(binds[b.id])}: ${b.label[1]}`)), '');
  if (at >= 0) out.push('// Next press of the practice key', `alias "${NEXT}" "exec ${modeFile(next)}"`, '');
  out.push('mp_warmup_end');
  // Only the entry point restarts the round, so cycling keeps your position on the map.
  if (first) out.push('mp_restartgame "1"');
  out.push(announce ? `say "[Practice] ${m.label[1]}"` : `echo "[Practice] ${m.label[1]}"`, '');
  return out.join('\n');
}

/** All .cfg files of a profile, by name. */
export const files = p => ({ 'autoexec.cfg': autoexec(p), ...Object.fromEntries(MODES.map(m => [m.file, practice(p, m.id)])) });

/**
 * Writes the profile's graphics values into the account's current cs2_video.txt.
 * Everything else (GPU ids, monitor, refresh rate...) is left untouched. Returns null if nothing changes.
 */
export function mergeVideo(p, current) {
  if (!current) return null;
  let text = current;
  for (const key of VIDEO_KEYS) {
    const value = p.video[key];
    if (value === undefined || !NUMBER.test(value)) continue;
    text = text.replace(new RegExp(`("${key.replace('.', '\\.')}"\\s+")[^"]*(")`, 'i'), (_, a, b) => a + value + b);
  }
  return text === current ? null : text;
}

/** Commands of the current autoexec that the generated one would drop. */
export function dropped(p, current) {
  const known = new Set([...SETTING_KEYS, 'bind', 'unbind', 'alias', 'echo', 'host_writeconfig']);
  const extra = new Set(parseCfg(p.extra).map(s => s.args[0]?.toLowerCase()));
  return [...new Set(parseCfg(current).filter(s => s.args.length && !known.has(s.args[0].toLowerCase()) && !extra.has(s.args[0].toLowerCase())).map(s => s.raw.replace(/\s+/g, ' ')))];
}
export { BUILD, DEFAULTS, MENU_COMMANDS, NEXT };
