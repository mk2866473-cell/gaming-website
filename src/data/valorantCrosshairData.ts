/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Verified §5 Valorant Crosshair Code Format (patch 4.05+ / 5.04+, up to 15 profiles)
// Cross-verified by valapi & ProSettings generator; ONLY non-default settings are emitted;
// "0" alone represents the full game default.

export interface ValorantNamedColor {
  code: number; // 0..8
  name: string;
  hex: string; // #RRGGBB for preview
}

export const VALORANT_CROSSHAIR_COLORS: ValorantNamedColor[] = [
  { code: 0, name: 'White', hex: '#FFFFFF' },
  { code: 1, name: 'Green', hex: '#00FF00' },
  { code: 2, name: 'Yellow Green', hex: '#7FFF00' },
  { code: 3, name: 'Green Yellow', hex: '#DFFF00' },
  { code: 4, name: 'Yellow', hex: '#FFFF00' },
  { code: 5, name: 'Cyan', hex: '#00FFFF' },
  { code: 6, name: 'Pink', hex: '#FF00FF' },
  { code: 7, name: 'Red', hex: '#FF0000' },
  { code: 8, name: 'Custom', hex: '#FF0000' },
];

export interface CrosshairLineSettings {
  show: boolean; // b (default 1 / 1)
  opacity: number; // a (0..1, default 0.8 / 0.35)
  length: number; // l (0..20 inner / 0..10 outer, default 6 / 2)
  separateVerticalLength: boolean; // g (0/1, default 0)
  verticalLength: number; // v (0..20 inner / 0..10 outer, default 6 / 2)
  thickness: number; // t (0..10, default 2 / 2)
  offset: number; // o (0..20 inner / 0..40 outer, default 3 / 10)
  movementError: boolean; // m (0/1, default 0 / 1)
  movementErrorMultiplier: number; // s (0..3, default 1)
  firingError: boolean; // f (0/1, default 1 / 1)
  firingErrorMultiplier: number; // e (0..3, default 1)
}

export interface CrosshairPrimaryOrAdsSettings {
  color: number; // c (0..8, default 0 White)
  customColorHex: string; // u (RRGGBBFF, default FFFFFFFF)
  useCustomColor: boolean; // b (0/1, default 0)
  outlines: boolean; // h (0/1, default 1)
  outlineThickness: number; // t (1..6, default 1)
  outlineOpacity: number; // o (0..1, default 0.5)
  centerDot: boolean; // d (0/1, default 0)
  centerDotThickness: number; // z (1..6, default 2)
  centerDotOpacity: number; // a (0..1, default 1)
  overrideFiringErrorOffset: boolean; // m (0/1, default 0)
  fadeWithFiringError: boolean; // f (0/1, default 1)
  showSpectatedCrosshair: boolean; // s (0/1, default 1)
  innerLines: CrosshairLineSettings; // prefix 0
  outerLines: CrosshairLineSettings; // prefix 1
}

export interface CrosshairSniperSettings {
  centerDot: boolean; // d (0/1, default 1)
  dotColor: number; // c (0..8, default 7 Red)
  customHex: string; // t (RRGGBBFF, default FFFFFFFF)
  useCustomColor: boolean; // b (0/1, default 0)
  dotThickness: number; // s (0..4, default 1)
  dotOpacity: number; // o (0..1, default 0.75)
}

export interface CrosshairGeneralSettings {
  copyPrimaryToAds: boolean; // p (0/1, default 1)
  overrideAllPrimaries: boolean; // c (0/1, default 0)
  advancedOptions: boolean; // s (0/1, default 0)
}

export interface CrosshairSectionKeyOrder {
  general?: string[];
  P?: string[];
  A?: string[];
  S?: string[];
}

export interface ValorantCrosshairProfile {
  general: CrosshairGeneralSettings;
  primary: CrosshairPrimaryOrAdsSettings;
  ads: CrosshairPrimaryOrAdsSettings;
  sniper: CrosshairSniperSettings;
  keyOrderHints?: CrosshairSectionKeyOrder;
}

