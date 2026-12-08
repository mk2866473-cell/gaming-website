/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KeyCapDef {
  code: string;
  label: string;
  subLabel?: string;
  /** Width in standard key units (1 = 1u). Used for main/nav flex rows. */
  widthU?: number;
  /** Optional spacer before this key (in u units) for the function row. */
  gapBeforeU?: number;
  isModifier?: boolean;
}

export interface SuggestedComboTest {
  id: string;
  label: string;
  description: string;
  codes: string[];
}

export const SUGGESTED_GHOSTING_COMBOS: SuggestedComboTest[] = [
  {
    id: 'wasd-shift-space',
    label: 'W + A + Shift + Space',
    description: 'Common FPS diagonal strafe, sprint, and jump chord',
    codes: ['KeyW', 'KeyA', 'ShiftLeft', 'Space']
  },
  {
    id: 'qwer',
    label: 'Q + W + E + R',
    description: 'Adjacent top-row ability cluster',
    codes: ['KeyQ', 'KeyW', 'KeyE', 'KeyR']
  },
  {
    id: 'arrows-zx',
    label: 'Arrows + Z + X',
    description: 'Rhythm/platformer directional + action keys together',
    codes: ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'KeyZ', 'KeyX']
  }
];

export const MAIN_KEYBOARD_ROWS: KeyCapDef[][] = [
  // Row 0: Function Row (total 15u including spacers)
  [
    { code: 'Escape', label: 'Esc', widthU: 1 },
    { code: 'F1', label: 'F1', widthU: 1, gapBeforeU: 1 },
    { code: 'F2', label: 'F2', widthU: 1 },
    { code: 'F3', label: 'F3', widthU: 1 },
    { code: 'F4', label: 'F4', widthU: 1 },
    { code: 'F5', label: 'F5', widthU: 1, gapBeforeU: 0.5 },
    { code: 'F6', label: 'F6', widthU: 1 },
    { code: 'F7', label: 'F7', widthU: 1 },
    { code: 'F8', label: 'F8', widthU: 1 },
    { code: 'F9', label: 'F9', widthU: 1, gapBeforeU: 0.5 },
    { code: 'F10', label: 'F10', widthU: 1 },
    { code: 'F11', label: 'F11', widthU: 1 },
    { code: 'F12', label: 'F12', widthU: 1 }
  ],
  // Row 1: Number Row (15u)
  [
    { code: 'Backquote', label: '`', subLabel: '~', widthU: 1 },
    { code: 'Digit1', label: '1', subLabel: '!', widthU: 1 },
    { code: 'Digit2', label: '2', subLabel: '@', widthU: 1 },
    { code: 'Digit3', label: '3', subLabel: '#', widthU: 1 },
    { code: 'Digit4', label: '4', subLabel: '$', widthU: 1 },
    { code: 'Digit5', label: '5', subLabel: '%', widthU: 1 },
    { code: 'Digit6', label: '6', subLabel: '^', widthU: 1 },
    { code: 'Digit7', label: '7', subLabel: '&', widthU: 1 },
    { code: 'Digit8', label: '8', subLabel: '*', widthU: 1 },
    { code: 'Digit9', label: '9', subLabel: '(', widthU: 1 },
    { code: 'Digit0', label: '0', subLabel: ')', widthU: 1 },
    { code: 'Minus', label: '-', subLabel: '_', widthU: 1 },
    { code: 'Equal', label: '=', subLabel: '+', widthU: 1 },
    { code: 'Backspace', label: 'Bksp', widthU: 2 }
  ],
  // Row 2: QWERTY Row (15u)
  [
    { code: 'Tab', label: 'Tab', widthU: 1.5 },
    { code: 'KeyQ', label: 'Q', widthU: 1 },
    { code: 'KeyW', label: 'W', widthU: 1 },
    { code: 'KeyE', label: 'E', widthU: 1 },
    { code: 'KeyR', label: 'R', widthU: 1 },
    { code: 'KeyT', label: 'T', widthU: 1 },
    { code: 'KeyY', label: 'Y', widthU: 1 },
    { code: 'KeyU', label: 'U', widthU: 1 },
    { code: 'KeyI', label: 'I', widthU: 1 },
    { code: 'KeyO', label: 'O', widthU: 1 },
    { code: 'KeyP', label: 'P', widthU: 1 },
    { code: 'BracketLeft', label: '[', subLabel: '{', widthU: 1 },
    { code: 'BracketRight', label: ']', subLabel: '}', widthU: 1 },
    { code: 'Backslash', label: '\\', subLabel: '|', widthU: 1.5 }
  ],
  // Row 3: Home Row (15u)
  [
    { code: 'CapsLock', label: 'Caps', widthU: 1.75 },
    { code: 'KeyA', label: 'A', widthU: 1 },
    { code: 'KeyS', label: 'S', widthU: 1 },
    { code: 'KeyD', label: 'D', widthU: 1 },
    { code: 'KeyF', label: 'F', widthU: 1 },
    { code: 'KeyG', label: 'G', widthU: 1 },
    { code: 'KeyH', label: 'H', widthU: 1 },
    { code: 'KeyJ', label: 'J', widthU: 1 },
    { code: 'KeyK', label: 'K', widthU: 1 },
    { code: 'KeyL', label: 'L', widthU: 1 },
    { code: 'Semicolon', label: ';', subLabel: ':', widthU: 1 },
    { code: 'Quote', label: "'", subLabel: '"', widthU: 1 },
    { code: 'Enter', label: 'Enter', widthU: 2.25 }
  ],
  // Row 4: Bottom Alpha Row (15u)
  [
    { code: 'ShiftLeft', label: 'Shift', widthU: 2.25, isModifier: true },
    { code: 'KeyZ', label: 'Z', widthU: 1 },
    { code: 'KeyX', label: 'X', widthU: 1 },
    { code: 'KeyC', label: 'C', widthU: 1 },
    { code: 'KeyV', label: 'V', widthU: 1 },
    { code: 'KeyB', label: 'B', widthU: 1 },
    { code: 'KeyN', label: 'N', widthU: 1 },
    { code: 'KeyM', label: 'M', widthU: 1 },
    { code: 'Comma', label: ',', subLabel: '<', widthU: 1 },
    { code: 'Period', label: '.', subLabel: '>', widthU: 1 },
    { code: 'Slash', label: '/', subLabel: '?', widthU: 1 },
    { code: 'ShiftRight', label: 'Shift', widthU: 2.75, isModifier: true }
  ],
  // Row 5: Modifier Row (15u)
  [
    { code: 'ControlLeft', label: 'Ctrl', widthU: 1.25, isModifier: true },
    { code: 'MetaLeft', label: 'Win', widthU: 1.25, isModifier: true },
    { code: 'AltLeft', label: 'Alt', widthU: 1.25, isModifier: true },
    { code: 'Space', label: 'Space', widthU: 6.25 },
    { code: 'AltRight', label: 'Alt', widthU: 1.25, isModifier: true },
    { code: 'MetaRight', label: 'Win', widthU: 1.25, isModifier: true },
    { code: 'ContextMenu', label: 'Menu', widthU: 1.25 },
    { code: 'ControlRight', label: 'Ctrl', widthU: 1.25, isModifier: true }
  ]
];

