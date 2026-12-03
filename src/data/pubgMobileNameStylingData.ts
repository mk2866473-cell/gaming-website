/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const PUBG_NAME_RULES = {
  maxDisplayChars: 16,
  invisibleSpaceChar: '\u3164',
  invisibleSpaceLabel: 'ㅤ (U+3164 Hangul Filler)',
  renameCardUcCost: 180,
  renameCardShopLocation: 'Shop → Treasures',
  firstRenameFreeSource: 'Level 10 Growth / Progress Mission',
  rateLimitNote: 'Once per day',
  unofficialLimitNote:
    'Krafton does not publish an official character limit. Community testing puts the limit at 16 characters where everything counts (base text, symbols, invisible spaces, and frames), and wide or multi-unit Unicode glyphs can count double in-game.',
  normalSpaceRule:
    'Normal ASCII spaces are rejected in player names. Use the invisible-space glyph (ㅤ, U+3164) as the spacing workaround.',
  preSpendWarning:
    'A Rename Card costs 180 UC in Shop → Treasures (your first card is free from the Level 10 Growth / Progress Mission) and is consumed immediately on use, with name changes rate-limited to once per day. Never spend a card on a 17+ character result or unverified wide-glyph string.',
  clanSeparateLimitNote:
    'A separate clan-name character limit could not be verified across two independent sources, so no separate clan-name limit is stated here. The 16-character display rule, UTF-16 unit count, and wide-glyph warning are shown for styled tags.',
} as const;

export interface PubgUnicodeStyleDef {
  id: string;
  name: string;
  sample: string;
  hasWideAstralGlyphs: boolean;
  note: string;
  mapUpper?: string[];
  mapLower?: string[];
  mapDigits?: string[];
}

const ASCII_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ASCII_LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');
const ASCII_DIGITS = '0123456789'.split('');

function rangeChars(startCode: number, count: number): string[] {
  return Array.from({ length: count }, (_, i) => String.fromCodePoint(startCode + i));
}