export function createDefaultPrimaryOrAds(): CrosshairPrimaryOrAdsSettings {
  return {
    color: 0,
    customColorHex: 'FFFFFFFF',
    useCustomColor: false,
    outlines: true,
    outlineThickness: 1,
    outlineOpacity: 0.5,
    centerDot: false,
    centerDotThickness: 2,
    centerDotOpacity: 1,
    overrideFiringErrorOffset: false,
    fadeWithFiringError: true,
    showSpectatedCrosshair: true,
    innerLines: {
      show: true,
      opacity: 0.8,
      length: 6,
      separateVerticalLength: false,
      verticalLength: 6,
      thickness: 2,
      offset: 3,
      movementError: false,
      movementErrorMultiplier: 1,
      firingError: true,
      firingErrorMultiplier: 1,
    },
    outerLines: {
      show: true,
      opacity: 0.35,
      length: 2,
      separateVerticalLength: false,
      verticalLength: 2,
      thickness: 2,
      offset: 10,
      movementError: true,
      movementErrorMultiplier: 1,
      firingError: true,
      firingErrorMultiplier: 1,
    },
  };
}

export function createDefaultSniper(): CrosshairSniperSettings {
  return {
    centerDot: true,
    dotColor: 7, // Red
    customHex: 'FFFFFFFF',
    useCustomColor: false,
    dotThickness: 1,
    dotOpacity: 0.75,
  };
}

export function createDefaultCrosshairProfile(): ValorantCrosshairProfile {
  return {
    general: {
      copyPrimaryToAds: true,
      overrideAllPrimaries: false,
      advancedOptions: false,
    },
    primary: createDefaultPrimaryOrAds(),
    ads: createDefaultPrimaryOrAds(),
    sniper: createDefaultSniper(),
  };
}

const DEFAULT_PROFILE = createDefaultCrosshairProfile();

const GENERAL_KEY_ORDER = ['p', 'c', 's'] as const;

const PRIMARY_KEY_ORDER = [
  'c',
  'u',
  'b',
  'h',
  't',
  'o',
  'd',
  'z',
  'a',
  'm',
  'f',
  's',
  '0b',
  '0t',
  '0l',
  '0g',
  '0v',
  '0o',
  '0a',
  '0m',
  '0s',
  '0f',
  '0e',
  '1b',
  '1t',
  '1l',
  '1g',
  '1v',
  '1o',
  '1a',
  '1m',
  '1s',
  '1f',
  '1e',
] as const;

const SNIPER_KEY_ORDER = ['d', 'c', 't', 'b', 's', 'o'] as const;

function formatNumberToken(val: number): string {
  if (Number.isInteger(val)) return String(val);
  return Number(val.toFixed(3)).toString();
}

