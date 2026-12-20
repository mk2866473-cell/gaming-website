/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Crosshair,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  BRAWL_STARS_ROSTER,
  CanonicalBrawler,
  BrawlerRarity,
} from "../../utils/brawlStarsData";
import { BrawlerSpec } from "./BrawlStarsBrawlerCounterPicker";

interface CombatProfile {
  hpP11: number;
  damageP11: number;
  rangeTiles: number;
  reloadLabel: "Very Fast" | "Fast" | "Normal" | "Slow" | "Very Slow";
  reloadScore: number;
  speedLabel: "Very Fast" | "Fast" | "Normal";
  speedScore: number;
  superSummary: string;
  rarity: BrawlerRarity;
}

interface FullBrawler {
  spec: BrawlerSpec;
  profile: CombatProfile;
}

const FULL_BRAWLERS: FullBrawler[] = BRAWL_STARS_ROSTER.map((b) => ({
  spec: b,
  profile: {
    hpP11: b.hpP11,
    damageP11: b.damageP11,
    rangeTiles: b.rangeTiles,
    reloadLabel: b.reloadLabel,
    reloadScore: b.reloadScore,
    speedLabel: b.speedLabel,
    speedScore: b.speedScore,
    superSummary: b.superSummary,
    rarity: b.rarity,
  },
}));

const POPULAR_MATCHUPS: Array<{ label: string; a: string; b: string }> = [
  { label: 'Piper vs Angelo', a: 'piper', b: 'angelo' },
  { label: 'Edgar vs Gale', a: 'edgar', b: 'gale' },
  { label: 'Frank vs Colette', a: 'frank', b: 'colette' },
  { label: 'Mortis vs Dynamike', a: 'mortis', b: 'dynamike' },
];

