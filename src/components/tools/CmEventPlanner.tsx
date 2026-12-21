/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, Zap, Target, Trophy, Gift, PawPrint, Info } from 'lucide-react';

interface EventGuideItem {
  id: number;
  name: string;
  type: string;
  boost: string;
  tip: string;
  color: string;
  theme: string;
}

const EVENT_GUIDES: EventGuideItem[] = [
  {
    id: 1,
    name: 'Village Mania',
    type: 'Build Discount',
    boost: 'Typically 20%–65% Build Discount',
    tip: 'Save coins until Village Mania activates in-game, then finish an entire village in one session.',
    color: 'text-emerald-400',
    theme: 'from-emerald-950/20 to-emerald-900/10',
  },
  {
    id: 2,
    name: 'Raid Madness',
    type: 'Raid Bonus',
    boost: 'Bonus Raid Event Points / Loot',
    tip: 'Pair with Foxy active and higher bet multipliers when your event bar rewards raids heavily.',
    color: 'text-amber-400',
    theme: 'from-amber-950/20 to-amber-900/10',
  },
  {
    id: 3,
    name: 'Attack Madness',
    type: 'Attack Bonus',
    boost: 'Bonus Attack Event Points / Loot',
    tip: 'Activate Tiger before rolling so successful attacks earn extra coins alongside event points.',
    color: 'text-rose-400',
    theme: 'from-rose-950/20 to-rose-900/10',
  },
  {
    id: 4,
    name: 'Set Blast',
    type: 'Card Collection',
    boost: 'Typically +30% to +100% Set Bonus',
    tip: 'Wait to claim your final missing card in high-tier sets until Set Blast appears on your screen.',
    color: 'text-sky-400',
    theme: 'from-sky-950/20 to-sky-900/10',
  },
  {
    id: 5,
    name: 'Viking Quest',
    type: 'Coin Mini-Game',
    boost: 'Spins & Gold Card Milestones',
    tip: 'Requires large coin reserves rather than spins; useful when you want guaranteed Gold/Joker cards.',
    color: 'text-purple-400',
    theme: 'from-purple-950/20 to-purple-900/10',
  },
  {
    id: 6,
    name: 'Gold Card Trade',
    type: 'Limited Trading',
    boost: '2 Featured Gold Cards Tradable',
    tip: 'Hold duplicate gold cards for these short windows to trade for sets you could not otherwise finish.',
    color: 'text-yellow-400',
    theme: 'from-yellow-950/20 to-yellow-900/10',
  },
];

export default function CmEventPlanner() {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-zinc-900 border border-amber-500/30 rounded-xl p-6 shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <Clock className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Coin Master Event Planner &amp; Strategy Guide
            </h2>
            <p className="text-xs text-zinc-400">
              Synchronize your spins and coin spending with active in-game events to maximize returns.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2.5 text-xs text-zinc-300 bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          Coin Master events do not follow a fixed public global clock — Moon Active rotates flash boosts and main events dynamically by player tier, village level, and region. Check your in-game event banners for your live timer; no simulated countdown is displayed here.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {EVENT_GUIDES.map((event) => (
          <div
            key={event.id}
            className={`bg-gradient-to-br ${event.theme} border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between hover:border-zinc-700 transition-all shadow-xl`}
          >
            <div className="space-y-1 mb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                  {event.type}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300 font-medium">
                  Rotating Event
                </span>
              </div>
              <h3 className="text-lg font-black text-white">{event.name}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed pt-1">{event.tip}</p>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-800 shadow-inner">
                <div className="flex items-center gap-2 mb-1">
                  <Zap className={`w-3.5 h-3.5 ${event.color}`} />
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">
                    Typical Effect
                  </span>
                </div>
                <div className={`text-sm font-black ${event.color}`}>{event.boost}</div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/50">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">
                  Schedule
                </span>
                <span className="text-zinc-300 font-semibold text-xs">
                  Varies — check in-game
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#090d16] border border-zinc-800 rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-zinc-800">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-black text-white uppercase tracking-widest">
            Optimal Spinning Strategy
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              title: 'Betting Strategy',
              desc: 'Hold high multipliers (x10+) for overlapping Raid/Attack event milestones with solid spin reserves.',
              icon: Target,
            },
            {
              title: 'Coin Management',
              desc: 'Save coins and build a full village in one sitting during Village Mania to save 20%–65%.',
              icon: Zap,
            },
            {
              title: 'Pet Synergy',
              desc: 'Activate Foxy during Raid events and Tiger during Attack Madness windows.',
              icon: PawPrint,
            },
            {
              title: 'Gold Cards',
              desc: 'Keep duplicate Gold Cards until a matching Gold Trade window opens in-game.',
              icon: Gift,
            },
          ].map((tip, i) => (
            <div
              key={i}
              className="flex gap-4 p-4 bg-zinc-900/40 border border-zinc-800/60 rounded-xl hover:bg-zinc-900/60 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                <tip.icon className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white mb-1">{tip.title}</h4>
                <p className="text-[10px] text-zinc-400 leading-relaxed">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