export const PUBG_UNICODE_STYLES: ReadonlyArray<PubgUnicodeStyleDef> = [
  {
    id: 'plain',
    name: 'Clean Plain Text',
    sample: 'Shadow',
    hasWideAstralGlyphs: false,
    note: '1 UTF-16 unit per character; safest base compatibility with heavy frames.',
  },
  {
    id: 'small_caps',
    name: 'Small Caps',
    sample: 'ꜱʜᴀᴅᴏᴡ',
    hasWideAstralGlyphs: false,
    note: 'BMP small-caps letters (1 UTF-16 unit per glyph). Keeps exact 1:1 count.',
    mapUpper: Array.from('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'),
    mapLower: Array.from('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'),
  },
  {
    id: 'fullwidth',
    name: 'Fullwidth Wide',
    sample: 'Ｓｈａｄｏｗ',
    hasWideAstralGlyphs: true,
    note: 'Fullwidth CJK-width glyphs (1 UTF-16 unit each, visually wide — may count double in-game).',
    mapUpper: rangeChars(0xff21, 26),
    mapLower: rangeChars(0xff41, 26),
    mapDigits: rangeChars(0xff10, 10),
  },
  {
    id: 'math_bold',
    name: 'Unicode Serif Bold',
    sample: '𝐒𝐡𝐚𝐝𝐨𝐰',
    hasWideAstralGlyphs: true,
    note: 'Astral plane glyphs (2 UTF-16 units per letter — wide glyphs can count double in-game).',
    mapUpper: rangeChars(0x1d400, 26),
    mapLower: rangeChars(0x1d41a, 26),
    mapDigits: rangeChars(0x1d7ce, 10),
  },
  {
    id: 'sans_bold',
    name: 'Sans-Serif Bold',
    sample: '𝗦𝗵𝗮𝗱𝗼𝘄',
    hasWideAstralGlyphs: true,
    note: 'Astral plane glyphs (2 UTF-16 units per letter — wide glyphs can count double in-game).',
    mapUpper: rangeChars(0x1d5d4, 26),
    mapLower: rangeChars(0x1d5ee, 26),
    mapDigits: rangeChars(0x1d7ec, 10),
  },
  {
    id: 'sans_bold_italic',
    name: 'Sans Bold Italic',
    sample: '𝙎𝙝𝙖𝙙𝙤𝙬',
    hasWideAstralGlyphs: true,
    note: 'Astral plane glyphs (2 UTF-16 units per letter — wide glyphs can count double in-game).',
    mapUpper: rangeChars(0x1d63c, 26),
    mapLower: rangeChars(0x1d656, 26),
    mapDigits: rangeChars(0x1d7ec, 10),
  },
  {
    id: 'script_bold',
    name: 'Bold Script',
    sample: '𝓢𝓱𝓪𝓭𝓸𝔀',
    hasWideAstralGlyphs: true,
    note: 'Astral plane script (2 UTF-16 units per letter — wide glyphs can count double in-game).',
    mapUpper: rangeChars(0x1d4d0, 26),
    mapLower: rangeChars(0x1d4ea, 26),
  },
  {
    id: 'monospace',
    name: 'Typewriter Mono',
    sample: '𝚂𝚑𝚊𝚍𝚘𝚠',
    hasWideAstralGlyphs: true,
    note: 'Astral plane monospace (2 UTF-16 units per letter — wide glyphs can count double in-game).',
    mapUpper: rangeChars(0x1d670, 26),
    mapLower: rangeChars(0x1d68a, 26),
    mapDigits: rangeChars(0x1d7f6, 10),
  },
  {
    id: 'circled',
    name: 'Circled Bubbles',
    sample: 'Ⓢⓗⓐⓓⓞⓦ',
    hasWideAstralGlyphs: false,
    note: 'BMP enclosed alphanumerics (1 UTF-16 unit each, visually wide in-game).',
    mapUpper: rangeChars(0x24b6, 26),
    mapLower: rangeChars(0x24d0, 26),
    mapDigits: ['⓪', ...rangeChars(0x2460, 9)],
  },
  {
    id: 'squared',
    name: 'Squared Block Caps',
    sample: '🅂🄷🄰🄳🄾🅆',
    hasWideAstralGlyphs: true,
    note: 'Astral squared uppercase glyphs (2 UTF-16 units each — high chance of double counting).',
    mapUpper: rangeChars(0x1f130, 26),
    mapLower: rangeChars(0x1f130, 26),
  },
];

export interface PubgNameFrame {
  id: string;
  label: string;
  prefix: string;
  suffix: string;
  note: string;
}

export const PUBG_NICKNAME_FRAMES: ReadonlyArray<PubgNameFrame> = [
  {
    id: 'none',
    label: 'No Frame (0 + 0)',
    prefix: '',
    suffix: '',
    note: 'Leaves full 16-character budget for your base name.',
  },
  {
    id: 'ornate_4_2',
    label: 'Ornate Winged Frame (4 + 2 = 6)',
    prefix: '꧁༺★『',
    suffix: '』༻',
    note: '4-character prefix + 2-character suffix (leaves up to 10 characters for base name).',
  },
  {
    id: 'corner_box',
    label: 'Corner Brackets (1 + 1 = 2)',
    prefix: '『',
    suffix: '』',
    note: 'Clean tactical frame costing only 2 characters.',
  },
  {
    id: 'royal_crown',
    label: 'Crown Guard (2 + 2 = 4)',
    prefix: '♛『',
    suffix: '』♛',
    note: '4-character symmetric frame.',
  },
  {
    id: 'katakana_wings',
    label: 'Double Wings (2 + 2 = 4)',
    prefix: '么『',
    suffix: '』么',
    note: 'Popular compact flanking brackets (4 characters total).',
  },
  {
    id: 'heavy_crest',
    label: 'Heavy Crest (4 + 4 = 8)',
    prefix: '꧁༺【',
    suffix: '】༻꧂',
    note: '8-character ornate crest — base names longer than 8 chars will exceed 16 chars!',
  },
];

export interface PubgClanTagFrame {
  id: string;
  label: string;
  description: string;
  build: (tag: string, name: string, divider: string) => string;
}

