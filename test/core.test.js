import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as core from '../ui/core.js';
import { MODES, SETTING_KEYS, TABS, MOVEMENT_KEYS, PRACTICE_BINDS } from '../ui/catalog.js';
import { keyId, keyLabel } from '../ui/keys.js';
const fx = n => readFileSync(new URL('./fixtures/' + n, import.meta.url), 'utf8');
const game = () => ({ machine: fx('cs2_machine_convars.vcfg'), user: fx('cs2_user_convars_0_slot0.vcfg'), keys: fx('cs2_user_keys_0_slot0.vcfg'), video: fx('cs2_video.txt'), autoexec: fx('autoexec.cfg') });
const run = text => { // tiny console: last value of each cvar, binds, aliases
  const s = { cv: {}, binds: {}, alias: {} };
  for (const { args } of core.parseCfg(text)) {
    if (args[0] === 'bind') s.binds[args[1]] = args[2];
    else if (args[0] === 'unbind') delete s.binds[args[1]];
    else if (args[0] === 'alias') s.alias[args[1]] = args[2];
    else s.cv[args[0]] = args[1];
  }
  return s;
};

test('tabs follow the CS2 menu', () => {
  assert.deepEqual(TABS.map(t => t.id), ['video', 'audio', 'game', 'keyboard', 'crosshair']);
  assert.deepEqual(TABS[0].sections.map(s => s.label[1]), ['Video', 'Advanced video']);
});
test('reads saved settings, versioned names and booleans', () => {
  const p = core.fromGame(game());
  assert.equal(p.settings.cl_crosshair_gap, '1');
  assert.equal(p.settings.hud_scaling, '0.9');        // stored as hud_scaling$3
  assert.equal(p.settings.fps_max_ui, '200');         // stored as fps_max_ui$2
  assert.equal(p.settings.cl_radar_rotate, '1');      // stored as "true"
  assert.equal(p.video['setting.defaultres'], '1280');
});
test('user keys overlay the default keys', () => {
  const p = core.fromGame(game());
  assert.equal(p.binds[keyId('w')], '+forward');
  assert.equal(p.binds.scancode43, '+showscores');    // TAB, only in the defaults
  assert.equal(p.binds[keyId('h')], undefined);       // "<unbound>"
  assert.equal(p.binds.scancode6, '+fastswitch');
});
test('practice keys move to the practice tab', () => {
  const p = core.fromGame(game());
  assert.equal(p.practice.key, 'scancode68');
  assert.equal(p.practice.binds.noclip, 'scancode62');
  assert.equal(p.binds.scancode62, undefined);
});
test('autoexec holds only known settings, once each', () => {
  const p = core.fromGame(game()), text = core.autoexec(p), s = run(text);
  for (const k of SETTING_KEYS) assert.equal(text.split('\n').filter(l => l.startsWith(k + ' ')).length, 1, k);
  assert.ok(!/cam_|joy_|sv_log|^name /m.test(text));
  assert.equal(s.cv.cl_crosshair_gap, '1');
  assert.equal(s.binds.scancode26, '+forward');
  assert.equal(s.alias['-fastswitch'], 'lastinv');
});
test('autoexec then re-import gives the same binds', () => {
  const p = core.fromGame(game()), s = run(core.autoexec(p));
  delete s.binds[p.practice.key];
  assert.deepEqual(s.binds, p.binds);
});
test('practice key cycles through the four modes and back', () => {
  const p = core.fromGame(game()), f = core.files(p);
  let next = run(f['autoexec.cfg']).alias[core.NEXT];
  const seen = [];
  for (let i = 0; i < 5; i++) { const file = next.replace('exec ', ''); seen.push(file); next = run(f[file]).alias[core.NEXT]; }
  assert.deepEqual(seen, ['practice.cfg', 'practice_bhop.cfg', 'practice_surf.cfg', 'practice_kz.cfg', 'practice.cfg']);
});
test('a shorter cycle skips the removed modes', () => {
  const p = core.newProfile(); p.practice.cycle = ['surf', 'practice'];
  const f = core.files(p);
  assert.equal(run(f['autoexec.cfg']).alias[core.NEXT], 'exec practice_surf.cfg');
  assert.equal(run(f['practice_surf.cfg']).alias[core.NEXT], 'exec practice.cfg');
  assert.equal(run(f['practice.cfg']).alias[core.NEXT], 'exec practice_surf.cfg');
  assert.match(f['practice_surf.cfg'], /mp_restartgame/); assert.doesNotMatch(f['practice.cfg'], /mp_restartgame/);
});
test('every mode sets every value, so none leaks into the next', () => {
  const p = core.newProfile();
  for (const m of MODES) { const s = run(core.practice(p, m.id)); for (const k of [...MOVEMENT_KEYS, ...Object.keys(MODES[0].base)]) assert.ok(s.cv[k] !== undefined, m.id + ' ' + k); }
  assert.equal(run(core.practice(p, 'practice')).cv.sv_airaccelerate, '12');
});
test('a default practice key never steals a game key', () => {
  const g = game(); g.keys = '"config" { "bindings" { "F8" "slot1" } }';
  const p = core.fromGame(g);
  assert.equal(p.binds.scancode65, 'slot1'); assert.equal(p.practice.binds.god, '');
});
test('conflicts are reported', () => {
  const p = core.newProfile(); p.binds.scancode62 = 'slot3'; p.practice.binds.kick = p.practice.binds.bot;
  const c = core.conflicts(p);
  assert.equal(c.noclip, 'slot3'); assert.ok(c.kick && c.bot); assert.equal(c.god, undefined);
});
test('video: only the chosen values change', () => {
  const p = core.fromGame(game()), cur = fx('cs2_video.txt');
  assert.equal(core.mergeVideo(p, cur), null);
  p.video['setting.msaa_samples'] = '8';
  const out = core.mergeVideo(p, cur);
  assert.equal(out, cur.replace('"setting.msaa_samples"\t\t"4"', '"setting.msaa_samples"\t\t"8"'));
  p.video['setting.refreshrate_numerator'] = '1';
  assert.equal(core.mergeVideo(p, cur), out);
});
test('profile round trip', () => {
  const p = core.fromGame(game(), 'Mine');
  assert.deepEqual(core.normalize(JSON.parse(JSON.stringify(p))), p);
});
test('hostile or foreign profiles cannot inject commands', () => {
  assert.throws(() => core.normalize({ format: 'x' })); assert.throws(() => core.normalize(null));
  const p = core.normalize({ format: 'cs2-config', version: 1, name: 'x"\n;quit', settings: { sensitivity: '1"; quit; "', sv_cheats: '1', cl_crosshair_gap: '99999', ['__proto__']: '1' }, binds: { 'a"': 'x', b: 'say "hi"', c: 'slot3' }, practice: { cycle: ['nope'], modes: { surf: { sv_gravity: '1; quit' } } } });
  const text = core.autoexec(p);
  assert.ok(!core.parseCfg(text).some(s => s.args[0] === 'quit' || s.args[0] === 'sv_cheats'));
  assert.equal(p.settings.cl_crosshair_gap, '3840');
  assert.deepEqual(p.binds, { scancode6: 'slot3' });
  assert.equal(p.practice.modes.surf.sv_gravity, '800'); assert.equal(p.practice.cycle.length, 4);
});
test('opens profiles saved by version 3', () => {
  const names = ['cs2_machine_convars.vcfg', 'cs2_user_convars_0_slot0.vcfg', 'cs2_user_keys_0_slot0.vcfg', 'cs2_video.txt'];
  const old = { format: 'cs2-profile-studio', schema: 1, name: 'Old', activeSlot: '0_slot0', files: names.map(name => ({ name, content: Buffer.from(fx(name)).toString('base64') })), changes: { [JSON.stringify(['cs2_user_convars_0_slot0.vcfg', 'convars', 'sensitivity'])]: '2' }, rebindings: { [JSON.stringify(['cs2_user_keys_0_slot0.vcfg', 'bindings', 'b'])]: 'n' } };
  const p = core.normalize(old);
  assert.equal(p.settings.sensitivity, '2'); assert.equal(p.binds.scancode17, 'buymenu'); assert.equal(p.binds.scancode5, undefined);
});
test('dropped lists the commands an install would lose', () => {
  const p = core.newProfile();
  assert.deepEqual(core.dropped(p, 'cl_interp_ratio "1" // x\nsensitivity "2"\nbind a b\ncam_idealdist 100'), ['cl_interp_ratio "1"', 'cam_idealdist 100']);
});
test('key labels', () => {
  assert.equal(keyLabel(keyId('w'), 'azerty'), 'Z'); assert.equal(keyLabel(keyId('w'), 'qwerty'), 'W');
  assert.equal(keyLabel(keyId('m'), 'azerty'), ','); assert.equal(keyId('scancode26'), keyId('W'));
});
test('an applied setup is shown until the game has saved it, practice modes always', () => {
  const p = core.fromGame(game()); p.settings.sensitivity = '3'; p.practice.modes.surf.sv_gravity = '600'; p.practice.cycle = ['practice', 'surf'];
  const applied = JSON.stringify(p);
  const before = core.load({ ...game(), applied, pending: true }), after = core.load({ ...game(), applied, pending: false });
  assert.equal(before.settings.sensitivity, '3'); assert.equal(after.settings.sensitivity, '1.1');
  for (const x of [before, after]) { assert.equal(x.practice.modes.surf.sv_gravity, '600'); assert.deepEqual(x.practice.cycle, ['practice', 'surf']); }
  assert.equal(core.load({ ...game(), applied: '{broken' }).settings.sensitivity, '1.1');
});
