/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Compass, Eye, Sparkles, DollarSign, AlertCircle
} from 'lucide-react';

export interface PlanetSurveyData {
  id: string;
  name: string;
  system: string;
  faunaCount: number;
  floraCount: number;
  resourceCount: number;
  traitsCount: number;
  traits: string[];
  resources: string[];
  baseSlateValue: number;
  specialNote: string;
}

const SURVEY_PLANETS: PlanetSurveyData[] = [
  {
    id: 'jemison',
    name: 'Jemison',
    system: 'Alpha Centauri',
    faunaCount: 9,
    floraCount: 8,
    resourceCount: 5,
    traitsCount: 3,
    traits: ['Ecological Consortium', 'Global Glacial Recession', 'Sentient Microbial Colonies'],
    resources: ['Argon (Ar)', 'Chlorine (Cl)', 'Chlorosilanes (SiH3Cl)', 'Lead (Pb)', 'Water (H2O)'],
    baseSlateValue: 9200,
    specialNote: 'Has ocean biomes: land at a Coastal region (e.g. Coniferous Forest (Coast)) to scan aquatic fauna in the water if land biomes say 100%!'
  },
  {
    id: 'schrodinger_3',
    name: 'Schrodinger III',
    system: 'Schrodinger',
    faunaCount: 9,
    floraCount: 8,
    resourceCount: 6,
    traitsCount: 2,
    traits: ['Aeriform Life', 'Primordial Network'],
    resources: ['Argon (Ar)', 'Chlorine (Cl)', 'Cobalt (Co)', 'Iron (Fe)', 'Nickel (Ni)', 'Water (H2O)'],
    baseSlateValue: 12500,
    specialNote: 'Popular endgame XP farming destination: Swarming Foxbats in Hills/Mountain biomes drop Luxury Textile.'
  },
  {
    id: 'akila',
    name: 'Akila',
    system: 'Cheyenne',
    faunaCount: 10,
    floraCount: 5,
    resourceCount: 6,
    traitsCount: 2,
    traits: ['Crystalline Crust', 'Primordial Network'],
    resources: ['Aluminum (Al)', 'Argon (Ar)', 'Benzene (C6H6)', 'Cobalt (Co)', 'Nickel (Ni)', 'Water (H2O)'],
    baseSlateValue: 9800,
    specialNote: 'High predator density (Ashta) plus ocean/coastal species—check Coastal landing zones if stuck at 9/10 fauna.'
  },
  {
    id: 'porrima_2',
    name: 'Porrima II (Paradiso)',
    system: 'Porrima',
    faunaCount: 6,
    floraCount: 5,
    resourceCount: 4,
    traitsCount: 1,
    traits: ['Ecological Consortium'],
    resources: ['Caesium (Cs)', 'Chlorine (Cl)', 'Lithium (Li)', 'Water (H2O)'],
    baseSlateValue: 7600,
    specialNote: 'Tropical resort planet around Paradiso; also contains ocean fauna reachable from Coastal landing sites.'
  },
  {
    id: 'procyon_3',
    name: 'Procyon III',
    system: 'Procyon A',
    faunaCount: 10,
    floraCount: 5,
    resourceCount: 7,
    traitsCount: 3,
    traits: ['Coralline Landmass', 'Gravitational Anomaly', 'Psychotropic Biota'],
    resources: ['Argon (Ar)', 'Copper (Cu)', 'Fluorine (F)', 'Ionic Liquids (IL)', 'Neon (Ne)', 'Tetrafluorides (xF4)', 'Water (H2O)'],
    baseSlateValue: 11200,
    specialNote: 'Diverse cold/swamp biospheres with 10 fauna species and 3 traits including Gravitational Anomaly.'
  },
  {
    id: 'bessel_3_b',
    name: 'Bessel III-b (Moon)',
    system: 'Bessel',
    faunaCount: 0,
    floraCount: 0,
    resourceCount: 8,
    traitsCount: 1,
    traits: ['Gravitational Anomaly'],
    resources: ['Aluminum (Al)', 'Argon (Ar)', 'Cobalt (Co)', 'Iron (Fe)', 'Neon (Ne)', 'Nickel (Ni)', 'Platinum (Pt)', 'Water (H2O)'],
    baseSlateValue: 4500,
    specialNote: 'Barren moon with zero flora/fauna; 1 UT hour equals ~57 local hours, making its 4-mineral split biome famous for XP/XP-crafting outposts.'
  }
];

