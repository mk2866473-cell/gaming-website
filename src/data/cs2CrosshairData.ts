/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ===========================================================================
// VERIFIED DATA §1 - CS2 CROSSHAIR CODE FORMAT (CURRENT)
// Valve share-code specification implemented for Counter-Strike 2 (30 Sep 2026 format).
// Codes start with "CS" followed by 44 base-57 characters (32 bytes payload).
// Alphabet excludes 0, 1, I, l, g (57 chars).
// First character is lowest digit (little-endian base-57 digit order).
// Byte 0 is checksum = sum(bytes 1..31) mod 256.
// ===========================================================================

export const CS2_SHARE_CODE_ALPHABET =
  'ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789';

export const CS2_DEFAULT_DYNAMIC_BYTES: [number, number, number] = [128, 145, 12];
export const CS2_DEFAULT_SCOPE_DOT_SCALE = 90;

export interface Cs2ColorRgba {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
  a: number; // 0..255
}

export type Cs2CrosshairOutlineMode = 0 | 1 | 2; // 0: none, 1: full, 2: half

export interface Cs2CrosshairSettings {
  style: number; // 0..9 (3: Static Circle, 4: Static Cross, 7: Dynamic Quad, 8: Static Square)
  followRecoil: boolean; // byte 4 bit 5 (0x20)
  centerDot: boolean; // byte 4 bit 6 (0x40)
  tShape: boolean; // byte 4 bit 7 (0x80)
  color: Cs2ColorRgba; // bytes 5..8
  outlineEnabled: boolean; // true if outlineMode > 0
  outlineMode: Cs2CrosshairOutlineMode; // byte 13 top 2 bits (0 none, 1 full, 2 half)
  outlineColor: Cs2ColorRgba; // bytes 9..12
  thickness: number; // byte 13 low 6 bits (px, 0..63)
  gap: number; // bytes 14..15 signed 16-bit little-endian (px)
  length: number; // byte 16 (px, 0..255)
  dynamicSpreadLimit: number; // byte 17 (raw byte, default 255)
  dynamicSplitDist: number; // byte 18 (raw byte, default 3)
  screenHeight: number; // bytes 2..3 u16 little-endian (default 1080)
  // Preserved non-user-editable bytes:
  dynamicBytes: [number, number, number]; // bytes 19..21 (default [128, 145, 12])
  scopeDotScale: number; // byte 22 (default 90)
  tailZeros?: number[]; // bytes 23..31 (9 bytes, zeros)
}

export const CS2_STYLE_NAMES: Record<number, string> = {
  3: 'Static Circle',
  4: 'Static Cross',
  7: 'Dynamic Quad (Default)',
  8: 'Static Square',
};

export function getCs2StyleLabel(style: number): string {
  const verifiedName = CS2_STYLE_NAMES[style];
  if (verifiedName) {
    return `Style ${style} (${verifiedName})`;
  }
  return `Style ${style}`;
}

export interface Cs2CrosshairPreset {
  id: string;
  name: string;
  description: string;
  code: string;
  badge?: string;
}

export const CS2_CROSSHAIR_PRESETS: ReadonlyArray<Cs2CrosshairPreset> = [
  {
    id: 'game-default',
    name: 'CS2 Default (Dynamic Quad)',
    description: 'Valve official default crosshair with follow recoil and dynamic spread.',
    code: 'CSpb9t3x5NtrX5fWaENsr8vusEtwpiURjzqauLkOiYHMqF',
    badge: 'Game Default',
  },
  {
    id: 'static-cross-cyan',
    name: 'Static Cross (Pro Cyan)',
    description: 'Clean static crosshair with full black outline and zero screen clutter.',
    code: 'CS2YzM7EJwGv3sYsU4qmobJcPLZhFjKhr5q4Wb99W5xkPG',
    badge: 'Worked Check 1',
  },
  {
    id: 'center-dot-green',
    name: 'Static Cross with Center Dot',
    description: 'High-visibility green cross with precision 1px center dot for headshots.',
    code: 'CSUtb4TjhJYKkUNddiMJUFGzbAHEx3shb2ckmsydf244dO',
    badge: 'Worked Check 3',
  },
  {
    id: 't-shape-magenta',
    name: 'T-Shape Static Cross (Magenta)',
    description: 'Top-bar suppressed T crosshair for unobstructed line-of-sight on head angles.',
    code: 'CSuUEUFHpOEbPZOESwKpdQSm5uJdk7O9TvTM9fnH379hkX',
    badge: 'Worked Check 4',
  },
];