export default function BrawlStarsBrawlerComparison() {
  const [brawlerAId, setBrawlerAId] = useState<string>('frank');
  const [brawlerBId, setBrawlerBId] = useState<string>('colette');
  const [searchA, setSearchA] = useState<string>('');
  const [searchB, setSearchB] = useState<string>('');

  const brawlerA = useMemo(
    () => FULL_BRAWLERS.find((b) => b.spec.id === brawlerAId) || FULL_BRAWLERS[0],
    [brawlerAId]
  );
  const brawlerB = useMemo(
    () => FULL_BRAWLERS.find((b) => b.spec.id === brawlerBId) || FULL_BRAWLERS[1],
    [brawlerBId]
  );

  const filteredA = useMemo(() => {
    const q = searchA.trim().toLowerCase();
    if (!q) return FULL_BRAWLERS;
    return FULL_BRAWLERS.filter(
      (b) =>
        b.spec.name.toLowerCase().includes(q) ||
        b.spec.brawlerClass.toLowerCase().includes(q)
    );
  }, [searchA]);

  const filteredB = useMemo(() => {
    const q = searchB.trim().toLowerCase();
    if (!q) return FULL_BRAWLERS;
    return FULL_BRAWLERS.filter(
      (b) =>
        b.spec.name.toLowerCase().includes(q) ||
        b.spec.brawlerClass.toLowerCase().includes(q)
    );
  }, [searchB]);

  const swapPair = () => {
    setBrawlerAId(brawlerBId);
    setBrawlerBId(brawlerAId);
  };

  const verdict = useMemo(() => {
    const aCountersB = brawlerA.spec.tags.filter((t) => brawlerB.spec.weakTo.includes(t));
    const bCountersA = brawlerB.spec.tags.filter((t) => brawlerA.spec.weakTo.includes(t));

    let aEdge = aCountersB.length * 2;
    let bEdge = bCountersA.length * 2;

    if (brawlerA.profile.rangeTiles >= brawlerB.profile.rangeTiles + 1.5) aEdge += 1;
    if (brawlerB.profile.rangeTiles >= brawlerA.profile.rangeTiles + 1.5) bEdge += 1;
    if (brawlerA.profile.hpP11 >= brawlerB.profile.hpP11 + 2500) aEdge += 1;
    if (brawlerB.profile.hpP11 >= brawlerA.profile.hpP11 + 2500) bEdge += 1;

    let headline = `Even Skill Matchup: ${brawlerA.spec.name} vs ${brawlerB.spec.name}`;
    if (aEdge > bEdge + 1) {
      headline = `${brawlerA.spec.name} Holds the Draft Advantage over ${brawlerB.spec.name}`;
    } else if (bEdge > aEdge + 1) {
      headline = `${brawlerB.spec.name} Holds the Draft Advantage over ${brawlerA.spec.name}`;
    }

    const notes: string[] = [];
    if (aCountersB.length > 0) {
      notes.push(
        `${brawlerA.spec.name} exploits ${brawlerB.spec.name}’s weaknesses (${aCountersB.slice(0, 2).join(', ')}).`
      );
    }
    if (bCountersA.length > 0) {
      notes.push(
        `${brawlerB.spec.name} exploits ${brawlerA.spec.name}’s weaknesses (${bCountersA.slice(0, 2).join(', ')}).`
      );
    }
    if (Math.abs(brawlerA.profile.rangeTiles - brawlerB.profile.rangeTiles) >= 1.5) {
      const longer =
        brawlerA.profile.rangeTiles > brawlerB.profile.rangeTiles ? brawlerA : brawlerB;
      const shorter = longer === brawlerA ? brawlerB : brawlerA;
      notes.push(
        `${longer.spec.name} holds a ${(
          longer.profile.rangeTiles - shorter.profile.rangeTiles
        ).toFixed(1)}-tile reach edge on open lanes.`
      );
    }
    if (notes.length === 0) {
      notes.push('Neither brawler holds a direct hard-counter tag—map walls and Super timing decide.');
    }

    return { headline, notes };
  }, [brawlerA, brawlerB]);

  const statRows = useMemo(
    () => [
      {
        label: 'Health (Est. P11)',
        aDisplay: `${brawlerA.profile.hpP11.toLocaleString()} HP`,
        bDisplay: `${brawlerB.profile.hpP11.toLocaleString()} HP`,
        aPct: Math.min(100, (brawlerA.profile.hpP11 / 14000) * 100),
        bPct: Math.min(100, (brawlerB.profile.hpP11 / 14000) * 100),
        winner:
          brawlerA.profile.hpP11 === brawlerB.profile.hpP11
            ? 'tie'
            : brawlerA.profile.hpP11 > brawlerB.profile.hpP11
            ? 'A'
            : 'B',
      },
      {
        label: 'Attack Burst (Est. P11)',
        aDisplay: `${brawlerA.profile.damageP11.toLocaleString()} DMG`,
        bDisplay: `${brawlerB.profile.damageP11.toLocaleString()} DMG`,
        aPct: Math.min(100, (brawlerA.profile.damageP11 / 4600) * 100),
        bPct: Math.min(100, (brawlerB.profile.damageP11 / 4600) * 100),
        winner:
          brawlerA.profile.damageP11 === brawlerB.profile.damageP11
            ? 'tie'
            : brawlerA.profile.damageP11 > brawlerB.profile.damageP11
            ? 'A'
            : 'B',
      },
      {
        label: 'Attack Range',
        aDisplay: `${brawlerA.profile.rangeTiles.toFixed(1)} tiles (${brawlerA.spec.range})`,
        bDisplay: `${brawlerB.profile.rangeTiles.toFixed(1)} tiles (${brawlerB.spec.range})`,
        aPct: Math.min(100, (brawlerA.profile.rangeTiles / 12) * 100),
        bPct: Math.min(100, (brawlerB.profile.rangeTiles / 12) * 100),
        winner:
          brawlerA.profile.rangeTiles === brawlerB.profile.rangeTiles
            ? 'tie'
            : brawlerA.profile.rangeTiles > brawlerB.profile.rangeTiles
            ? 'A'
            : 'B',
      },
      {
        label: 'Reload Speed',
        aDisplay: brawlerA.profile.reloadLabel,
        bDisplay: brawlerB.profile.reloadLabel,
        aPct: brawlerA.profile.reloadScore,
        bPct: brawlerB.profile.reloadScore,
        winner:
          brawlerA.profile.reloadScore === brawlerB.profile.reloadScore
            ? 'tie'
            : brawlerA.profile.reloadScore > brawlerB.profile.reloadScore
            ? 'A'
            : 'B',
      },
      {
        label: 'Movement Speed',
        aDisplay: brawlerA.profile.speedLabel,
        bDisplay: brawlerB.profile.speedLabel,
        aPct: brawlerA.profile.speedScore,
        bPct: brawlerB.profile.speedScore,
        winner:
          brawlerA.profile.speedScore === brawlerB.profile.speedScore
            ? 'tie'
            : brawlerA.profile.speedScore > brawlerB.profile.speedScore
            ? 'A'
            : 'B',
      },
    ],
    [brawlerA, brawlerB]
  );

  return (
    <div className="space-y-6">
      {/* Quick Matchup Presets */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-400 mr-1">Popular Matchups:</span>
          {POPULAR_MATCHUPS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => {
                setBrawlerAId(m.a);
                setBrawlerBId(m.b);
              }}
              className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={swapPair}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>Swap A ↔ B</span>
        </button>
      </div>

      {/* Dual Searchable Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Brawler A Picker */}
        <div className="rounded-2xl border border-amber-500/30 bg-zinc-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-amber-300">Brawler A</span>
            <span className="text-zinc-400">
              {brawlerA.spec.brawlerClass} · {brawlerA.profile.rarity}
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search Brawler A"
              value={searchA}
              onChange={(e) => setSearchA(e.target.value)}
              placeholder="Search Brawler A by name or class..."
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Select Brawler A"
            value={brawlerA.spec.id}
            onChange={(e) => setBrawlerAId(e.target.value)}
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm font-bold text-white focus:border-amber-500 focus:outline-none"
          >
            {(filteredA.length > 0 ? filteredA : FULL_BRAWLERS).map((b) => (
              <option key={b.spec.id} value={b.spec.id}>
                {b.spec.name} ({b.spec.brawlerClass} · {b.profile.rarity})
              </option>
            ))}
          </select>
        </div>

        {/* Brawler B Picker */}
        <div className="rounded-2xl border border-sky-500/30 bg-zinc-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-sky-300">Brawler B</span>
            <span className="text-zinc-400">
              {brawlerB.spec.brawlerClass} · {brawlerB.profile.rarity}
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search Brawler B"
              value={searchB}
              onChange={(e) => setSearchB(e.target.value)}
              placeholder="Search Brawler B by name or class..."
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Select Brawler B"
            value={brawlerB.spec.id}
            onChange={(e) => setBrawlerBId(e.target.value)}
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm font-bold text-white focus:border-sky-500 focus:outline-none"
          >
            {(filteredB.length > 0 ? filteredB : FULL_BRAWLERS).map((b) => (
              <option key={b.spec.id} value={b.spec.id}>
                {b.spec.name} ({b.spec.brawlerClass} · {b.profile.rarity})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Verdict Summary Banner */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-2.5">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <Swords className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{verdict.headline}</span>
        </h3>
        <ul className="space-y-1 text-xs text-zinc-300">
          {verdict.notes.map((n, i) => (
            <li key={i} className="flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>{n}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Visual Stat Comparison Bars */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-800">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-sky-400" />
            <span>Side-by-Side Stat Bars</span>
          </h3>
          <div className="flex items-center gap-4 text-xs font-bold">
            <span className="text-amber-300">{brawlerA.spec.name}</span>
            <span className="text-zinc-500">vs</span>
            <span className="text-sky-300">{brawlerB.spec.name}</span>
          </div>
        </div>

        <div className="space-y-4">
          {statRows.map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`font-mono font-bold tabular-nums ${
                    row.winner === 'A' ? 'text-amber-300' : 'text-zinc-300'
                  }`}
                >
                  {row.aDisplay}
                </span>
                <span className="font-semibold text-zinc-400">{row.label}</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    row.winner === 'B' ? 'text-sky-300' : 'text-zinc-300'
                  }`}
                >
                  {row.bDisplay}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="h-2.5 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden flex justify-end">
                  <div className="h-full bg-amber-400" style={{ width: `${row.aPct}%` }} />
                </div>
                <div className="h-2.5 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                  <div className="h-full bg-sky-400" style={{ width: `${row.bPct}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-zinc-400 pt-2 border-t border-zinc-800/80">
          Power 11 HP, burst damage, and range figures are reference estimates that vary with
          Supercell balance updates, Star Powers, and Shield/Damage Gears.
        </p>
      </section>

      {/* Super, Strengths & Weaknesses Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          { label: 'Brawler A', data: brawlerA, border: 'border-amber-500/30', accent: 'text-amber-300' },
          { label: 'Brawler B', data: brawlerB, border: 'border-sky-500/30', accent: 'text-sky-300' },
        ].map(({ label, data, border, accent }) => (
          <div
            key={label}
            className={`rounded-2xl border ${border} bg-zinc-900/75 p-5 space-y-4 text-xs`}
          >
            <div>
              <div className={`font-bold ${accent}`}>{data.spec.name}</div>
              <div className="text-zinc-400 mt-0.5">
                {data.spec.brawlerClass} · {data.profile.rarity} · {data.spec.roleLabel}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <div className="text-zinc-400 font-semibold">Super Mechanic</div>
              <div className="text-white font-bold mt-0.5">{data.profile.superSummary}</div>
            </div>

            <div className="space-y-1.5">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Strengths &amp; Traits</span>
              </div>
              <div className="text-zinc-300">
                {data.spec.tags.join(' · ')}
              </div>
              <div className="text-zinc-400">
                Best Modes: {data.spec.strongModes.join(', ')}
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-zinc-800">
              <div className="font-bold text-rose-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Weaknesses &amp; Counter Tip</span>
              </div>
              <div className="text-zinc-300">
                Vulnerable to: {data.spec.weakTo.join(' · ')}
              </div>
              <p className="text-zinc-400">{data.spec.counterTip}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