export const StarfieldPlanetSurveyChecklist: React.FC = () => {
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>('jemison');
  const [hasBotanySkill, setHasBotanySkill] = useState<boolean>(true); // Rank 1+ reduces scans to 4
  const [hasZoologySkill, setHasZoologySkill] = useState<boolean>(true); // Rank 1+ reduces scans to 4
  const [commerceRank, setCommerceRank] = useState<number>(3); // +10% to +25% sell price

  // Survey Progress Checklist per planet
  const [scannedFauna, setScannedFauna] = useState<number>(6);
  const [scannedFlora, setScannedFlora] = useState<number>(5);
  const [scannedResources, setScannedResources] = useState<number>(5);
  const [scannedTraits, setScannedTraits] = useState<number>(2);

  const planet = useMemo(() => {
    return SURVEY_PLANETS.find(p => p.id === selectedPlanetId) || SURVEY_PLANETS[0];
  }, [selectedPlanetId]);

  const handleSelectPlanet = (id: string) => {
    setSelectedPlanetId(id);
    const p = SURVEY_PLANETS.find(pl => pl.id === id) || SURVEY_PLANETS[0];
    setScannedFauna(Math.min(scannedFauna, p.faunaCount));
    setScannedFlora(Math.min(scannedFlora, p.floraCount));
    setScannedResources(p.resourceCount);
    setScannedTraits(Math.min(scannedTraits, p.traitsCount));
  };

  const stats = useMemo(() => {
    const totalItems = planet.faunaCount + planet.floraCount + planet.resourceCount + planet.traitsCount;
    const completedItems = scannedFauna + scannedFlora + scannedResources + scannedTraits;
    const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 100;
    const is100Percent = progressPercent >= 100;

    // Credit Payout Estimate: Vladimir Sall at The Eye pays 2.0x vendor value compared to standard vendors.
    const commerceMult = [1.0, 1.1, 1.15, 1.2, 1.25][commerceRank] || 1.0;
    const tradeAuthorityPayout = Math.round(planet.baseSlateValue * commerceMult);
    const vladimirPayout = Math.round(tradeAuthorityPayout * 2.0);

    return {
      totalItems,
      completedItems,
      progressPercent,
      is100Percent,
      tradeAuthorityPayout,
      vladimirPayout
    };
  }, [planet, scannedFauna, scannedFlora, scannedResources, scannedTraits, commerceRank]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold rounded-full uppercase tracking-wider flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" /> Hand Scanner & Survey CAD
              </span>
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold rounded-full">
                Vladimir Sall 2× Payout
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif">
              Planet Scan Flora/Fauna Completeness Checklist
            </h2>
            <p className="text-slate-400 text-sm max-w-2xl mt-1">
              Track 100% planetary survey slates for Flora, Fauna, Inorganic Minerals, and Planetary Traits. Solves missing ocean biomes and estimates survey slate credit value at The Eye.
            </p>
          </div>

          {/* Quick Select Planet Bar */}
          <div className="flex flex-wrap gap-2">
            {SURVEY_PLANETS.map(p => (
              <button
                key={p.id}
                onClick={() => handleSelectPlanet(p.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                  planet.id === p.id
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Survey Progress Bar */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 mt-2">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="font-semibold text-slate-300">
              Survey Slate Completion: <span className="text-cyan-400 font-bold">{planet.name}</span> ({planet.system}) — {stats.completedItems}/{stats.totalItems} Scanned
            </span>
            <span className={`font-black text-sm ${stats.is100Percent ? 'text-emerald-400' : 'text-amber-400'}`}>
              {stats.progressPercent}% {stats.is100Percent ? '• COMPLETE' : ''}
            </span>
          </div>
          <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden flex border border-slate-800">
            <div
              className={`h-full transition-all duration-300 ${stats.is100Percent ? 'bg-emerald-500' : 'bg-gradient-to-r from-cyan-500 to-amber-500'}`}
              style={{ width: `${stats.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Category Checklists */}
        <div className="lg:col-span-7 space-y-4">
          {/* Fauna Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" /> Fauna (Alien Wildlife) Scans
              </h3>
              <span className="text-xs font-bold text-emerald-400">{scannedFauna} / {planet.faunaCount} Species</span>
            </div>

            {planet.faunaCount > 0 ? (
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max={planet.faunaCount}
                  value={scannedFauna}
                  onChange={(e) => setScannedFauna(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
                <div className="text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasZoologySkill}
                      onChange={(e) => setHasZoologySkill(e.target.checked)}
                      className="rounded text-emerald-500 focus:ring-0"
                    />
                    <span>Zoology R1+ ({hasZoologySkill ? '4 scans/species' : '8 base scans/species'})</span>
                  </label>
                  <span>{scannedFauna === planet.faunaCount ? '✓ All Fauna Discovered' : `${planet.faunaCount - scannedFauna} Species Remaining`}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500">Zero native fauna on this celestial body.</div>
            )}
          </div>

          {/* Flora Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" /> Flora (Plant Life) Scans
              </h3>
              <span className="text-xs font-bold text-cyan-400">{scannedFlora} / {planet.floraCount} Species</span>
            </div>

            {planet.floraCount > 0 ? (
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max={planet.floraCount}
                  value={scannedFlora}
                  onChange={(e) => setScannedFlora(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
                <div className="text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasBotanySkill}
                      onChange={(e) => setHasBotanySkill(e.target.checked)}
                      className="rounded text-cyan-500 focus:ring-0"
                    />
                    <span>Botany R1+ ({hasBotanySkill ? '4 scans/species' : '8 base scans/species'})</span>
                  </label>
                  <span>{scannedFlora === planet.floraCount ? '✓ All Flora Discovered' : `${planet.floraCount - scannedFlora} Species Remaining`}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500">Zero native flora on this barren body.</div>
            )}
          </div>

          {/* Inorganic Resources Scanned */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" /> Inorganic Mineral Scans
              </h3>
              <span className="text-xs font-bold text-amber-400">{scannedResources} / {planet.resourceCount} Minerals</span>
            </div>
            <input
              type="range"
              min="0"
              max={planet.resourceCount}
              value={scannedResources}
              onChange={(e) => setScannedResources(parseInt(e.target.value))}
              className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
            />
          </div>

          {/* Planetary Traits Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-purple-400" /> Planetary Traits & Anomalies
              </h3>
              <span className="text-xs font-bold text-purple-400">{scannedTraits} / {planet.traitsCount} Traits</span>
            </div>

            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max={planet.traitsCount}
                value={scannedTraits}
                onChange={(e) => setScannedTraits(parseInt(e.target.value))}
                className="w-full accent-purple-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
              <div className="text-[11px] text-slate-400">
                Verified Traits on {planet.name}: <strong className="text-slate-200">{planet.traits.join(', ')}</strong>
              </div>
            </div>
          </div>

          {/* Ocean Biome Warning Alert */}
          <div className="p-3.5 bg-cyan-950/20 border border-cyan-500/30 rounded-xl text-xs space-y-1">
            <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-cyan-400" /> Biome Tip for {planet.name}:
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              {planet.specialNote}
            </p>
          </div>
        </div>

        {/* Right Column: Vladimir Sall Slate Payout & Vendor Analysis */}
        <div className="lg:col-span-5 space-y-4">
          {/* Credit Payout Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] text-amber-400 uppercase font-bold tracking-wider">Estimated Slate Value</span>
                <h3 className="text-xl font-bold text-white font-serif">Survey Data Payout</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-500/40 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-amber-400" />
              </div>
            </div>

            {/* Vladimir Payout (2x) vs Trade Authority */}
            <div className="space-y-2.5">
              <div className="bg-slate-950 border border-amber-500/30 rounded-lg p-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-amber-300">Vladimir Sall (The Eye)</div>
                  <div className="text-[10px] text-slate-400">Constellation 2.0× Premium (Est.)</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-amber-400">~{stats.vladimirPayout.toLocaleString()} CR</div>
                  <div className="text-[10px] text-emerald-400 font-semibold">BEST BUYER</div>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium text-slate-300">Trade Authority Vendor</div>
                  <div className="text-[10px] text-slate-500">Standard Vendor Payout (Est.)</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-300">~{stats.tradeAuthorityPayout.toLocaleString()} CR</div>
                  <div className="text-[10px] text-slate-500">50% less value</div>
                </div>
              </div>
            </div>

            {/* Commerce Perk Slider */}
            <div className="pt-2 border-t border-slate-800">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-400">Commerce Skill Rank:</span>
                <span className="text-amber-400 font-bold">Rank {commerceRank} (+{[0, 10, 15, 20, 25][commerceRank]}%)</span>
              </div>
              <input
                type="range"
                min="0"
                max="4"
                value={commerceRank}
                onChange={(e) => setCommerceRank(parseInt(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
            </div>

            <p className="text-[10px] text-slate-500">
              Note: Base slate credit values vary with biome complexity and trait density and are shown as approximate estimates.
            </p>
          </div>

          {/* Quick Inorganic Resources Tag List */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
            <div className="font-semibold text-slate-300 flex items-center justify-between">
              <span>Extractable Inorganic Minerals:</span>
              <span className="text-cyan-400 font-bold">{planet.resourceCount} Minerals</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {planet.resources.map((res, i) => (
                <span key={i} className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 text-[11px]">
                  {res}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default StarfieldPlanetSurveyChecklist;