export function createDefaultCs2Crosshair(): Cs2CrosshairSettings {
  return {
    style: 7, // Dynamic Quad (CS2 game default)
    followRecoil: true,
    centerDot: false,
    tShape: false,
    color: { r: 0, g: 255, b: 0, a: 255 },
    outlineEnabled: true,
    outlineMode: 1, // Full
    outlineColor: { r: 0, g: 0, b: 0, a: 255 },
    thickness: 2,
    gap: 4,
    length: 8,
    dynamicSpreadLimit: 255,
    dynamicSplitDist: 3,
    screenHeight: 1080,
    dynamicBytes: [...CS2_DEFAULT_DYNAMIC_BYTES],
    scopeDotScale: CS2_DEFAULT_SCOPE_DOT_SCALE,
    tailZeros: [0, 0, 0, 0, 0, 0, 0, 0, 0],
  };
}

export interface Cs2DecodeResult {
  success: boolean;
  settings?: Cs2CrosshairSettings;
  error?: string;
  isLegacyCsgoFormat?: boolean;
}

/**
 * Decodes a current CS2 share code (starts with "CS" followed by 44 base-57 characters).
 * Handles the special case of legacy "CSGO-" codes (rejected since 30 Sep 2026).
 * Validates checksum byte 0 against sum of bytes 1..31 mod 256.
 */
export function decodeCs2ShareCode(rawInput: string): Cs2DecodeResult {
  const code = (rawInput || '').trim();

  // Special Case (a): legacy CSGO- code
  if (code.toUpperCase().startsWith('CSGO-')) {
    return {
      success: false,
      isLegacyCsgoFormat: true,
      error:
        "CS2 no longer imports the legacy 'CSGO-xxxxx-...' share-code format (retired 30 Sep 2026). Valve provides no conversion path; please use the current 44-character CS2 share code or console variables.",
    };
  }

  if (!code.startsWith('CS')) {
    return {
      success: false,
      error: 'Invalid CS2 share code. Valid codes must begin with "CS" followed by 44 characters.',
    };
  }

  const payload = code.slice(2);
  if (payload.length !== 44) {
    return {
      success: false,
      error: `Invalid code length: expected 44 payload characters, got ${payload.length}.`,
    };
  }

  // Base-57 decoding: FIRST character is LOWEST digit (digit value * 57^position)
  let n = 0n;
  for (let i = 0; i < payload.length; i++) {
    const char = payload[i];
    const idx = CS2_SHARE_CODE_ALPHABET.indexOf(char);
    if (idx === -1) {
      return {
        success: false,
        error: `Invalid character '${char}' in share code. Code must only contain base-57 characters.`,
      };
    }
    n += BigInt(idx) * (57n ** BigInt(i));
  }

  // 32 bytes big-endian: byte 0 is checksum
  const bytes = new Uint8Array(32);
  let temp = n;
  for (let i = 31; i >= 0; i--) {
    bytes[i] = Number(temp & 0xffn);
    temp >>= 8n;
  }

  // Validate checksum: Byte 0 = sum(bytes 1..31) mod 256
  let calcSum = 0;
  for (let i = 1; i < 32; i++) {
    calcSum = (calcSum + bytes[i]) & 0xff;
  }
  if (calcSum !== bytes[0]) {
    return {
      success: false,
      error: `Checksum mismatch error: code contains corrupted data (expected checksum ${bytes[0]}, computed ${calcSum}).`,
    };
  }

  // Validate version byte: Byte 1 = 1
  if (bytes[1] !== 1) {
    return {
      success: false,
      error: `Unsupported share-code version (${bytes[1]}). Only version 1 is supported.`,
    };
  }

  // Parse fields
  const screenHeight = bytes[2] | (bytes[3] << 8);

  const byte4 = bytes[4];
  const style = byte4 & 0x1f;
  const followRecoil = Boolean(byte4 & 0x20);
  const centerDot = Boolean(byte4 & 0x40);
  const tShape = Boolean(byte4 & 0x80);

  const color: Cs2ColorRgba = {
    r: bytes[5],
    g: bytes[6],
    b: bytes[7],
    a: bytes[8],
  };

  const outlineColor: Cs2ColorRgba = {
    r: bytes[9],
    g: bytes[10],
    b: bytes[11],
    a: bytes[12],
  };

  const byte13 = bytes[13];
  const thickness = byte13 & 0x3f;
  const outlineModeRaw = ((byte13 >> 6) & 0x03) as Cs2CrosshairOutlineMode;
  const outlineMode = outlineModeRaw === 2 ? 2 : outlineModeRaw === 1 ? 1 : 0;
  const outlineEnabled = outlineMode > 0;

  // Gap: signed 16-bit little-endian
  let gap = bytes[14] | (bytes[15] << 8);
  if (gap >= 0x8000) {
    gap -= 0x10000;
  }

  const length = bytes[16];
  const dynamicSpreadLimit = bytes[17];
  const dynamicSplitDist = bytes[18];

  const dynamicBytes: [number, number, number] = [bytes[19], bytes[20], bytes[21]];
  const scopeDotScale = bytes[22];
  const tailZeros = Array.from(bytes.slice(23, 32));

  const settings: Cs2CrosshairSettings = {
    style,
    followRecoil,
    centerDot,
    tShape,
    color,
    outlineEnabled,
    outlineMode,
    outlineColor,
    thickness,
    gap,
    length,
    dynamicSpreadLimit,
    dynamicSplitDist,
    screenHeight,
    dynamicBytes,
    scopeDotScale,
    tailZeros,
  };

  return {
    success: true,
    settings,
  };
}

