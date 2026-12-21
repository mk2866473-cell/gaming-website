/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Gift, ExternalLink, ShieldCheck, Info, CheckCircle2 } from 'lucide-react';

interface OfficialDiceSource {
  id: string;
  title: string;
  detail: string;
  cadence: string;
  url: string;
}

const OFFICIAL_SOURCES: OfficialDiceSource[] = [
  {
    id: 'fb',
    title: 'Official Monopoly GO! Facebook',
    detail: 'Official Scopely reward link posts (mply.io)',
    cadence: 'Daily posts · typically 25–30 dice rolls',
    url: 'https://www.facebook.com/monopolygogame/',
  },
  {
    id: 'ig',
    title: 'Official Monopoly GO! Instagram',
    detail: '@monopolygo Stories & bio reward drops',
    cadence: 'Regular Stories · expires in ~48–72 hours',
    url: 'https://www.instagram.com/monopolygo/',
  },
  {
    id: 'x',
    title: 'Official Monopoly GO! on X (Twitter)',
    detail: '@MonopolyGO announcements & gift links',
    cadence: 'Event announcements & occasional dice links',
    url: 'https://x.com/MonopolyGO',
  },
  {
    id: 'support',
    title: 'Scopely Official Support & Link FAQ',
    detail: 'support.scopely.com — link redemption troubleshooting',
    cadence: 'Requires Net Worth Level 15 to redeem links',
    url: 'https://support.scopely.com/',
  },
  {
    id: 'ingame',
    title: 'In-Game Free Shop Gift & Daily Treats',
    detail: 'Store top tab (8-hour timer) & Quick Wins',
    cadence: 'Consistent daily dice, cash & sticker packs',
    url: '',
  },
];

export default function MogoFreeDiceLinksTool() {
  const [checkedSourceIds, setCheckedSourceIds] = useState<string[]>([]);

  const toggleChecked = (id: string) => {
    setCheckedSourceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-red-900/20 to-zinc-900 border border-red-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Official Source Directory &amp; Guide
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Gift className="w-6 h-6 text-red-400" />
              Monopoly GO Free Dice Links Guide
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Official reward links are published directly by Scopely on their verified channels. Use this guide and daily check-in list to find legitimate links safely — no invented or expired links are listed here.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right shrink-0">
            <div>
              <div className="text-xs text-zinc-400">Sources Checked</div>
              <div className="text-2xl font-black text-amber-400 font-mono tabular-nums">
                {checkedSourceIds.length} / {OFFICIAL_SOURCES.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Honest Guide Notice */}
      <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-3 text-xs text-amber-200">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <div className="font-bold text-amber-300">Where to Find Official Free Dice Links</div>
          <p>
            Scopely posts official <span className="font-mono text-amber-100">mply.io</span> reward links (usually 25–30 dice, valid for ~48–72 hours once per account after reaching Net Worth Level 15) on their official social accounts. Avoid third-party sites promising 1,000+ dice or asking for account logins.
          </p>
        </div>
      </div>

      {/* Official Sources Checklist */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          Official Reward Channels &amp; Daily Check-In
        </h3>

        <div className="space-y-3">
          {OFFICIAL_SOURCES.map((source) => {
            const isChecked = checkedSourceIds.includes(source.id);

            return (
              <div
                key={source.id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                  isChecked
                    ? 'bg-zinc-950/40 border-zinc-800/80 opacity-75'
                    : 'bg-zinc-950/80 border-red-500/40 shadow-md shadow-red-950/10'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-bold text-white">{source.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 font-semibold">
                      OFFICIAL SOURCE
                    </span>
                  </div>
                  <div className="text-xs text-zinc-300">{source.detail}</div>
                  <div className="text-[11px] text-zinc-400 font-mono">{source.cadence}</div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end shrink-0">
                  <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleChecked(source.id)}
                      className="w-4 h-4 accent-red-500"
                    />
                    <span>{isChecked ? 'Checked' : 'Mark Checked'}</span>
                  </label>

                  {source.url ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (!isChecked) toggleChecked(source.id);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                        isChecked
                          ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          : 'bg-red-500 hover:bg-red-600 text-white shadow-md shadow-red-950/20'
                      }`}
                    >
                      <span>Open Official Page</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 border border-zinc-800 text-zinc-400 inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>In-Game Menu</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
