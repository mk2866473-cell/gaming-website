/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AtSign, Check, Copy, Heart, RefreshCw, Shield } from 'lucide-react';
import {
  COD_NAME_STYLES,
  CodNameStyleId,
  GeneratedCodClanTagItem,
  GeneratedCodNameItem,
  generateCodClanTags,
  generateCodNames,
} from '../../data/codCommunityToolsData';

export default function CodNameGenerator() {
  const [selectedStyle, setSelectedStyle] = useState<CodNameStyleId>('military');
  const [keyword, setKeyword] = useState<string>('');
  const [batchCount, setBatchCount] = useState<number>(12);

  const [generatedNames, setGeneratedNames] = useState<GeneratedCodNameItem[]>([]);
  const [generatedTags, setGeneratedTags] = useState<GeneratedCodClanTagItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  const runNameGeneration = () => {
    setGeneratedNames((prev) =>
      generateCodNames({
        style: selectedStyle,
        keyword,
        count: batchCount,
        previousBatch: prev.map((item) => item.name),
      })
    );
  };

  const runClanTagGeneration = () => {
    setGeneratedTags((prev) =>
      generateCodClanTags({
        style: selectedStyle,
        keyword,
        count: 8,
        previousBatch: prev.map((item) => item.tag),
      })
    );
  };

  const runAllGenerations = () => {
    runNameGeneration();
    runClanTagGeneration();
  };

  useEffect(() => {
    runNameGeneration();
    runClanTagGeneration();
  }, [selectedStyle, batchCount]);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);
      window.setTimeout(() => setCopiedValue(null), 1600);
    } catch {
      setCopiedValue(value);
      window.setTimeout(() => setCopiedValue(null), 1600);
    }
  };

  const toggleFavorite = (e: React.MouseEvent, value: string) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const activeStyleMeta = COD_NAME_STYLES.find((s) => s.id === selectedStyle);

  return (
    <div className="space-y-6">
      {/* Header & Style Controls */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
              <AtSign className="w-4 h-4 shrink-0" />
              <span>5 Word-Bank Styles · Plain Character Counts · 2–5 Char Clan Tags</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Call of Duty Name &amp; Clan Tag Generator
            </h2>
          </div>

          <button
            type="button"
            onClick={runAllGenerations}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white flex items-center gap-1.5 self-start sm:self-center transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Generate New Batch</span>
          </button>
        </div>

        {/* 5 Style Categories */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-[var(--text-soft)] block">
            Style Category
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {COD_NAME_STYLES.map((style) => {
              const active = selectedStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedStyle(style.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] text-[var(--text-soft)] hover:text-[var(--text)] border border-[var(--border)]'
                  }`}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
          {activeStyleMeta && (
            <p className="text-xs text-[var(--muted)]">{activeStyleMeta.description}</p>
          )}
        </div>

        {/* Optional Keyword & Batch Count */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]">
          <div>
            <label
              htmlFor="cod-name-keyword"
              className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
            >
              Optional Keyword to Blend
            </label>
            <div className="flex gap-2">
              <input
                id="cod-name-keyword"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    runAllGenerations();
                  }
                }}
                placeholder="e.g. Bravo, Night, Raid"
                className="flex-1 px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
              />
              <button
                type="button"
                onClick={runAllGenerations}
                className="px-3 py-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] transition-colors shrink-0"
              >
                Blend
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-soft)] mb-1.5">
              Name Batch Size
            </span>
            <div className="flex gap-1.5">
              {[8, 12, 16].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setBatchCount(cnt)}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold font-mono tabular-nums transition-colors ${
                    batchCount === cnt
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] text-[var(--text-soft)] hover:text-[var(--text)] border border-[var(--border)]'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Generated Display Names Grid */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Generated Gamertag Ideas
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Plain character count shown per tag
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {generatedNames.map((item) => {
            const isSaved = favorites.includes(item.name);
            const isCopied = copiedValue === item.name;
            return (
              <div
                key={item.name}
                role="button"
                tabIndex={0}
                onClick={() => handleCopy(item.name)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCopy(item.name);
                  }
                }}
                className="bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)] truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[var(--muted)] mt-0.5">
                    {item.charCount} chars
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(e, item.name)}
                    aria-label={`Save ${item.name}`}
                    className={`p-2 rounded-lg border transition-colors ${
                      isSaved
                        ? 'bg-[rgba(139,92,246,0.15)] border-[var(--primary)] text-[var(--primary-light)]'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(item.name);
                    }}
                    aria-label={`Copy ${item.name}`}
                    className="px-2.5 py-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] flex items-center gap-1 transition-colors"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Clan Tag Generator (2–5 characters) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
              <Shield className="w-4 h-4 shrink-0" />
              <span>Clan Tag Generator · 2–5 Characters · {activeStyleMeta?.label} Style</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text)]">
              2–5 Character Clan Tags
            </h3>
          </div>

          <button
            type="button"
            onClick={runClanTagGeneration}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 self-start sm:self-center transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reroll Clan Tags</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {generatedTags.map((item) => {
            const isCopied = copiedValue === item.tag;
            return (
              <button
                key={item.tag}
                type="button"
                onClick={() => handleCopy(item.tag)}
                className="p-3.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-between gap-2 transition-colors text-left"
              >
                <div className="min-w-0">
                  <div className="text-sm font-extrabold font-mono text-[var(--text)] tracking-wider">
                    [{item.tag}]
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[var(--muted)] mt-0.5">
                    {item.charCount} chars
                  </div>
                </div>
                {isCopied ? (
                  <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-[var(--muted)]">
          Character lengths shown are plain string counts for formatting convenience; no claim is made about official in-game name-length limits.
        </p>
      </div>

      {/* Saved Favorites */}
      {favorites.length > 0 && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-soft)]">
              Saved Names ({favorites.length})
            </span>
            <button
              type="button"
              onClick={() => setFavorites([])}
              className="text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              Clear All
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <button
                key={fav}
                type="button"
                onClick={() => handleCopy(fav)}
                className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text)] flex items-center gap-2 transition-colors"
              >
                <span>{fav}</span>
                <span className="text-[var(--muted)]">{fav.length} chars</span>
                <Copy className="w-3 h-3 text-[var(--accent)]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
