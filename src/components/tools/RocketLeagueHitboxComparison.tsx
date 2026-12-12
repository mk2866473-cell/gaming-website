/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Box,
  Search,
  GitCompare,
  CheckCircle2,
  XCircle,
  Info,
  Car,
  Sparkles,
} from 'lucide-react';

export interface HitboxClassSpec {
  id: 'octane' | 'dominus' | 'plank' | 'breakout' | 'hybrid' | 'merc';
  name: string;
  length: number; // uu
  width: number; // uu
  height: number; // uu
  elevation: number; // ground clearance uu
  topHeight: number; // elevation + height
  colorHex: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  handlingNote: string;
  strengths: string[];
  weaknesses: string[];
  popularCars: string[];
}

export const RL_HITBOXES: HitboxClassSpec[] = [
  {
    id: 'octane',
    name: 'Octane',
    length: 118.01,
    width: 84.2,
    height: 36.16,
    elevation: 20.75,
    topHeight: 56.91,
    colorHex: '#38bdf8',
    textColor: 'text-sky-400',
    bgColor: 'bg-sky-950/35',
    borderColor: 'border-sky-500/50',
    handlingNote:
      'Tight, forgiving turning radius with balanced high ground clearance and tall vertical nose.',
    strengths: [
      'Tall hitbox height excels in 50/50 challenges and bounce dribbles',
      'Shorter length makes catch-and-flick transitions snappy',
      'Matches Octane & Fennec visual front/sides closely',
    ],
    weaknesses: [
      'Shortest length among all classes gives slightly less aerial reach',
      'Lower raw power leverage on flat-nose flicks vs Dominus/Plank',
    ],
    popularCars: [
      'Octane',
      'Fennec',
      'Octane ZSR',
      'Dingo',
      'Takumi',
      'Twinzer',
      'Scarab',
      'Road Hog',
      'Gizmo',
      'Marauder',
      'Proteus',
      'Zippy',
      'Outlaw',
      'Vulcan',
      'Harbinger',
    ],
  },
  {
    id: 'dominus',
    name: 'Dominus',
    length: 127.93,
    width: 83.28,
    height: 31.3,
    elevation: 15.75,
    topHeight: 47.05,
    colorHex: '#f97316',
    textColor: 'text-orange-400',
    bgColor: 'bg-orange-950/35',
    borderColor: 'border-orange-500/50',
    handlingNote:
      'Long, flat-bodied paddle silhouette ideal for sharp aerial redirects and boomer power shots.',
    strengths: [
      'Long 127.93 uu chassis produces strong lever-arm flicks and boomer clears',
      'Clean flat roof alignment simplifies air-roll shots and musty flicks',
      'Great side-to-side aerial width for corner reads',
    ],
    weaknesses: [
      'Lower top height loses pure vertical 50/50s against Octane/Merc',
      'Lower ground clearance catches sharper bounce pops if mistimed',
    ],
    popularCars: [
      'Dominus',
      'Dominus GT',
      'Hotshot',
      'Masamune',
      'Ripper',
      'Aftershock',
      'Diestro',
      'Imperator DT5',
      'Maverick',
      'Chikara',
      'Ronin',
      'Nemesis',
      'Peregrine TT',
      'Dodge Charger',
      'Lamborghini Huracán STO',
    ],
  },
  {
    id: 'plank',
    name: 'Plank (Batmobile)',
    length: 128.82,
    width: 84.67,
    height: 29.39,
    elevation: 12.09,
    topHeight: 41.48,
    colorHex: '#a855f7',
    textColor: 'text-purple-400',
    bgColor: 'bg-purple-950/35',
    borderColor: 'border-purple-500/50',
    handlingNote:
      'Widest and flattest paddle hitbox in Rocket League with low ground clearance.',
    strengths: [
      'Widest lateral surface (84.67 uu) and huge top deck for cradling flicks',
      'Devastating scoop-flick velocity and pinch stability',
      'Long aerial nose reach for wall-to-air shots',
    ],
    weaknesses: [
      'Shortest vertical profile (29.39 uu height) struggles in flat-on 50/50s',
      'Very low 12.09 uu clearance demands precise dribble timing',
    ],
    popularCars: [
      "'16 Batmobile",
      'Mantis',
      'Paladin',
      'Sentinel',
      'Twin Mill III',
      'Centio',
      'Artemis',
      'Formula 1 2021/2022',
    ],
  },
  {
    id: 'breakout',
    name: 'Breakout',
    length: 131.49,
    width: 80.52,
    height: 30.3,
    elevation: 11.75,
    topHeight: 42.05,
    colorHex: '#ec4899',
    textColor: 'text-pink-400',
    bgColor: 'bg-pink-950/35',
    borderColor: 'border-pink-500/50',
    handlingNote:
      'Longest and narrowest hitbox, favored by freestylers and aerial control specialists.',
    strengths: [
      'Longest hitbox in the game (131.49 uu) maximizes nose reach for air dribbles',
      'Snappy visual corner alignment for flip resets and ceiling shots',
      'Narrow width threads tight double-tap angles cleanly',
    ],
    weaknesses: [
      'Narrowest width (80.52 uu) covers less net during last-second saves',
      'Low height & elevation require side-wall or nose elevation on 50/50s',
    ],
    popularCars: [
      'Breakout',
      'Breakout Type-S',
      'Animus GP',
      'Cyclone',
      'Komodo',
      'Samurai',
      'Ace',
      'Nexus',
      'McLaren 765LT',
    ],
  },
  {
    id: 'hybrid',
    name: 'Hybrid',
    length: 127.02,
    width: 82.19,
    height: 34.16,
    elevation: 20.75,
    topHeight: 54.91,
    colorHex: '#10b981',
    textColor: 'text-emerald-400',
    bgColor: 'bg-emerald-950/35',
    borderColor: 'border-emerald-500/50',
    handlingNote:
      'True middle ground blending Dominus-like length with Octane-level height and ground clearance.',
    strengths: [
      'Combines 127.02 uu length with high 20.75 uu Octane ground clearance',
      'Balanced 34.16 uu vertical height handles both flicks and 50/50s well',
      'Home to iconic Skyline GT-R and Jäger 619 models',
    ],
    weaknesses: [
      'Slightly narrower width (82.19 uu) than Octane or Plank',
      'Many visual bodies leave subtle bumper overhang vs box',
    ],
    popularCars: [
      'Venom',
      'X-Devil',
      'Endo',
      'Esper',
      'Jäger 619',
      "'99 Nissan Skyline GT-R R34",
      'Nimbus',
      'Tygris',
      'R3MX',
      'Insidio',
      'Jackal',
    ],
  },
  {
    id: 'merc',
    name: 'Merc',
    length: 120.72,
    width: 84.2,
    height: 41.66,
    elevation: 21.5,
    topHeight: 63.16,
    colorHex: '#f59e0b',
    textColor: 'text-amber-400',
    bgColor: 'bg-amber-950/35',
    borderColor: 'border-amber-500/50',
    handlingNote:
      'Tallest vertical hitbox in Rocket League with maximum top roof height and 50/50 dominance.',
    strengths: [
      'Highest hitbox height (41.66 uu) and top elevation (63.16 uu)',
      'Unmatched frontal surface area for goalline saves and head-on 50/50s',
      'Easy low-bounce ball pops on kickoff and ground challenges',
    ],
    weaknesses: [
      'Boxy roof profile makes razor-sharp flick release angles harder to judge',
      'Visual model is taller/bulkier in camera view around dribbles',
    ],
    popularCars: ['Merc', 'Battle Bus', 'Nomad'],
  },
];

