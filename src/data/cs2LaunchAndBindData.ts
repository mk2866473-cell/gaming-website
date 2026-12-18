/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §7 - LAUNCH OPTIONS ===
// Set in Steam -> CS2 -> Properties -> General -> Launch Options.
// "-" options change startup; "+" options run a console command at load.

export type Cs2DisplayMode = 'none' | 'fullscreen' | 'windowed' | 'sw' | 'windowed-noborder' | 'sw-noborder';
export type Cs2RefreshFlag = 'refresh' | 'freq';

export interface Cs2LaunchOptionsState {
  consoleEnabled: boolean;
  displayMode: Cs2DisplayMode;
  resolutionEnabled: boolean;
  width: number;
  height: number;
  refreshEnabled: boolean;
  refreshHz: number;
  refreshFlag: Cs2RefreshFlag;
  vulkanEnabled: boolean;
  noJoyEnabled: boolean;
  allowThirdPartySoftware: boolean;
  autoconfigEnabled: boolean;
  languageEnabled: boolean;
  language: string;
  execEnabled: boolean;
  execFile: string;
  fpsMaxEnabled: boolean;
  fpsMax: number;
}

export interface Cs2LaunchOptionsResult {
  tokens: string[];
  commandLine: string;
  warnings: Array<{
    id: string;
    title: string;
    detail: string;
  }>;
}

export interface Cs2LaunchInfoItem {
  flag: string;
  reason: string;
}

export const DEFAULT_CS2_LAUNCH_STATE: Cs2LaunchOptionsState = {
  consoleEnabled: true,
  displayMode: 'fullscreen',
  resolutionEnabled: true,
  width: 1920,
  height: 1080,
  refreshEnabled: false,
  refreshHz: 240,
  refreshFlag: 'refresh',
  vulkanEnabled: false,
  noJoyEnabled: false,
  allowThirdPartySoftware: false,
  autoconfigEnabled: false,
  languageEnabled: false,
  language: 'english',
  execEnabled: true,
  execFile: 'autoexec.cfg',
  fpsMaxEnabled: false,
  fpsMax: 0,
};

export const CS2_DEAD_LAUNCH_OPTIONS: ReadonlyArray<Cs2LaunchInfoItem> = [
  {
    flag: '-tickrate 128',
    reason: 'Sub-tick replaced fixed tickrate on official servers.',
  },
  {
    flag: '-novid',
    reason: 'CS2 has no intro video, so this flag does nothing.',
  },
  {
    flag: '-d3d9ex / -nod3d9ex / -dxlevel',
    reason: 'Legacy DirectX 9 flags; CS2 runs on DirectX 11 or Vulkan.',
  },
  {
    flag: '+cl_forcepreload 1',
    reason: 'Console command removed in Source 2.',
  },
  {
    flag: '-noaafonts',
    reason: 'Obsolete font rendering flag that does nothing in CS2.',
  },
  {
    flag: '-processheap',
    reason: 'Obsolete memory flag that does nothing in CS2.',
  },
];

export const CS2_UNCONFIRMED_LAUNCH_OPTIONS: ReadonlyArray<Cs2LaunchInfoItem> = [
  {
    flag: '-threads <n>',
    reason: 'Sources disagree on whether forcing thread counts helps or hurts Source 2 pacing.',
  },
  {
    flag: '-high',
    reason: 'Sources disagree on whether OS high priority improves frametimes or introduces scheduler stutter.',
  },
  {
    flag: '-mainthreadpriority <n>',
    reason: 'Sources disagree on real-world stability and frame-time benefit in CS2.',
  },
];

export const CS2_COMMON_RESOLUTIONS: ReadonlyArray<{ label: string; width: number; height: number }> = [
  { label: '1920×1080 (16:9)', width: 1920, height: 1080 },
  { label: '1280×960 (4:3)', width: 1280, height: 960 },
  { label: '1440×1080 (4:3)', width: 1440, height: 1080 },
  { label: '1680×1050 (16:10)', width: 1680, height: 1050 },
  { label: '2560×1440 (16:9)', width: 2560, height: 1440 },
];

export function sanitizeLaunchTextToken(value: string): string {
  return value.trim().replace(/\s+/g, '');
}