export function normalizeHex8(raw: string): string {
  const cleaned = raw.trim().replace(/^#/, '').toUpperCase();
  if (/^[0-9A-F]{8}$/.test(cleaned)) return cleaned;
  if (/^[0-9A-F]{6}$/.test(cleaned)) return `${cleaned}FF`;
  return 'FFFFFFFF';
}

export function hex8ToCssHex6(hex8: string): string {
  const norm = normalizeHex8(hex8);
  return `#${norm.slice(0, 6)}`;
}

export function resolveCrosshairColorCss(
  colorCode: number,
  customHex8: string,
  useCustomColor: boolean
): string {
  if (colorCode === 8 || useCustomColor) {
    return hex8ToCssHex6(customHex8);
  }
  const found = VALORANT_CROSSHAIR_COLORS.find((c) => c.code === colorCode);
  return found ? found.hex : '#FFFFFF';
}

function sortKeysWithOrderHints(
  keys: string[],
  canonicalOrder: readonly string[],
  hints?: string[]
): string[] {
  const canonicalRank = new Map<string, number>();
  canonicalOrder.forEach((k, i) => canonicalRank.set(k, i));

  const hintRank = new Map<string, number>();
  if (hints && hints.length > 0) {
    hints.forEach((k, i) => hintRank.set(k, i));
  }

  return [...keys].sort((a, b) => {
    const ha = hintRank.get(a);
    const hb = hintRank.get(b);
    if (ha !== undefined && hb !== undefined) return ha - hb;
    if (ha !== undefined) return -1;
    if (hb !== undefined) return 1;
    return (canonicalRank.get(a) ?? 999) - (canonicalRank.get(b) ?? 999);
  });
}

function collectNonDefaultLineTokens(
  prefix: '0' | '1',
  line: CrosshairLineSettings,
  def: CrosshairLineSettings,
  out: Record<string, string>
): void {
  if (line.show !== def.show) out[`${prefix}b`] = line.show ? '1' : '0';
  if (Math.abs(line.opacity - def.opacity) > 1e-6) {
    out[`${prefix}a`] = formatNumberToken(line.opacity);
  }
  if (Math.abs(line.length - def.length) > 1e-6) {
    out[`${prefix}l`] = formatNumberToken(line.length);
  }
  if (line.separateVerticalLength !== def.separateVerticalLength) {
    out[`${prefix}g`] = line.separateVerticalLength ? '1' : '0';
  }
  if (Math.abs(line.verticalLength - def.verticalLength) > 1e-6) {
    out[`${prefix}v`] = formatNumberToken(line.verticalLength);
  }
  if (Math.abs(line.thickness - def.thickness) > 1e-6) {
    out[`${prefix}t`] = formatNumberToken(line.thickness);
  }
  if (Math.abs(line.offset - def.offset) > 1e-6) {
    out[`${prefix}o`] = formatNumberToken(line.offset);
  }
  if (line.movementError !== def.movementError) {
    out[`${prefix}m`] = line.movementError ? '1' : '0';
  }
  if (Math.abs(line.movementErrorMultiplier - def.movementErrorMultiplier) > 1e-6) {
    out[`${prefix}s`] = formatNumberToken(line.movementErrorMultiplier);
  }
  if (line.firingError !== def.firingError) {
    out[`${prefix}f`] = line.firingError ? '1' : '0';
  }
  if (Math.abs(line.firingErrorMultiplier - def.firingErrorMultiplier) > 1e-6) {
    out[`${prefix}e`] = formatNumberToken(line.firingErrorMultiplier);
  }
}

function collectNonDefaultPrimaryOrAdsTokens(
  section: CrosshairPrimaryOrAdsSettings,
  def: CrosshairPrimaryOrAdsSettings
): Record<string, string> {
  const out: Record<string, string> = {};
  if (section.color !== def.color) out['c'] = String(section.color);
  const normHex = normalizeHex8(section.customColorHex);
  if (normHex !== def.customColorHex) out['u'] = normHex;
  if (section.useCustomColor !== def.useCustomColor) {
    out['b'] = section.useCustomColor ? '1' : '0';
  }
  if (section.outlines !== def.outlines) out['h'] = section.outlines ? '1' : '0';
  if (Math.abs(section.outlineThickness - def.outlineThickness) > 1e-6) {
    out['t'] = formatNumberToken(section.outlineThickness);
  }
  if (Math.abs(section.outlineOpacity - def.outlineOpacity) > 1e-6) {
    out['o'] = formatNumberToken(section.outlineOpacity);
  }
  if (section.centerDot !== def.centerDot) out['d'] = section.centerDot ? '1' : '0';
  if (Math.abs(section.centerDotThickness - def.centerDotThickness) > 1e-6) {
    out['z'] = formatNumberToken(section.centerDotThickness);
  }
  if (Math.abs(section.centerDotOpacity - def.centerDotOpacity) > 1e-6) {
    out['a'] = formatNumberToken(section.centerDotOpacity);
  }
  if (section.overrideFiringErrorOffset !== def.overrideFiringErrorOffset) {
    out['m'] = section.overrideFiringErrorOffset ? '1' : '0';
  }
  if (section.fadeWithFiringError !== def.fadeWithFiringError) {
    out['f'] = section.fadeWithFiringError ? '1' : '0';
  }
  if (section.showSpectatedCrosshair !== def.showSpectatedCrosshair) {
    out['s'] = section.showSpectatedCrosshair ? '1' : '0';
  }

  collectNonDefaultLineTokens('0', section.innerLines, def.innerLines, out);
  collectNonDefaultLineTokens('1', section.outerLines, def.outerLines, out);
  return out;
}

/**
 * Serializes a ValorantCrosshairProfile according to §5 exact spec:
 * - Begins with `0`
 * - Sections in order: general keys, then `P`, then `A`, then `S`
 * - Only non-default values are emitted (`0` alone = full game default)
 */
export function exportValorantCrosshairCode(profile: ValorantCrosshairProfile): string {
  const parts: string[] = ['0'];

  // 1. General keys
  const genTokens: Record<string, string> = {};
  if (profile.general.copyPrimaryToAds !== DEFAULT_PROFILE.general.copyPrimaryToAds) {
    genTokens['p'] = profile.general.copyPrimaryToAds ? '1' : '0';
  }
  if (profile.general.overrideAllPrimaries !== DEFAULT_PROFILE.general.overrideAllPrimaries) {
    genTokens['c'] = profile.general.overrideAllPrimaries ? '1' : '0';
  }
  if (profile.general.advancedOptions !== DEFAULT_PROFILE.general.advancedOptions) {
    genTokens['s'] = profile.general.advancedOptions ? '1' : '0';
  }
  const genKeys = sortKeysWithOrderHints(
    Object.keys(genTokens),
    GENERAL_KEY_ORDER,
    profile.keyOrderHints?.general
  );
  for (const k of genKeys) {
    parts.push(k, genTokens[k]);
  }

  // 2. Primary section (P)
  const pTokens = collectNonDefaultPrimaryOrAdsTokens(
    profile.primary,
    DEFAULT_PROFILE.primary
  );
  const pKeys = sortKeysWithOrderHints(
    Object.keys(pTokens),
    PRIMARY_KEY_ORDER,
    profile.keyOrderHints?.P
  );
  if (pKeys.length > 0) {
    parts.push('P');
    for (const k of pKeys) {
      parts.push(k, pTokens[k]);
    }
  }

  // 3. ADS section (A)
  const aTokens = collectNonDefaultPrimaryOrAdsTokens(profile.ads, DEFAULT_PROFILE.ads);
  const aKeys = sortKeysWithOrderHints(
    Object.keys(aTokens),
    PRIMARY_KEY_ORDER,
    profile.keyOrderHints?.A
  );
  if (aKeys.length > 0) {
    parts.push('A');
    for (const k of aKeys) {
      parts.push(k, aTokens[k]);
    }
  }

  // 4. Sniper section (S)
  const sTokens: Record<string, string> = {};
  if (profile.sniper.centerDot !== DEFAULT_PROFILE.sniper.centerDot) {
    sTokens['d'] = profile.sniper.centerDot ? '1' : '0';
  }
  if (profile.sniper.dotColor !== DEFAULT_PROFILE.sniper.dotColor) {
    sTokens['c'] = String(profile.sniper.dotColor);
  }
  const normSniperHex = normalizeHex8(profile.sniper.customHex);
  if (normSniperHex !== DEFAULT_PROFILE.sniper.customHex) {
    sTokens['t'] = normSniperHex;
  }
  if (profile.sniper.useCustomColor !== DEFAULT_PROFILE.sniper.useCustomColor) {
    sTokens['b'] = profile.sniper.useCustomColor ? '1' : '0';
  }
  if (Math.abs(profile.sniper.dotThickness - DEFAULT_PROFILE.sniper.dotThickness) > 1e-6) {
    sTokens['s'] = formatNumberToken(profile.sniper.dotThickness);
  }
  if (Math.abs(profile.sniper.dotOpacity - DEFAULT_PROFILE.sniper.dotOpacity) > 1e-6) {
    sTokens['o'] = formatNumberToken(profile.sniper.dotOpacity);
  }
  const sKeys = sortKeysWithOrderHints(
    Object.keys(sTokens),
    SNIPER_KEY_ORDER,
    profile.keyOrderHints?.S
  );
  if (sKeys.length > 0) {
    parts.push('S');
    for (const k of sKeys) {
      parts.push(k, sTokens[k]);
    }
  }

  return parts.join(';');
}

export interface CrosshairParseResult {
  ok: boolean;
  profile: ValorantCrosshairProfile;
  warnings: string[];
  error: string | null;
}

function parseBoolToken(val: string): boolean | null {
  if (val === '1' || val.toLowerCase() === 'true') return true;
  if (val === '0' || val.toLowerCase() === 'false') return false;
  return null;
}

function parseNumberRange(val: string, min: number, max: number): number | null {
  const num = Number(val);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

function parseIntRange(val: string, min: number, max: number): number | null {
  if (!/^-?\d+$/.test(val.trim())) return null;
  const num = parseInt(val, 10);
  if (num < min || num > max) return null;
  return num;
}

function applyPrimaryOrAdsKey(
  target: CrosshairPrimaryOrAdsSettings,
  key: string,
  val: string,
  warnings: string[],
  sectionLabel: 'P' | 'A'
): boolean {
  switch (key) {
    case 'c': {
      const n = parseIntRange(val, 0, 8);
      if (n === null) {
        warnings.push(`Ignored invalid ${sectionLabel}.c colour value "${val}".`);
        return false;
      }
      target.color = n;
      return true;
    }
    case 'u': {
      const trimmed = val.trim().toUpperCase();
      if (!/^[0-9A-F]{6}([0-9A-F]{2})?$/.test(trimmed)) {
        warnings.push(`Ignored invalid ${sectionLabel}.u hex "${val}".`);
        return false;
      }
      target.customColorHex = normalizeHex8(trimmed);
      return true;
    }
    case 'b': {
      const b = parseBoolToken(val);
      if (b === null) {
        warnings.push(`Ignored invalid ${sectionLabel}.b boolean "${val}".`);
        return false;
      }
      target.useCustomColor = b;
      return true;
    }
    case 'h': {
      const b = parseBoolToken(val);
      if (b === null) {
        warnings.push(`Ignored invalid ${sectionLabel}.h outlines "${val}".`);
        return false;
      }
      target.outlines = b;
      return true;
    }
    case 't': {
      const n = parseNumberRange(val, 1, 6);
      if (n === null) {
        warnings.push(`Ignored out-of-range ${sectionLabel}.t outline thickness "${val}".`);
        return false;
      }
      target.outlineThickness = n;
      return true;
    }
    case 'o': {
      const n = parseNumberRange(val, 0, 1);
      if (n === null) {
        warnings.push(`Ignored out-of-range ${sectionLabel}.o outline opacity "${val}".`);
        return false;
      }
      target.outlineOpacity = n;
      return true;
    }
    case 'd': {
      const b = parseBoolToken(val);
      if (b === null) {
        warnings.push(`Ignored invalid ${sectionLabel}.d center dot "${val}".`);
        return false;
      }
      target.centerDot = b;
      return true;
    }
    case 'z': {
      const n = parseNumberRange(val, 1, 6);
      if (n === null) {
        warnings.push(`Ignored out-of-range ${sectionLabel}.z dot thickness "${val}".`);
        return false;
      }
      target.centerDotThickness = n;
      return true;
    }
    case 'a': {
      const n = parseNumberRange(val, 0, 1);
      if (n === null) {
        warnings.push(`Ignored out-of-range ${sectionLabel}.a dot opacity "${val}".`);
        return false;
      }
      target.centerDotOpacity = n;
      return true;
    }
    case 'm': {
      const b = parseBoolToken(val);
      if (b === null) {
        warnings.push(`Ignored invalid ${sectionLabel}.m firing offset override "${val}".`);
        return false;
      }
      target.overrideFiringErrorOffset = b;
      return true;
    }
    case 'f': {
      const b = parseBoolToken(val);
      if (b === null) {
        warnings.push(`Ignored invalid ${sectionLabel}.f fade flag "${val}".`);
        return false;
      }
      target.fadeWithFiringError = b;
      return true;
    }
    case 's': {
      const b = parseBoolToken(val);
      if (b === null) {
        warnings.push(`Ignored invalid ${sectionLabel}.s spectated flag "${val}".`);
        return false;
      }
      target.showSpectatedCrosshair = b;
      return true;
    }
    default: {
      if (key.length === 2 && (key[0] === '0' || key[0] === '1')) {
        const isInner = key[0] === '0';
        const line = isInner ? target.innerLines : target.outerLines;
        const maxLen = isInner ? 20 : 10;
        const maxOff = isInner ? 20 : 40;
        const sub = key[1];
        switch (sub) {
          case 'b': {
            const b = parseBoolToken(val);
            if (b === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} value "${val}".`);
              return false;
            }
            line.show = b;
            return true;
          }
          case 'a': {
            const n = parseNumberRange(val, 0, 1);
            if (n === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} opacity "${val}".`);
              return false;
            }
            line.opacity = n;
            return true;
          }
          case 'l': {
            const n = parseNumberRange(val, 0, maxLen);
            if (n === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} length "${val}".`);
              return false;
            }
            line.length = n;
            return true;
          }
          case 'g': {
            const b = parseBoolToken(val);
            if (b === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} flag "${val}".`);
              return false;
            }
            line.separateVerticalLength = b;
            return true;
          }
          case 'v': {
            const n = parseNumberRange(val, 0, maxLen);
            if (n === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} vertical length "${val}".`);
              return false;
            }
            line.verticalLength = n;
            return true;
          }
          case 't': {
            const n = parseNumberRange(val, 0, 10);
            if (n === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} thickness "${val}".`);
              return false;
            }
            line.thickness = n;
            return true;
          }
          case 'o': {
            const n = parseNumberRange(val, 0, maxOff);
            if (n === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} offset "${val}".`);
              return false;
            }
            line.offset = n;
            return true;
          }
          case 'm': {
            const b = parseBoolToken(val);
            if (b === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} movement error "${val}".`);
              return false;
            }
            line.movementError = b;
            return true;
          }
          case 's': {
            const n = parseNumberRange(val, 0, 3);
            if (n === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} movement multiplier "${val}".`);
              return false;
            }
            line.movementErrorMultiplier = n;
            return true;
          }
          case 'f': {
            const b = parseBoolToken(val);
            if (b === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} firing error "${val}".`);
              return false;
            }
            line.firingError = b;
            return true;
          }
          case 'e': {
            const n = parseNumberRange(val, 0, 3);
            if (n === null) {
              warnings.push(`Ignored invalid ${sectionLabel}.${key} firing multiplier "${val}".`);
              return false;
            }
            line.firingErrorMultiplier = n;
            return true;
          }
          default:
            warnings.push(`Ignored unknown key "${key}" in section ${sectionLabel}.`);
            return false;
        }
      }
      warnings.push(`Ignored unknown key "${key}" in section ${sectionLabel}.`);
      return false;
    }
  }
}

