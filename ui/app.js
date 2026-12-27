import * as core from './core.js';
import { TABS, MODES, PRACTICE_BINDS, VIDEO_KEYS, rowKeys } from './catalog.js';
import { keyFromEvent, keyLabel } from './keys.js';

const $ = id => document.getElementById(id);
const api = window.go.main.App;
const store = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* preference only */ } } };

const T = {
  reload: ['Relire le jeu', 'Reload from game'], open: ['Ouvrir', 'Open'], save: ['Enregistrer', 'Save'], apply: ['Appliquer au jeu', 'Apply to game'],
  practice: ['Entraînement', 'Practice'], cycle: ['Cycle', 'Cycle'], keys: ['Touches', 'Keys'],
  loaded: ['Réglages de {0} chargés.', 'Settings of {0} loaded.'], running: ['CS2 est ouvert : les changements récents seront enregistrés à sa fermeture.', 'CS2 is running: recent changes are saved when it closes.'],
  pending: ['Configuration appliquée, active au prochain lancement de CS2.', 'Setup applied, active the next time CS2 starts.'],
  noGame: ['CS2 introuvable. Tu peux ouvrir un profil ou partir des réglages par défaut.', 'CS2 not found. Open a profile or start from the default settings.'],
  opened: ['Profil « {0} » ouvert.', 'Profile “{0}” opened.'], openedCustom: ['Profil « {0} » ouvert. Il contient {1} commande(s) personnalisée(s) : vérifie-les dans Clavier / Souris > Personnalisé.', 'Profile “{0}” opened. It has {1} custom command(s): check them in Keyboard / Mouse > Custom.'],
  saved: ['Enregistré : {0}', 'Saved: {0}'], exported: ['Fichiers exportés : {0}', 'Files exported: {0}'], applied: ['Appliqué. Une sauvegarde de l’ancienne configuration a été gardée.', 'Applied. A backup of the previous setup was kept.'], restored: ['Ancienne configuration restaurée.', 'Previous setup restored.'],
  'not-a-profile': ['Ce fichier n’est pas un profil CS2 Config.', 'This file is not a CS2 Config profile.'], 'newer-profile': ['Ce profil vient d’une version plus récente de l’application.', 'This profile comes from a newer version of the app.'],
  'game-running': ['Ferme CS2 puis recommence.', 'Close CS2 and try again.'], 'game-not-found': ['CS2 est introuvable sur ce PC.', 'CS2 was not found on this PC.'], 'no-backup': ['Aucune sauvegarde à restaurer.', 'No backup to restore.'],
  reset: ['Revenir à la valeur chargée', 'Back to the loaded value'], press: ['Appuie sur une touche (Échap : annuler)', 'Press a key (Esc: cancel)'], add: ['Ajouter une touche', 'Add a key'], remove: ['Retirer', 'Remove'],
  moved: ['{0} servait à « {1} ». La touche a été déplacée.', '{0} was used for “{1}”. The key was moved.'], conflict: ['Aussi utilisée pour : {0}', 'Also used for: {0}'], reservedKey: ['Échap est réservée par le jeu.', 'Escape is reserved by the game.'],
  console: ['console', 'console'], current: ['{0} (actuel)', '{0} (current)'], noVideo: ['Charge les réglages d’un compte pour modifier la vidéo : ces valeurs dépendent du PC.', 'Load an account to edit video settings: they depend on the PC.'],
  windowed: ['Fenêtré', 'Windowed'], fullscreen: ['Plein écran', 'Fullscreen'], borderless: ['Plein écran fenêtré', 'Fullscreen windowed'], none: ['Aucun', 'None'], readOnly: ['à régler dans le jeu', 'set it in the game'],
  disabled: ['Désactivé', 'Disabled'], ptt: ['Appuyer pour parler', 'Push to talk'], openMic: ['Micro ouvert', 'Open mic'],
  customIntro: ['Touches liées à une commande qui n’est pas dans les menus du jeu.', 'Keys bound to a command that is not in the game menus.'], customLines: ['Lignes ajoutées à l’autoexec (alias, commandes)', 'Lines added to the autoexec (aliases, commands)'], addBind: ['Ajouter une commande', 'Add a command'],
  noPreview: ['Pas d’aperçu pour ce style : règle-le dans le jeu.', 'No preview for this style: tune it in the game.'], previewNote: ['Aperçu schématique', 'Schematic preview'],
  cycleIntro: ['Lance une partie locale, puis appuie sur la touche : chaque appui charge le mode suivant. Pour surf, bunny hop et KZ, choisis une carte adaptée.', 'Start a local match, then press the key: each press loads the next mode. For surf, bunny hop and KZ, pick a suitable map.'],
  cycleKey: ['Touche d’entraînement', 'Practice key'], announce: ['Annoncer le mode dans le chat', 'Announce the mode in chat'], order: ['Modes, dans l’ordre', 'Modes, in order'], up: ['Monter', 'Move up'], down: ['Descendre', 'Move down'],
  modeIntro: ['Valeurs de départ, à ajuster selon la carte. Sans chronomètre ni checkpoints : c’est le rôle des plugins de serveur.', 'Starting values, to adjust to the map. No timer or checkpoints: that takes server plugins.'],
  practiceKeys: ['Actives une fois un mode d’entraînement chargé. Pour retrouver tes touches normales : exec autoexec.cfg dans la console.', 'Active once a practice mode is loaded. To get your normal keys back: exec autoexec.cfg in the console.'],
  applyTitle: ['Appliquer au jeu', 'Apply to game'], applyText: ['Ces fichiers seront remplacés. Les anciens sont sauvegardés avant.', 'These files will be replaced. The old ones are backed up first.'], practiceFiles: ['4 configs d’entraînement', '4 practice configs'], settingsKeys: ['réglages et touches', 'settings and keys'], videoFile: ['réglages vidéo', 'video settings'],
  dropped: ['{0} commande(s) de ton autoexec actuel ne sont pas reprises', '{0} command(s) of your current autoexec are not kept'], keep: ['Les garder', 'Keep them'], launch: ['Option de lancement CS2 dans Steam :', 'CS2 launch option in Steam:'],
  export: ['Exporter dans un dossier', 'Export to a folder'], restore: ['Restaurer la sauvegarde', 'Restore backup'], cancel: ['Annuler', 'Cancel'], confirm: ['Appliquer', 'Apply'], discard: ['Abandonner les modifications', 'Discard changes'], discardText: ['Les modifications non enregistrées seront perdues.', 'Unsaved changes will be lost.'],
  name: ['Nom du profil', 'Profile name'], unsaved: ['Modifications non enregistrées', 'Unsaved changes'],
};
let lang = store.get('lang', navigator.language.startsWith('fr') ? 'fr' : 'en');
let layout = store.get('layout', navigator.language.startsWith('fr') ? 'azerty' : 'qwerty');
const pickLang = pair => pair[lang === 'fr' ? 0 : 1];
const t = (key, ...args) => pickLang(T[key]).replace(/\{(\d)\}/g, (_, i) => args[i]);

