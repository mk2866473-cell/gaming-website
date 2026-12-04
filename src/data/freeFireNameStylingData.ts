/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §10 Free Fire & Free Fire MAX Nickname + Guild Name Styling Engine
 *
 * - Nickname limit: 12 stored UTF-16 code units max (verified across 5+ sources).
 * - Wide bold/script/double-struck Unicode glyphs occupy 2 UTF-16 units per glyph.
 * - Normal ASCII spaces are rejected; standard workaround is U+3164 (Hangul filler, 1 unit).
 * - Nickname change costs 1 Name Change Card or 390💎 in the in-game store.
 * - Guild name: 3–12 characters; symbols allowed; validated at 12 stored UTF-16 code units
 *   (20/25-character guide claims are dissenting and unverified).
 * - Guild rename costs 500💎 in the Guild Store (§6b & §10).
 */

export const FREE_FIRE_NAME_RULES = {
  maxStoredUnits: 12,
  guildMinDisplayChars: 3,
  invisibleSpaceChar: '\u3164',
  invisibleSpaceLabel: 'ㅤ (U+3164 Hangul Filler · 1 unit)',
  nameChangeCardDiamonds: 390,
  guildRenameDiamonds: 500,
  utf16CountingNote:
    'Free Fire checks length on the stored UTF-16 string (max 12 stored units). Standard/BMP letters count as 1 unit, while wide bold, script, and double-struck astral glyphs count as 2 stored units per letter—count carefully before spending a Name Change Card (390💎).',
  invisibleSpaceNote:
    'Normal ASCII spaces are NOT allowed in Free Fire names. Replace spaces with the invisible-space glyph U+3164 (ㅤ, Hangul filler — 1 stored unit).',
  guildDissentNote:
    'Guild names allow symbols and are validated at 3–12 characters / 12 stored UTF-16 units max. Claims of 20- or 25-character guild limits in third-party guides are dissenting and unverified.',
  guildCostNote:
    'Renaming a guild costs 500💎 in the Guild Store (§6b & §10), while an individual Name Change Card costs 390💎.',
} as const;

export interface FreeFireUnicodeStyleDef {
  id: string;
  name: string;
  sample: string;
  hasDoubleUnitGlyphs: boolean;
  note: string;
  mapUpper?: string[];
  mapLower?: string[];
  mapDigits?: string[];
}

const ASCII_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ASCII_LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');
const ASCII_DIGITS = '0123456789'.split('');

function rangeChars(startCode: number, count: number): string[] {
  return Array.from({ length: count }, (_, i) =>
    String.fromCodePoint(startCode + i)
  );
}

// Double-struck capitals have BMP exceptions at C(2102), H(210D), N(2115), P(2119), Q(211A), R(211D), Z(2124)
const DOUBLE_STRUCK_UPPER: string[] = ASCII_UPPER.map((ch, idx) => {
  const exceptions: Record<string, string> = {
    C: 'ℂ',
    H: 'ℍ',
    N: 'ℕ',
    P: 'ℙ',
    Q: 'ℚ',
    R: 'ℝ',
    Z: 'ℤ',
  };
  return exceptions[ch] ?? String.fromCodePoint(0x1d538 + idx);
});