export function parseValorantCrosshairCode(rawInput: string): CrosshairParseResult {
  const trimmed = rawInput.trim();
  const fallback = createDefaultCrosshairProfile();

  if (!trimmed) {
    return {
      ok: false,
      profile: fallback,
      warnings: [],
      error: 'Paste a crosshair code starting with "0" (e.g. 0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0).',
    };
  }

  const tokens = trimmed.split(';').map((t) => t.trim());
  if (tokens[0] !== '0') {
    return {
      ok: false,
      profile: fallback,
      warnings: [],
      error: 'Valid Valorant crosshair profile codes must begin with "0".',
    };
  }

  const profile = createDefaultCrosshairProfile();
  const hints: CrosshairSectionKeyOrder = { general: [], P: [], A: [], S: [] };
  const warnings: string[] = [];

  let currentSection: 'general' | 'P' | 'A' | 'S' = 'general';
  let i = 1;

  while (i < tokens.length) {
    const token = tokens[i];
    if (!token) {
      warnings.push(`Skipped empty segment at token index ${i}.`);
      i += 1;
      continue;
    }

    if (token === 'P' || token === 'A' || token === 'S') {
      currentSection = token;
      i += 1;
      continue;
    }

    // Expect key;value pair
    if (i + 1 >= tokens.length) {
      warnings.push(`Ignored trailing key "${token}" with no value.`);
      break;
    }

    const val = tokens[i + 1];
    if (val === 'P' || val === 'A' || val === 'S') {
      warnings.push(`Ignored malformed key "${token}" missing a value before section "${val}".`);
      i += 1;
      continue;
    }

    if (currentSection === 'general') {
      if (token === 'p') {
        const b = parseBoolToken(val);
        if (b !== null) {
          profile.general.copyPrimaryToAds = b;
          hints.general!.push(token);
        } else {
          warnings.push(`Ignored invalid general.p value "${val}".`);
        }
      } else if (token === 'c') {
        const b = parseBoolToken(val);
        if (b !== null) {
          profile.general.overrideAllPrimaries = b;
          hints.general!.push(token);
        } else {
          warnings.push(`Ignored invalid general.c value "${val}".`);
        }
      } else if (token === 's') {
        const b = parseBoolToken(val);
        if (b !== null) {
          profile.general.advancedOptions = b;
          hints.general!.push(token);
        } else {
          warnings.push(`Ignored invalid general.s value "${val}".`);
        }
      } else {
        warnings.push(`Ignored unknown general key "${token}".`);
      }
    } else if (currentSection === 'P') {
      if (applyPrimaryOrAdsKey(profile.primary, token, val, warnings, 'P')) {
        hints.P!.push(token);
      }
    } else if (currentSection === 'A') {
      if (applyPrimaryOrAdsKey(profile.ads, token, val, warnings, 'A')) {
        hints.A!.push(token);
      }
    } else if (currentSection === 'S') {
      let applied = true;
      switch (token) {
        case 'd': {
          const b = parseBoolToken(val);
          if (b === null) {
            warnings.push(`Ignored invalid S.d value "${val}".`);
            applied = false;
          } else {
            profile.sniper.centerDot = b;
          }
          break;
        }
        case 'c': {
          const n = parseIntRange(val, 0, 8);
          if (n === null) {
            warnings.push(`Ignored invalid S.c colour "${val}".`);
            applied = false;
          } else {
            profile.sniper.dotColor = n;
          }
          break;
        }
        case 't': {
          const trimmedHex = val.trim().toUpperCase();
          if (!/^[0-9A-F]{6}([0-9A-F]{2})?$/.test(trimmedHex)) {
            warnings.push(`Ignored invalid S.t hex "${val}".`);
            applied = false;
          } else {
            profile.sniper.customHex = normalizeHex8(trimmedHex);
          }
          break;
        }
        case 'b': {
          const b = parseBoolToken(val);
          if (b === null) {
            warnings.push(`Ignored invalid S.b value "${val}".`);
            applied = false;
          } else {
            profile.sniper.useCustomColor = b;
          }
          break;
        }
        case 's': {
          const n = parseNumberRange(val, 0, 4);
          if (n === null) {
            warnings.push(`Ignored out-of-range S.s dot thickness "${val}".`);
            applied = false;
          } else {
            profile.sniper.dotThickness = n;
          }
          break;
        }
        case 'o': {
          const n = parseNumberRange(val, 0, 1);
          if (n === null) {
            warnings.push(`Ignored out-of-range S.o dot opacity "${val}".`);
            applied = false;
          } else {
            profile.sniper.dotOpacity = n;
          }
          break;
        }
        default:
          warnings.push(`Ignored unknown Sniper key "${token}".`);
          applied = false;
      }
      if (applied) hints.S!.push(token);
    }

    i += 2;
  }

  profile.keyOrderHints = hints;
  return { ok: true, profile, warnings, error: null };
}