let found = { accounts: [] }, game = null, profile = core.newProfile(), loaded = structuredClone(profile), savedText = JSON.stringify(profile);
let tab = 'video', section = {}, music = '', stopListening = null;

// ---------- DOM helpers ----------
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k in el && k !== 'list') el[k] = v; else el.setAttribute(k, v);
  }
  el.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
  return el;
}
const status = text => { $('status').textContent = text; };
const fail = error => { const code = String(error?.message ?? error); status(T[code] ? t(code) : code); };
const guard = fn => async (...a) => { try { await fn(...a); } catch (e) { fail(e); } };
const dirty = () => JSON.stringify(profile) !== savedText;

// ---------- Rows ----------
function row(label, control, { changed, reset, note, warn } = {}) {
  return h('div', { class: 'row' + (changed ? ' changed' : '') },
    h('div', { class: 'name' }, h('button', { class: 'reset', title: t('reset'), ariaLabel: t('reset'), tabIndex: changed ? 0 : -1, onclick: () => { reset?.(); render(); } }), h('span', {}, label), note && h('span', { class: 'note' }, note), warn && h('span', { class: 'warn' }, warn)),
    h('div', { class: 'control' }, control));
}
function select(value, options, onchange, label) {
  const known = options.some(o => o[0] === value);
  return h('select', { ariaLabel: label, onchange: e => { onchange(e.target.value); render(); } },
    !known && h('option', { value, selected: true }, t('current', value)),
    options.map(([v, text]) => h('option', { value: v, selected: v === value }, Array.isArray(text) ? pickLang(text) : text)));
}
const tidy = n => String(Number(Number(n).toFixed(3)));
function slider(r, values, base, onchange) {
  const value = values[r.key], n = Number(value);
  // Volumes are stored as a gain; a square curve keeps the low end usable.
  const to = v => (r.gain ? Math.sqrt(v) : v), from = v => (r.gain ? v * v : v);
  const min = to(r.min), max = to(r.max), step = r.gain ? 0.01 : r.step, label = pickLang(r.label);
  const fill = el => el.style.setProperty('--fill', `${Math.max(0, Math.min(100, (el.value - min) / (max - min) * 100))}%`);
  const number = h('input', { type: 'number', step: 'any', value: tidy(value), ariaLabel: label });
  const range = h('input', { type: 'range', min, max, step, value: to(n), ariaLabel: label });
  const set = v => { values[r.key] = core.clamp(r.key, v); onchange?.(); };
  range.addEventListener('input', () => { const v = tidy(from(Number(range.value))); set(v); number.value = v; fill(range); });
  range.addEventListener('change', render);
  number.addEventListener('change', () => { if (number.value !== '' && Number.isFinite(Number(number.value))) set(tidy(number.value)); render(); });
  fill(range);
  if (r.toggle) {
    const on = values[r.toggle] === '1';
    range.disabled = number.disabled = !on;
    return [h('input', { type: 'checkbox', class: 'switch', checked: on, ariaLabel: label, onchange: e => { values[r.toggle] = e.target.checked ? '1' : '0'; render(); } }), range, number];
  }
  return [range, number];
}
function settingRow(r, values, base) {
  if (r.when && !r.when(values)) return null;
  const keys = rowKeys(r), changed = keys.some(k => values[k] !== base[k]);
  const reset = () => keys.forEach(k => { values[k] = base[k]; });
  const options = { changed, reset, note: r.console ? t('console') : r.hint ? pickLang(r.hint) : null };
  const label = pickLang(r.label);
  if (r.type === 'slider') return row(label, slider(r, values, base, () => drawCrosshair()), options);
  if (r.type === 'color') {
    const hex = '#' + r.keys.map(k => Math.round(Number(values[k])).toString(16).padStart(2, '0')).join('');
    return row(label, h('input', { type: 'color', value: hex, ariaLabel: label, oninput: e => { r.keys.forEach((k, i) => { values[k] = String(parseInt(e.target.value.slice(1 + i * 2, 3 + i * 2), 16)); }); drawCrosshair(); }, onchange: render }), options);
  }
  if (r.type === 'voice') {
    const value = values.voice_modenable === '0' ? '0' : values.voice_vox === '1' ? '2' : '1';
    return row(label, select(value, [['0', T.disabled], ['1', T.ptt], ['2', T.openMic]], v => { values.voice_modenable = v === '0' ? '0' : '1'; if (v !== '0') values.voice_vox = v === '2' ? '1' : '0'; }, label), options);
  }
  return row(label, select(values[r.key], r.options, v => { values[r.key] = v; }, label), options);
}