export function buildCs2LaunchOptions(state: Cs2LaunchOptionsState): Cs2LaunchOptionsResult {
  const tokens: string[] = [];
  const warnings: Cs2LaunchOptionsResult['warnings'] = [];

  if (state.consoleEnabled) {
    tokens.push('-console');
  }

  switch (state.displayMode) {
    case 'fullscreen':
      tokens.push('-fullscreen');
      break;
    case 'windowed':
      tokens.push('-windowed');
      break;
    case 'sw':
      tokens.push('-sw');
      break;
    case 'windowed-noborder':
      tokens.push('-windowed', '-noborder');
      break;
    case 'sw-noborder':
      tokens.push('-sw', '-noborder');
      break;
    case 'none':
    default:
      break;
  }

  if (state.resolutionEnabled) {
    const safeW = Math.max(320, Math.min(7680, Math.round(state.width || 1920)));
    const safeH = Math.max(240, Math.min(4320, Math.round(state.height || 1080)));
    tokens.push('-w', String(safeW), '-h', String(safeH));
  }

  if (state.refreshEnabled) {
    const safeHz = Math.max(30, Math.min(1000, Math.round(state.refreshHz || 144)));
    const flag = state.refreshFlag === 'freq' ? '-freq' : '-refresh';
    tokens.push(flag, String(safeHz));
  }

  if (state.vulkanEnabled) {
    tokens.push('-vulkan');
  }

  if (state.noJoyEnabled) {
    tokens.push('-nojoy');
  }

  if (state.allowThirdPartySoftware) {
    tokens.push('-allow_third_party_software');
    warnings.push({
      id: 'trust-note',
      title: 'Third-Party Software Trust Factor Note',
      detail:
        '-allow_third_party_software is required by some capture/overlay tools, but Valve notes it can lower your Trust Factor and should only be enabled when explicitly needed.',
    });
  }

  if (state.autoconfigEnabled) {
    tokens.push('-autoconfig');
    warnings.push({
      id: 'autoconfig-once',
      title: 'Remove -autoconfig After One Launch',
      detail:
        '-autoconfig resets CS2 video and settings back to defaults every time the game starts. Launch once to reset, then immediately remove -autoconfig from Steam Launch Options.',
    });
  }

  if (state.languageEnabled) {
    const cleanLang = sanitizeLaunchTextToken(state.language) || 'english';
    tokens.push('-language', cleanLang);
  }

  if (state.execEnabled) {
    const cleanFile = sanitizeLaunchTextToken(state.execFile) || 'autoexec.cfg';
    tokens.push('+exec', cleanFile);
  }

  if (state.fpsMaxEnabled) {
    const safeFps = Math.max(0, Math.min(2000, Math.round(state.fpsMax)));
    tokens.push('+fps_max', String(safeFps));
  }

  return {
    tokens,
    commandLine: tokens.join(' '),
    warnings,
  };
}

// === VERIFIED DATA §8 - BINDS ===

export interface Cs2GrenadeSlot {
  slotCommand: 'slot6' | 'slot7' | 'slot8' | 'slot9' | 'slot10';
  name: string;
  defaultKey: string;
  note: string;
}

export const CS2_GRENADE_SLOTS: ReadonlyArray<Cs2GrenadeSlot> = [
  {
    slotCommand: 'slot6',
    name: 'HE Grenade',
    defaultKey: 'v',
    note: 'Direct equip HE grenade ($300)',
  },
  {
    slotCommand: 'slot7',
    name: 'Flashbang',
    defaultKey: 'mouse4',
    note: 'Direct equip Flashbang ($200)',
  },
  {
    slotCommand: 'slot8',
    name: 'Smoke Grenade',
    defaultKey: 'mouse5',
    note: 'Direct equip Smoke ($300)',
  },
  {
    slotCommand: 'slot9',
    name: 'Decoy',
    defaultKey: '6',
    note: 'Direct equip Decoy ($50)',
  },
  {
    slotCommand: 'slot10',
    name: 'Molotov / Incendiary',
    defaultKey: 'capslock',
    note: 'Direct equip Molotov ($400) / Incendiary ($500)',
  },
];