export const NAV_CLUSTER_ROWS: (KeyCapDef | null)[][] = [
  [
    { code: 'PrintScreen', label: 'PrtSc' },
    { code: 'ScrollLock', label: 'ScrLk' },
    { code: 'Pause', label: 'Pause' }
  ],
  [
    { code: 'Insert', label: 'Ins' },
    { code: 'Home', label: 'Home' },
    { code: 'PageUp', label: 'PgUp' }
  ],
  [
    { code: 'Delete', label: 'Del' },
    { code: 'End', label: 'End' },
    { code: 'PageDown', label: 'PgDn' }
  ],
  [null, null, null],
  [null, { code: 'ArrowUp', label: '↑' }, null],
  [
    { code: 'ArrowLeft', label: '←' },
    { code: 'ArrowDown', label: '↓' },
    { code: 'ArrowRight', label: '→' }
  ]
];

export interface NumpadKeyDef extends KeyCapDef {
  colStart: number;
  rowStart: number;
  colSpan?: number;
  rowSpan?: number;
}

export const NUMPAD_KEYS: NumpadKeyDef[] = [
  { code: 'NumLock', label: 'Num', colStart: 1, rowStart: 1 },
  { code: 'NumpadDivide', label: '/', colStart: 2, rowStart: 1 },
  { code: 'NumpadMultiply', label: '*', colStart: 3, rowStart: 1 },
  { code: 'NumpadSubtract', label: '-', colStart: 4, rowStart: 1 },

  { code: 'Numpad7', label: '7', colStart: 1, rowStart: 2 },
  { code: 'Numpad8', label: '8', colStart: 2, rowStart: 2 },
  { code: 'Numpad9', label: '9', colStart: 3, rowStart: 2 },
  { code: 'NumpadAdd', label: '+', colStart: 4, rowStart: 2, rowSpan: 2 },

  { code: 'Numpad4', label: '4', colStart: 1, rowStart: 3 },
  { code: 'Numpad5', label: '5', colStart: 2, rowStart: 3 },
  { code: 'Numpad6', label: '6', colStart: 3, rowStart: 3 },

  { code: 'Numpad1', label: '1', colStart: 1, rowStart: 4 },
  { code: 'Numpad2', label: '2', colStart: 2, rowStart: 4 },
  { code: 'Numpad3', label: '3', colStart: 3, rowStart: 4 },
  { code: 'NumpadEnter', label: 'Ent', colStart: 4, rowStart: 4, rowSpan: 2 },

  { code: 'Numpad0', label: '0', colStart: 1, rowStart: 5, colSpan: 2 },
  { code: 'NumpadDecimal', label: '.', colStart: 3, rowStart: 5 }
];

