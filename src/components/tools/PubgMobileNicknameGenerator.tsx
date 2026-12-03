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
  PUBG_GENERIC_NICKNAME_PRESETS,
  PUBG_NAME_RULES,
  PUBG_NICKNAME_FRAMES,
  PUBG_SYMBOL_CATEGORIES,
  PUBG_UNICODE_STYLES,
  applyUnicodeStyle,
  evaluatePubgStyledText,
  normalizeSpacesForPubg,
} from '../../data/pubgMobileNameStylingData';

type InsertTarget = 'base' | 'prefix' | 'suffix';

export default function PubgMobileNicknameGenerator() {
  const [baseName, setBaseName] = useState<string>('Shadow');
  const [selectedFrameId, setSelectedFrameId] = useState<string>('ornate_4_2');
  const [customPrefix, setCustomPrefix] = useState<string>('꧁༺★『');
  const [customSuffix, setCustomSuffix] = useState<string>('』༻');
  const [replaceNormalSpaces, setReplaceNormalSpaces] = useState<boolean>(true);
  const [insertTarget, setInsertTarget] = useState<InsertTarget>('base');
  const [activeSymbolCatId, setActiveSymbolCatId] = useState<string>(
    PUBG_SYMBOL_CATEGORIES[0].id
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSelectFrame = (frameId: string) => {
    setSelectedFrameId(frameId);
    const frame = PUBG_NICKNAME_FRAMES.find((f) => f.id === frameId);
    if (frame) {
      setCustomPrefix(frame.prefix);
      setCustomSuffix(frame.suffix);
    }
  };

  const handleInsertSymbol = (sym: string) => {
    if (insertTarget === 'prefix') {
      setSelectedFrameId('custom');
      setCustomPrefix((p) => p + sym);
    } else if (insertTarget === 'suffix') {
      setSelectedFrameId('custom');
      setCustomSuffix((s) => s + sym);
    } else {
      setBaseName((b) => b + sym);
    }
  };

  const handleReset = () => {
    setBaseName('Shadow');
    handleSelectFrame('ornate_4_2');
    setReplaceNormalSpaces(true);
    setInsertTarget('base');
  };

  const copyString = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard API fallback silently tolerated inside sandboxed iframes
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const normalizedPrefix = useMemo(
    () => normalizeSpacesForPubg(customPrefix, replaceNormalSpaces),
    [customPrefix, replaceNormalSpaces]
  );
  const normalizedBase = useMemo(
    () => normalizeSpacesForPubg(baseName, replaceNormalSpaces),
    [baseName, replaceNormalSpaces]
  );
  const normalizedSuffix = useMemo(
    () => normalizeSpacesForPubg(customSuffix, replaceNormalSpaces),
    [customSuffix, replaceNormalSpaces]
  );

  const prefixChars = Array.from(normalizedPrefix).length;
  const baseChars = Array.from(normalizedBase).length;
  const suffixChars = Array.from(normalizedSuffix).length;

  const styledResults = useMemo(() => {
    return PUBG_UNICODE_STYLES.map((style) => {
      const styledBase = applyUnicodeStyle(normalizedBase, style);
      const combined = `${normalizedPrefix}${styledBase}${normalizedSuffix}`;
      const metrics = evaluatePubgStyledText(combined, style.hasWideAstralGlyphs);
      return {
        style,
        metrics,
      };
    });
  }, [normalizedPrefix, normalizedBase, normalizedSuffix]);

  const activeCategory =
    PUBG_SYMBOL_CATEGORIES.find((c) => c.id === activeSymbolCatId) ??
    PUBG_SYMBOL_CATEGORIES[0];

  const hasOverLimitAny = styledResults.some((item) => item.metrics.exceedsMaxChars);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Sparkles className="w-4 h-4" />
            <span>16-Character Rule (Everything Counts) · Char Count + UTF-16 Units</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Nickname Unicode Styler &amp; Pre-Spend Length Checker
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => copyString('invisible-space', PUBG_NAME_RULES.invisibleSpaceChar)}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copiedId === 'invisible-space' ? (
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

      {/* Inputs & Frame Config */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Base Name & Presets */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="pubg-nick-base"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Base Nickname
            </label>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {baseChars} base chars
            </span>
          </div>

          <input
            id="pubg-nick-base"
            type="text"
            value={baseName}
            onChange={(e) => setBaseName(e.target.value)}
            placeholder="Enter nickname (e.g. Shadow)"
            className="field w-full px-3.5 py-2.5 text-sm font-medium text-[var(--text)] focus:outline-none"
          />

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[var(--muted)]">
              Generic Base Words (Builder-Supplied)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PUBG_GENERIC_NICKNAME_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBaseName(preset)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    baseName === preset
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={replaceNormalSpaces}
              onChange={(e) => setReplaceNormalSpaces(e.target.checked)}
              className="mt-0.5 rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]"
            />
            <span className="text-[11px] text-[var(--text-soft)] leading-relaxed">
              Automatically replace normal ASCII spaces with the invisible-space glyph (
              <span className="font-mono text-[var(--accent)]">ㅤ</span>, U+3164) — normal spaces
              are rejected in-game.
            </span>
          </label>
        </div>

        {/* Frame Selector & Custom Prefix / Suffix */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Symbol Frame (Prefix + Suffix)
            </span>
            <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
              {prefixChars} prefix + {suffixChars} suffix = {prefixChars + suffixChars} frame chars
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PUBG_NICKNAME_FRAMES.map((frame) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => handleSelectFrame(frame.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedFrameId === frame.id
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)]'
                }`}
              >
                {frame.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label
                htmlFor="pubg-nick-prefix"
                className="text-[11px] font-semibold text-[var(--muted)]"
              >
                Prefix ({prefixChars} chars)
              </label>
              <input
                id="pubg-nick-prefix"
                type="text"
                value={customPrefix}
                onChange={(e) => {
                  setSelectedFrameId('custom');
                  setCustomPrefix(e.target.value);
                }}
                placeholder="Prefix symbols"
                className="field w-full px-3 py-2 text-xs font-mono text-[var(--text)] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="pubg-nick-suffix"
                className="text-[11px] font-semibold text-[var(--muted)]"
              >
                Suffix ({suffixChars} chars)
              </label>
              <input
                id="pubg-nick-suffix"
                type="text"
                value={customSuffix}
                onChange={(e) => {
                  setSelectedFrameId('custom');
                  setCustomSuffix(e.target.value);
                }}
                placeholder="Suffix symbols"
                className="field w-full px-3 py-2 text-xs font-mono text-[var(--text)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Symbol Library */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
            Symbol Library (Click Symbol to Insert)
          </div>

          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="text-[var(--muted)]">Insert into:</span>
            {(['prefix', 'base', 'suffix'] as const).map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => setInsertTarget(target)}
                className={`px-2.5 py-1 rounded-md font-semibold capitalize cursor-pointer ${
                  insertTarget === target
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)]'
                }`}
              >
                {target}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PUBG_SYMBOL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveSymbolCatId(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                activeSymbolCatId === cat.id
                  ? 'bg-[var(--surface-raised)] text-white border border-[var(--primary)]'
                  : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)] hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {activeCategory.symbols.map((item) => (
            <button
              key={`${activeCategory.id}-${item.name}`}
              type="button"
              onClick={() => handleInsertSymbol(item.char)}
              title={`Insert ${item.name}`}
              className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] text-xs text-[var(--text)] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span className="font-mono text-sm">{item.char}</span>
              <span className="text-[11px] text-[var(--muted)]">{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Over-Limit Pre-Spend Alert */}
      {hasOverLimitAny && (
        <div className="bg-rose-950/25 border border-rose-500/40 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="font-bold text-rose-200">
              Over 16-Character Limit Warning — Check Before Spending a Rename Card
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              One or more styled combinations exceed 16 total characters (base + prefix + suffix).{' '}
              {PUBG_NAME_RULES.preSpendWarning}
            </p>
          </div>
        </div>
      )}

      {/* Styled Outputs List */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Styled Nickname Outputs ({styledResults.length} Unicode Styles)
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Displays both Unicode character count (≤ 16 vs. &gt; 16) and UTF-16 code units — wide glyphs can count double in-game.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[var(--primary-light)] tabular-nums">
            Formula: {prefixChars} prefix + {baseChars} base + {suffixChars} suffix ={' '}
            {prefixChars + baseChars + suffixChars} chars
          </span>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {styledResults.map(({ style, metrics }) => {
            const isOverChars = metrics.exceedsMaxChars;
            const isWideCaution = !isOverChars && (metrics.utf16ExceedsMaxChars || metrics.hasWideAstralRisk);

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
                      · {metrics.charCount} / {PUBG_NAME_RULES.maxDisplayChars} chars ·{' '}
                      {metrics.utf16Units} UTF-16 units
                    </span>

                    {isOverChars ? (
                      <span className="text-[11px] font-mono font-bold text-rose-300 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>OVER 16-CHAR LIMIT ({metrics.charCount} chars)</span>
                      </span>
                    ) : isWideCaution ? (
                      <span className="text-[11px] font-mono text-amber-300 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          ≤16 chars · Wide/multi-unit glyphs ({metrics.utf16Units} UTF-16) may count double
                        </span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Within 16-char limit</span>
                      </span>
                    )}

                    {metrics.containsNormalSpace && (
                      <span className="text-[11px] font-mono text-rose-300">
                        · Contains normal space (disallowed in-game)
                      </span>
                    )}
                  </div>

                  <div className="text-base sm:text-lg font-medium text-[var(--text)] break-all select-all">
                    {metrics.styledText || (
                      <span className="text-xs text-[var(--muted)] italic">Empty name</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!metrics.styledText}
                  onClick={() => copyString(`nick-${style.id}`, metrics.styledText)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 self-end md:self-center cursor-pointer transition-colors ${
                    copiedId === `nick-${style.id}`
                      ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300'
                      : isOverChars
                      ? 'bg-rose-950/30 border border-rose-500/35 text-rose-200 hover:bg-rose-900/40'
                      : 'bg-[var(--surface)] hover:bg-[var(--primary)] border border-[var(--border)] text-[var(--text)] hover:text-white'
                  }`}
                >
                  {copiedId === `nick-${style.id}` ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isOverChars ? 'Copy Anyway (Over Limit)' : 'Copy Name'}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Verified Rename Card, Spacing & Unofficial Limit Rules */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Verified PUBG Mobile &amp; BGMI Naming &amp; Rename Card Rules
            </h3>
            <ul className="space-y-1 text-[var(--text-soft)] leading-relaxed list-disc pl-4">
              <li>
                <strong>16-Character Rule:</strong> {PUBG_NAME_RULES.unofficialLimitNote}
              </li>
              <li>
                <strong>Spacing Workaround:</strong> {PUBG_NAME_RULES.normalSpaceRule}
              </li>
              <li>
                <strong>Rename Card Cost &amp; Free Source:</strong> Rename Cards cost{' '}
                <strong>{PUBG_NAME_RULES.renameCardUcCost} UC</strong> in{' '}
                <strong>{PUBG_NAME_RULES.renameCardShopLocation}</strong>, and your first Rename
                Card is free from the <strong>{PUBG_NAME_RULES.firstRenameFreeSource}</strong>.
              </li>
              <li>
                <strong>Rate Limit:</strong> Name changes are rate-limited to{' '}
                <strong>{PUBG_NAME_RULES.rateLimitNote}</strong>.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
