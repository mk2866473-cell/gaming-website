/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Sparkles, Shield, Layers, CheckCircle2, Info } from 'lucide-react';

const FACTIONS = ['Lightbearer', 'Mauler', 'Wilder', 'Graveborn', 'Celestial/Hypogean'] as const;

interface TierReq {
  tierName: string;
  sLevelCopiesCumulative: number; // 4-faction S-Level total copies from base
  aLevelCopiesCumulative: number; // 4-faction A-Level total Soul Sigils/copies from base
  celHypoCopiesCumulative: number; // Celestial/Hypogean total copies from base
  sLevelAcornsCumulative: number; // 50 (L) + 100 (M) + 200 (S) = 350 total
  aLevelAcornsCumulative: number; // 200 at Supreme only
  celHypoAcornsCumulative: number; // 0 (Celestial/Hypogean never use acorns)
}

const ASCENSION_TIERS: TierReq[] = [
  {
    tierName: 'Elite',
    sLevelCopiesCumulative: 1, // S-Level starts at Epic (1 copy)
    aLevelCopiesCumulative: 1,
    celHypoCopiesCumulative: 1, // Cel/Hypo starts at Epic (1 copy)
    sLevelAcornsCumulative: 0,
    aLevelAcornsCumulative: 0,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Elite+',
    sLevelCopiesCumulative: 1,
    aLevelCopiesCumulative: 2,
    celHypoCopiesCumulative: 1,
    sLevelAcornsCumulative: 0,
    aLevelAcornsCumulative: 0,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Epic',
    sLevelCopiesCumulative: 1,
    aLevelCopiesCumulative: 5,
    celHypoCopiesCumulative: 1,
    sLevelAcornsCumulative: 0,
    aLevelAcornsCumulative: 0,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Epic+',
    sLevelCopiesCumulative: 2,
    aLevelCopiesCumulative: 9,
    celHypoCopiesCumulative: 2,
    sLevelAcornsCumulative: 0,
    aLevelAcornsCumulative: 0,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Legendary',
    sLevelCopiesCumulative: 2,
    aLevelCopiesCumulative: 14,
    celHypoCopiesCumulative: 3,
    sLevelAcornsCumulative: 50,
    aLevelAcornsCumulative: 0,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Legendary+',
    sLevelCopiesCumulative: 4,
    aLevelCopiesCumulative: 22,
    celHypoCopiesCumulative: 4,
    sLevelAcornsCumulative: 50,
    aLevelAcornsCumulative: 0,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Mythic',
    sLevelCopiesCumulative: 4,
    aLevelCopiesCumulative: 32,
    celHypoCopiesCumulative: 6,
    sLevelAcornsCumulative: 150,
    aLevelAcornsCumulative: 0,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Mythic+',
    sLevelCopiesCumulative: 6,
    aLevelCopiesCumulative: 44,
    celHypoCopiesCumulative: 8,
    sLevelAcornsCumulative: 150,
    aLevelAcornsCumulative: 0,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Supreme',
    sLevelCopiesCumulative: 6,
    aLevelCopiesCumulative: 44,
    celHypoCopiesCumulative: 10,
    sLevelAcornsCumulative: 350, // +200 Acorns at Mythic+ -> Supreme
    aLevelAcornsCumulative: 200, // +200 Acorns at Mythic+ -> Supreme
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Supreme+',
    sLevelCopiesCumulative: 8,
    aLevelCopiesCumulative: 64,
    celHypoCopiesCumulative: 14, // 1 base + 13 duplicate copies
    sLevelAcornsCumulative: 350, // 0 additional acorns for Supreme -> Supreme+
    aLevelAcornsCumulative: 200, // 0 additional acorns for Supreme -> Supreme+
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Paragon 1',
    sLevelCopiesCumulative: 14, // +6
    aLevelCopiesCumulative: 109, // +45
    celHypoCopiesCumulative: 18, // +4
    sLevelAcornsCumulative: 350, // Paragon tiers use 0 acorns
    aLevelAcornsCumulative: 200,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Paragon 2',
    sLevelCopiesCumulative: 20, // +6
    aLevelCopiesCumulative: 154, // +45
    celHypoCopiesCumulative: 22, // +4
    sLevelAcornsCumulative: 350,
    aLevelAcornsCumulative: 200,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Paragon 3',
    sLevelCopiesCumulative: 29, // +9
    aLevelCopiesCumulative: 222, // +68
    celHypoCopiesCumulative: 28, // +6
    sLevelAcornsCumulative: 350,
    aLevelAcornsCumulative: 200,
    celHypoAcornsCumulative: 0,
  },
  {
    tierName: 'Paragon 4',
    sLevelCopiesCumulative: 38, // +9
    aLevelCopiesCumulative: 290, // +68
    celHypoCopiesCumulative: 34, // +6
    sLevelAcornsCumulative: 350,
    aLevelAcornsCumulative: 200,
    celHypoAcornsCumulative: 0,
  },
];

