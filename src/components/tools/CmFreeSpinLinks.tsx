/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Gift, ExternalLink, Info, CheckCircle2, ShieldAlert } from 'lucide-react';

interface OfficialChannel {
  id: string;
  platform: string;
  handle: string;
  cadence: string;
  url: string;
}

const OFFICIAL_CHANNELS: OfficialChannel[] = [
  {
    id: 'fb',
    platform: 'Official Coin Master Facebook',
    handle: '@coinmaster',
    cadence: 'Daily spin & coin reward posts',
    url: 'https://www.facebook.com/coinmaster/',
  },
  {
    id: 'ig',
    platform: 'Official Coin Master Instagram',
    handle: '@coinmasterofficial',
    cadence: 'Daily Stories & bio reward links',
    url: 'https://www.instagram.com/coinmasterofficial/',
  },
  {
    id: 'x',
    platform: 'Official Coin Master on X (Twitter)',
    handle: '@CoinMasterGame',
    cadence: 'Regular spin link drops & event alerts',
    url: 'https://x.com/CoinMasterGame',
  },
  {
    id: 'support',
    platform: 'Moon Active Coin Master Help Center',
    handle: 'support.coinmaster.com',
    cadence: 'Official reward eligibility & troubleshooting',
    url: 'https://support.coinmaster.com/',
  },
  {
    id: 'ingame',
    platform: 'In-Game Daily Calendar & Friend Gifts',
    handle: 'Coin Master App Menu',
    cadence: 'Daily login bonus, card sets & friend spins',
    url: '',
  },
];

export default function CmFreeSpinLinks() {
  const [checkedChannels, setCheckedChannels] = useState<string[]>([]);

  const toggleChecked = (id: string) => {
    setCheckedChannels((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-zinc-900 border border-amber-500/30 rounded-xl p-6 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Gift className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Coin Master Free Spins Guide
              </h2>
              <p className="text-xs text-zinc-400">
                Official Moon Active channels &amp; daily claim checklist — no live third-party links hosted here.
              </p>
            </div>
          </div>

          <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg px-4 py-2 text-right shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Sources Checked
            </div>
            <div className="text-lg font-black text-amber-400 font-mono tabular-nums">
              {checkedChannels.length} / {OFFICIAL_CHANNELS.length}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-amber-500/5 border border-amber-500/30 rounded-xl flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs text-amber-100/80 leading-relaxed">
          <div className="font-bold text-amber-300">
            How Official Coin Master Reward Links Work
          </div>
          <p>
            Moon Active publishes temporary reward links (typically 25–100 spins or coin bonuses) directly on Coin Master&apos;s official social channels. Links expire in roughly 48–72 hours and can only be claimed once per account. We do not fabricate or scrape unverified link URLs here — use the official channels below to claim safely.
          </p>
        </div>
      </div>

      <div className="bg-[#090d16] border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-950 border-b border-zinc-800">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                  Official Source
                </th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                  Where to Look
                </th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest text-right">
                  Check-In
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {OFFICIAL_CHANNELS.map((channel) => {
                const isChecked = checkedChannels.includes(channel.id);

                return (
                  <tr key={channel.id} className="group hover:bg-zinc-800/20 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-white">{channel.platform}</span>
                        <span className="text-xs text-zinc-400 font-mono mt-0.5">
                          {channel.handle}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-xs text-zinc-300">
                      {channel.cadence}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="inline-flex items-center justify-end gap-3">
                        <label className="inline-flex items-center gap-1.5 text-xs text-zinc-400 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleChecked(channel.id)}
                            className="w-4 h-4 accent-amber-500"
                          />
                          <span>{isChecked ? 'Checked' : 'Mark Checked'}</span>
                        </label>

                        {channel.url ? (
                          <a
                            href={channel.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all border bg-amber-500/10 hover:bg-amber-500 border-amber-500/30 hover:border-amber-400 text-amber-300 hover:text-zinc-950"
                          >
                            <span>Visit Official</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-zinc-800 bg-zinc-900 text-zinc-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>In-Game Only</span>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-blue-300 mb-1">Account Safety Reminder</h4>
          <p className="text-[11px] text-blue-200/70 leading-relaxed">
            Genuine Coin Master reward links never ask for your Facebook login, email password, or human verification surveys. Always open links on the mobile device where Coin Master is installed.
          </p>
        </div>
      </div>
    </div>
  );
}