/**
 * Encodes CS2 crosshair settings into the official 44-character base-57 share code.
 * Byte layout:
 * - Byte 0: checksum = sum(bytes 1..31) mod 256
 * - Byte 1: version 1
 * - Bytes 2..3: screen height (u16 LE)
 * - Byte 4: style (low 5 bits), recoil (0x20), dot (0x40), T shape (0x80)
 * - Bytes 5..8: color RGBA
 * - Bytes 9..12: outline RGBA
 * - Byte 13: thickness (low 6 bits), outline mode (top 2 bits)
 * - Bytes 14..15: gap (signed 16-bit LE)
 * - Byte 16: length
 * - Byte 17: dynamic spread limit
 * - Byte 18: dynamic split distance
 * - Bytes 19..21: packed dynamic values (default [128, 145, 12] or preserved)
 * - Byte 22: scope dot scale (default 90 or preserved)
 * - Bytes 23..31: zeros
 */
export function encodeCs2ShareCode(settings: Cs2CrosshairSettings): string {
  const bytes = new Uint8Array(32);

  bytes[1] = 1; // version 1

  // Bytes 2..3: screen height u16 LE
  const heightClamped = Math.max(240, Math.min(65535, Math.round(settings.screenHeight || 1080)));
  bytes[2] = heightClamped & 0xff;
  bytes[3] = (heightClamped >> 8) & 0xff;

  // Byte 4: style in low 5 bits, bit 5 = recoil, bit 6 = dot, bit 7 = T shape
  const styleClamped = Math.max(0, Math.min(31, Math.round(settings.style || 0)));
  let byte4 = styleClamped & 0x1f;
  if (settings.followRecoil) byte4 |= 0x20;
  if (settings.centerDot) byte4 |= 0x40;
  if (settings.tShape) byte4 |= 0x80;
  bytes[4] = byte4;

  // Bytes 5..8: color RGBA
  bytes[5] = Math.max(0, Math.min(255, Math.round(settings.color.r)));
  bytes[6] = Math.max(0, Math.min(255, Math.round(settings.color.g)));
  bytes[7] = Math.max(0, Math.min(255, Math.round(settings.color.b)));
  bytes[8] = Math.max(0, Math.min(255, Math.round(settings.color.a)));

  // Bytes 9..12: outline RGBA
  bytes[9] = Math.max(0, Math.min(255, Math.round(settings.outlineColor.r)));
  bytes[10] = Math.max(0, Math.min(255, Math.round(settings.outlineColor.g)));
  bytes[11] = Math.max(0, Math.min(255, Math.round(settings.outlineColor.b)));
  bytes[12] = Math.max(0, Math.min(255, Math.round(settings.outlineColor.a)));

  // Byte 13: low 6 bits = thickness (0..63), top 2 bits = outline mode (0 none, 1 full, 2 half)
  const thicknessClamped = Math.max(0, Math.min(63, Math.round(settings.thickness || 0)));
  const effectiveOutlineMode: Cs2CrosshairOutlineMode = settings.outlineEnabled
    ? settings.outlineMode === 2
      ? 2
      : 1
    : 0;
  bytes[13] = (thicknessClamped & 0x3f) | ((effectiveOutlineMode & 0x03) << 6);

  // Bytes 14..15: gap signed 16-bit LE
  const gapClamped = Math.max(-32768, Math.min(32767, Math.round(settings.gap || 0)));
  const gapU16 = gapClamped < 0 ? gapClamped + 0x10000 : gapClamped;
  bytes[14] = gapU16 & 0xff;
  bytes[15] = (gapU16 >> 8) & 0xff;

  // Byte 16: length
  bytes[16] = Math.max(0, Math.min(255, Math.round(settings.length || 0)));

  // Byte 17: dynamic spread limit
  bytes[17] = Math.max(0, Math.min(255, Math.round(settings.dynamicSpreadLimit ?? 255)));

  // Byte 18: dynamic split distance
  bytes[18] = Math.max(0, Math.min(255, Math.round(settings.dynamicSplitDist ?? 3)));

  // Bytes 19..21: packed dynamic values (preserve on import, write [128, 145, 12] on new)
  const dynBytes = settings.dynamicBytes || CS2_DEFAULT_DYNAMIC_BYTES;
  bytes[19] = dynBytes[0] ?? CS2_DEFAULT_DYNAMIC_BYTES[0];
  bytes[20] = dynBytes[1] ?? CS2_DEFAULT_DYNAMIC_BYTES[1];
  bytes[21] = dynBytes[2] ?? CS2_DEFAULT_DYNAMIC_BYTES[2];

  // Byte 22: scope dot scale (preserve on import, write 90 on new)
  bytes[22] = Math.max(0, Math.min(255, Math.round(settings.scopeDotScale ?? CS2_DEFAULT_SCOPE_DOT_SCALE)));

  // Bytes 23..31: tail zeros
  for (let i = 23; i < 32; i++) {
    bytes[i] = 0;
  }

  // Byte 0: Checksum = sum(bytes 1..31) mod 256
  let sum = 0;
  for (let i = 1; i < 32; i++) {
    sum = (sum + bytes[i]) & 0xff;
  }
  bytes[0] = sum;

  // Convert 32 bytes big-endian to BigInt
  let n = 0n;
  for (let i = 0; i < 32; i++) {
    n = (n << 8n) | BigInt(bytes[i]);
  }

  // Convert BigInt to 44 base-57 characters with lowest digit first
  let temp = n;
  let result = '';
  for (let i = 0; i < 44; i++) {
    const rem = Number(temp % 57n);
    temp = temp / 57n;
    result += CS2_SHARE_CODE_ALPHABET[rem];
  }

  return `CS${result}`;
}

