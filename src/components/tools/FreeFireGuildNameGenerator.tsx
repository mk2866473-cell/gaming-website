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
  FREE_FIRE_GUILD_FRAMES,
  FREE_FIRE_NAME_RULES,
  FREE_FIRE_READY_GUILD_LISTS,
  FREE_FIRE_SYMBOL_CATEGORIES,
  FREE_FIRE_UNICODE_STYLES,
  applyFreeFireUnicodeStyle,
  evaluateFreeFireStyledName,
  normalizeSpacesForFreeFire,
} from '../../data/freeFireNameStylingData';

type GuildStudioMode = 'tag_builder' | 'ready_made';

export default function FreeFireGuildNameGenerator() {
  const [mode, setMode] = useState<GuildStudioMode>('tag_builder');
  const [guildTag, setGuildTag] = useState<string>('IV');
  const [guildName, setGuildName] = useState<string>('Vanguard');
  const [selectedFrameId, setSelectedFrameId] =
    useState<string>('bracket_join');
  const [autoReplaceSpaces, setAutoReplaceSpaces] = useState<boolean>(false);
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFrame =
    FREE_FIRE_GUILD_FRAMES.find((f) => f.id === selectedFrameId) ??
    FREE_FIRE_GUILD_FRAMES[0];

  const effectiveTag = useMemo(
    () => normalizeSpacesForFreeFire(guildTag, autoReplaceSpaces),
    [guildTag, autoReplaceSpaces]
  );
  const effectiveName = useMemo(
    () => normalizeSpacesForFreeFire(guildName, autoReplaceSpaces),
    [guildName, autoReplaceSpaces]
  );

  const styledOutputs = useMemo(() => {
    return FREE_FIRE_UNICODE_STYLES.map((style) => {
      const styledTag = applyFreeFireUnicodeStyle(effectiveTag, style);
      const styledName = applyFreeFireUnicodeStyle(effectiveName, style);
      const combined = activeFrame.build(
        styledTag,
        styledName,
        FREE_FIRE_NAME_RULES.invisibleSpaceChar
      );
      const validation = evaluateFreeFireStyledName(combined);
      return { style, validation };
    });
  }, [effectiveTag, effectiveName, activeFrame]);

  const filteredReadyEntries = useMemo(() => {
    if (selectedTheme === 'all') return FREE_FIRE_READY_GUILD_LISTS;
    return FREE_FIRE_READY_GUILD_LISTS.filter((g) => g.theme === selectedTheme);
  }, [selectedTheme]);

  const handleFixSpacesNow = () => {
    setGuildTag((t) => normalizeSpacesForFreeFire(t, true));
    setGuildName((n) => normalizeSpacesForFreeFire(n, true));
  };

  const handleLoadReady = (tag: string, name: string) => {
    setGuildTag(tag);
    setGuildName(name);
    setMode('tag_builder');
  };

  const handleReset = () => {
    setGuildTag('IV');
    setGuildName('Vanguard');
    setSelectedFrameId('bracket_join');
    setAutoReplaceSpaces(false);
    setSelectedTheme('all');
  };

  const copyString = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback tolerated inside sandboxed iframes
    }
    setCopiedId(id);
    window.setTimeout(
      () => setCopiedId((prev) => (prev === id ? null : prev)),
      1800
    );
  };

  const quickDividers = FREE_FIRE_SYMBOL_CATEGORIES[3].symbols;
  const anyHasNormalSpace = styledOutputs.some(
    (item) => item.validation.hasNormalSpace
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Shield className="w-4 h-4" />
            <span>
              §10 3–12 Chars (Validated at 12 Stored UTF-16 Units) · 500💎 Guild
              Rename
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Free Fire &amp; MAX Guild Name &amp; Tag Generator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              copyString(
                'guild-invisible-space',
                FREE_FIRE_NAME_RULES.invisibleSpaceChar
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 text-[var(--accent)] border border-[var(--accent)]/30 text-xs font-semibold transition-colors cursor-pointer"
          >
            {copiedId === 'guild-invisible-space' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied U+3164
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy U+3164 (ㅤ)
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode('tag_builder')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
            mode === 'tag_builder'
              ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
              : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Tag + Frame Styler
        </button>
        <button
          type="button"
          onClick={() => setMode('ready_made')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
            mode === 'ready_made'
              ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
              : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Ready-Made Generic Guild Names
        </button>
      </div>

      {mode === 'tag_builder' ? (
        <>
          {/* Builder Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label
                    htmlFor="ff-guild-tag"
                    className="text-[11px] font-semibold uppercase text-[var(--text-muted)]"
                  >
                    Guild Tag (Optional)
                  </label>
                  <input
                    id="ff-guild-tag"
                    type="text"
                    value={guildTag}
                    onChange={(e) => setGuildTag(e.target.value)}
                    placeholder="IV"
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono text-[var(--text)]"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label
                    htmlFor="ff-guild-name"
                    className="text-[11px] font-semibold uppercase text-[var(--text-muted)]"
                  >
                    Guild Name (3–12 chars / 12 units max)
                  </label>
                  <input
                    id="ff-guild-name"
                    type="text"
                    value={guildName}
                    onChange={(e) => setGuildName(e.target.value)}
                    placeholder="Vanguard"
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoReplaceSpaces}
                    onChange={(e) => setAutoReplaceSpaces(e.target.checked)}
                    className="rounded border-[var(--border)] accent-[var(--accent)]"
                  />
                  <span>Auto-convert spaces to U+3164 (ㅤ)</span>
                </label>

                {anyHasNormalSpace && (
                  <button
                    type="button"
                    onClick={handleFixSpacesNow}
                    className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer hover:bg-amber-400"
                  >
                    Fix Spaces with U+3164
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                Guild Tag Frame &amp; Quick Dividers
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {FREE_FIRE_GUILD_FRAMES.map((frame) => (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setSelectedFrameId(frame.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
                      selectedFrameId === frame.id
                        ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)] font-bold'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {frame.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-[var(--text-muted)] mr-1">
                  Insert Divider into Name:
                </span>
                {quickDividers.slice(0, 6).map((sym, idx) => (
                  <button
                    key={`${sym}-${idx}`}
                    type="button"
                    onClick={() => setGuildName((prev) => prev + sym)}
                    className="px-2 py-1 rounded bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border)] text-xs cursor-pointer"
                  >
                    {sym === '\u3164' ? 'ㅤ (U+3164)' : sym}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {anyHasNormalSpace && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-xs text-red-200">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>
                  Normal spaces are disallowed in Free Fire names. Use{' '}
                  <strong>U+3164 (ㅤ)</strong> or a symbol divider before
                  spending 500💎 in the Guild Store.
                </span>
              </div>
              <button
                type="button"
                onClick={handleFixSpacesNow}
                className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-400 text-white font-bold shrink-0 cursor-pointer"
              >
                Convert to U+3164
              </button>
            </div>
          )}

          {/* Live Styled Guild Outputs */}
          <div className="grid grid-cols-1 gap-2.5">
            {styledOutputs.map(({ style, validation }) => {
              const isValid = validation.validForGuild;
              return (
                <div
                  key={style.id}
                  className={`p-3.5 rounded-xl border ${
                    isValid
                      ? 'bg-[var(--bg-elevated)] border-[var(--border)]'
                      : 'bg-red-950/20 border-red-500/40'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--text-muted)]">
                          {style.name}
                        </span>
                        <span
                          className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                            validation.exceedsMaxUnits ||
                            validation.belowGuildMinChars
                              ? 'bg-red-500/15 border-red-500/40 text-red-300 font-bold'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          }`}
                        >
                          {validation.storedUnits} / 12 stored units
                        </span>
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">
                          ({validation.displayChars} chars · min 3)
                        </span>
                        {validation.doubleUnitGlyphCount > 0 && (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
                            Wide glyphs count 2× (
                            {validation.doubleUnitGlyphCount})
                          </span>
                        )}
                      </div>

                      <div className="text-base sm:text-lg font-medium text-[var(--text)] break-all">
                        {validation.text || '—'}
                      </div>

                      {!isValid ? (
                        <div className="flex items-center gap-1.5 text-xs text-red-300 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {validation.belowGuildMinChars
                              ? 'Below 3-character guild minimum.'
                              : validation.exceedsMaxUnits
                              ? `Exceeds 12 stored UTF-16 units (${validation.storedUnits}/12) — shorten before spending 500💎!`
                              : 'Contains disallowed normal space — replace with U+3164.'}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Valid 3–12 chars / {validation.storedUnits} stored
                            UTF-16 units
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => copyString(style.id, validation.text)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer border transition-colors ${
                        copiedId === style.id
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : isValid
                          ? 'bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 border-[var(--accent)]/35 text-[var(--accent)]'
                          : 'bg-red-500/15 hover:bg-red-500/25 border-red-500/40 text-red-200'
                      }`}
                    >
                      {copiedId === style.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Guild Name
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Ready-Made Generic Guild List Mode */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'tactical', 'stealth', 'mythic'] as const).map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border cursor-pointer ${
                  selectedTheme === theme
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                {theme === 'all' ? 'All Themes' : theme}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredReadyEntries.map((entry) => {
              const validation = evaluateFreeFireStyledName(
                entry.formattedSample
              );
              return (
                <div
                  key={entry.formattedSample}
                  className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[var(--text)]">
                      {entry.formattedSample}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">
                      {validation.storedUnits}/12 units ·{' '}
                      {validation.displayChars} chars · {entry.theme}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleLoadReady(entry.tag, entry.name)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)] cursor-pointer hover:border-[var(--accent)]"
                    >
                      Customize
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyString(entry.formattedSample, entry.formattedSample)
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--accent)]/15 border border-[var(--accent)]/35 text-xs text-[var(--accent)] font-semibold cursor-pointer"
                    >
                      {copiedId === entry.formattedSample ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* §10 Validation & Cost Notes */}
      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1.5 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>§10 Guild Name Rules, Dissenting Guide Claims &amp; Cost</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          <li>{FREE_FIRE_NAME_RULES.guildDissentNote}</li>
          <li>{FREE_FIRE_NAME_RULES.utf16CountingNote}</li>
          <li>{FREE_FIRE_NAME_RULES.invisibleSpaceNote}</li>
          <li>{FREE_FIRE_NAME_RULES.guildCostNote}</li>
        </ul>
      </div>
    </div>
  );
}