export const FREE_FIRE_UNICODE_STYLES: ReadonlyArray<FreeFireUnicodeStyleDef> = [
  {
    id: 'plain',
    name: 'Clean Standard',
    sample: 'Shadow',
    hasDoubleUnitGlyphs: false,
    note: '1 stored UTF-16 unit per character; safest budget with 2+2 ornate frames.',
  },
  {
    id: 'small_caps',
    name: 'Small Caps',
    sample: 'ꜱʜᴀᴅᴏᴡ',
    hasDoubleUnitGlyphs: false,
    note: '1 stored UTF-16 unit per letter (BMP) — crisp compact style within 12 units.',
    mapUpper: Array.from('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'),
    mapLower: Array.from('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'),
  },
  {
    id: 'sans_bold',
    name: 'Sans Bold (2 units/glyph)',
    sample: '𝗦𝗵𝗮𝗱𝗼𝘄',
    hasDoubleUnitGlyphs: true,
    note: 'Wide astral bold: 2 UTF-16 stored units per letter (5 letters = 10 units + 2-unit frame = 12 limit).',
    mapUpper: rangeChars(0x1d5d4, 26),
    mapLower: rangeChars(0x1d5ee, 26),
    mapDigits: rangeChars(0x1d7ec, 10),
  },
  {
    id: 'math_bold',
    name: 'Serif Bold (2 units/glyph)',
    sample: '𝐒𝐡𝐚𝐝𝐨𝐰',
    hasDoubleUnitGlyphs: true,
    note: 'Wide astral serif bold: 2 UTF-16 stored units per letter.',
    mapUpper: rangeChars(0x1d400, 26),
    mapLower: rangeChars(0x1d41a, 26),
    mapDigits: rangeChars(0x1d7ce, 10),
  },
  {
    id: 'script_bold',
    name: 'Bold Script (2 units/glyph)',
    sample: '𝓢𝓱𝓪𝓭𝓸𝔀',
    hasDoubleUnitGlyphs: true,
    note: 'Wide cursive script: 2 UTF-16 stored units per letter.',
    mapUpper: rangeChars(0x1d4d0, 26),
    mapLower: rangeChars(0x1d4ea, 26),
  },
  {
    id: 'double_struck',
    name: 'Double-Struck (Wide)',
    sample: '𝕊𝕙𝕒𝕕𝕠𝕨',
    hasDoubleUnitGlyphs: true,
    note: 'Double-struck glyphs (mostly 2 UTF-16 stored units each; watch 12-unit limit).',
    mapUpper: DOUBLE_STRUCK_UPPER,
    mapLower: rangeChars(0x1d552, 26),
    mapDigits: rangeChars(0x1d7d8, 10),
  },
  {
    id: 'sans_bold_italic',
    name: 'Bold Italic (2 units/glyph)',
    sample: '𝙎𝙝𝙖𝙙𝙤𝙬',
    hasDoubleUnitGlyphs: true,
    note: 'Wide slanted astral bold: 2 UTF-16 stored units per letter.',
    mapUpper: rangeChars(0x1d63c, 26),
    mapLower: rangeChars(0x1d656, 26),
    mapDigits: rangeChars(0x1d7ec, 10),
  },
  {
    id: 'fullwidth',
    name: 'Fullwidth Wide',
    sample: 'Ｓｈａｄｏｗ',
    hasDoubleUnitGlyphs: false,
    note: '1 UTF-16 unit per char, visually extra wide.',
    mapUpper: rangeChars(0xff21, 26),
    mapLower: rangeChars(0xff41, 26),
    mapDigits: rangeChars(0xff10, 10),
  },
  {
    id: 'circled',
    name: 'Circled Bubbles',
    sample: 'Ⓢⓗⓐⓓⓞⓦ',
    hasDoubleUnitGlyphs: false,
    note: '1 UTF-16 stored unit per bubble character.',
    mapUpper: rangeChars(0x24b6, 26),
    mapLower: rangeChars(0x24d0, 26),
    mapDigits: ['⓪', ...rangeChars(0x2460, 9)],
  },
];

export interface FreeFireNameFrame {
  id: string;
  label: string;
  prefix: string;
  suffix: string;
  note: string;
}

export const FREE_FIRE_NICKNAME_FRAMES: ReadonlyArray<FreeFireNameFrame> = [
  {
    id: 'none',
    label: 'No Frame (0 + 0 = 0 units)',
    prefix: '',
    suffix: '',
    note: 'Uses 0 frame units — keeps all 12 stored units for your name.',
  },
  {
    id: 'ornate_2_2',
    label: 'Ornate Winged Frame (2 + 2 = 4 units)',
    prefix: '꧁『',
    suffix: '』꧂',
    note: '2 stored units prefix + 2 stored units suffix = 4 units ("Shadow" + frame = 10 stored units).',
  },
  {
    id: 'corner_1_1',
    label: 'Corner Brackets (1 + 1 = 2 units)',
    prefix: '『',
    suffix: '』',
    note: 'Minimal 2-unit frame (pairs with 5 wide bold letters: 10 + 2 = 12 max limit).',
  },
  {
    id: 'star_1_1',
    label: 'Star Flanks (1 + 1 = 2 units)',
    prefix: '★',
    suffix: '★',
    note: '2 stored units total; fits cleanly around a 5-letter bold or 10-letter standard name.',
  },
  {
    id: 'crown_wings_2_2',
    label: 'Crown Wings (2 + 2 = 4 units)',
    prefix: '么★',
    suffix: '★么',
    note: '4 stored units total (leaves up to 8 standard or 4 bold letters).',
  },
  {
    id: 'heavy_crest_3_3',
    label: 'Heavy Crest (3 + 3 = 6 units)',
    prefix: '꧁༺『',
    suffix: '』༻',
    note: '5 stored units total (3 prefix + 2 suffix) — tight budget for short handles.',
  },
];

