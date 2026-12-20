/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, AtSign, Check, Copy, Heart, RefreshCw, Shield } from 'lucide-react';
import {
  EAFC_NAME_STYLES,
  EafcNameStyleId,
  GeneratedEafcNameItem,
  generateEafcNames,
} from '../../data/eafcCommunityToolsData';

export default function EafcNameGenerator() {
  const [selectedStyle, setSelectedStyle] = useState<EafcNameStyleId>('classic-fc');
  const [keyword, setKeyword] = useState<string>('');
  const [batchCount, setBatchCount] = useState<number>(12);

  const [clubNames, setClubNames] = useState<GeneratedEafcNameItem[]>([]);
  const [gamertags, setGamertags] = useState<GeneratedEafcNameItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const runClubGeneration = () => {
    setClubNames((prev) =>
      generateEafcNames({
        style: selectedStyle,
        mode: 'club',
        keyword,
        count: batchCount,
        previousBatch: prev.map((item) => item.name),
      })
    );
  };

  const runGamertagGeneration = () => {
    setGamertags((prev) =>
      generateEafcNames({
        style: selectedStyle,
        mode: 'gamertag',
        keyword,
        count: batchCount,
        previousBatch: prev.map((item) => item.name),
      })
    );
  };

  const runAllGenerations = () => {
    runClubGeneration();
    runGamertagGeneration();
  };

  useEffect(() => {
    runClubGeneration();
    runGamertagGeneration();
  }, [selectedStyle, batchCount]);

  const handleCopy = async (value: string) => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setCopyError(null);

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);
      copyTimerRef.current = window.setTimeout(() => setCopiedValue(null), 1600);
    } catch {
      setCopiedValue(null);
      setCopyError(`Could not copy "${value}" automatically. Your browser blocked clipboard access — please select and copy the text manually.`);
      copyTimerRef.current = window.setTimeout(() => setCopyError(null), 4000);
    }
  };

  const toggleFavorite = (e: React.MouseEvent, value: string) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const activeStyleMeta = EAFC_NAME_STYLES.find((s) => s.id === selectedStyle);

  const renderBatchGrid = (
    items: GeneratedEafcNameItem[],
    title: string,
    rerollFn: () => void,
    rerollLabel: string,
    icon: React.ReactNode
  ) => (
    <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            {icon}
            <span>{activeStyleMeta?.label} Style · Click any card to copy</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[var(--text)]">{title}</h3>
        </div>

        <button
          type="button"
          onClick={rerollFn}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 self-start sm:self-center transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{rerollLabel}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {items.map((item) => {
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
              className="bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors"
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
                  className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-[rgba(139,92,246,0.15)] border-[var(--primary)] text-[var(--primary-light)]'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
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
                  className="px-2.5 py-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] flex items-center gap-1 transition-colors cursor-pointer"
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

      <p className="text-[11px] text-[var(--muted)]">
        Character counts reflect plain string length only; no claim is made about official in-game name-length limits.
      </p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header & Style Controls */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
              <AtSign className="w-4 h-4 shrink-0" />
              <span>5 Styles · FUT Club Names &amp; Player Gamertags · Plain Char Counts</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              EA FC Club Name &amp; Gamertag Generator
            </h2>
          </div>

          <button
            type="button"
            onClick={runAllGenerations}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white flex items-center gap-1.5 self-start sm:self-center transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Re-Roll All Names</span>
          </button>
        </div>

        {/* 5 Style Categories */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-[var(--text-soft)] block">
            Style Preset
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {EAFC_NAME_STYLES.map((style) => {
              const active = selectedStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedStyle(style.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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

        {/* Optional Keyword & Batch Size */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]">
          <div>
            <label
              htmlFor="eafc-name-keyword"
              className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
            >
              Optional Word to Blend (City, Crew, Handle)
            </label>
            <div className="flex gap-2">
              <input
                id="eafc-name-keyword"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    runAllGenerations();
                  }
                }}
                placeholder="e.g. Harbor, Midnight, North"
                className="flex-1 px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
              />
              <button
                type="button"
                onClick={runAllGenerations}
                className="px-3 py-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] transition-colors cursor-pointer shrink-0"
              >
                Blend
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-soft)] mb-1.5">
              Names Per Batch
            </span>
            <div className="flex gap-1.5">
              {[8, 12, 16].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setBatchCount(cnt)}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold font-mono tabular-nums transition-colors cursor-pointer ${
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

        {copyError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{copyError}</span>
            </div>
            <button
              type="button"
              onClick={() => setCopyError(null)}
              className="text-[11px] font-semibold text-rose-300 hover:underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* (1) FUT Club Names */}
      {renderBatchGrid(
        clubNames,
        'FUT Club Names',
        runClubGeneration,
        'Re-Roll Club Names',
        <Shield className="w-4 h-4 shrink-0" />
      )}

      {/* (2) Player Nicknames / Gamertags */}
      {renderBatchGrid(
        gamertags,
        'Player Nicknames & Gamertags',
        runGamertagGeneration,
        'Re-Roll Gamertags',
        <AtSign className="w-4 h-4 shrink-0" />
      )}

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
              className="text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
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
                className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text)] flex items-center gap-2 transition-colors cursor-pointer"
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