const S = k => 'setting.' + k;
const RESOLUTIONS = { 0: ['1024x768', '1152x864', '1280x960', '1280x1024', '1440x1080', '1600x1200', '1920x1440'], 1: ['1280x720', '1366x768', '1600x900', '1920x1080', '2560x1440', '3840x2160'], 2: ['1280x800', '1440x900', '1680x1050', '1920x1200', '2560x1600'] };
function videoRow(r) {
  const v = profile.video, base = loaded.video, label = pickLang(r.label);
  const make = (keys, control, note) => row(label, control, { changed: keys.some(k => v[k] !== base[k]), reset: () => keys.forEach(k => { v[k] = base[k]; }), note });
  if (r.video) return v[r.video] === undefined ? null : make([r.video], select(v[r.video], r.options, x => { v[r.video] = x; }, label));
  if (r.type === 'displaymode') {
    const keys = [S('fullscreen'), S('nowindowborder')], value = v[keys[0]] === '1' ? '1' : v[keys[1]] === '1' ? '2' : '0';
    return make(keys, select(value, [['0', T.windowed], ['1', T.fullscreen], ['2', T.borderless]], x => { v[keys[0]] = x === '1' ? '1' : '0'; if (x !== '1') v[keys[1]] = x === '2' ? '1' : '0'; }, label));
  }
  if (r.type === 'resolution') {
    const keys = [S('defaultres'), S('defaultresheight')], value = keys.map(k => v[k]).join('x');
    return make(keys, select(value, (RESOLUTIONS[v[S('aspectratiomode')]] ?? []).map(x => [x, x.replace('x', ' × ')]), x => { [v[keys[0]], v[keys[1]]] = x.split('x'); }, label));
  }
  if (r.type === 'antialiasing') {
    const keys = [S('msaa_samples'), S('r_csgo_cmaa_enable')], value = v[keys[0]] !== '0' ? v[keys[0]] : v[keys[1]] === '1' ? 'cmaa' : '0';
    return make(keys, select(value, [['0', T.none], ['cmaa', 'CMAA2'], ['2', '2X MSAA'], ['4', '4X MSAA'], ['8', '8X MSAA']], x => { v[keys[0]] = x === 'cmaa' ? '0' : x; v[keys[1]] = x === 'cmaa' ? '1' : '0'; }, label));
  }
  const hz = Number(v[S('refreshrate_numerator')]) / Number(v[S('refreshrate_denominator')]);
  return row(label, h('span', { class: 'note' }, `${Number.isFinite(hz) ? hz.toFixed(hz % 1 ? 2 : 0) + ' Hz, ' : ''}${t('readOnly')}`));
}