export interface FreeFireGuildFrame {
  id: string;
  label: string;
  description: string;
  build: (tag: string, name: string, invisibleSpace: string) => string;
}

export const FREE_FIRE_GUILD_FRAMES: ReadonlyArray<FreeFireGuildFrame> = [
  {
    id: 'bracket_join',
    label: '『TAG』Name',
    description: 'Compact corner-bracket guild prefix (adds 2 frame units).',
    build: (tag, name) => (tag ? `『${tag}』${name}` : name),
  },
  {
    id: 'dot_join',
    label: 'TAG·Name',
    description: 'Clean middle-dot separator (adds 1 unit).',
    build: (tag, name) => (tag ? `${tag}·${name}` : name),
  },
  {
    id: 'pipe_join',
    label: 'TAG丨Name',
    description: 'CJK vertical divider without ASCII spaces (adds 1 unit).',
    build: (tag, name) => (tag ? `${tag}丨${name}` : name),
  },
  {
    id: 'wing_join',
    label: '么TAG么Name',
    description: 'Twin wing tag separator (adds 2 units).',
    build: (tag, name) => (tag ? `么${tag}么${name}` : name),
  },
  {
    id: 'invisible_gap',
    label: 'TAGㅤName (U+3164)',
    description: 'Separates tag and guild name using 1-unit U+3164 invisible space.',
    build: (tag, name, space) => (tag ? `${tag}${space}${name}` : name),
  },
  {
    id: 'no_tag_ornate',
    label: '★Name★',
    description: 'Starred full guild name frame (ignores separate tag or uses full text).',
    build: (tag, name) => (tag ? `★${tag}${name}★` : `★${name}★`),
  },
];

export interface FreeFireSymbolCategory {
  id: string;
  label: string;
  symbols: string[];
}

export const FREE_FIRE_SYMBOL_CATEGORIES: ReadonlyArray<FreeFireSymbolCategory> = [
  {
    id: 'crowns_stars',
    label: 'Crowns & Stars',
    symbols: ['★', '☆', '♛', '♚', '✪', '✦', '✧', '❖', '◈', '✴'],
  },
  {
    id: 'brackets_wings',
    label: 'Brackets & Wings',
    symbols: ['『', '』', '【', '】', '꧁', '꧂', '༺', '༻', '么', '丨'],
  },
  {
    id: 'weapons_combat',
    label: 'Combat & Precision',
    symbols: ['⚔', '☠', '⚡', '❄', '☣', '⌖', '†', '‡', '×', '•'],
  },
  {
    id: 'invisible_spacers',
    label: 'Invisible & Dividers',
    symbols: ['\u3164', '·', '・', 'ˉ', '〆', '々', 'ツ', 'ム', '彡', '°'],
  },
];

export const FREE_FIRE_GENERIC_NICKNAME_PRESETS: ReadonlyArray<string> = [
  'Shadow',
  'Darkㅤ★',
  'Viper',
  'Raven',
  'Nova',
  'Storm',
  'Blaze',
  'Frost',
];

export interface FreeFireReadyGuildEntry {
  tag: string;
  name: string;
  theme: 'tactical' | 'mythic' | 'stealth';
  formattedSample: string;
}

export const FREE_FIRE_READY_GUILD_LISTS: ReadonlyArray<FreeFireReadyGuildEntry> = [
  { tag: 'IV', name: 'Vanguard', theme: 'tactical', formattedSample: '『IV』Vanguard' },
  { tag: 'SH', name: 'Legion', theme: 'stealth', formattedSample: 'SH·Legion' },
  { tag: 'CR', name: 'Wolves', theme: 'tactical', formattedSample: 'CR丨Wolves' },
  { tag: 'NV', name: 'Apex', theme: 'mythic', formattedSample: '『NV』Apex' },
  { tag: 'DK', name: 'Watch', theme: 'stealth', formattedSample: 'DKㅤWatch' },
  { tag: 'FR', name: 'Warden', theme: 'mythic', formattedSample: 'FR·Warden' },
  { tag: 'ST', name: 'Raider', theme: 'tactical', formattedSample: 'ST丨Raider' },
  { tag: 'EM', name: 'Crest', theme: 'mythic', formattedSample: '★EMCrest★' },
];

