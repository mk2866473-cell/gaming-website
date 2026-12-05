import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Heart,
  Filter,
  Type,
  Trash2,
  Shield
} from 'lucide-react';
import {
  LolNameStyle,
  LOL_NAME_STYLES,
  generateLolNames,
  GeneratedLolNameItem
} from '../../data/lolGeneratorsQuizData';

export default function LolNameGenerator() {
  const [selectedStyle, setSelectedStyle] = useState<LolNameStyle>('dark');
  const [customKeyword, setCustomKeyword] = useState<string>('');
  const [lengthFeel, setLengthFeel] = useState<'any' | 'short' | 'long'>('any');
  const [batchCount, setBatchCount] = useState<number>(12);

  const [generatedNames, setGeneratedNames] = useState<GeneratedLolNameItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const handleGenerate = () => {
    const list = generateLolNames({
      style: selectedStyle,
      keyword: customKeyword,
      lengthFeel,
      count: batchCount
    });
    setGeneratedNames(list);
  };

  useEffect(() => {
    handleGenerate();
  }, [selectedStyle, lengthFeel, batchCount]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedName(text);
    setTimeout(() => setCopiedName(null), 1800);
  };

  const toggleFavorite = (name: string) => {
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const clearFavorites = () => {
    setFavorites([]);
  };

  return (
    <div className="space-y-8">
      {/* Configuration & Filter Panel */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
        <div className="mb-6 pb-4 border-b border-[var(--border)]">
          <h2 className="text-xl font-bold text-[var(--text)] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Summoner & Riot ID Name Generator
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Generate creative name concepts across six distinct thematic styles with optional keyword blending and plain character counts.
          </p>
        </div>

        {/* Style Selector Tabs */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
            Thematic Style
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {LOL_NAME_STYLES.map((style) => {
              const active = selectedStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedStyle(style.id)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] border border-[var(--border)]'
                  }`}
                >
                  <span>{style.label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2 italic">
            {LOL_NAME_STYLES.find((s) => s.id === selectedStyle)?.description}
          </p>
        </div>

        {/* Keyword & Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[var(--border)]">
          {/* Custom Keyword */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
              Include Keyword (Optional)
            </label>
            <div className="relative">
              <input
                type="text"
                value={customKeyword}
                onChange={(e) => setCustomKeyword(e.target.value)}
                placeholder="e.g., Wolf, Zen, Shadow"
                maxLength={16}
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text)] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Preferred Length Feel (User aesthetic choice only, no game rule) */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
              Preferred Length Feel
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'any', label: 'Any' },
                { id: 'short', label: 'Short' },
                { id: 'long', label: 'Long' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLengthFeel(opt.id as 'any' | 'short' | 'long')}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    lengthFeel === opt.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] border border-[var(--border)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Batch Size */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
              Ideas Per Roll
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[8, 12, 16].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setBatchCount(count)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    batchCount === count
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] border border-[var(--border)]'
                  }`}
                >
                  {count} Names
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <div className="mt-6 pt-4 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg hover:shadow-indigo-500/25 transition-all text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Generate Fresh Batch
          </button>
        </div>
      </div>

      {/* Generated Names Grid */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border)]">
          <div>
            <h3 className="text-lg font-bold text-[var(--text)]">
              Generated Name Ideas ({generatedNames.length})
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Click any card to copy instantly to clipboard. Character counts reflect exact string length.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text)] border border-[var(--border)] transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
            Reroll
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {generatedNames.map((item, idx) => {
            const isFav = favorites.includes(item.name);
            const isCopied = copiedName === item.name;

            return (
              <div
                key={`${item.name}-${idx}`}
                className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-indigo-500/50 transition-all flex flex-col justify-between group"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-base font-black text-white group-hover:text-indigo-300 transition-colors break-all">
                    {item.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.name)}
                    className="p-1 rounded text-[var(--text-secondary)] hover:text-rose-400 transition-colors"
                    title={isFav ? 'Remove from favorites' : 'Save to favorites'}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isFav ? 'text-rose-500 fill-rose-500' : 'text-slate-500 hover:text-rose-400'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                  <span className="text-[11px] font-mono text-[var(--text-secondary)] font-medium">
                    {item.characterCount} chars
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(item.name)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--card)] hover:bg-slate-700 text-[var(--text)] transition-colors"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 text-[11px]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                        <span className="text-[11px]">Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Saved Favorites Section */}
      {favorites.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border)]">
            <h4 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              Saved Favorites ({favorites.length})
            </h4>
            <button
              type="button"
              onClick={clearFavorites}
              className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <div
                key={fav}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface)] border border-[var(--border)] text-white"
              >
                <span>{fav}</span>
                <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                  ({fav.length} chars)
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(fav)}
                  className="p-1 rounded text-[var(--text-secondary)] hover:text-white"
                  title="Copy"
                >
                  {copiedName === fav ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(fav)}
                  className="text-slate-500 hover:text-rose-400 text-xs ml-1"
                  title="Remove"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Creative Guidelines Card */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
        <h4 className="text-base font-bold text-[var(--text)] mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-400" />
          Name Generator Principles & Formatting
        </h4>
        <ul className="text-sm text-[var(--text-secondary)] space-y-2 leading-relaxed list-disc list-inside">
          <li>
            <strong className="text-[var(--text)]">Generic Original Themes:</strong> Generates creative handles derived from mythic vocabulary, fantasy lore, esports naming conventions, and humorous community tropes.
          </li>
          <li>
            <strong className="text-[var(--text)]">Plain Character Counts:</strong> Displays exact string length alongside every option to help evaluate handle brevity and aesthetics.
          </li>
          <li>
            <strong className="text-[var(--text)]">Flexible Keyword Blending:</strong> Optional keywords seamlessly blend into prefixes, suffixes, or roots to create personalized identity concepts.
          </li>
        </ul>
      </div>
    </div>
  );
}