export const CS2_DEFAULT_KEY_CONFLICTS: Record<string, string> = {
  f: 'Inspect Weapon (+lookatweapon)',
  c: 'Radio Message (radio3)',
  x: 'Radio Message (radio2)',
  z: 'Radio Message (radio1)',
  g: 'Drop Weapon (drop)',
  q: 'Last Weapon Used (lastinv)',
  e: 'Use (+use)',
  r: 'Reload (+reload)',
  b: 'Buy Menu (buymenu)',
  t: 'Graffiti Menu (+spray_menu)',
};

export function getCs2DefaultKeyConflict(key: string): string | null {
  const clean = sanitizeCs2Key(key);
  return clean && CS2_DEFAULT_KEY_CONFLICTS[clean] ? CS2_DEFAULT_KEY_CONFLICTS[clean] : null;
}

export const CS2_CORE_SLOTS_REFERENCE: ReadonlyArray<{ slot: string; label: string }> = [
  { slot: 'slot1', label: 'Primary Weapon' },
  { slot: 'slot2', label: 'Pistol (Secondary)' },
  { slot: 'slot3', label: 'Knife' },
  { slot: 'slot5', label: 'C4 Explosive' },
];

export type Cs2BuyCategory = 'rifles' | 'snipers' | 'smgs' | 'heavy' | 'pistols' | 'gear';

export interface Cs2BuyItem {
  buyName: string;
  label: string;
  price: number;
  category: Cs2BuyCategory;
  sideNote?: string;
}

export const CS2_BUY_ITEMS: ReadonlyArray<Cs2BuyItem> = [
  // Rifles
  { buyName: 'ak47', label: 'AK-47', price: 2700, category: 'rifles', sideNote: 'T' },
  { buyName: 'm4a1', label: 'M4A4 / M4A1-S', price: 2900, category: 'rifles', sideNote: 'CT' },
  { buyName: 'galilar', label: 'Galil AR', price: 1800, category: 'rifles', sideNote: 'T' },
  { buyName: 'famas', label: 'FAMAS', price: 1950, category: 'rifles', sideNote: 'CT' },
  { buyName: 'aug', label: 'AUG', price: 3300, category: 'rifles', sideNote: 'CT' },
  { buyName: 'sg556', label: 'SG 553', price: 3000, category: 'rifles', sideNote: 'T' },

  // Snipers
  { buyName: 'awp', label: 'AWP', price: 4750, category: 'snipers' },
  { buyName: 'ssg08', label: 'SSG 08', price: 1700, category: 'snipers' },
  { buyName: 'g3sg1', label: 'G3SG1', price: 5000, category: 'snipers', sideNote: 'T' },
  { buyName: 'scar20', label: 'SCAR-20', price: 5000, category: 'snipers', sideNote: 'CT' },

  // SMGs
  { buyName: 'mac10', label: 'MAC-10', price: 1050, category: 'smgs', sideNote: 'T' },
  { buyName: 'mp9', label: 'MP9', price: 1250, category: 'smgs', sideNote: 'CT' },
  { buyName: 'mp7', label: 'MP7', price: 1400, category: 'smgs' },
  { buyName: 'mp5sd', label: 'MP5-SD', price: 1400, category: 'smgs' },
  { buyName: 'ump45', label: 'UMP-45', price: 1200, category: 'smgs' },
  { buyName: 'p90', label: 'P90', price: 2350, category: 'smgs' },
  { buyName: 'bizon', label: 'PP-Bizon', price: 1300, category: 'smgs' },

  // Shotguns & Heavy
  { buyName: 'nova', label: 'Nova', price: 1050, category: 'heavy' },
  { buyName: 'xm1014', label: 'XM1014', price: 2000, category: 'heavy' },
  { buyName: 'mag7', label: 'MAG-7', price: 1300, category: 'heavy', sideNote: 'CT' },
  { buyName: 'sawedoff', label: 'Sawed-Off', price: 1100, category: 'heavy', sideNote: 'T' },
  { buyName: 'm249', label: 'M249', price: 5200, category: 'heavy' },
  { buyName: 'negev', label: 'Negev', price: 1700, category: 'heavy' },

  // Pistols
  { buyName: 'glock', label: 'Glock-18', price: 200, category: 'pistols', sideNote: 'T' },
  { buyName: 'usp_silencer', label: 'USP-S', price: 200, category: 'pistols', sideNote: 'CT' },
  { buyName: 'hkp2000', label: 'P2000', price: 200, category: 'pistols', sideNote: 'CT' },
  { buyName: 'p250', label: 'P250', price: 300, category: 'pistols' },
  { buyName: 'elite', label: 'Dual Berettas', price: 300, category: 'pistols' },
  { buyName: 'fiveseven', label: 'Five-SeveN', price: 500, category: 'pistols', sideNote: 'CT' },
  { buyName: 'tec9', label: 'Tec-9', price: 500, category: 'pistols', sideNote: 'T' },
  { buyName: 'cz75a', label: 'CZ75-Auto', price: 500, category: 'pistols' },
  { buyName: 'deagle', label: 'Desert Eagle', price: 700, category: 'pistols' },
  { buyName: 'revolver', label: 'R8 Revolver', price: 600, category: 'pistols' },

  // Gear & Grenades
  { buyName: 'vest', label: 'Kevlar Vest', price: 650, category: 'gear' },
  { buyName: 'vesthelm', label: 'Kevlar + Helmet', price: 1000, category: 'gear' },
  { buyName: 'defuser', label: 'Defuse Kit', price: 400, category: 'gear', sideNote: 'CT' },
  { buyName: 'flashbang', label: 'Flashbang', price: 200, category: 'gear' },
  { buyName: 'smokegrenade', label: 'Smoke Grenade', price: 300, category: 'gear' },
  { buyName: 'hegrenade', label: 'HE Grenade', price: 300, category: 'gear' },
  { buyName: 'molotov', label: 'Molotov', price: 400, category: 'gear', sideNote: 'T' },
  { buyName: 'incgrenade', label: 'Incendiary Grenade', price: 500, category: 'gear', sideNote: 'CT' },
  { buyName: 'decoy', label: 'Decoy Grenade', price: 50, category: 'gear' },
  { buyName: 'taser', label: 'Zeus x27', price: 200, category: 'gear' },
];