export default function AfkjAscensionPlannerTool() {
  const [heroRarity, setHeroRarity] = useState<'S-Level' | 'A-Level'>('S-Level');
  const [selectedFaction, setSelectedFaction] = useState<string>('Wilder');

  const [currentTierIndex, setCurrentTierIndex] = useState<number>(2); // Epic
  const [targetTierIndex, setTargetTierIndex] = useState<number>(9); // Supreme+

  const isCelHypo = selectedFaction === 'Celestial/Hypogean';
  const effectiveRarity = isCelHypo ? 'S-Level' : heroRarity;

  const minSelectableIndex = effectiveRarity === 'S-Level' ? 2 : 0; // S-Level & Cel/Hypo start at Epic
  const safeCurrentIndex = Math.max(minSelectableIndex, currentTierIndex);
  const safeTargetIndex = Math.max(safeCurrentIndex, targetTierIndex);

  const currentTier = ASCENSION_TIERS[safeCurrentIndex] || ASCENSION_TIERS[minSelectableIndex];
  const targetTier = ASCENSION_TIERS[safeTargetIndex] || ASCENSION_TIERS[9];

  const calcResults = useMemo(() => {
    let currentCopies: number;
    let targetCopies: number;
    let currentAcorns: number;
    let targetAcorns: number;

    if (isCelHypo) {
      currentCopies = currentTier.celHypoCopiesCumulative;
      targetCopies = targetTier.celHypoCopiesCumulative;
      currentAcorns = currentTier.celHypoAcornsCumulative;
      targetAcorns = targetTier.celHypoAcornsCumulative;
    } else if (effectiveRarity === 'S-Level') {
      currentCopies = currentTier.sLevelCopiesCumulative;
      targetCopies = targetTier.sLevelCopiesCumulative;
      currentAcorns = currentTier.sLevelAcornsCumulative;
      targetAcorns = targetTier.sLevelAcornsCumulative;
    } else {
      currentCopies = currentTier.aLevelCopiesCumulative;
      targetCopies = targetTier.aLevelCopiesCumulative;
      currentAcorns = currentTier.aLevelAcornsCumulative;
      targetAcorns = targetTier.aLevelAcornsCumulative;
    }

    const remainingCopies = Math.max(0, targetCopies - currentCopies);
    const remainingAcorns = Math.max(0, targetAcorns - currentAcorns);

    return {
      remainingCopies,
      remainingAcorns,
      totalCopiesToSupremePlus: isCelHypo ? 14 : effectiveRarity === 'S-Level' ? 8 : 64,
      totalAcornsToSupremePlus: isCelHypo ? 0 : effectiveRarity === 'S-Level' ? 350 : 200,
      acornTypeLabel: isCelHypo ? 'None Required (Soul Sigils Only)' : `${selectedFaction} / Omni-Acorns`,
      unlocksHeroFocus: safeTargetIndex >= 5, // Legendary+
      unlocksExclusiveWeapon: safeTargetIndex >= 7, // Mythic+
      unlocksEnhanceForce: safeTargetIndex >= 9, // Supreme+
      unlocksParagon: safeTargetIndex >= 10,
    };
  }, [isCelHypo, effectiveRarity, selectedFaction, currentTier, targetTier, safeTargetIndex]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 via-purple-900/20 to-zinc-900 border border-purple-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-500/80">
                HERO SOUL SIGILS &amp; ACORNS ENGINE
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Sparkles className="w-6 h-6 text-purple-400" />
              AFK Journey Hero Ascension &amp; Acorn Calculator
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Calculate exact duplicate Soul Sigils and Faction Acorns needed across S-Level (350 Acorns), A-Level (200 Acorns), Celestial/Hypogean (0 Acorns, 14 total copies), and Paragon tiers.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right shrink-0">
            <div>
              <div className="text-xs text-zinc-400">Copies / Sigils Needed</div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                {calcResults.remainingCopies} Copies
              </div>
            </div>
            <div className="border-l border-zinc-800 pl-4">
              <div className="text-xs text-zinc-400">Acorns Needed</div>
              <div className="text-2xl font-black text-purple-300 font-mono">
                {calcResults.remainingAcorns} Pcs
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Form Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Hero Rarity & Faction */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-400" />
            1. Hero Rarity &amp; Faction
          </h3>

          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Hero Base Rarity:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHeroRarity('S-Level')}
                className={`py-2 rounded-lg border text-xs font-bold transition-colors ${
                  effectiveRarity === 'S-Level'
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-400'
                }`}
              >
                S-Level (Starts Epic)
              </button>
              <button
                type="button"
                disabled={isCelHypo}
                onClick={() => setHeroRarity('A-Level')}
                className={`py-2 rounded-lg border text-xs font-bold transition-colors ${
                  isCelHypo
                    ? 'bg-zinc-950/30 border-zinc-800/50 text-zinc-600 cursor-not-allowed'
                    : effectiveRarity === 'A-Level'
                    ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-400'
                }`}
              >
                A-Level (Starts Elite)
              </button>
            </div>
            {isCelHypo && (
              <p className="text-[11px] text-amber-300/80 mt-1.5">
                Celestial &amp; Hypogean heroes are S-Level only, start at Epic, and require 0 Acorns.
              </p>
            )}
          </div>

          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Hero Faction:</label>
            <select
              value={selectedFaction}
              onChange={(e) => setSelectedFaction(e.target.value)}
              className="w-full bg-zinc-950 text-xs text-amber-300 font-semibold border border-zinc-800 rounded px-2.5 py-2 focus:border-purple-500 outline-none"
            >
              {FACTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3 bg-zinc-950/70 rounded-lg border border-zinc-800 text-xs space-y-1">
            <div className="text-zinc-400 flex justify-between">
              <span>Acorn Type:</span>
              <span className="text-purple-300 font-semibold">{calcResults.acornTypeLabel}</span>
            </div>
            <div className="text-zinc-400 flex justify-between">
              <span>Base → Supreme+ Total:</span>
              <span className="text-amber-300 font-mono font-bold">
                {calcResults.totalCopiesToSupremePlus} Copies · {calcResults.totalAcornsToSupremePlus} Acorns
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Current & Target Ascension */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-400" />
            2. Current → Target Tier
          </h3>

          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Current Ascension Tier:</label>
            <select
              value={safeCurrentIndex}
              onChange={(e) => {
                const next = parseInt(e.target.value, 10);
                setCurrentTierIndex(next);
                if (targetTierIndex < next) setTargetTierIndex(next);
              }}
              className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-2 focus:border-purple-500 outline-none"
            >
              {ASCENSION_TIERS.map((t, idx) => (
                <option key={t.tierName} value={idx} disabled={idx < minSelectableIndex}>
                  {t.tierName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Target Ascension Tier:</label>
            <select
              value={safeTargetIndex}
              onChange={(e) => setTargetTierIndex(parseInt(e.target.value, 10))}
              className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-2 focus:border-purple-500 outline-none"
            >
              {ASCENSION_TIERS.map((t, idx) => (
                <option key={t.tierName} value={idx} disabled={idx < safeCurrentIndex}>
                  {t.tierName}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3 rounded-lg bg-purple-950/20 border border-purple-500/25 flex items-start gap-2 text-[11px] text-zinc-300">
            <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <span>
              4-Faction Acorn gates: S-Level costs 50 (Legendary) + 100 (Mythic) + 200 (Supreme) = 350 total. A-Level costs 200 at Supreme only. Supreme+ and Paragon tiers require 0 Acorns.
            </span>
          </div>
        </div>

        {/* Card 3: Milestone Unlocks */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-purple-400" />
              Target Tier Milestone Unlocks
            </h3>

            <div className="space-y-2 text-xs">
              <div
                className={`p-3 rounded-lg border flex items-center justify-between ${
                  calcResults.unlocksHeroFocus
                    ? 'bg-sky-950/20 border-sky-500/40 text-sky-300'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-500'
                }`}
              >
                <span>Hero Focus Passive</span>
                <span className="font-bold">
                  {calcResults.unlocksHeroFocus ? 'UNLOCKED (Legendary+)' : 'Locked'}
                </span>
              </div>

              <div
                className={`p-3 rounded-lg border flex items-center justify-between ${
                  calcResults.unlocksExclusiveWeapon
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-500'
                }`}
              >
                <span>Exclusive Equipment (+1 to +25)</span>
                <span className="font-bold">
                  {calcResults.unlocksExclusiveWeapon ? 'UNLOCKED (Mythic+)' : 'Locked'}
                </span>
              </div>

              <div
                className={`p-3 rounded-lg border flex items-center justify-between ${
                  calcResults.unlocksEnhanceForce
                    ? 'bg-amber-950/20 border-amber-500/40 text-amber-300'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-500'
                }`}
              >
                <span>Enhance Force (Supreme+)</span>
                <span className="font-bold">
                  {calcResults.unlocksEnhanceForce ? 'UNLOCKED' : 'Locked'}
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-zinc-400 bg-zinc-950/60 p-2.5 rounded border border-zinc-800">
            Paragon 1 unlocks after upgrading 25 distinct heroes to Supreme+ (P2 requires 20 at P1; P3/P4 require 15 at the previous tier).
          </div>
        </div>
      </div>
    </div>
  );
}