export interface GenericCrosshairStylePreset {
  id: string;
  label: string;
  description: string;
  code: string;
}

// Generic style bundles only — zero player names or pro library codes.
export const GENERIC_CROSSHAIR_PRESETS: GenericCrosshairStylePreset[] = [
  {
    id: 'default',
    label: 'Game Default (0)',
    description: 'Inner 0.8–6–2–3 + outer 0.35–2–2–10',
    code: '0',
  },
  {
    id: 'classic-plus',
    label: 'Classic Plus',
    description: 'Cyan clean cross (length 4, thickness 2, offset 2)',
    code: '0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0',
  },
  {
    id: 'dot-only',
    label: 'Dot Only',
    description: 'Outlined center dot (no inner or outer lines)',
    code: '0;P;c;5;o;1;d;1;z;3;f;0;0b;0;1b;0',
  },
  {
    id: 'thin-lines',
    label: 'Thin Lines',
    description: 'Green 1px lines with subtle outline and no outer lines',
    code: '0;P;c;1;0t;1;0l;4;0o;2;0a;1;0f;0;1b;0',
  },
  {
    id: 'no-outer-lines',
    label: 'No Outer Lines',
    description: 'Static inner cross with outer lines hidden',
    code: '0;P;o;0.75;0l;5;0a;1;0f;0;1b;0',
  },
];