export const CS2_KEY_SUGGESTIONS: ReadonlyArray<string> = [
  'v', 'mouse4', 'mouse5', 'capslock', '6', '7', '8', '9', '0',
  'c', 'f', 'x', 'z', 'q', 'g', 'h', 't', 'n', 'm', 'mwheeldown', 'mwheelup',
  'kp_1', 'kp_2', 'kp_3', 'kp_4', 'kp_5', 'kp_6', 'kp_7', 'kp_8', 'kp_9', 'kp_0',
  'f1', 'f2', 'f3', 'f4',
];

export const CS2_BUY_KEY_SUGGESTIONS: ReadonlyArray<string> = [
  'kp_1', 'kp_2', 'kp_3', 'kp_4', 'kp_5', 'kp_6', 'kp_7', 'kp_8', 'kp_9', 'kp_0',
  'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'ins', 'home', 'pgup', 'del', 'end', 'pgdn',
];

export interface Cs2GrenadeBindConfig {
  slotCommand: Cs2GrenadeSlot['slotCommand'];
  enabled: boolean;
  key: string;
}

export interface Cs2BuyBindSlot {
  id: string;
  label: string;
  key: string;
  buyNames: string[];
}

export interface Cs2UtilityBindConfig {
  wheelDownJump: boolean;
  wheelUpJump: boolean;
  lastinvEnabled: boolean;
  lastinvKey: string;
  switchhandsEnabled: boolean;
  switchhandsKey: string;
  voiceToggleEnabled: boolean;
  voiceToggleKey: string;
  dropEnabled: boolean;
  dropKey: string;
}

export interface Cs2JumpThrowConfig {
  key: string;
  includePracticeOnlyBinds: boolean;
}

export interface Cs2AllBindsInput {
  grenades: Cs2GrenadeBindConfig[];
  buyBinds: Cs2BuyBindSlot[];
  utility: Cs2UtilityBindConfig;
  jumpThrow: Cs2JumpThrowConfig;
}