export function applyFreeFireUnicodeStyle(
  text: string,
  style: FreeFireUnicodeStyleDef
): string {
  if (!style.mapUpper && !style.mapLower && !style.mapDigits) {
    return text;
  }

  let out = '';
  for (const ch of Array.from(text)) {
    const upperIdx = ASCII_UPPER.indexOf(ch);
    if (upperIdx >= 0 && style.mapUpper && style.mapUpper[upperIdx]) {
      out += style.mapUpper[upperIdx];
      continue;
    }
    const lowerIdx = ASCII_LOWER.indexOf(ch);
    if (lowerIdx >= 0 && style.mapLower && style.mapLower[lowerIdx]) {
      out += style.mapLower[lowerIdx];
      continue;
    }
    const digitIdx = ASCII_DIGITS.indexOf(ch);
    if (digitIdx >= 0 && style.mapDigits && style.mapDigits[digitIdx]) {
      out += style.mapDigits[digitIdx];
      continue;
    }
    out += ch;
  }
  return out;
}

export function normalizeSpacesForFreeFire(
  text: string,
  replaceNormalSpaces: boolean
): string {
  if (!replaceNormalSpaces) return text;
  return text.replace(/ /g, FREE_FIRE_NAME_RULES.invisibleSpaceChar);
}

export interface FreeFireNameValidationResult {
  text: string;
  storedUnits: number;
  displayChars: number;
  doubleUnitGlyphCount: number;
  hasNormalSpace: boolean;
  exceedsMaxUnits: boolean;
  belowGuildMinChars: boolean;
  validForNickname: boolean;
  validForGuild: boolean;
  suggestedWithInvisibleSpace: string;
  warnings: string[];
}

export function evaluateFreeFireStyledName(
  text: string
): FreeFireNameValidationResult {
  const codePoints = Array.from(text);
  const displayChars = codePoints.length;
  const storedUnits = text.length; // Exact UTF-16 code units checked by the game

  let doubleUnitGlyphCount = 0;
  for (const cp of codePoints) {
    if (cp.length === 2) {
      doubleUnitGlyphCount++;
    }
  }

  const hasNormalSpace = text.includes(' ');
  const exceedsMaxUnits = storedUnits > FREE_FIRE_NAME_RULES.maxStoredUnits;
  const belowGuildMinChars =
    displayChars > 0 &&
    displayChars < FREE_FIRE_NAME_RULES.guildMinDisplayChars;

  const warnings: string[] = [];
  if (hasNormalSpace) {
    warnings.push(
      'Normal ASCII space detected (disallowed in Free Fire names) — replace with U+3164 (ㅤ).'
    );
  }
  if (exceedsMaxUnits) {
    warnings.push(
      `Over 12-unit cap (${storedUnits} stored UTF-16 units) — shorten text or switch to 1-unit fonts before spending 390💎 / 500💎.`
    );
  } else if (doubleUnitGlyphCount > 0) {
    warnings.push(
      `Contains ${doubleUnitGlyphCount} wide glyph${doubleUnitGlyphCount === 1 ? '' : 's'} counting 2 UTF-16 units each (${storedUnits}/12 units used).`
    );
  }

  return {
    text,
    storedUnits,
    displayChars,
    doubleUnitGlyphCount,
    hasNormalSpace,
    exceedsMaxUnits,
    belowGuildMinChars,
    validForNickname: storedUnits > 0 && !exceedsMaxUnits && !hasNormalSpace,
    validForGuild:
      displayChars >= FREE_FIRE_NAME_RULES.guildMinDisplayChars &&
      !exceedsMaxUnits &&
      !hasNormalSpace,
    suggestedWithInvisibleSpace: text.replace(
      / /g,
      FREE_FIRE_NAME_RULES.invisibleSpaceChar
    ),
    warnings,
  };
}
