/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Car,
  Search,
  GitCompareArrows,
  Trophy,
  Sparkles,
  CheckCircle2,
  Info,
  BarChart2,
} from 'lucide-react';
import { RL_HITBOXES, HitboxClassSpec } from './RocketLeagueHitboxComparison';

export interface RlCarSpec {
  id: string;
  name: string;
  hitboxId: HitboxClassSpec['id'];
  handlingFeel: string;
  visualFitScore: number; // 1-100 how closely visual 3D mesh matches hitbox box
  fiftyFiftyScore: number; // 1-100
  flickScore: number; // 1-100
  aerialReachScore: number; // 1-100
  dribbleScore: number; // 1-100
  strengths: string;
  popularityNote: string;
  proUsageTier: 'RLCS Top Meta' | 'Popular Ranked Choice' | 'Niche / Freestyle' | 'Casual / Collector';
}

export const RL_CARS_DATABASE: RlCarSpec[] = [
  {
    id: 'octane',
    name: 'Octane',
    hitboxId: 'octane',
    handlingFeel: 'Agile, snappy turning feel with visible wheel arches and iconic slanted hood.',
    visualFitScore: 86,
    fiftyFiftyScore: 90,
    flickScore: 82,
    aerialReachScore: 84,
    dribbleScore: 94,
    strengths: 'All-around consistency, catch-and-dribble control, kickoff 50/50 reliability.',
    popularityNote: 'Most played car in Rocket League history; staple in 1v1, 2v2, and 3v3 RLCS.',
    proUsageTier: 'RLCS Top Meta',
  },
  {
    id: 'fennec',
    name: 'Fennec',
    hitboxId: 'octane',
    handlingFeel: 'Identical Octane physics with crisp boxy bumper edges that trace the hitbox cleanly.',
    visualFitScore: 96,
    fiftyFiftyScore: 90,
    flickScore: 82,
    aerialReachScore: 84,
    dribbleScore: 94,
    strengths: 'Pinpoint corner touches, readable powershots, and visual hitbox accuracy.',
    popularityNote: 'Co-dominant with Octane in RLCS; favored by Vatira, Zen, Firstkiller, and M0nkey M00n.',
    proUsageTier: 'RLCS Top Meta',
  },
  {
    id: 'dingo',
    name: 'Dingo',
    hitboxId: 'octane',
    handlingFeel: 'Retro boxy sedan profile giving strong nose reference on Octane turning curves.',
    visualFitScore: 91,
    fiftyFiftyScore: 90,
    flickScore: 82,
    aerialReachScore: 84,
    dribbleScore: 94,
    strengths: 'Flat front bumper clarity, steady 50/50 alignment, balanced ground dribbles.',
    popularityNote: 'Cult favorite among Octane mains seeking a longer-looking boxy hood.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'takumi',
    name: 'Takumi',
    hitboxId: 'octane',
    handlingFeel: 'Compact, rounded front hood sitting inside the Octane collision frame.',
    visualFitScore: 80,
    fiftyFiftyScore: 90,
    flickScore: 82,
    aerialReachScore: 84,
    dribbleScore: 94,
    strengths: 'Tight visual footprint feels quick in midfield challenges and low saves.',
    popularityNote: 'Classic starter-era Octane alternative seen periodically in ranked lobbies.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'scarab',
    name: 'Scarab',
    hitboxId: 'octane',
    handlingFeel: 'Spherical visual mesh that hides rectangular hitbox corners despite identical Octane stats.',
    visualFitScore: 62,
    fiftyFiftyScore: 90,
    flickScore: 82,
    aerialReachScore: 84,
    dribbleScore: 94,
    strengths: 'Same underlying Octane chassis stats disguised in a playful rounded shell.',
    popularityNote: 'Meme legend; mechanically identical to Octane under the hood.',
    proUsageTier: 'Casual / Collector',
  },
  {
    id: 'dominus',
    name: 'Dominus',
    hitboxId: 'dominus',
    handlingFeel: 'Long, sleek paddle silhouette with crisp flat-roof feedback on aerials and flicks.',
    visualFitScore: 94,
    fiftyFiftyScore: 78,
    flickScore: 95,
    aerialReachScore: 92,
    dribbleScore: 85,
    strengths: 'Explosive musty/45° flick power, booming redirects, and crisp corner air-roll hits.',
    popularityNote: 'Top-3 all-time competitive body; iconic among strikers and RLCS freestylers.',
    proUsageTier: 'RLCS Top Meta',
  },
  {
    id: 'dominus-gt',
    name: 'Dominus GT',
    hitboxId: 'dominus',
    handlingFeel: 'Beefier muscle-car front overhang sharing identical Dominus hitbox stats.',
    visualFitScore: 88,
    fiftyFiftyScore: 78,
    flickScore: 95,
    aerialReachScore: 92,
    dribbleScore: 85,
    strengths: 'Heavy boomer clears, long aerial nose, clean flat roof for cradle dribbles.',
    popularityNote: 'Popular stylish variant for Dominus players.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'diestro',
    name: 'Diestro',
    hitboxId: 'dominus',
    handlingFeel: 'Low-slung Ferrari-inspired wedge tracking the flat Dominus rectangle closely.',
    visualFitScore: 92,
    fiftyFiftyScore: 78,
    flickScore: 95,
    aerialReachScore: 92,
    dribbleScore: 85,
    strengths: 'Sharp nose edge read for double-taps and fast flick releases.',
    popularityNote: 'Underrated Dominus-class body favored by mechanical 2v2 players.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'dodge-charger',
    name: "'70 Dodge Charger R/T",
    hitboxId: 'dominus',
    handlingFeel: 'Wide, square classic muscle hood aligned neatly with Dominus corners.',
    visualFitScore: 90,
    fiftyFiftyScore: 78,
    flickScore: 95,
    aerialReachScore: 92,
    dribbleScore: 85,
    strengths: 'Visible squared-off bumper corners simplify hook shots and power clears.',
    popularityNote: 'Well-liked licensed Dominus hitbox option.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'batmobile-16',
    name: "'16 Batmobile",
    hitboxId: 'plank',
    handlingFeel: 'Ultra-flat, ultra-wide Plank paddle with razor-sharp low clearance and massive roof span.',
    visualFitScore: 95,
    fiftyFiftyScore: 70,
    flickScore: 97,
    aerialReachScore: 93,
    dribbleScore: 82,
    strengths: 'Unmatched scoop-flick power, side-wall pinches, and wide ground defensive reach.',
    popularityNote: 'Legendary 1v1 and RLCS classic popularized by Kuxir97 and Fairy Peak.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'mantis',
    name: 'Mantis',
    hitboxId: 'plank',
    handlingFeel: 'Customizable open-wheel Batmobile-class chassis with full decal/paint freedom.',
    visualFitScore: 91,
    fiftyFiftyScore: 70,
    flickScore: 97,
    aerialReachScore: 93,
    dribbleScore: 82,
    strengths: 'Full Plank hitbox physics with customizable decals and wheel alignment.',
    popularityNote: 'Go-to non-licensed Plank option for ranked and pinch specialists.',
    proUsageTier: 'Niche / Freestyle',
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    hitboxId: 'plank',
    handlingFeel: 'Angular supercar silhouette matching the long, low Plank collision box.',
    visualFitScore: 89,
    fiftyFiftyScore: 70,
    flickScore: 97,
    aerialReachScore: 93,
    dribbleScore: 82,
    strengths: 'Long nose reach and wide Plank flick deck with sharp modern fenders.',
    popularityNote: 'Niche ranked Plank body with clean corner outlines.',
    proUsageTier: 'Niche / Freestyle',
  },
  {
    id: 'breakout',
    name: 'Breakout',
    hitboxId: 'breakout',
    handlingFeel: 'Longest hitbox nose in Rocket League with snappy, narrow corner edge feedback.',
    visualFitScore: 94,
    fiftyFiftyScore: 68,
    flickScore: 93,
    aerialReachScore: 98,
    dribbleScore: 83,
    strengths: 'Longest nose reach (131.49 uu), surgical flip-resets, ceiling shots, and air dribbles.',
    popularityNote: 'Gold standard for freestylers and mechanical clips; occasional 1s/2s dark horse.',
    proUsageTier: 'Niche / Freestyle',
  },
  {
    id: 'cyclone',
    name: 'Cyclone',
    hitboxId: 'breakout',
    handlingFeel: 'Sleek rounded wedge mapped to the long, narrow Breakout hitbox.',
    visualFitScore: 85,
    fiftyFiftyScore: 68,
    flickScore: 93,
    aerialReachScore: 98,
    dribbleScore: 83,
    strengths: 'Breakout aerial reach wrapped in a streamlined modern supercar look.',
    popularityNote: 'Popular casual and freestyle Breakout alternative.',
    proUsageTier: 'Casual / Collector',
  },
  {
    id: 'skyline',
    name: "'99 Nissan Skyline GT-R",
    hitboxId: 'hybrid',
    handlingFeel: 'Balanced Hybrid length with Octane-high ground clearance and crisp hood lines.',
    visualFitScore: 92,
    fiftyFiftyScore: 86,
    flickScore: 90,
    aerialReachScore: 91,
    dribbleScore: 90,
    strengths: 'Rare blend of 127 uu length for flicks plus 20.75 uu clearance for Octane-like 50/50s.',
    popularityNote: 'Most popular Hybrid-class body in ranked playlists; beloved by 2v2 all-rounders.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'jager-619',
    name: 'Jäger 619',
    hitboxId: 'hybrid',
    handlingFeel: 'Smooth rounded sports coupe sitting cleanly inside the versatile Hybrid preset.',
    visualFitScore: 87,
    fiftyFiftyScore: 86,
    flickScore: 90,
    aerialReachScore: 91,
    dribbleScore: 90,
    strengths: 'Balanced ground clears, solid flick arc, and dependable kickoff height.',
    popularityNote: 'Classic Hybrid body widely unlocked via Blueprints and Drops.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'endo',
    name: 'Endo',
    hitboxId: 'hybrid',
    handlingFeel: 'Clean rounded nose with responsive Hybrid elevation and steady dribble deck.',
    visualFitScore: 84,
    fiftyFiftyScore: 86,
    flickScore: 90,
    aerialReachScore: 91,
    dribbleScore: 90,
    strengths: 'Smooth side-roll touches and easy bounce-dribble timing.',
    popularityNote: 'Longtime fan-favorite Hybrid chassis.',
    proUsageTier: 'Casual / Collector',
  },
  {
    id: 'tygris',
    name: 'Tygris',
    hitboxId: 'hybrid',
    handlingFeel: 'Wide-fendered Hybrid coupe with defined front splitter alignment.',
    visualFitScore: 91,
    fiftyFiftyScore: 86,
    flickScore: 90,
    aerialReachScore: 91,
    dribbleScore: 90,
    strengths: 'Strong Hybrid visual box fit bridging Fennec readability and Dominus length.',
    popularityNote: 'Top non-licensed Hybrid pick alongside Jäger 619.',
    proUsageTier: 'Popular Ranked Choice',
  },
  {
    id: 'merc',
    name: 'Merc',
    hitboxId: 'merc',
    handlingFeel: 'Boxy van profile owning the tallest roof (63.16 uu) in Rocket League.',
    visualFitScore: 95,
    fiftyFiftyScore: 99,
    flickScore: 76,
    aerialReachScore: 82,
    dribbleScore: 88,
    strengths: 'Unbeatable vertical 50/50 blocking, massive goal-line coverage, easy low pops.',
    popularityNote: 'Niche 1v1 counter-pick and goalie specialist with dedicated high-MMR mains.',
    proUsageTier: 'Niche / Freestyle',
  },
  {
    id: 'battle-bus',
    name: 'Battle Bus',
    hitboxId: 'merc',
    handlingFeel: 'Tall rectangular Merc-hitbox body offering gigantic vertical blocking cues.',
    visualFitScore: 92,
    fiftyFiftyScore: 99,
    flickScore: 76,
    aerialReachScore: 82,
    dribbleScore: 88,
    strengths: 'Identical Merc 50/50 wall height with unmistakable top-edge sightlines.',
    popularityNote: 'Fortnite crossover fan favorite sharing the unique Merc hitbox.',
    proUsageTier: 'Casual / Collector',
  },
];