export const PUBG_CLAN_TAG_FRAMES: ReadonlyArray<PubgClanTagFrame> = [
  {
    id: 'pipe_join',
    label: 'TAG丨Name',
    description: 'Compact CJK vertical divider (`丨`) — no space required.',
    build: (tag, name) => `${tag}丨${name}`,
  },
  {
    id: 'bracket_dot',
    label: '[TAG]·Name',
    description: 'Bracketed tag paired with a middle dot separator.',
    build: (tag, name) => `[${tag}]·${name}`,
  },
  {
    id: 'corner_tag',
    label: '『TAG』Name',
    description: 'Corner-bracketed clan tag directly prefixing the member name.',
    build: (tag, name) => `『${tag}』${name}`,
  },
  {
    id: 'winged_tag',
    label: '么TAG么Name',
    description: 'Twin-wing clan tag separator.',
    build: (tag, name) => `么${tag}么${name}`,
  },
  {
    id: 'star_tag',
    label: '★TAG★·Name',
    description: 'Starred tag frame with middle dot divider.',
    build: (tag, name) => `★${tag}★·${name}`,
  },
  {
    id: 'invisible_gap',
    label: 'TAGㅤName (Invisible Space)',
    description: 'Uses the invisible-space glyph (`ㅤ`, U+3164) between tag and name.',
    build: (tag, name) => `${tag}${PUBG_NAME_RULES.invisibleSpaceChar}${name}`,
  },
];

export interface PubgSymbolCategory {
  id: string;
  label: string;
  symbols: ReadonlyArray<{ char: string; name: string }>;
}

export const PUBG_SYMBOL_CATEGORIES: ReadonlyArray<PubgSymbolCategory> = [
  {
    id: 'spacing',
    label: 'Spacing & Dividers',
    symbols: [
      { char: 'ㅤ', name: 'Invisible Space (U+3164)' },
      { char: '丨', name: 'Tall Divider' },
      { char: '·', name: 'Middle Dot' },
      { char: '•', name: 'Bullet Dot' },
      { char: '×', name: 'Cross Divider' },
      { char: '々', name: 'Kanji Spacer' },
    ],
  },
  {
    id: 'wings',
    label: 'Wings & Brackets',
    symbols: [
      { char: '꧁', name: 'Left Ornate Wing' },
      { char: '꧂', name: 'Right Ornate Wing' },
      { char: '༺', name: 'Left Flourish' },
      { char: '༻', name: 'Right Flourish' },
      { char: '『', name: 'Open Corner' },
      { char: '』', name: 'Close Corner' },
      { char: '【', name: 'Open Lens' },
      { char: '】', name: 'Close Lens' },
      { char: '么', name: 'Wing Mark' },
    ],
  },
  {
    id: 'tactical',
    label: 'Combat & Tactical',
    symbols: [
      { char: '▄︻デ══━一', name: 'Rifle Silhouette (10 chars)' },
      { char: '⚔', name: 'Crossed Blades' },
      { char: '⌖', name: 'Reticle Target' },
      { char: '⚡', name: 'Bolt' },
      { char: '☠', name: 'Skull' },
      { char: '☣', name: 'Biohazard' },
      { char: '☢', name: 'Hazard' },
    ],
  },
  {
    id: 'emblems',
    label: 'Crowns & Stars',
    symbols: [
      { char: '♛', name: 'Dark Crown' },
      { char: '♕', name: 'Light Crown' },
      { char: '★', name: 'Filled Star' },
      { char: '☆', name: 'Open Star' },
      { char: '✦', name: 'Four-Point Spark' },
      { char: '❖', name: 'Diamond Emblem' },
      { char: 'ツ', name: 'Smiley Katakana' },
      { char: '乡', name: 'Crest Mark' },
    ],
  },
];

export const PUBG_GENERIC_NICKNAME_PRESETS: ReadonlyArray<string> = [
  'Shadow',
  'Vortex',
  'Specter',
  'Falcon',
  'Striker',
  'Phantom',
  'Titan',
  'Mirage',
];

export interface PubgReadyClanGroup {
  theme: string;
  entries: ReadonlyArray<{ name: string; tag: string }>;
}

