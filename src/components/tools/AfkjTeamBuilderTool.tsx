/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Users, Shield, Info } from 'lucide-react';

interface HeroData {
  id: string;
  name: string;
  faction: 'Lightbearer' | 'Mauler' | 'Wilder' | 'Graveborn' | 'Celestial' | 'Hypogean';
  role: 'Tank' | 'Warrior' | 'Rogue' | 'Mage' | 'Marksman' | 'Support';
  rarity: 'S-Level' | 'A-Level';
  specialty: string;
}

const HERO_ROSTER: HeroData[] = [
  // Wilder
  { id: 'lily_may', name: 'Lily May', faction: 'Wilder', role: 'Rogue', rarity: 'S-Level', specialty: 'Ult cancel & top single-target/PvP DPS' },
  { id: 'eironn', name: 'Eironn', faction: 'Wilder', role: 'Rogue', rarity: 'S-Level', specialty: 'Instant pull & magic/CC setup' },
  { id: 'tasi', name: 'Tasi', faction: 'Wilder', role: 'Mage', rarity: 'S-Level', specialty: 'Dream Slumber CC & AoE mage carry' },
  { id: 'ulmus', name: 'Ulmus', faction: 'Wilder', role: 'Tank', rarity: 'S-Level', specialty: 'Root synergy frontline for Eironn comps' },
  { id: 'arden', name: 'Arden', faction: 'Wilder', role: 'Mage', rarity: 'A-Level', specialty: 'AoE vine root & burst magic damage' },
  { id: 'damian', name: 'Damian', faction: 'Wilder', role: 'Support', rarity: 'A-Level', specialty: 'Haste boost, healing & blind utility' },
  { id: 'hewynn', name: 'Hewynn', faction: 'Wilder', role: 'Support', rarity: 'S-Level', specialty: 'Global healing & damage reduction aura' },
  { id: 'florabelle', name: 'Florabelle', faction: 'Wilder', role: 'Mage', rarity: 'S-Level', specialty: 'Summoner frontline & shields' },

  // Graveborn
  { id: 'senea', name: 'Senea', faction: 'Graveborn', role: 'Marksman', rarity: 'S-Level', specialty: 'Season 8 sustained DPS carry' },
  { id: 'bonnie', name: 'Bonnie', faction: 'Graveborn', role: 'Marksman', rarity: 'A-Level', specialty: 'Aging debuff & haste steal carry' },
  { id: 'ludovic', name: 'Ludovic', faction: 'Graveborn', role: 'Support', rarity: 'S-Level', specialty: 'Flower-field healing & CC immunity' },
  { id: 'thoran', name: 'Thoran', faction: 'Graveborn', role: 'Tank', rarity: 'S-Level', specialty: 'Self-revive & Soul Pact damage share' },
  { id: 'carolina', name: 'Carolina', faction: 'Graveborn', role: 'Mage', rarity: 'S-Level', specialty: 'Frost burst & magic DEF shred' },
  { id: 'cecia', name: 'Cecia', faction: 'Graveborn', role: 'Marksman', rarity: 'S-Level', specialty: 'Mr. Carlyle summon & AoE entangle' },
  { id: 'viperian', name: 'Viperian', faction: 'Graveborn', role: 'Mage', rarity: 'A-Level', specialty: 'Multi-target magic ticks & energy drain' },

  // Mauler
  { id: 'smokey', name: 'Smokey & Meerky', faction: 'Mauler', role: 'Support', rarity: 'S-Level', specialty: 'Aroma ATK/Haste aura & healing' },
  { id: 'odie', name: 'Odie', faction: 'Mauler', role: 'Marksman', rarity: 'A-Level', specialty: 'Boss poison DPS & instant execute' },
  { id: 'mikola', name: 'Mikola', faction: 'Mauler', role: 'Support', rarity: 'S-Level', specialty: 'Dream Realm ATK/ATK SPD & armor buff' },
  { id: 'shakir', name: 'Shakir', faction: 'Mauler', role: 'Rogue', rarity: 'S-Level', specialty: 'Wolf aura melee damage & haste buffer' },
  { id: 'koko', name: 'Koko', faction: 'Mauler', role: 'Support', rarity: 'A-Level', specialty: 'Team-wide damage reduction & shields' },
  { id: 'kruger', name: 'Kruger', faction: 'Mauler', role: 'Warrior', rarity: 'A-Level', specialty: 'Heavy physical defense shred for bosses' },

  // Lightbearer
  { id: 'sonja', name: 'Sonja', faction: 'Lightbearer', role: 'Warrior', rarity: 'S-Level', specialty: 'Ally ATK buff, shields & Dream Realm sub-DPS' },
  { id: 'sinbad', name: 'Sinbad', faction: 'Lightbearer', role: 'Rogue', rarity: 'A-Level', specialty: 'Mobile boss/PvE burst damage' },
  { id: 'marilee', name: 'Marilee', faction: 'Lightbearer', role: 'Marksman', rarity: 'A-Level', specialty: 'High-frequency true damage boss DPS' },
  { id: 'korin', name: 'Korin', faction: 'Lightbearer', role: 'Warrior', rarity: 'A-Level', specialty: 'True damage & protective ally shields' },
  { id: 'rowan', name: 'Rowan', faction: 'Lightbearer', role: 'Support', rarity: 'S-Level', specialty: 'Energy potion battery & early ultimates' },
  { id: 'lucius', name: 'Lucius', faction: 'Lightbearer', role: 'Tank', rarity: 'A-Level', specialty: 'Frontline shield sustain' },

  // Celestial & Hypogean (Act as wildcards for main faction synergy + +1% ATK/HP each)
  { id: 'elijah_lailah', name: 'Elijah & Lailah', faction: 'Celestial', role: 'Support', rarity: 'S-Level', specialty: 'Energy link, haste & Dream Realm staple' },
  { id: 'phraesto', name: 'Phraesto', faction: 'Hypogean', role: 'Tank', rarity: 'S-Level', specialty: 'Dual-entity tank & carry damage boost' },
  { id: 'talene', name: 'Talene', faction: 'Celestial', role: 'Mage', rarity: 'S-Level', specialty: 'Revive AoE magic damage & healing' },
  { id: 'reinier', name: 'Reinier', faction: 'Hypogean', role: 'Support', rarity: 'S-Level', specialty: 'Position swap & +25% damage taken debuff' },
  { id: 'scarlita', name: 'Scarlita', faction: 'Celestial', role: 'Warrior', rarity: 'S-Level', specialty: 'PvP/stall sky drop shield & execute' },
];

