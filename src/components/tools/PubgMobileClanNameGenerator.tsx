/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  RotateCcw,
  Shield,
} from 'lucide-react';
import {
  PUBG_CLAN_TAG_FRAMES,
  PUBG_NAME_RULES,
  PUBG_READY_CLAN_LISTS,
  PUBG_SYMBOL_CATEGORIES,
  PUBG_UNICODE_STYLES,
  applyUnicodeStyle,
  evaluatePubgStyledText,
  normalizeSpacesForPubg,
} from '../../data/pubgMobileNameStylingData';

type ClanStudioMode = 'tag_builder' | 'ready_made';

export default function PubgMobileClanNameGenerator() {
  const [mode, setMode] = useState<ClanStudioMode>('tag_builder');
  const [clanTag, setClanTag] = useState<string>('IVG');
  const [memberOrClanText, setMemberOrClanText] = useState<string>('Shadow');
  const [selectedTagFrameId, setSelectedTagFrameId] = useState<string>('pipe_join');
  const [replaceNormalSpaces, setReplaceNormalSpaces] = useState<boolean>(true);
  const [styleClanNameInput, setStyleClanNameInput] = useState<string>('Iron Vanguard');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFrame =
    PUBG_CLAN_TAG_FRAMES.find((f) => f.id === selectedTagFrameId) ?? PUBG_CLAN_TAG_FRAMES[0];

  const normalizedTag = useMemo(
    () => normalizeSpacesForPubg(clanTag, replaceNormalSpaces),
    [clanTag, replaceNormalSpaces]
  );
  const normalizedMember = useMemo(
    () => normalizeSpacesForPubg(memberOrClanText, replaceNormalSpaces),
    [memberOrClanText, replaceNormalSpaces]
  );
  const normalizedReadyInput = useMemo(
    () => normalizeSpacesForPubg(styleClanNameInput, replaceNormalSpaces),
    [styleClanNameInput, replaceNormalSpaces]
  );

  const styledOutputs = useMemo(() => {
    return PUBG_UNICODE_STYLES.map((style) => {
      if (mode === 'tag_builder') {
        const styledTag = applyUnicodeStyle(normalizedTag, style);
        const styledName = applyUnicodeStyle(normalizedMember, style);
        const combined = activeFrame.build(
          styledTag,
          styledName,
          PUBG_NAME_RULES.invisibleSpaceChar
        );
        return {
          style,
          metrics: evaluatePubgStyledText(combined, style.hasWideAstralGlyphs),
        };
      }

      const styledClan = applyUnicodeStyle(normalizedReadyInput, style);
      return {
        style,
        metrics: evaluatePubgStyledText(styledClan, style.hasWideAstralGlyphs),
      };
    });
  }, [mode, normalizedTag, normalizedMember, normalizedReadyInput, activeFrame]);

  const filteredReadyGroups = useMemo(() => {
    if (selectedTheme === 'all') return PUBG_READY_CLAN_LISTS;
    return PUBG_READY_CLAN_LISTS.filter((g) => g.theme === selectedTheme);
  }, [selectedTheme]);

  const copyString = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard API fallback tolerated inside sandboxed iframes
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleReset = () => {
    setClanTag('IVG');
    setMemberOrClanText('Shadow');
    setSelectedTagFrameId('pipe_join');
    setStyleClanNameInput('Iron Vanguard');
    setReplaceNormalSpaces(true);
    setSelectedTheme('all');
  };

  const handleLoadReadyEntry = (entry: { name: string; tag: string }) => {
    setClanTag(entry.tag);
    setStyleClanNameInput(entry.name);
    if (mode === 'ready_made') {
      setMemberOrClanText(entry.name.replace(/\s+/g, ''));
    }
  };

  const quickDividers = PUBG_SYMBOL_CATEGORIES[0].symbols;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Shield className="w-4 h-4" />
            <span>§5 Unicode Styling Engine + Clan-Tag Frames + Ready-Made Generic Lists</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Clan Tag Frame Builder &amp; Ready-Made Clan Name Styler
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => copyString('clan-inv-space', PUBG_NAME_RULES.invisibleSpaceChar)}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copiedId === 'clan-inv-space' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Invisible Space Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Invisible Space (ㅤ)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Unverified Separate Clan Limit Transparency Notice */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-[var(--text)]">
            16-Character Display Rule for Tags (No Unverified Separate Clan Limit Stated)
          </div>
          <p className="text-[var(--text-soft)] leading-relaxed">
            {PUBG_NAME_RULES.clanSeparateLimitNote}
          </p>
        </div>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setMode('tag_builder')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'tag_builder'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--text-soft)] hover:text-white'
          }`}
        >
          Clan Tag + Member Name Frames
        </button>
        <button
          type="button"
          onClick={() => setMode('ready_made')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'ready_made'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--text-soft)] hover:text-white'
          }`}
        >
          Ready-Made Clan Name Styler
        </button>
      </div>

      {/* Active Mode Inputs */}
      {mode === 'tag_builder' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="pubg-clan-tag-input"
                  className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
                >
                  Clan Tag Prefix
                </label>
                <input
                  id="pubg-clan-tag-input"
                  type="text"
                  value={clanTag}
                  onChange={(e) => setClanTag(e.target.value)}
                  placeholder="e.g. IVG"
                  className="field w-full px-3.5 py-2 text-sm font-mono text-[var(--text)] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="pubg-clan-member-input"
                  className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
                >
                  Player Name
                </label>
                <input
                  id="pubg-clan-member-input"
                  type="text"
                  value={memberOrClanText}
                  onChange={(e) => setMemberOrClanText(e.target.value)}
                  placeholder="e.g. Shadow"
                  className="field w-full px-3.5 py-2 text-sm text-[var(--text)] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-[var(--muted)] mr-1">Insert divider:</span>
              {quickDividers.map((d) => (
                <button
                  key={d.name}
                  type="button"
                  onClick={() => setClanTag((t) => `${t}${d.char}`)}
                  className="px-2 py-1 rounded bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text)] cursor-pointer"
                  title={d.name}
                >
                  {d.char}
                </button>
              ))}
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={replaceNormalSpaces}
                onChange={(e) => setReplaceNormalSpaces(e.target.checked)}
                className="mt-0.5 rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]"
              />
              <span className="text-[11px] text-[var(--text-soft)] leading-relaxed">
                Replace normal spaces with the invisible-space glyph (
                <span className="font-mono text-[var(--accent)]">ㅤ</span>, U+3164) — normal spaces
                are rejected in player names.
              </span>
            </label>
          </div>

          {/* Clan Tag Frames */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Clan-Tag Frame Format
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PUBG_CLAN_TAG_FRAMES.map((frame) => {
                const active = selectedTagFrameId === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setSelectedTagFrameId(frame.id)}
                    className={`p-2.5 rounded-lg text-left border transition-colors cursor-pointer space-y-0.5 ${
                      active
                        ? 'bg-[var(--surface-raised)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-mono font-bold">{frame.label}</div>
                    <div className="text-[10px] text-[var(--muted)] leading-snug">
                      {frame.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="pubg-ready-clan-input"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Clan Name to Style
            </label>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {Array.from(normalizedReadyInput).length} chars
            </span>
          </div>

          <input
            id="pubg-ready-clan-input"
            type="text"
            value={styleClanNameInput}
            onChange={(e) => setStyleClanNameInput(e.target.value)}
            placeholder="Enter or pick a ready-made clan name below"
            className="field w-full px-3.5 py-2.5 text-sm text-[var(--text)] focus:outline-none"
          />

          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={replaceNormalSpaces}
              onChange={(e) => setReplaceNormalSpaces(e.target.checked)}
              className="mt-0.5 rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]"
            />
            <span className="text-[11px] text-[var(--text-soft)] leading-relaxed">
              Replace normal spaces with invisible-space glyph (
              <span className="font-mono text-[var(--accent)]">ㅤ</span>, U+3164) when pasting into
              name fields that reject ASCII spaces.
            </span>
          </label>
        </div>
      )}

      {/* Ready-Made Builder-Written Generic Clan Name Directory */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Ready-Made Generic Clan Name &amp; Tag Ideas (Builder-Written)
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Click any clan suggestion to load its tag &amp; name into the Unicode styler below.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTheme('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                selectedTheme === 'all'
                  ? 'bg-[var(--primary)] text-white'
                  : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)]'
              }`}
            >
              All Themes
            </button>
            {PUBG_READY_CLAN_LISTS.map((group) => (
              <button
                key={group.theme}
                type="button"
                onClick={() => setSelectedTheme(group.theme)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                  selectedTheme === group.theme
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)]'
                }`}
              >
                {group.theme}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredReadyGroups.map((group) => (
            <div key={group.theme} className="space-y-2">
              <div className="text-xs font-bold text-[var(--primary-light)]">{group.theme}</div>
              <div className="space-y-1.5">
                {group.entries.map((entry) => (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() => handleLoadReadyEntry(entry)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] flex items-center justify-between text-xs cursor-pointer transition-colors"
                  >
                    <span className="font-semibold text-[var(--text)]">{entry.name}</span>
                    <span className="font-mono text-[11px] text-[var(--accent)]">[{entry.tag}]</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Styled Clan Outputs Using Shared §5 Engine */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              {mode === 'tag_builder'
                ? 'Styled Clan-Tagged Player Names (16-Char Display Check)'
                : 'Styled Clan Name Variations (Tag 16-Char & UTF-16 Inspector)'}
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Uses the §5 styling engine and displays Unicode character count, UTF-16 code units, and wide-glyph warnings.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {styledOutputs.map(({ style, metrics }) => {
            const isOverChars = metrics.exceedsMaxChars;
            const isWideCaution =
              !isOverChars && (metrics.utf16ExceedsMaxChars || metrics.hasWideAstralRisk);

            return (
              <div
                key={style.id}
                className="px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[var(--surface)]/40 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="text-xs font-semibold text-[var(--text-soft)]">
                      {style.name}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                      · {metrics.charCount} / {PUBG_NAME_RULES.maxDisplayChars} chars (tag rule) ·{' '}
                      {metrics.utf16Units} UTF-16 units
                    </span>

                    {isOverChars ? (
                      <span className="text-[11px] font-mono font-bold text-rose-300 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>OVER 16-CHAR TAG RULE ({metrics.charCount} chars)</span>
                      </span>
                    ) : isWideCaution ? (
                      <span className="text-[11px] font-mono text-amber-300 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          ≤16 chars · Wide/multi-unit glyphs ({metrics.utf16Units} UTF-16) can count double
                        </span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Within 16-char display rule</span>
                      </span>
                    )}
                  </div>

                  <div className="text-base sm:text-lg font-medium text-[var(--text)] break-all select-all">
                    {metrics.styledText || (
                      <span className="text-xs text-[var(--muted)] italic">Empty text</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!metrics.styledText}
                  onClick={() => copyString(`clan-${style.id}`, metrics.styledText)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 self-end md:self-center cursor-pointer transition-colors ${
                    copiedId === `clan-${style.id}`
                      ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300'
                      : 'bg-[var(--surface)] hover:bg-[var(--primary)] border border-[var(--border)] text-[var(--text)] hover:text-white'
                  }`}
                >
                  {copiedId === `clan-${style.id}` ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Player Rename Card & Spacing Facts */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-2.5 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Spacing, UTF-16 Wide Glyphs &amp; Player Rename Card Rules
            </h3>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {PUBG_NAME_RULES.normalSpaceRule} Applying a new clan tag to your own player name uses
              a Rename Card ({PUBG_NAME_RULES.renameCardUcCost} UC in{' '}
              {PUBG_NAME_RULES.renameCardShopLocation}; first Rename Card free from the{' '}
              {PUBG_NAME_RULES.firstRenameFreeSource}; name changes rate-limited to{' '}
              {PUBG_NAME_RULES.rateLimitNote}). Verify your 16-character count and UTF-16 unit count
              before spending a card.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