// ---------- Keys ----------
function listen(button, done) {
  stopListening?.();
  const old = button.textContent;
  button.textContent = t('press'); button.classList.add('listening');
  const off = new AbortController(), on = (type, fn) => window.addEventListener(type, fn, { capture: true, signal: off.signal, passive: false });
  const end = () => { off.abort(); stopListening = null; button.textContent = old; button.classList.remove('listening'); };
  const take = key => { end(); done(key); render(); };
  stopListening = end;
  on('keydown', e => { e.preventDefault(); e.stopPropagation(); if (e.code === 'Escape') end(); else { const k = keyFromEvent(e.code); if (k) take(k); } });
  on('mousedown', e => {
    e.preventDefault(); e.stopPropagation();
    // The rest of this click is part of the capture, not an action on the page.
    for (const type of ['mouseup', 'click', 'auxclick', 'contextmenu']) window.addEventListener(type, x => { x.preventDefault(); x.stopPropagation(); }, { capture: true, once: true, signal: AbortSignal.timeout(400) });
    take(['MOUSE1', 'MOUSE3', 'MOUSE2', 'MOUSE4', 'MOUSE5'][e.button]);
  });
  on('wheel', e => { e.preventDefault(); take(e.deltaY < 0 ? 'MWHEELUP' : 'MWHEELDOWN'); });
}
const chip = (key, change, remove) => h('span', { class: 'key' }, h('button', { onclick: e => listen(e.currentTarget, change) }, keyLabel(key, layout)), h('button', { title: t('remove'), ariaLabel: `${t('remove')} ${keyLabel(key, layout)}`, onclick: () => { remove(); render(); } }, '×'));
const plus = done => h('button', { class: 'add', title: t('add'), ariaLabel: t('add'), onclick: e => listen(e.currentTarget, done) }, '+');
function commandName(command) {
  if (command === core.NEXT) return t('cycleKey');
  const r = TABS.flatMap(x => x.sections.flatMap(s => s.rows)).find(r => r.command === command) ?? PRACTICE_BINDS.find(b => b.command === command);
  return r ? pickLang(r.label) : command;
}
function assign(key, command, from) {
  const old = profile.binds[key];
  if (from && from !== key) { // keep its place in the row
    delete profile.binds[key];
    profile.binds = Object.fromEntries(Object.entries(profile.binds).map(([k, c]) => (k === from ? [key, command] : [k, c])));
  } else profile.binds[key] = command;
  if (old && old !== command) status(t('moved', keyLabel(key, layout), commandName(old)));
}
const keysOf = (p, command) => Object.keys(p.binds).filter(k => p.binds[k] === command);
function bindRow(r) {
  const keys = keysOf(profile, r.command), before = keysOf(loaded, r.command);
  return row(pickLang(r.label), h('div', { class: 'control keys' }, keys.map(k => chip(k, n => assign(n, r.command, k), () => delete profile.binds[k])), plus(n => assign(n, r.command))),
    { changed: keys.slice().sort().join() !== before.slice().sort().join(), reset: () => { keys.forEach(k => delete profile.binds[k]); before.forEach(k => { profile.binds[k] = r.command; }); } });
}
function customRows() {
  const list = Object.entries(profile.binds).filter(([, c]) => !core.MENU_COMMANDS.has(c));
  return [h('p', { class: 'intro' }, t('customIntro')),
    ...list.map(([k, c]) => h('div', { class: 'custom' }, chip(k, n => assign(n, c, k), () => delete profile.binds[k]),
      h('input', { type: 'text', value: c, spellcheck: false, ariaLabel: keyLabel(k, layout), onchange: e => { const v = e.target.value.replace(/"/g, '').trim(); if (v) profile.binds[k] = v; render(); } }))),
    h('button', { class: 'add', onclick: e => listen(e.currentTarget, k => { if (profile.binds[k]) status(t('conflict', commandName(profile.binds[k]))); else profile.binds[k] = 'say'; }) }, t('addBind')),
    h('h2', {}, t('customLines')),
    h('textarea', { value: profile.extra, spellcheck: false, ariaLabel: t('customLines'), onchange: e => { profile.extra = e.target.value; render(); } })];
}

// ---------- Crosshair preview (cross styles only: the game's other shapes can't be drawn faithfully) ----------
function drawCrosshair() {
  const canvas = $('preview'); if (!canvas) return;
  const s = profile.settings, n = k => Number(s[k]), ctx = canvas.getContext('2d'), dpr = devicePixelRatio;
  canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; ctx.scale(dpr, dpr);
  ctx.font = '12px "Segoe UI", system-ui, sans-serif'; ctx.fillStyle = '#fffc';
  const cross = ['0', '2', '4', '5'].includes(s.cl_crosshairstyle), dotOnly = s.cl_crosshairstyle === '6';
  ctx.fillText(t(cross || dotOnly ? 'previewNote' : 'noPreview'), 14, 24);
  if (!cross && !dotOnly) return;
  const th = Math.max(1, n('cl_crosshair_thickness')), len = n('cl_crosshair_length'), gap = n('cl_crosshair_gap');
  const color = `rgb(${n('cl_crosshaircolor_r')} ${n('cl_crosshaircolor_g')} ${n('cl_crosshaircolor_b')} / ${n('cl_crosshaircolor_a') / 255})`;
  const line = `rgb(${n('cl_crosshairoutline_r')} ${n('cl_crosshairoutline_g')} ${n('cl_crosshairoutline_b')})`;
  const half = th / 2, rects = [];
  if (cross) { rects.push([-half - gap - len, -half, len, th], [half + gap, -half, len, th], [-half, half + gap, th, len]); if (s.cl_crosshair_t !== '1') rects.push([-half, -half - gap - len, th, len]); }
  if (dotOnly || s.cl_crosshairdot === '1') rects.push([-half, -half, th, th]);
  const draw = (cx, k) => {
    const cy = Math.round(canvas.clientHeight / 2);
    if (s.cl_crosshair_drawoutline !== '0') { ctx.fillStyle = line; for (const [x, y, w, d] of rects) ctx.fillRect(cx + (x - 1) * k, cy + (y - 1) * k, (w + 2) * k, (d + 2) * k); }
    ctx.fillStyle = color; for (const [x, y, w, d] of rects) ctx.fillRect(cx + x * k, cy + y * k, w * k, d * k);
  };
  const w = canvas.clientWidth; draw(Math.round(w * .32), 1); draw(Math.round(w * .68), 6);
}

// ---------- Practice ----------
function practiceSection(id) {
  const p = profile.practice, base = loaded.practice, clash = core.conflicts(profile), warn = k => (clash[k] ? t('conflict', commandName(clash[k])) : null);
  if (id === 'cycle') {
    const ordered = [...p.cycle, ...MODES.map(m => m.id).filter(m => !p.cycle.includes(m))];
    const move = (i, d) => { [p.cycle[i], p.cycle[i + d]] = [p.cycle[i + d], p.cycle[i]]; render(); };
    return [h('p', { class: 'intro' }, t('cycleIntro')),
      row(t('cycleKey'), h('div', { class: 'control keys' }, p.key ? chip(p.key, k => { p.key = k; }, () => { p.key = ''; }) : plus(k => { p.key = k; })), { changed: p.key !== base.key, reset: () => { p.key = base.key; }, warn: warn('key') }),
      row(t('announce'), h('input', { type: 'checkbox', class: 'switch', checked: p.announce, ariaLabel: t('announce'), onchange: e => { p.announce = e.target.checked; render(); } }), { changed: p.announce !== base.announce, reset: () => { p.announce = base.announce; } }),
      h('h2', {}, t('order')),
      ...ordered.map(m => { const i = p.cycle.indexOf(m), on = i >= 0, label = pickLang(MODES.find(x => x.id === m).label); return row((on ? `${i + 1}. ` : '') + label, [
        on && i > 0 && h('button', { class: 'link', ariaLabel: `${t('up')} ${label}`, title: t('up'), onclick: () => move(i, -1) }, '↑'),
        on && i < p.cycle.length - 1 && h('button', { class: 'link', ariaLabel: `${t('down')} ${label}`, title: t('down'), onclick: () => move(i, 1) }, '↓'),
        h('input', { type: 'checkbox', class: 'switch', checked: on, disabled: on && p.cycle.length === 1, ariaLabel: label, onchange: e => { if (e.target.checked) p.cycle.push(m); else p.cycle.splice(i, 1); render(); } })]); })];
  }
  if (id === 'keys') return [h('p', { class: 'intro' }, t('practiceKeys')), ...PRACTICE_BINDS.map(b => row(pickLang(b.label), h('div', { class: 'control keys' }, p.binds[b.id] ? chip(p.binds[b.id], k => { p.binds[b.id] = k; }, () => { p.binds[b.id] = ''; }) : plus(k => { p.binds[b.id] = k; })), { changed: p.binds[b.id] !== base.binds[b.id], reset: () => { p.binds[b.id] = base.binds[b.id]; }, warn: warn(b.id) }))];
  return [id !== 'practice' && h('p', { class: 'intro' }, t('modeIntro')), ...MODES.find(m => m.id === id).rows.map(r => settingRow(r, p.modes[id], base.modes[id]))];
}

// ---------- Render ----------
const tabList = () => [...TABS, { id: 'practice', label: T.practice, sections: [{ id: 'cycle', label: T.cycle }, ...MODES, { id: 'keys', label: T.keys }] }];
function render() {
  document.documentElement.lang = lang;
  for (const id of ['reload', 'open', 'save', 'apply']) $(id).textContent = t(id);
  $('save').title = dirty() ? t('unsaved') : '';
  if (dirty()) $('save').textContent += ' •';
  $('lang').textContent = lang === 'fr' ? 'English' : 'Français'; $('layout').textContent = layout.toUpperCase();
  const tabs = tabList(), current = tabs.find(x => x.id === tab), sectionId = section[tab] ?? current.sections[0].id;
  const focus = document.activeElement?.getAttribute?.('aria-label'), type = document.activeElement?.type;
  $('tabs').replaceChildren(...tabs.map(x => h('button', { role: 'tab', class: x.id === 'practice' ? 'apart' : '', ariaSelected: String(x.id === tab), onclick: () => { tab = x.id; render(); $('main').scrollTop = 0; } }, pickLang(x.label))));
  $('sections').replaceChildren(...current.sections.map(x => h('button', { role: 'tab', ariaSelected: String(x.id === sectionId), onclick: () => { section[tab] = x.id; render(); $('main').scrollTop = 0; } }, pickLang(x.label))));
  let content;
  if (tab === 'practice') content = practiceSection(sectionId);
  else {
    const s = current.sections.find(x => x.id === sectionId), noVideo = tab === 'video' && !Object.keys(profile.video).length;
    content = s.rows.flatMap(r => {
      if (r.mode !== undefined && r.mode !== music) return [];
      if (r.type === 'title') return noVideo ? [] : [h('h2', {}, pickLang(r.label))];
      if (r.type === 'preview') return [h('canvas', { id: 'preview', role: 'img', ariaLabel: t('previewNote') })];
      if (r.type === 'custom') return customRows();
      if (r.type === 'bind') return [bindRow(r)];
      if (r.video || ['displaymode', 'resolution', 'refresh', 'antialiasing'].includes(r.type)) return noVideo ? [] : [videoRow(r)];
      return [settingRow(r, profile.settings, loaded.settings)];
    });
    if (noVideo) content.unshift(h('p', { class: 'intro' }, t('noVideo')));
    if (s.modes) content.splice(2, 0, h('nav', { class: 'modes', id: 'modes' }, s.modes.map(([m, fr, en]) => h('button', { ariaSelected: String(m === music), onclick: () => { music = m; render(); } }, pickLang([fr, en])))));
  }
  $('main').replaceChildren(h('div', { class: 'rows' }, content.filter(Boolean)));
  if (focus) [...document.querySelectorAll('[aria-label]')].find(e => e.getAttribute('aria-label') === focus && e.type === type)?.focus({ preventScroll: true });
  drawCrosshair();
}

// ---------- Dialogs ----------
function ask(title, body, buttons) {
  return new Promise(resolve => {
    const d = $('dialog'), close = v => { d.close(); resolve(v); };
    d.oncancel = e => { e.preventDefault(); close(null); };
    d.replaceChildren(h('h1', {}, title), ...body, h('div', { class: 'actions' }, buttons.map(b => (b ? h('button', { class: b.class ?? 'ghost bordered', disabled: b.disabled, onclick: () => close(b.value) }, b.label) : h('span', { class: 'spacer' })))));
    d.showModal(); d.querySelector('.primary')?.focus();
  });
}
const mayDiscard = async () => !dirty() || await ask(t('discard'), [h('p', {}, t('discardText'))], [null, { label: t('cancel'), value: false }, { label: t('discard'), value: true, class: 'primary' }]);
function use(p) { profile = p; loaded = structuredClone(p); savedText = JSON.stringify(p); render(); }

async function loadAccount(id) {
  const account = found.accounts.find(a => a.id === id);
  game = await api.Read(id);
  use(core.load(game, account.name));
  $('account').value = id;
  status(game.pending ? t('pending') : found.running ? t('running') : t('loaded', account.name));
}
async function detect() {
  found = await api.Find();
  $('account').replaceChildren(...found.accounts.map(a => h('option', { value: a.id }, a.name)));
  $('account').hidden = !found.accounts.length;
}

$('account').onchange = guard(async e => { const id = e.target.value, before = game && found.accounts.find(a => a.name === loaded.name)?.id; if (await mayDiscard()) await loadAccount(id); else if (before) e.target.value = before; });
$('reload').onclick = guard(async () => { if (!await mayDiscard()) return; const id = $('account').value; await detect(); const a = found.accounts.find(x => x.id === id) ?? found.accounts[0]; if (a) await loadAccount(a.id); else status(t('noGame')); });
$('open').onclick = guard(async () => {
  if (!await mayDiscard()) return;
  const text = await api.OpenProfile(); if (!text) return;
  let data; try { data = JSON.parse(text); } catch { throw Error('not-a-profile'); }
  const p = core.normalize(data);
  // Video values belong to this PC: a profile without them keeps the current ones.
  if (!Object.keys(p.video).length) p.video = core.fromGame({ video: game?.video ?? '' }).video;
  use(p);
  const custom = Object.values(p.binds).filter(c => !core.MENU_COMMANDS.has(c)).length + p.extra.split('\n').filter(l => l.trim()).length;
  status(custom ? t('openedCustom', p.name, custom) : t('opened', p.name));
});
$('save').onclick = guard(async () => {
  const input = h('input', { type: 'text', value: profile.name, maxLength: 60, ariaLabel: t('name'), class: 'wide' });
  const ok = await ask(t('name'), [input], [null, { label: t('cancel'), value: false }, { label: t('save'), value: true, class: 'primary' }]);
  if (!ok) return;
  const next = core.normalize({ ...profile, name: input.value.trim() || profile.name });
  const path = await api.SaveProfile(next.name, JSON.stringify(next, null, 2)); if (!path) return;
  profile = next; savedText = JSON.stringify(profile); render(); status(t('saved', path));
});
$('apply').onclick = guard(async () => {
  await detectQuiet();
  const id = $('account').value, now = id ? await api.Read(id) : null;
  const video = now ? core.mergeVideo(profile, now.video) : null, lost = now ? core.dropped(profile, now.autoexec) : [];
  const useVideo = h('input', { type: 'checkbox', class: 'switch', checked: true, ariaLabel: t('videoFile') });
  const keep = h('button', { class: 'ghost bordered', onclick: e => { profile.extra = [profile.extra.trim(), ...lost].filter(Boolean).join('\n'); e.target.closest('details').remove(); render(); } }, t('keep'));
  const answer = await ask(t('applyTitle'), [
    h('p', {}, found.running ? t('game-running') : found.cfgDir ? t('applyText') : t('game-not-found')),
    h('ul', {}, h('li', {}, 'autoexec.cfg', h('span', {}, t('settingsKeys'))), h('li', {}, 'practice*.cfg', h('span', {}, t('practiceFiles'))), video && h('li', {}, 'cs2_video.txt', h('span', {}, t('videoFile')), useVideo)),
    lost.length ? h('details', {}, h('summary', {}, t('dropped', lost.length)), h('pre', {}, lost.join('\n')), keep) : null,
    h('p', {}, t('launch') + ' ', h('code', {}, '+exec autoexec.cfg')),
  ].filter(Boolean), [{ label: t('export'), value: 'export' }, found.backup && { label: t('restore'), value: 'restore', disabled: found.running }, null, { label: t('cancel'), value: null }, { label: t('confirm'), value: 'apply', class: 'primary', disabled: found.running || !found.cfgDir }].filter(b => b !== '' && b !== false));
  if (answer === 'export') { const dir = await api.ExportFiles(profile.name, core.files(profile)); if (dir) status(t('exported', dir)); }
  if (answer === 'restore') { await api.Restore(id); await detect(); if (id) await loadAccount(id); status(t('restored')); }
  if (answer === 'apply') { await api.Apply(id, core.files(profile), video && useVideo.checked ? video : '', JSON.stringify(profile)); loaded = structuredClone(profile); render(); status(t('applied')); }
});
async function detectQuiet() { const id = $('account').value; await detect(); if (id) $('account').value = id; }
$('lang').onclick = () => { lang = lang === 'fr' ? 'en' : 'fr'; store.set('lang', lang); render(); };
$('layout').onclick = () => { layout = layout === 'azerty' ? 'qwerty' : 'azerty'; store.set('layout', layout); render(); };
window.addEventListener('resize', drawCrosshair);
// The page never navigates: no accidental reload (F5) or back (mouse 4).
window.addEventListener('keydown', e => { if (e.key === 'F5' || (e.ctrlKey && e.key.toLowerCase() === 'r')) e.preventDefault(); });
window.addEventListener('mouseup', e => { if (e.button > 2) e.preventDefault(); });

render();
guard(async () => { await detect(); if (found.accounts.length) await loadAccount(found.accounts[0].id); else status(t('noGame')); })();