export const KEY_LABELS_BY_CODE: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const row of MAIN_KEYBOARD_ROWS) {
    for (const k of row) {
      map[k.code] = k.label;
    }
  }
  for (const row of NAV_CLUSTER_ROWS) {
    for (const k of row) {
      if (k) map[k.code] = k.label;
    }
  }
  for (const k of NUMPAD_KEYS) {
    map[k.code] = k.label;
  }
  return map;
})();

export const ALL_VISUAL_KEY_CODES: ReadonlySet<string> = new Set(
  Object.keys(KEY_LABELS_BY_CODE)
);

export const TOTAL_VISUAL_KEYS_COUNT = ALL_VISUAL_KEY_CODES.size;

/**
 * Normalizes cross-browser KeyboardEvent.code aliases onto canonical visual codes.
 */
export function normalizeKeyCode(code: string): string {
  if (code === 'OSLeft') return 'MetaLeft';
  if (code === 'OSRight') return 'MetaRight';
  return code;
}

/**
 * Adds a physical key code to the tested set if present in the visual layout.
 * Pressing the same key multiple times only counts it once.
 */
export function recordTestedKey(
  previousTested: ReadonlySet<string>,
  rawCode: string,
  layoutCodes: ReadonlySet<string> = ALL_VISUAL_KEY_CODES
): Set<string> {
  const code = normalizeKeyCode(rawCode);
  if (!layoutCodes.has(code) || previousTested.has(code)) {
    return previousTested instanceof Set ? new Set(previousTested) : new Set(previousTested);
  }
  const next = new Set(previousTested);
  next.add(code);
  return next;
}

export interface RolloverSummary {
  simultaneousCount: number;
  maxRollover: number;
}

/**
 * Computes live simultaneous count and session max rollover from active held codes.
 */
export function computeRolloverSummary(
  activeCodes: ReadonlySet<string>,
  previousMax: number
): RolloverSummary {
  const simultaneousCount = activeCodes.size;
  return {
    simultaneousCount,
    maxRollover: Math.max(previousMax, simultaneousCount)
  };
}