export interface Cs2ConsoleVariable {
  command: string;
  value: string | number;
  description: string;
}

/**
 * Builds the list of 23-24 official CS2 console variables representing the crosshair settings.
 */
export function buildCs2ConsoleCommands(settings: Cs2CrosshairSettings): Cs2ConsoleVariable[] {
  const outlineModeNum = settings.outlineEnabled ? (settings.outlineMode === 2 ? 2 : 1) : 0;
  const drawOutline = outlineModeNum > 0 ? 1 : 0;

  return [
    {
      command: 'cl_crosshairstyle',
      value: settings.style,
      description: 'Crosshair style (3 = Static Circle, 4 = Static Cross, 7 = Dynamic Quad, 8 = Static Square)',
    },
    {
      command: 'cl_crosshair_recoil',
      value: settings.followRecoil ? 1 : 0,
      description: 'Follow spray pattern / weapon recoil',
    },
    {
      command: 'cl_crosshairdot',
      value: settings.centerDot ? 1 : 0,
      description: 'Center dot in crosshair center',
    },
    {
      command: 'cl_crosshair_t',
      value: settings.tShape ? 1 : 0,
      description: 'T-shape crosshair (removes upper vertical crosshair arm)',
    },
    {
      command: 'cl_crosshaircolor_r',
      value: settings.color.r,
      description: 'Primary crosshair red channel (0–255)',
    },
    {
      command: 'cl_crosshaircolor_g',
      value: settings.color.g,
      description: 'Primary crosshair green channel (0–255)',
    },
    {
      command: 'cl_crosshaircolor_b',
      value: settings.color.b,
      description: 'Primary crosshair blue channel (0–255)',
    },
    {
      command: 'cl_crosshairalpha',
      value: settings.color.a,
      description: 'Primary crosshair alpha opacity (0–255)',
    },
    {
      command: 'cl_crosshair_drawoutline',
      value: drawOutline,
      description: 'Draw dark bounding outline around crosshair lines',
    },
    {
      command: 'cl_crosshairoutline_r',
      value: settings.outlineColor.r,
      description: 'Outline red channel (0–255)',
    },
    {
      command: 'cl_crosshairoutline_g',
      value: settings.outlineColor.g,
      description: 'Outline green channel (0–255)',
    },
    {
      command: 'cl_crosshairoutline_b',
      value: settings.outlineColor.b,
      description: 'Outline blue channel (0–255)',
    },
    {
      command: 'cl_crosshairoutlinealpha',
      value: settings.outlineColor.a,
      description: 'Outline alpha opacity (0–255)',
    },
    {
      command: 'cl_crosshair_gap',
      value: settings.gap,
      description: 'Spacing between center and crosshair arms (negative allowed)',
    },
    {
      command: 'cl_crosshair_length',
      value: settings.length,
      description: 'Length of crosshair lines in pixels (cl_crosshairsize)',
    },
    {
      command: 'cl_crosshair_thickness',
      value: settings.thickness,
      description: 'Crosshair line thickness in pixels',
    },
    {
      command: 'cl_crosshair_dynamic_spread_limit',
      value: settings.dynamicSpreadLimit ?? 255,
      description: 'Maximum spread radius for dynamic crosshairs',
    },
    {
      command: 'cl_crosshair_dynamic_splitdist',
      value: settings.dynamicSplitDist ?? 3,
      description: 'Distance at which dynamic crosshair segments split',
    },
    {
      command: 'cl_crosshair_dynamic_splitalpha_innermod',
      value: ((settings.dynamicBytes?.[0] ?? 128) / 255).toFixed(3),
      description: 'Inner dynamic crosshair opacity multiplier',
    },
    {
      command: 'cl_crosshair_dynamic_splitalpha_outermod',
      value: ((settings.dynamicBytes?.[1] ?? 145) / 255).toFixed(3),
      description: 'Outer dynamic crosshair opacity multiplier',
    },
    {
      command: 'cl_crosshair_dynamic_maxdist_splitratio',
      value: ((settings.dynamicBytes?.[2] ?? 12) / 255).toFixed(3),
      description: 'Ratio of max spread distance where split occurs',
    },
    {
      command: 'cl_crosshair_screen_height',
      value: settings.screenHeight || 1080,
      description: 'Reference vertical screen resolution for proportional scaling',
    },
    {
      command: 'cl_ironsight_usecrosshaircolor',
      value: 1,
      description: 'Match iron sight / scoped reticle color to crosshair color',
    },
    {
      command: 'cl_ironsight_dot_scale',
      value: ((settings.scopeDotScale ?? 90) / 100).toFixed(2),
      description: 'Scope center dot scale multiplier (default 0.90)',
    },
  ];
}

export function formatCs2ConsoleCommandsString(settings: Cs2CrosshairSettings): string {
  const vars = buildCs2ConsoleCommands(settings);
  return vars.map((v) => `${v.command} "${v.value}"`).join(';\n') + ';';
}
