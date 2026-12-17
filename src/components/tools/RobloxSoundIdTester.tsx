/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Disc3,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  Code,
  ShieldCheck,
  Info,
  ExternalLink,
  History,
  Volume2,
  FileCode,
  AlertTriangle,
} from 'lucide-react';

interface SoundPreset {
  name: string;
  id: string;
  category: string;
}

const SOUND_PRESETS: SoundPreset[] = [
  { name: 'Classic Oof Sound', id: '12222216', category: 'Classic' },
  { name: 'Roblox Death Sound', id: '906424072', category: 'Effects' },
  { name: 'Explosion Boom', id: '138084188', category: 'Combat' },
  { name: 'Weapon Reload', id: '232127976', category: 'Weapons' },
  { name: 'Success / Victory Chime', id: '286522874', category: 'UI' },
  { name: 'Sci-Fi Laser Blast', id: '459065739', category: 'Sci-Fi' },
  { name: 'Coin Pickup Ring', id: '142608244', category: 'Arcade' },
  { name: 'Jump Sound Effect', id: '26915869', category: 'Movement' },
];

interface RecentItem {
  id: string;
  rawInput: string;
  numericId: string;
  time: string;
}

export default function RobloxSoundIdTester() {
  const [inputVal, setInputVal] = useState<string>('1837635620');
  const [recentList, setRecentList] = useState<RecentItem[]>([
    { id: 'rec-1', rawInput: '1837635620', numericId: '1837635620', time: '12:00 PM' }
  ]);
  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Extract numeric ID strictly from Roblox URL, rbxassetid:// prefix, or standalone positive digits
  const extractedId = useMemo(() => {
    const trimmed = inputVal.trim();
    if (!trimmed) return '';

    // Match rbxassetid://12345
    const rbxMatch = trimmed.match(/^rbxassetid:\/\/([1-9]\d*)$/i);
    if (rbxMatch) return rbxMatch[1];

    // Match Roblox library / catalog / store asset / asset?id= URLs
    const urlMatch =
      trimmed.match(/^(?:https?:\/\/)?(?:[a-z0-9-]+\.)?roblox\.com\/(?:library|catalog|store\/asset|marketplace\/asset)\/([1-9]\d*)(?:[\/?#].*)?$/i) ||
      trimmed.match(/^(?:https?:\/\/)?(?:[a-z0-9-]+\.)?roblox\.com\/asset\/?\?(?:[^#]*&)?id=([1-9]\d*)(?:&.*)?$/i);
    if (urlMatch) return urlMatch[1];

    // Match standalone positive numeric ID only
    const digitsMatch = trimmed.match(/^([1-9]\d*)$/);
    if (digitsMatch) return digitsMatch[1];

    return '';
  }, [inputVal]);

  const isValidFormat = Boolean(extractedId && /^[1-9]\d*$/.test(extractedId));

  // Formats
  const formatRbxAsset = isValidFormat ? `rbxassetid://${extractedId}` : '';
  const formatLibraryUrl = isValidFormat ? `https://www.roblox.com/library/${extractedId}` : '';
  const formatLuaSnippet = isValidFormat
    ? `local sound = Instance.new("Sound")\nsound.SoundId = "rbxassetid://${extractedId}"\nsound.Volume = 1\nsound.Parent = workspace\nsound:Play()`
    : '';

  // Handle preset selection
  const handleSelectPreset = (preset: SoundPreset) => {
    setInputVal(preset.id);
    addToRecent(preset.id, preset.id);
  };

  // Add to recent session list
  const addToRecent = (raw: string, numId: string) => {
    if (!numId || !/^[1-9]\d*$/.test(numId)) return;
    setRecentList((prev) => {
      if (prev.some((item) => item.numericId === numId)) return prev;
      const newItem: RecentItem = {
        id: Date.now().toString() + Math.random(),
        rawInput: raw,
        numericId: numId,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      return [newItem, ...prev].slice(0, 15);
    });
  };

  // Trigger add on valid format change
  React.useEffect(() => {
    if (isValidFormat) {
      addToRecent(inputVal, extractedId);
    }
  }, [extractedId, isValidFormat]);

  // Copy helper
  const handleCopy = (text: string, typeKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(typeKey);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleReset = () => {
    setInputVal('1837635620');
    setRecentList([]);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 py-2 px-2 sm:px-4 text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Disc3 className="w-3.5 h-3.5" />
              Roblox Studio Audio Tool
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3" />
              ID Formatter & Lua Snippet
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Roblox Sound ID Audio Tester & Studio Formatter
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Paste Roblox audio IDs, rbxassetid:// links, or full library URLs to generate ready-to-copy Studio assets and Lua scripts.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 transition"
            title="Reset tool"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Honest Permissions Notice */}
      <div className="rounded-xl border border-blue-500/30 bg-blue-950/30 p-4 sm:p-5 flex items-start gap-3.5 text-slate-300 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <p className="font-semibold text-blue-300 text-sm sm:text-base">
            Browser Audio Playback Limitation Notice
          </p>
          <p className="text-slate-300 leading-relaxed">
            Due to Roblox copyright protection, CORS security policies, and creator privacy permissions, <strong>most Roblox sound assets cannot be played directly inside web browsers</strong>. Furthermore, private sounds only play inside games owned by their creator.
          </p>
          <p className="text-slate-400 leading-relaxed">
            This tool checks asset ID/URL format only (it does not verify whether an asset exists or is playable on Roblox), extracts numeric IDs, and formats them for immediate use in <strong>Roblox Studio</strong> scripts. We do not use fake audio players that fail to load.
          </p>
        </div>
      </div>

      {/* Main Grid: Input & Presets (Left) & Output Formats (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Input & Sound Presets (5 cols) */}
        <div className="lg:col-span-5 space-y-5 bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <Volume2 className="w-4 h-4 text-purple-400" />
            Paste Asset URL or ID
          </h2>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">
              Roblox Audio ID / URL / rbxassetid://
            </label>
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className={`w-full bg-slate-950 border rounded-xl px-3.5 py-3 text-white font-mono text-sm focus:outline-none focus:ring-2 ${
                isValidFormat ? 'border-slate-700 focus:ring-purple-500' : 'border-rose-500 focus:ring-rose-500'
              }`}
              placeholder="e.g. 1837635620 or rbxassetid://1837635620"
            />
            {!isValidFormat && inputVal.trim().length > 0 && (
              <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5 pt-1">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                Unrecognized input format (&quot;{inputVal}&quot;). Enter a numeric ID, an rbxassetid:// string, or a Roblox library URL.
              </p>
            )}
          </div>

          {/* Quick Sound Presets */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Popular Roblox Sound Presets</span>
              <span className="text-[10px] text-slate-500 font-mono">Click to test</span>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {SOUND_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`text-left p-2.5 rounded-xl border text-xs transition ${
                    extractedId === preset.id
                      ? 'bg-purple-950/70 border-purple-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                  }`}
                >
                  <div className="font-semibold truncate">{preset.name}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    {preset.category} • ID: {preset.id}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Generated Formats & Lua Snippet (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Output Card */}
          <div className="bg-slate-900/90 rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xl space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-emerald-400" />
                  Studio-Ready Output Formats
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Extracted Numeric ID: <strong className="text-white font-mono">{isValidFormat ? extractedId : '—'}</strong>
                </p>
              </div>

              {isValidFormat && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/25">
                  Format OK — existence not verified
                </span>
              )}
            </div>

            {isValidFormat ? (
              <div className="space-y-4">
                {/* 1. rbxassetid:// format */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-300">Roblox Sound Property Format (rbxassetid://)</label>
                    <button
                      type="button"
                      onClick={() => handleCopy(formatRbxAsset, 'rbx')}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-medium transition flex items-center gap-1.5"
                    >
                      {copiedType === 'rbx' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs sm:text-sm text-emerald-300 select-all">
                    {formatRbxAsset}
                  </div>
                </div>

                {/* 2. Library URL */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-300">Roblox Library Web URL</label>
                    <div className="flex items-center gap-2">
                      <a
                        href={formatLibraryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 text-xs font-medium transition flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(formatLibraryUrl, 'url')}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-medium transition flex items-center gap-1.5"
                      >
                        {copiedType === 'url' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400 font-bold">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs sm:text-sm text-blue-300 select-all truncate">
                    {formatLibraryUrl}
                  </div>
                </div>

                {/* 3. Lua Snippet */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <Code className="w-3.5 h-3.5 text-cyan-400" />
                      Roblox Studio Lua Script Snippet
                    </label>
                    <button
                      type="button"
                      onClick={() => handleCopy(formatLuaSnippet, 'lua')}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-medium transition flex items-center gap-1.5"
                    >
                      {copiedType === 'lua' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Snippet</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs text-cyan-200 overflow-x-auto select-all leading-relaxed">
                    {formatLuaSnippet}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm font-semibold text-rose-400">Invalid or unparseable input format</p>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  Please enter a numeric Roblox asset ID (e.g. <code className="text-white font-mono">1837635620</code>), an <code className="text-white font-mono">rbxassetid://1837635620</code> string, or a full Roblox library URL.
                </p>
              </div>
            )}
          </div>

          {/* Recent Session IDs */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <History className="w-4 h-4 text-cyan-400" />
                Recent Session IDs (Session History)
              </h3>
              <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                {recentList.length} items
              </span>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {recentList.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-slate-500 text-[10px]">{item.time}</span>
                    <span className="font-bold text-white">ID: {item.numericId}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(`rbxassetid://${item.numericId}`, `rec-${item.numericId}`)}
                    className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs transition"
                  >
                    {copiedType === `rec-${item.numericId}` ? 'Copied!' : 'Copy rbxassetid'}
                  </button>
                </div>
              ))}
              {recentList.length === 0 && (
                <p className="text-xs text-slate-500 italic text-center py-4">
                  No recent audio IDs tested in this session.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