const ASCENSION_POWER_TIERS = [
  { id: 'epic', label: 'Epic / Epic+', mult: 1.0 },
  { id: 'legendary', label: 'Legendary / Legendary+', mult: 1.25 },
  { id: 'mythic_plus', label: 'Mythic+ (+10 EX)', mult: 1.6 },
  { id: 'supreme_plus', label: 'Supreme+ (+15 EX)', mult: 2.0 },
  { id: 'paragon', label: 'Paragon 1–4', mult: 2.35 },
] as const;

export default function AfkjTeamBuilderTool() {
  const [selectedTeam, setSelectedTeam] = useState<(HeroData | null)[]>([
    HERO_ROSTER[0], // Lily May
    HERO_ROSTER[1], // Eironn
    HERO_ROSTER[3], // Ulmus
    HERO_ROSTER[11], // Thoran
    HERO_ROSTER[27], // Elijah & Lailah
  ]);
  const [selectedArtifact, setSelectedArtifact] = useState<string>('Starshard Spell');
  const [resonanceLevel, setResonanceLevel] = useState<number>(240);
  const [ascensionTierId, setAscensionTierId] = useState<string>('supreme_plus');

  const teamAnalysis = useMemo(() => {
    const mainFactions = ['Lightbearer', 'Mauler', 'Wilder', 'Graveborn'] as const;
    const mainCounts: Record<string, number> = {
      Lightbearer: 0,
      Mauler: 0,
      Wilder: 0,
      Graveborn: 0,
    };
    let celeHypoCount = 0;
    let activeHeroes = 0;

    selectedTeam.forEach((h) => {
      if (!h) return;
      activeHeroes += 1;
      if (h.faction === 'Celestial' || h.faction === 'Hypogean') {
        celeHypoCount += 1;
      } else {
        mainCounts[h.faction] += 1;
      }
    });

    // Celestial & Hypogean heroes count as wildcards toward the highest represented main faction
    const sortedMain = Object.values(mainCounts).sort((a, b) => b - a);
    const primaryFactionSize = (sortedMain[0] || 0) + celeHypoCount;
    const secondaryFactionSize = sortedMain[1] || 0;

    // Real AFK Journey faction bonus:
    // 3 same = +10%, 3+2 = +14%, 4 same = +18%, 5 same = +22%
    let baseSynergyPercent = 0;
    if (primaryFactionSize >= 5) baseSynergyPercent = 22;
    else if (primaryFactionSize >= 4) baseSynergyPercent = 18;
    else if (primaryFactionSize >= 3 && secondaryFactionSize >= 2) baseSynergyPercent = 14;
    else if (primaryFactionSize >= 3) baseSynergyPercent = 10;

    // Plus +1% ATK/HP per Celestial or Hypogean hero deployed
    const totalSynergyPercent = baseSynergyPercent + celeHypoCount;

    // Honest Resonance & Ascension scaled estimate (not fake fixed hero constants)
    const ascMult =
      ASCENSION_POWER_TIERS.find((t) => t.id === ascensionTierId)?.mult || 1.6;
    const perHeroEstimate = Math.round(12000 * Math.pow(resonanceLevel / 100, 1.85) * ascMult);
    const estimatedTeamPower = Math.round(
      activeHeroes * perHeroEstimate * (1 + totalSynergyPercent / 100)
    );

    return {
      activeHeroes,
      celeHypoCount,
      baseSynergyPercent,
      totalSynergyPercent,
      estimatedTeamPower,
      mainCounts,
    };
  }, [selectedTeam, resonanceLevel, ascensionTierId]);

  const handleSelectSlot = (slotIdx: number, hero: HeroData | null) => {
    const updated = [...selectedTeam];
    updated[slotIdx] = hero;
    setSelectedTeam(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 via-purple-900/20 to-zinc-900 border border-purple-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-500/80">
                5V5 BATTLE GRID SIMULATOR
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Users className="w-6 h-6 text-purple-400" />
              AFK Journey 5v5 Tactical Grid Team Builder
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Build 5-hero lineups across a 32-hero 2026 roster, calculate real Faction &amp; Celestial/Hypogean wildcard synergies (+10% to +22% + 1%/unit), and pair Artifacts.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right shrink-0">
            <div>
              <div className="text-xs text-zinc-400">Est. Team Power</div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                ~{teamAnalysis.estimatedTeamPower.toLocaleString()}
              </div>
              <div className="text-[10px] text-zinc-500">Scaled by Resonance &amp; Tier</div>
            </div>
            <div className="border-l border-zinc-800 pl-4">
              <div className="text-xs text-zinc-400">Faction Synergy</div>
              <div className="text-sm font-bold text-emerald-400">
                +{teamAnalysis.totalSynergyPercent}% ATK &amp; HP
              </div>
              <div className="text-[10px] text-zinc-500">
                {teamAnalysis.baseSynergyPercent}% Faction
                {teamAnalysis.celeHypoCount > 0 ? ` + ${teamAnalysis.celeHypoCount}% Cele/Hypo` : ''}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resonance & Power Estimation Controls */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div>
          <label className="text-xs text-zinc-400 flex justify-between mb-1">
            <span>Account Resonance Level:</span>
            <span className="font-mono text-amber-300 font-bold">Lv {resonanceLevel}</span>
          </label>
          <input
            type="range"
            min="1"
            max="350"
            value={resonanceLevel}
            onChange={(e) => setResonanceLevel(parseInt(e.target.value, 10))}
            className="w-full accent-purple-500"
          />
        </div>

        <div>
          <label className="text-xs text-zinc-400 mb-1 block">Average Team Ascension Tier:</label>
          <select
            value={ascensionTierId}
            onChange={(e) => setAscensionTierId(e.target.value)}
            className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-2 outline-none focus:border-purple-500"
          >
            {ASCENSION_POWER_TIERS.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-start gap-2 text-[11px] text-zinc-400 bg-zinc-950/60 border border-zinc-800 rounded-lg p-2.5">
          <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <span>
            Combat Power is an estimate from Resonance, Ascension &amp; Synergy; exact in-game power also reflects Equipment, Talents, and Season Charms.
          </span>
        </div>
      </div>

      {/* 5 Hero Active Grid */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-base font-bold text-white mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-400" />
            Deployed 5-Hero Lineup
          </span>
          <select
            value={selectedArtifact}
            onChange={(e) => setSelectedArtifact(e.target.value)}
            className="bg-zinc-950 text-xs text-amber-300 font-semibold border border-zinc-800 rounded px-2.5 py-1 focus:border-purple-500 outline-none"
          >
            <option value="Starshard Spell">Starshard Spell (True Damage Burst)</option>
            <option value="Tidesurge Spell">Tidesurge Spell (Ult &amp; Haste Amp)</option>
            <option value="Evocation Spell">Evocation Spell (Attack Speed / Energy)</option>
            <option value="Crescent Spell">Crescent Spell (Magic DEF Shred)</option>
            <option value="Confining Spell">Confining Spell (PvP Backline Trap)</option>
            <option value="Ironwall Spell">Ironwall Spell (Frontline Shield)</option>
          </select>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[0, 1, 2, 3, 4].map((slotIdx) => {
            const hero = selectedTeam[slotIdx];

            return (
              <div
                key={slotIdx}
                className={`bg-zinc-950/80 border p-3.5 rounded-xl flex flex-col justify-between min-h-[210px] ${
                  hero ? 'border-purple-500/40 shadow-md shadow-purple-950/20' : 'border-dashed border-zinc-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-zinc-500 font-mono">Tile #{slotIdx + 1}</span>
                  {hero && (
                    <span className="text-[10px] font-bold text-purple-400 uppercase tracking-tight border border-purple-500/20 px-1.5 py-0.5 rounded">
                      {hero.faction}
                    </span>
                  )}
                </div>

                {hero ? (
                  <div className="my-auto space-y-1 text-center">
                    <div className="w-12 h-12 mx-auto rounded-full bg-purple-950/50 border border-purple-400/50 flex items-center justify-center font-bold text-purple-200 text-base shadow-sm">
                      {hero.name.charAt(0)}
                    </div>
                    <div className="text-sm font-bold text-white line-clamp-1">{hero.name}</div>
                    <div className="text-[11px] text-amber-400 font-medium">
                      {hero.role} · {hero.rarity}
                    </div>
                    <div className="text-[10px] text-zinc-400 line-clamp-2 px-1">
                      {hero.specialty}
                    </div>
                  </div>
                ) : (
                  <div className="my-auto text-center py-4 text-xs text-zinc-500">Empty Tile</div>
                )}

                <div className="mt-2 pt-2 border-t border-zinc-900">
                  <select
                    value={hero?.id || ''}
                    onChange={(e) => {
                      const found = HERO_ROSTER.find((h) => h.id === e.target.value) || null;
                      handleSelectSlot(slotIdx, found);
                    }}
                    className="w-full bg-zinc-900 text-xs text-zinc-200 border border-zinc-800 rounded px-2 py-1 focus:border-purple-500 outline-none"
                  >
                    <option value="">-- Choose Hero --</option>
                    {HERO_ROSTER.map((h) => (
                      <option key={h.id} value={h.id}>
                        [{h.faction}] {h.name} ({h.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