export function sanitizeCs2Key(raw: string): string {
  return raw.trim().toLowerCase().replace(/["\s;]+/g, '');
}

export function formatGrenadeBindLine(key: string, slotCommand: Cs2GrenadeSlot['slotCommand']): string {
  const cleanKey = sanitizeCs2Key(key);
  if (!cleanKey) return '';
  return `bind "${cleanKey}" "${slotCommand}"`;
}

export function calculateBuyBindTotal(buyNames: string[]): number {
  const priceMap = new Map<string, number>();
  for (const item of CS2_BUY_ITEMS) {
    priceMap.set(item.buyName, item.price);
  }
  return buyNames.reduce((sum, name) => sum + (priceMap.get(name) ?? 0), 0);
}

export function formatBuyBindLine(key: string, buyNames: string[]): string {
  const cleanKey = sanitizeCs2Key(key);
  if (!cleanKey || buyNames.length === 0) return '';
  const validSet = new Set(CS2_BUY_ITEMS.map((i) => i.buyName));
  const commands = buyNames
    .filter((name) => validSet.has(name))
    .map((name) => `buy ${name}`);
  if (commands.length === 0) return '';
  return `bind "${cleanKey}" "${commands.join('; ')}"`;
}

export function buildJumpThrowPracticeAliasLines(key: string): string[] {
  const cleanKey = sanitizeCs2Key(key) || 'alt';
  return [
    '// Practice/local servers ONLY (blocked on official Valve servers since 19 Aug 2024)',
    'cl_allow_multi_input_binds 1',
    'alias "+jumpaction" "+jump;"',
    'alias "+throwaction" "-attack; -attack2"',
    'alias "-jumpaction" "-jump"',
    `bind "${cleanKey}" "+jumpaction; +throwaction;"`,
  ];
}

export function buildCs2AutoexecBlock(input: Cs2AllBindsInput): string {
  const sections: string[] = [];

  // 1. Grenade Binds
  const grenadeLines = input.grenades
    .filter((g) => g.enabled)
    .map((g) => formatGrenadeBindLine(g.key, g.slotCommand))
    .filter(Boolean);

  if (grenadeLines.length > 0) {
    sections.push(['// Grenade slot binds (official servers)', ...grenadeLines].join('\n'));
  }

  // 2. Buy Binds
  const buyLines = input.buyBinds
    .map((slot) => formatBuyBindLine(slot.key, slot.buyNames))
    .filter(Boolean);

  if (buyLines.length > 0) {
    sections.push(['// Buy binds (official servers)', ...buyLines].join('\n'));
  }

  // 3. Utility Binds
  const utilityLines: string[] = [];
  if (input.utility.wheelDownJump) {
    utilityLines.push('bind "mwheeldown" "+jump"');
  }
  if (input.utility.wheelUpJump) {
    utilityLines.push('bind "mwheelup" "+jump"');
  }
  if (input.utility.lastinvEnabled) {
    const k = sanitizeCs2Key(input.utility.lastinvKey);
    if (k) utilityLines.push(`bind "${k}" "lastinv"`);
  }
  if (input.utility.switchhandsEnabled) {
    const k = sanitizeCs2Key(input.utility.switchhandsKey);
    if (k) utilityLines.push(`bind "${k}" "switchhands"`);
  }
  if (input.utility.voiceToggleEnabled) {
    const k = sanitizeCs2Key(input.utility.voiceToggleKey);
    if (k) utilityLines.push(`bind "${k}" "voice_modenable_toggle"`);
  }
  if (input.utility.dropEnabled) {
    const k = sanitizeCs2Key(input.utility.dropKey);
    if (k) utilityLines.push(`bind "${k}" "drop"`);
  }

  if (utilityLines.length > 0) {
    sections.push(['// Utility binds (official servers)', ...utilityLines].join('\n'));
  }

  // 4. Jump-throw practice-only alias (strictly excluded unless explicitly ticked)
  if (input.jumpThrow.includePracticeOnlyBinds) {
    sections.push(buildJumpThrowPracticeAliasLines(input.jumpThrow.key).join('\n'));
  }

  if (sections.length === 0) {
    return '// Enable one or more binds above to generate your autoexec.cfg block.';
  }

  return [
    '// Save to: game/csgo/cfg/autoexec.cfg (load with +exec autoexec.cfg)',
    ...sections,
  ].join('\n\n');
}
