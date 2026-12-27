// CS2 stores keys by physical position, named after the US layout. The app does the same through
// scancodes (USB HID usage ids), so one profile works on AZERTY and QWERTY.
// [scancode, CS2 name, KeyboardEvent.code, QWERTY label, AZERTY label]
const TABLE = [
  ...'abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [4 + i, c, 'Key' + c.toUpperCase(), c.toUpperCase(), { a: 'Q', q: 'A', w: 'Z', z: 'W', m: ',' }[c] ?? c.toUpperCase()]),
  ...'1234567890'.split('').map((c, i) => [30 + i, c, 'Digit' + c, c, c]),
  [40, 'ENTER', 'Enter', 'Enter', 'Entrée'], [42, 'BACKSPACE', 'Backspace', 'Backspace', 'Retour arr.'], [43, 'TAB', 'Tab', 'Tab', 'Tab'],
  [44, 'SPACE', 'Space', 'Space', 'Espace'], [45, '-', 'Minus', '-', ')'], [46, '=', 'Equal', '=', '='],
  [47, '[', 'BracketLeft', '[', '^'], [48, ']', 'BracketRight', ']', '$'], [49, '\\', 'Backslash', '\\', '*'],
  [51, 'SEMICOLON', 'Semicolon', ';', 'M'], [52, "'", 'Quote', "'", 'ù'], [53, '`', 'Backquote', '`', '²'],
  [54, ',', 'Comma', ',', ';'], [55, '.', 'Period', '.', ':'], [56, '/', 'Slash', '/', '!'],
  [57, 'CAPSLOCK', 'CapsLock', 'Caps Lock', 'Verr. Maj'],
  ...Array.from({ length: 12 }, (_, i) => [58 + i, 'F' + (i + 1), 'F' + (i + 1), 'F' + (i + 1), 'F' + (i + 1)]),
  [71, 'SCROLLLOCK', 'ScrollLock', 'Scroll Lock', 'Arrêt défil'], [72, 'PAUSE', 'Pause', 'Pause', 'Pause'],
  [73, 'INS', 'Insert', 'Insert', 'Inser'], [74, 'HOME', 'Home', 'Home', 'Début'], [75, 'PGUP', 'PageUp', 'Page Up', 'Page préc.'],
  [76, 'DEL', 'Delete', 'Delete', 'Suppr'], [77, 'END', 'End', 'End', 'Fin'], [78, 'PGDN', 'PageDown', 'Page Down', 'Page suiv.'],
  [79, 'RIGHTARROW', 'ArrowRight', '→', '→'], [80, 'LEFTARROW', 'ArrowLeft', '←', '←'], [81, 'DOWNARROW', 'ArrowDown', '↓', '↓'], [82, 'UPARROW', 'ArrowUp', '↑', '↑'],
  [83, 'NUMLOCK', 'NumLock', 'Num Lock', 'Verr. Num'], [84, 'KP_DIVIDE', 'NumpadDivide', 'Num /', 'Num /'], [85, 'KP_MULTIPLY', 'NumpadMultiply', 'Num *', 'Num *'],
  [86, 'KP_MINUS', 'NumpadSubtract', 'Num -', 'Num -'], [87, 'KP_PLUS', 'NumpadAdd', 'Num +', 'Num +'], [88, 'KP_ENTER', 'NumpadEnter', 'Num Enter', 'Num Entrée'],
  ...['END', 'DOWNARROW', 'PGDN', 'LEFTARROW', '5', 'RIGHTARROW', 'HOME', 'UPARROW', 'PGUP'].map((n, i) => [89 + i, 'KP_' + n, 'Numpad' + (i + 1), 'Num ' + (i + 1), 'Num ' + (i + 1)]),
  [98, 'KP_INS', 'Numpad0', 'Num 0', 'Num 0'], [99, 'KP_DEL', 'NumpadDecimal', 'Num .', 'Num .'],
  [100, 'NONUSBACKSLASH', 'IntlBackslash', '\\ (ISO)', '<'],
  [224, 'CTRL', 'ControlLeft', 'Ctrl', 'Ctrl'], [225, 'SHIFT', 'ShiftLeft', 'Shift', 'Maj'], [226, 'ALT', 'AltLeft', 'Alt', 'Alt'],
  [228, 'RCTRL', 'ControlRight', 'Right Ctrl', 'Ctrl droit'], [229, 'RSHIFT', 'ShiftRight', 'Right Shift', 'Maj droite'], [230, 'RALT', 'AltRight', 'Right Alt', 'Alt Gr'],
];
const MOUSE = { MOUSE1: ['Mouse 1', 'Clic gauche'], MOUSE2: ['Mouse 2', 'Clic droit'], MOUSE3: ['Mouse 3', 'Clic molette'], MOUSE4: ['Mouse 4', 'Souris 4'], MOUSE5: ['Mouse 5', 'Souris 5'], MWHEELUP: ['Wheel up', 'Molette haut'], MWHEELDOWN: ['Wheel down', 'Molette bas'] };
const byName = new Map(TABLE.map(r => [r[1].toLowerCase(), 'scancode' + r[0]]));
const byCode = new Map(TABLE.map(r => [r[2], 'scancode' + r[0]]));
const byId = new Map(TABLE.map(r => ['scancode' + r[0], r]));
byName.set(';', 'scancode51');

/** Name used in a CS2 file -> id used by the app. Unknown keys are kept as they are. */
export function keyId(name) {
  const k = String(name).trim();
  if (/^scancode\d+$/i.test(k)) return k.toLowerCase();
  if (MOUSE[k.toUpperCase()]) return k.toUpperCase();
  return byName.get(k.toLowerCase()) ?? k;
}
export const keyFromEvent = code => byCode.get(code) ?? null;
export function keyLabel(id, layout) {
  const i = layout === 'azerty' ? 1 : 0;
  if (MOUSE[id]) return MOUSE[id][i];
  const r = byId.get(id);
  return r ? r[3 + i] : id;
}