/**
 * 100% builder-written generic clan names and short tags (never real teams/clans/creators).
 */
export const PUBG_READY_CLAN_LISTS: ReadonlyArray<PubgReadyClanGroup> = [
  {
    theme: 'Tactical & Recon',
    entries: [
      { name: 'Iron Vanguard', tag: 'IVG' },
      { name: 'Silent Division', tag: 'SLD' },
      { name: 'Ghost Protocol', tag: 'GHP' },
      { name: 'Vector Unit', tag: 'VEC' },
      { name: 'Night Watchers', tag: 'NW' },
      { name: 'Strike Command', tag: 'STK' },
    ],
  },
  {
    theme: 'Apex & Predators',
    entries: [
      { name: 'Apex Falcons', tag: 'APX' },
      { name: 'Crimson Wolves', tag: 'CW' },
      { name: 'Obsidian Hawks', tag: 'OBH' },
      { name: 'Storm Panthers', tag: 'STP' },
      { name: 'Frost Vipers', tag: 'FVP' },
      { name: 'Steel Raptors', tag: 'STR' },
    ],
  },
  {
    theme: 'Cosmic & Eclipse',
    entries: [
      { name: 'Lunar Eclipse', tag: 'LNR' },
      { name: 'Solar Horizon', tag: 'SLR' },
      { name: 'Astral Drift', tag: 'AST' },
      { name: 'Nova Syndicate', tag: 'NVA' },
      { name: 'Void Runners', tag: 'VOD' },
      { name: 'Zenith Orbit', tag: 'ZNT' },
    ],
  },
];

export interface PubgStyledTextMetrics {
  styledText: string;
  charCount: number;
  utf16Units: number;
  exceedsMaxChars: boolean;
  utf16ExceedsMaxChars: boolean;
  hasWideAstralRisk: boolean;
  containsNormalSpace: boolean;
}

export function applyUnicodeStyle(text: string, style: PubgUnicodeStyleDef): string {
  if (!text) return '';
  return Array.from(text)
    .map((ch) => {
      if (style.mapUpper) {
        const upIdx = ASCII_UPPER.indexOf(ch);
        if (upIdx >= 0 && style.mapUpper[upIdx]) return style.mapUpper[upIdx];
      }
      if (style.mapLower) {
        const loIdx = ASCII_LOWER.indexOf(ch);
        if (loIdx >= 0 && style.mapLower[loIdx]) return style.mapLower[loIdx];
      }
      if (style.mapDigits) {
        const dgIdx = ASCII_DIGITS.indexOf(ch);
        if (dgIdx >= 0 && style.mapDigits[dgIdx]) return style.mapDigits[dgIdx];
      }
      return ch;
    })
    .join('');
}

export function normalizeSpacesForPubg(text: string, replaceWithInvisibleSpace: boolean): string {
  if (!replaceWithInvisibleSpace) return text;
  return text.replace(/ /g, PUBG_NAME_RULES.invisibleSpaceChar);
}

/**
 * Counts both Unicode characters (code points, via Array.from) and UTF-16 code units (.length),
 * plus wide/astral character checks since wide glyphs can count double in-game.
 */
export function evaluatePubgStyledText(
  styledText: string,
  styleHasWideRisk: boolean = false
): PubgStyledTextMetrics {
  const codePoints = Array.from(styledText);
  const charCount = codePoints.length;
  const utf16Units = styledText.length;
  const containsNormalSpace = styledText.includes(' ');
  const hasFullwidthOrWide = codePoints.some((cp) => {
    const code = cp.codePointAt(0) ?? 0;
    return code > 0xffff || (code >= 0xff01 && code <= 0xff60);
  });

  return {
    styledText,
    charCount,
    utf16Units,
    exceedsMaxChars: charCount > PUBG_NAME_RULES.maxDisplayChars,
    utf16ExceedsMaxChars: utf16Units > PUBG_NAME_RULES.maxDisplayChars,
    hasWideAstralRisk: styleHasWideRisk || hasFullwidthOrWide || utf16Units > charCount,
    containsNormalSpace,
  };
}
