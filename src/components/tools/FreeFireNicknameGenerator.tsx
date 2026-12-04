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
  Sparkles,
} from 'lucide-react';
import {
  FREE_FIRE_GENERIC_NICKNAME_PRESETS,
  FREE_FIRE_NAME_RULES,
  FREE_FIRE_NICKNAME_FRAMES,
  FREE_FIRE_SYMBOL_CATEGORIES,
  FREE_FIRE_UNICODE_STYLES,
  applyFreeFireUnicodeStyle,
  evaluateFreeFireStyledName,
  normalizeSpacesForFreeFire,
} from '../../data/freeFireNameStylingData';

type InsertTarget = 'base' | 'prefix' | 'suffix';

export default function FreeFireNicknameGenerator() {
  const [baseName, setBaseName] = useState<string>('Shadow');
  const [selectedFrameId, setSelectedFrameId] = useState<string>('ornate_2_2');
  const [customPrefix, setCustomPrefix] = useState<string>('꧁『');
  const [customSuffix, setCustomSuffix] = useState<string>('』꧂');
  const [autoReplaceSpaces, setAutoReplaceSpaces] = useState<boolean>(false);
  const [insertTarget, setInsertTarget] = useState<InsertTarget>('base');
  const [activeSymbolCatId, setActiveSymbolCatId] = useState<string>(
    FREE_FIRE_SYMBOL_CATEGORIES[0].id
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSelectFrame = (frameId: string) => {
    setSelectedFrameId(frameId);
    const frame = FREE_FIRE_NICKNAME_FRAMES.find((f) => f.id === frameId);
    if (frame) {
      setCustomPrefix(frame.prefix);
      setCustomSuffix(frame.suffix);
    }
  };

  const handleInsertSymbol = (sym: string) => {
    if (insertTarget === 'prefix') {
      setSelectedFrameId('custom');
      setCustomPrefix((prev) => prev + sym);
    } else if (insertTarget === 'suffix') {
      setSelectedFrameId('custom');
      setCustomSuffix((prev) => prev + sym);
    } else {
      setBaseName((prev) => prev + sym);
    }
  };

  const handleFixNormalSpacesNow = () => {
    setBaseName((b) => normalizeSpacesForFreeFire(b, true));
    setCustomPrefix((p) => normalizeSpacesForFreeFire(p, true));
    setCustomSuffix((s) => normalizeSpacesForFreeFire(s, true));
  };

  const handleLoadBold12Example = () => {
    setBaseName('Shado');
    handleSelectFrame('corner_1_1');
  };

  const handleLoadInvisibleSpaceSample = () => {
    setBaseName('Dark\u3164★');
    handleSelectFrame('none');
  };

  const handleReset = () => {
    setBaseName('Shadow');
    handleSelectFrame('ornate_2_2');
    setAutoReplaceSpaces(false);
    setInsertTarget('base');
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

  const effectivePrefix = useMemo(
    () => normalizeSpacesForFreeFire(customPrefix, autoReplaceSpaces),
    [customPrefix, autoReplaceSpaces]
  );
  const effectiveBase = useMemo(
    () => normalizeSpacesForFreeFire(baseName, autoReplaceSpaces),
    [baseName, autoReplaceSpaces]
  );
  const effectiveSuffix = useMemo(
    () => normalizeSpacesForFreeFire(customSuffix, autoReplaceSpaces),
    [customSuffix, autoReplaceSpaces]
  );

  const styledResults = useMemo(() => {
    return FREE_FIRE_UNICODE_STYLES.map((style) => {
      const styledBase = applyFreeFireUnicodeStyle(effectiveBase, style);
      const combined = `${effectivePrefix}${styledBase}${effectiveSuffix}`;
      const validation = evaluateFreeFireStyledName(combined);
      return { style, validation };
    });
  }, [effectivePrefix, effectiveBase, effectiveSuffix]);

  const activeCategory =
    FREE_FIRE_SYMBOL_CATEGORIES.find((c) => c.id === activeSymbolCatId) ??
    FREE_FIRE_SYMBOL_CATEGORIES[0];

  const anyHasNormalSpace = styledResults.some(
    (item) => item.validation.hasNormalSpace
  );

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Sparkles className="w-4 h-4" />
            <span>
              §10 12-Stored-Unit Rule (UTF-16) · U+3164 Space · 390💎 Name Change
              Card
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Free Fire &amp; MAX Nickname Generator &amp; Length Validator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              copyString(
                'invisible-space',
                FREE_FIRE_NAME_RULES.invisibleSpaceChar
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 text-[var(--accent)] border border-[var(--accent)]/30 text-xs font-semibold transition-colors cursor-pointer"
          >
            {copiedId === 'invisible-space' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied U+3164
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Invisible Space (ㅤ)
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

      {/* Inputs & Frame Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Base Name & Space Handling */}
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="ff-nick-base-input"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
            >
              Base Nickname
            </label>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Max: 12 stored UTF-16 units
            </span>
          </div>

          <input
            id="ff-nick-base-input"
            type="text"
            value={baseName}
            onChange={(e) => setBaseName(e.target.value)}
            placeholder="Enter name (e.g. Shadow)"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-medium text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase text-[var(--text-muted)] mr-1">
              Generic Presets:
            </span>
            {FREE_FIRE_GENERIC_NICKNAME_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBaseName(preset)}
                className={`px-2 py-1 rounded text-xs border cursor-pointer transition-colors ${
                  baseName === preset
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleLoadBold12Example}
              className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            >
              Test 5-Letter Bold + 2-Unit Frame (12/12)
            </button>
            <button
              type="button"
              onClick={handleLoadInvisibleSpaceSample}
              className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            >
              Load Dark + ㅤ + ★ (6/12)
            </button>
          </div>

          <div className="pt-2 border-t border-[var(--border)]/60 flex flex-wrap items-center justify-between gap-2">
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
                onClick={handleFixNormalSpacesNow}
                className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer hover:bg-amber-400"
              >
                Fix Spaces with U+3164 (ㅤ)
              </button>
            )}
          </div>
        </div>

        {/* Frame & Custom Prefix / Suffix */}
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="ff-nick-frame-select"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
            >
              Decorations &amp; Frame Presets
            </label>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Prefix ({effectivePrefix.length}) + Suffix (
              {effectiveSuffix.length}) ={' '}
              {effectivePrefix.length + effectiveSuffix.length} units
            </span>
          </div>

          <select
            id="ff-nick-frame-select"
            value={selectedFrameId}
            onChange={(e) => handleSelectFrame(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          >
            {FREE_FIRE_NICKNAME_FRAMES.map((frame) => (
              <option key={frame.id} value={frame.id}>
                {frame.label}
              </option>
            ))}
            <option value="custom">Custom Prefix / Suffix</option>
          </select>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label
                htmlFor="ff-nick-prefix"
                className="text-[11px] font-semibold uppercase text-[var(--text-muted)]"
              >
                Prefix ({effectivePrefix.length} units)
              </label>
              <input
                id="ff-nick-prefix"
                type="text"
                value={customPrefix}
                onChange={(e) => {
                  setSelectedFrameId('custom');
                  setCustomPrefix(e.target.value);
                }}
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="ff-nick-suffix"
                className="text-[11px] font-semibold uppercase text-[var(--text-muted)]"
              >
                Suffix ({effectiveSuffix.length} units)
              </label>
              <input
                id="ff-nick-suffix"
                type="text"
                value={customSuffix}
                onChange={(e) => {
                  setSelectedFrameId('custom');
                  setCustomSuffix(e.target.value);
                }}
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
              />
            </div>
          </div>

          <p className="text-[11px] text-[var(--text-muted)]">
            Frames consume UTF-16 units toward the 12-unit limit. Wide bold or
            script letters count as 2 stored units each.
          </p>
        </div>
      </div>

      {/* Symbol Library Picker */}
      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {FREE_FIRE_SYMBOL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveSymbolCatId(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  activeCategory.id === cat.id
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[var(--text-muted)]">Insert into:</span>
            {(['base', 'prefix', 'suffix'] as InsertTarget[]).map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => setInsertTarget(target)}
                className={`px-2 py-0.5 rounded border text-xs capitalize cursor-pointer ${
                  insertTarget === target
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)] font-semibold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                {target}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {activeCategory.symbols.map((sym, idx) => (
            <button
              key={`${sym}-${idx}`}
              type="button"
              onClick={() => handleInsertSymbol(sym)}
              title={
                sym === '\u3164'
                  ? 'Insert U+3164 Invisible Space (1 unit)'
                  : `Insert ${sym}`
              }
              className="min-w-[2.25rem] h-9 px-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border)] text-sm text-[var(--text)] flex items-center justify-center cursor-pointer"
            >
              {sym === '\u3164' ? 'ㅤ (U+3164)' : sym}
            </button>
          ))}
        </div>
      </div>

      {/* Live Normal-Space Alert */}
      {anyHasNormalSpace && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-xs text-red-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>
              Normal ASCII spaces are disallowed in Free Fire nicknames. Replace
              them with the invisible-space glyph <strong>U+3164 (ㅤ)</strong> (1
              stored unit) before spending a 390💎 Name Change Card.
            </span>
          </div>
          <button
            type="button"
            onClick={handleFixNormalSpacesNow}
            className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-400 text-white font-bold shrink-0 cursor-pointer"
          >
            Convert to U+3164 Now
          </button>
        </div>
      )}

      {/* Styled Nicknames List */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Live Styled Outputs &amp; Pre-Spend 12-Unit Checks
          </h3>
          <span className="text-xs text-[var(--text-muted)]">
            Game validates the stored UTF-16 string (max 12 units)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {styledResults.map(({ style, validation }) => {
            const isOver = validation.exceedsMaxUnits;
            const hasSpace = validation.hasNormalSpace;
            const isValid = validation.validForNickname;

            return (
              <div
                key={style.id}
                className={`p-3.5 rounded-xl border transition-colors ${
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
                          isOver
                            ? 'bg-red-500/15 border-red-500/40 text-red-300 font-bold'
                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        }`}
                      >
                        {validation.storedUnits} / 12 stored units
                      </span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        ({validation.displayChars} chars)
                      </span>
                      {validation.doubleUnitGlyphCount > 0 && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
                          Wide glyphs count 2× ({validation.doubleUnitGlyphCount}
                          )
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
                          {isOver && hasSpace
                            ? `Over 12-unit limit (${validation.storedUnits}/12) AND contains invalid normal space — do NOT spend 390💎!`
                            : isOver
                            ? `Over 12-unit limit (${validation.storedUnits}/12 stored units) — shorten before spending a 390💎 Name Change Card!`
                            : 'Contains disallowed normal space — use U+3164 (ㅤ) instead.'}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Passes 12-stored-unit check ({validation.storedUnits}/12
                          UTF-16 units)
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => copyString(style.id, validation.text)}
                    disabled={!validation.text}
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
                        {isValid ? 'Copy Name' : 'Copy Anyway'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Verified §10 Facts */}
      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1.5 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>Verified §10 Free Fire Name &amp; UTF-16 Rules</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          <li>{FREE_FIRE_NAME_RULES.utf16CountingNote}</li>
          <li>{FREE_FIRE_NAME_RULES.invisibleSpaceNote}</li>
          <li>
            A Name Change costs 1 Name Change Card or{' '}
            <strong className="text-[var(--text)]">390💎</strong> in the in-game
            store (§6b &amp; §10).
          </li>
        </ul>
      </div>
    </div>
  );
}