export default function RocketLeagueCarComparison() {
  const [carAId, setCarAId] = useState<string>('octane');
  const [carBId, setCarBId] = useState<string>('fennec');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hitboxFilter, setHitboxFilter] = useState<HitboxClassSpec['id'] | 'all'>('all');
  const [assignTarget, setAssignTarget] = useState<'A' | 'B'>('A');

  const carA = useMemo(
    () => RL_CARS_DATABASE.find((c) => c.id === carAId) || RL_CARS_DATABASE[0],
    [carAId]
  );
  const carB = useMemo(
    () => RL_CARS_DATABASE.find((c) => c.id === carBId) || RL_CARS_DATABASE[1],
    [carBId]
  );

  const hitboxA = useMemo(
    () => RL_HITBOXES.find((h) => h.id === carA.hitboxId) || RL_HITBOXES[0],
    [carA]
  );
  const hitboxB = useMemo(
    () => RL_HITBOXES.find((h) => h.id === carB.hitboxId) || RL_HITBOXES[0],
    [carB]
  );

  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RL_CARS_DATABASE.filter((c) => {
      if (hitboxFilter !== 'all' && c.hitboxId !== hitboxFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.hitboxId.toLowerCase().includes(q) ||
        c.strengths.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, hitboxFilter]);

  const sameHitbox = carA.hitboxId === carB.hitboxId;

  const statRows = [
    { label: 'Visual Hitbox Alignment (Subjective)', a: carA.visualFitScore, b: carB.visualFitScore },
    { label: '50/50 Challenge Height (Hitbox Est.)', a: carA.fiftyFiftyScore, b: carB.fiftyFiftyScore },
    { label: 'Flick & Nose Power (Hitbox Est.)', a: carA.flickScore, b: carB.flickScore },
    { label: 'Aerial Reach & Control (Hitbox Est.)', a: carA.aerialReachScore, b: carB.aerialReachScore },
    { label: 'Dribble & Catch Feel (Hitbox Est.)', a: carA.dribbleScore, b: carB.dribbleScore },
  ];

  const verdictText = useMemo(() => {
    if (carA.id === carB.id) {
      return `You are comparing ${carA.name} to itself (${hitboxA.name} hitbox). Pick a different second body to analyze hitbox or visual differences.`;
    }
    if (sameHitbox) {
      const winner = carA.visualFitScore >= carB.visualFitScore ? carA : carB;
      const other = winner.id === carA.id ? carB : carA;
      return `${carA.name} and ${carB.name} share the exact same ${hitboxA.name} hitbox (${hitboxA.length} × ${hitboxA.width} × ${hitboxA.height} uu) and identical turning physics. Choosing between them comes down purely to visual body alignment and camera feel—${winner.name} traces the collision box slightly tighter (${winner.visualFitScore}/100 vs ${other.visualFitScore}/100).`;
    }
    const lenDiff = (hitboxA.length - hitboxB.length).toFixed(2);
    const roofDiff = (hitboxA.topHeight - hitboxB.topHeight).toFixed(2);
    const longerCar = hitboxA.length >= hitboxB.length ? carA.name : carB.name;
    const tallerCar = hitboxA.topHeight >= hitboxB.topHeight ? carA.name : carB.name;
    return `${carA.name} (${hitboxA.name}) vs ${carB.name} (${hitboxB.name}): ${longerCar} offers greater chassis length (${Math.abs(Number(lenDiff)).toFixed(2)} uu longer) for flicks and aerial reach, while ${tallerCar} wins vertical roof height (${Math.abs(Number(roofDiff)).toFixed(2)} uu taller) for head-on 50/50s and bounce dribbles.`;
  }, [carA, carB, hitboxA, hitboxB, sameHitbox]);

  return (
    <div className="space-y-8">
      {/* Header & Popular Matchups */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-950/60 border border-sky-700/40 rounded-xl text-sky-400">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                Rocket League Car Comparison
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Pick any 2 Rocket League battle-cars to compare hitbox geometry, visual fit, handling feel, and pro popularity
              </p>
            </div>
          </div>
          <span className="text-xs bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-full border border-zinc-700 font-mono self-start md:self-auto">
            {RL_CARS_DATABASE.length} Popular Cars Indexed
          </span>
        </div>

        {/* Popular Matchup Presets */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500 font-medium">Popular Matchups:</span>
          {[
            { label: 'Octane vs Fennec', a: 'octane', b: 'fennec' },
            { label: 'Fennec vs Dominus', a: 'fennec', b: 'dominus' },
            { label: 'Octane vs Skyline', a: 'octane', b: 'skyline' },
            { label: "Dominus vs '16 Batmobile", a: 'dominus', b: 'batmobile-16' },
            { label: 'Breakout vs Merc', a: 'breakout', b: 'merc' },
          ].map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => {
                setCarAId(m.a);
                setCarBId(m.b);
              }}
              className="px-2.5 py-1 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded border border-zinc-700 transition-colors cursor-pointer"
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Car Browser + Filter */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter cars by name, hitbox, or trait (e.g. Fennec, Skyline, Batmobile, Merc)..."
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-sky-500 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-zinc-500"
            />
          </div>

          {/* Assign Target Toggle */}
          <div className="flex items-center gap-1.5 bg-zinc-950 p-1 rounded-lg border border-zinc-800 text-xs shrink-0">
            <span className="text-zinc-500 px-2">Clicking sets:</span>
            <button
              type="button"
              onClick={() => setAssignTarget('A')}
              className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                assignTarget === 'A' ? 'bg-sky-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Car A
            </button>
            <button
              type="button"
              onClick={() => setAssignTarget('B')}
              className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                assignTarget === 'B'
                  ? 'bg-orange-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Car B
            </button>
          </div>
        </div>

        {/* Hitbox Class Filter Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['all', 'octane', 'dominus', 'plank', 'breakout', 'hybrid', 'merc'] as const).map(
            (hb) => (
              <button
                key={hb}
                type="button"
                onClick={() => setHitboxFilter(hb)}
                className={`px-2.5 py-1 rounded border capitalize transition-colors cursor-pointer ${
                  hitboxFilter === hb
                    ? 'bg-sky-950/70 border-sky-500 text-sky-300 font-semibold'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                {hb === 'all' ? 'All Hitboxes' : hb}
              </button>
            )
          )}
        </div>

        {/* Filtered Car Selection Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-48 overflow-y-auto pr-1">
          {filteredCars.map((c) => {
            const isA = c.id === carA.id;
            const isB = c.id === carB.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => (assignTarget === 'A' ? setCarAId(c.id) : setCarBId(c.id))}
                className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                  isA
                    ? 'bg-sky-950/60 border-sky-500 text-white'
                    : isB
                    ? 'bg-orange-950/60 border-orange-500 text-white'
                    : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <div className="text-xs font-bold truncate">{c.name}</div>
                <div className="flex items-center justify-between text-[10px] mt-0.5">
                  <span className="text-zinc-500 capitalize">{c.hitboxId}</span>
                  {isA && <span className="text-sky-400 font-bold">Slot A</span>}
                  {isB && <span className="text-orange-400 font-bold">Slot B</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[
          { slot: 'Car A', car: carA, hitbox: hitboxA, accent: 'sky' },
          { slot: 'Car B', car: carB, hitbox: hitboxB, accent: 'orange' },
        ].map(({ slot, car, hitbox, accent }) => {
          const isSky = accent === 'sky';
          return (
            <div
              key={slot}
              className={`bg-zinc-900 border rounded-xl p-6 shadow-sm space-y-5 ${
                isSky ? 'border-sky-500/40' : 'border-orange-500/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      isSky ? 'text-sky-400' : 'text-orange-400'
                    }`}
                  >
                    {slot} · {car.proUsageTier}
                  </span>
                  <h3 className="text-2xl font-extrabold text-white mt-0.5">{car.name}</h3>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${hitbox.bgColor} ${hitbox.borderColor} ${hitbox.textColor}`}
                >
                  {hitbox.name} Hitbox
                </span>
              </div>

              {/* Dimensions Quick Grid */}
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { k: 'Length', v: hitbox.length },
                  { k: 'Width', v: hitbox.width },
                  { k: 'Height', v: hitbox.height },
                  { k: 'Clearance', v: hitbox.elevation },
                ].map((d) => (
                  <div
                    key={d.k}
                    className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2"
                  >
                    <div className="text-[10px] text-zinc-500">{d.k}</div>
                    <div className="text-xs font-mono font-bold text-white mt-0.5">{d.v} uu</div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
                <div className="bg-zinc-950/50 border border-zinc-800/80 rounded-lg p-3">
                  <div className="font-bold text-zinc-200 mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    Turning &amp; Handling Feel
                  </div>
                  <p className="text-zinc-400">{car.handlingFeel}</p>
                </div>

                <div className="bg-zinc-950/50 border border-zinc-800/80 rounded-lg p-3">
                  <div className="font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Aerial / Dribbling / Flick Strengths
                  </div>
                  <p className="text-zinc-400">{car.strengths}</p>
                </div>

                <div className="bg-zinc-950/50 border border-zinc-800/80 rounded-lg p-3">
                  <div className="font-bold text-amber-400 mb-1 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5" />
                    Popularity &amp; Pro Usage Notes
                  </div>
                  <p className="text-zinc-400">{car.popularityNote}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stat Bars & Verdict Summary */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-sky-400" />
            Subjective Stat Bars &amp; Verdict
          </h3>
          {sameHitbox && carA.id !== carB.id && (
            <span className="text-xs bg-emerald-950/70 text-emerald-300 border border-emerald-700/50 px-3 py-1 rounded-full font-medium">
              Identical Underlying Hitbox ({hitboxA.name}) — Equal Physics Scores
            </span>
          )}
        </div>

        {/* Stat Bars */}
        <div className="space-y-4">
          {statRows.map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-sky-400">
                  {carA.name}: {row.a}/100
                </span>
                <span className="font-semibold text-zinc-200">{row.label}</span>
                <span className="font-mono font-bold text-orange-400">
                  {carB.name}: {row.b}/100
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {/* Car A bar (right-aligned toward center) */}
                <div className="w-full bg-zinc-950 h-2.5 rounded-l-full overflow-hidden flex justify-end border border-zinc-800">
                  <div
                    className="h-full bg-gradient-to-l from-sky-400 to-sky-600 transition-all duration-300"
                    style={{ width: `${row.a}%` }}
                  />
                </div>
                {/* Car B bar (left-aligned from center) */}
                <div className="w-full bg-zinc-950 h-2.5 rounded-r-full overflow-hidden border border-zinc-800">
                  <div
                    className="h-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-300"
                    style={{ width: `${row.b}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Verdict Card */}
        <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 flex items-start gap-3">
          <GitCompareArrows className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs leading-relaxed">
            <div className="font-bold text-white uppercase tracking-wider">
              Head-to-Head Verdict Summary
            </div>
            <p className="text-zinc-300">{verdictText}</p>
          </div>
        </div>

        <div className="text-[11px] text-zinc-500 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span>
            Note: Stat bars are subjective relative guides. Turning radii and hitbox dimensions are
            identical across cars sharing a hitbox class (same 50/50, flick, aerial, and dribble
            scores); only subjective visual 3D alignment differs.
          </span>
        </div>
      </div>
    </div>
  );
}