export default function RocketLeagueHitboxComparison() {
  const [slotAId, setSlotAId] = useState<HitboxClassSpec['id']>('octane');
  const [slotBId, setSlotBId] = useState<HitboxClassSpec['id']>('dominus');
  const [carSearch, setCarSearch] = useState<string>('');

  const hitboxA = useMemo(
    () => RL_HITBOXES.find((h) => h.id === slotAId) || RL_HITBOXES[0],
    [slotAId]
  );
  const hitboxB = useMemo(
    () => RL_HITBOXES.find((h) => h.id === slotBId) || RL_HITBOXES[1],
    [slotBId]
  );

  // Car search index
  const carSearchResults = useMemo(() => {
    const q = carSearch.trim().toLowerCase();
    const list: Array<{ car: string; hitbox: HitboxClassSpec }> = [];
    for (const h of RL_HITBOXES) {
      for (const car of h.popularCars) {
        if (!q || car.toLowerCase().includes(q) || h.name.toLowerCase().includes(q)) {
          list.push({ car, hitbox: h });
        }
      }
    }
    return list;
  }, [carSearch]);

  // SVG scale factor (max length ~132 uu fits into ~230px)
  const scale = 1.65;

  return (
    <div className="space-y-8">
      {/* Header & Car Lookup Search */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-950/60 border border-sky-700/40 rounded-xl text-sky-400">
              <Box className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                Rocket League Hitbox Comparison &amp; Car Lookup
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Compare all 6 standardized battle-car hitboxes (Length, Width, Height &amp; Elevation) side by side
              </p>
            </div>
          </div>
          <span className="text-xs bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-full border border-zinc-700 font-mono self-start md:self-auto">
            6 Standardized Classes (Unreal Units)
          </span>
        </div>

        {/* Car Search Bar */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={carSearch}
              onChange={(e) => setCarSearch(e.target.value)}
              placeholder="Search by car name or hitbox (e.g. Fennec, Octane, Dominus, Skyline, Batmobile, Dingo, Merc)..."
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-sky-500 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500"
            />
          </div>

          {carSearch.trim().length > 0 && (
            <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
              <div className="text-[11px] font-semibold text-zinc-400">
                Matching Cars ({carSearchResults.length}): Click to load into Slot A or Slot B
              </div>
              {carSearchResults.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {carSearchResults.map((item) => (
                    <div
                      key={`${item.hitbox.id}-${item.car}`}
                      className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-700/80 rounded-md px-2.5 py-1 text-xs"
                    >
                      <Car className="w-3 h-3 text-zinc-400" />
                      <span className="font-semibold text-white">{item.car}</span>
                      <span className={`font-mono text-[10px] ${item.hitbox.textColor}`}>
                        [{item.hitbox.name}]
                      </span>
                      <button
                        type="button"
                        onClick={() => setSlotAId(item.hitbox.id)}
                        className="ml-1 px-1.5 py-0.5 rounded bg-sky-900/70 hover:bg-sky-700 text-[10px] text-sky-200 cursor-pointer"
                      >
                        Set A
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlotBId(item.hitbox.id)}
                        className="px-1.5 py-0.5 rounded bg-orange-900/70 hover:bg-orange-700 text-[10px] text-orange-200 cursor-pointer"
                      >
                        Set B
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">No cars match "{carSearch}".</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pick-Two Compare Mode */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-sky-400" />
            Pick-Two Head-to-Head Scaled Comparison
          </h3>
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { label: 'Octane vs Dominus', a: 'octane' as const, b: 'dominus' as const },
              { label: 'Octane vs Merc', a: 'octane' as const, b: 'merc' as const },
              { label: 'Dominus vs Breakout', a: 'dominus' as const, b: 'breakout' as const },
              { label: 'Plank vs Hybrid', a: 'plank' as const, b: 'hybrid' as const },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSlotAId(p.a);
                  setSlotBId(p.b);
                }}
                className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-zinc-950/60 border border-zinc-800 rounded-lg p-3.5 space-y-2">
            <label className="text-xs font-bold text-sky-400 uppercase tracking-wider block">
              Hitbox A (Blue Outline)
            </label>
            <select
              value={slotAId}
              onChange={(e) => setSlotAId(e.target.value as HitboxClassSpec['id'])}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white font-semibold"
            >
              {RL_HITBOXES.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.length} × {h.width} × {h.height} uu)
                </option>
              ))}
            </select>
          </div>

          <div className="bg-zinc-950/60 border border-zinc-800 rounded-lg p-3.5 space-y-2">
            <label className="text-xs font-bold text-orange-400 uppercase tracking-wider block">
              Hitbox B (Amber Outline)
            </label>
            <select
              value={slotBId}
              onChange={(e) => setSlotBId(e.target.value as HitboxClassSpec['id'])}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white font-semibold"
            >
              {RL_HITBOXES.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.length} × {h.width} × {h.height} uu)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visual Scaled Rectangles Overlay */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Top-Down (Length x Width) */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-zinc-200">Top-Down Footprint (Length × Width)</span>
              <span className="font-mono text-zinc-500">To Scale (uu)</span>
            </div>
            <svg viewBox="0 0 280 185" className="w-full h-auto">
              <line x1="140" y1="8" x2="140" y2="176" stroke="#1e293b" strokeDasharray="3 3" />
              <line x1="14" y1="92" x2="266" y2="92" stroke="#1e293b" strokeDasharray="3 3" />

              {/* Hitbox B (Amber dashed) */}
              <rect
                x={140 - (hitboxB.length * scale) / 2}
                y={92 - (hitboxB.width * scale) / 2}
                width={hitboxB.length * scale}
                height={hitboxB.width * scale}
                fill="rgba(249, 115, 22, 0.14)"
                stroke="#fb923c"
                strokeWidth="2"
                strokeDasharray="5 3"
                rx="3"
              />
              {/* Hitbox A (Sky solid) */}
              <rect
                x={140 - (hitboxA.length * scale) / 2}
                y={92 - (hitboxA.width * scale) / 2}
                width={hitboxA.length * scale}
                height={hitboxA.width * scale}
                fill="rgba(56, 189, 248, 0.18)"
                stroke="#38bdf8"
                strokeWidth="2"
                rx="3"
              />

              <text x="16" y="20" fill="#38bdf8" fontSize="10" fontFamily="monospace">
                A: {hitboxA.name} ({hitboxA.length}L × {hitboxA.width}W)
              </text>
              <text x="16" y="34" fill="#fb923c" fontSize="10" fontFamily="monospace">
                B: {hitboxB.name} ({hitboxB.length}L × {hitboxB.width}W)
              </text>
            </svg>
          </div>

          {/* Side Profile (Length x Height + Elevation above pitch) */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-zinc-200">
                Side Profile (Length × Height + Clearance)
              </span>
              <span className="font-mono text-zinc-500">Ground = y₀</span>
            </div>
            <svg viewBox="0 0 280 185" className="w-full h-auto">
              {/* Pitch ground */}
              <line x1="15" y1="150" x2="265" y2="150" stroke="#475569" strokeWidth="2" />

              {/* Hitbox B */}
              <rect
                x={140 - (hitboxB.length * scale) / 2}
                y={150 - (hitboxB.elevation + hitboxB.height) * scale}
                width={hitboxB.length * scale}
                height={hitboxB.height * scale}
                fill="rgba(249, 115, 22, 0.15)"
                stroke="#fb923c"
                strokeWidth="2"
                strokeDasharray="5 3"
                rx="3"
              />
              {/* Hitbox A */}
              <rect
                x={140 - (hitboxA.length * scale) / 2}
                y={150 - (hitboxA.elevation + hitboxA.height) * scale}
                width={hitboxA.length * scale}
                height={hitboxA.height * scale}
                fill="rgba(56, 189, 248, 0.20)"
                stroke="#38bdf8"
                strokeWidth="2"
                rx="3"
              />

              <text x="16" y="20" fill="#38bdf8" fontSize="10" fontFamily="monospace">
                A: H={hitboxA.height} | Clr={hitboxA.elevation} | Top={hitboxA.topHeight}
              </text>
              <text x="16" y="34" fill="#fb923c" fontSize="10" fontFamily="monospace">
                B: H={hitboxB.height} | Clr={hitboxB.elevation} | Top={hitboxB.topHeight}
              </text>
              <text x="140" y="168" fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="monospace">
                Arena Floor (0 uu)
              </text>
            </svg>
          </div>
        </div>

        {/* Delta Comparison Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            {
              label: 'Δ Length',
              valA: hitboxA.length,
              valB: hitboxB.length,
              unit: 'uu',
            },
            {
              label: 'Δ Width',
              valA: hitboxA.width,
              valB: hitboxB.width,
              unit: 'uu',
            },
            {
              label: 'Δ Height',
              valA: hitboxA.height,
              valB: hitboxB.height,
              unit: 'uu',
            },
            {
              label: 'Δ Clearance',
              valA: hitboxA.elevation,
              valB: hitboxB.elevation,
              unit: 'uu',
            },
            {
              label: 'Δ Top Roof',
              valA: hitboxA.topHeight,
              valB: hitboxB.topHeight,
              unit: 'uu',
            },
          ].map((m) => {
            const diff = m.valA - m.valB;
            return (
              <div
                key={m.label}
                className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3 text-center"
              >
                <div className="text-[11px] text-zinc-400 font-medium">{m.label} (A − B)</div>
                <div
                  className={`text-base font-mono font-bold mt-0.5 ${
                    diff > 0 ? 'text-sky-400' : diff < 0 ? 'text-orange-400' : 'text-zinc-300'
                  }`}
                >
                  {diff > 0 ? '+' : ''}
                  {diff.toFixed(2)} {m.unit}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
                  {m.valA} vs {m.valB}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Table of All 6 Hitbox Types */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-400" />
            All 6 Rocket League Hitboxes — Dimensions &amp; Specs Table
          </h3>
          <span className="text-xs text-zinc-500 font-mono">Units: Unreal Units (uu)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-semibold">
                <th className="py-2.5 px-3">Hitbox Class</th>
                <th className="py-2.5 px-3">Length</th>
                <th className="py-2.5 px-3">Width</th>
                <th className="py-2.5 px-3">Height</th>
                <th className="py-2.5 px-3">Elevation</th>
                <th className="py-2.5 px-3">Top Roof</th>
                <th className="py-2.5 px-3">Signature Cars</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-mono">
              {RL_HITBOXES.map((h) => (
                <tr key={h.id} className="hover:bg-zinc-800/30">
                  <td className={`py-2.5 px-3 font-sans font-bold ${h.textColor}`}>{h.name}</td>
                  <td className="py-2.5 px-3">{h.length.toFixed(2)}</td>
                  <td className="py-2.5 px-3">{h.width.toFixed(2)}</td>
                  <td className="py-2.5 px-3">{h.height.toFixed(2)}</td>
                  <td className="py-2.5 px-3">{h.elevation.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-white font-semibold">{h.topHeight.toFixed(2)}</td>
                  <td className="py-2.5 px-3 font-sans text-zinc-400">
                    {h.popularCars.slice(0, 4).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Hitbox Cards: Strengths, Weaknesses, Handling & Cars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {RL_HITBOXES.map((h) => (
          <div
            key={h.id}
            className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h4 className={`text-base font-bold ${h.textColor}`}>{h.name} Hitbox</h4>
                <span className="text-[11px] font-mono text-zinc-400">
                  {h.length} × {h.width} × {h.height}
                </span>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed">
                <Info className="w-3.5 h-3.5 inline mr-1 text-sky-400" />
                {h.handlingNote}
              </p>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  Strengths
                </div>
                <ul className="space-y-1 text-xs text-zinc-400">
                  {h.strengths.map((s) => (
                    <li key={s} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                  Weaknesses
                </div>
                <ul className="space-y-1 text-xs text-zinc-400">
                  {h.weaknesses.map((w) => (
                    <li key={w} className="flex items-start gap-1.5">
                      <XCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <div className="text-[11px] font-semibold text-zinc-400">Popular Bodies:</div>
              <div className="flex flex-wrap gap-1.5">
                {h.popularCars.map((car) => (
                  <span
                    key={car}
                    className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300"
                  >
                    {car}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
