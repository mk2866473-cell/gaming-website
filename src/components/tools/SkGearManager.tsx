/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Shield, CheckCircle2, RefreshCw, Trash2, Award } from 'lucide-react';

const GEAR_SLOTS = [
  { id: 'weapon_1', label: 'Weapon Slot 1', category: 'Weapon', defaultMain: 'Physical / Magic ATK +2,850' },
  { id: 'weapon_2', label: 'Weapon Slot 2', category: 'Weapon', defaultMain: 'Physical / Magic ATK +2,850' },
  { id: 'armor_1', label: 'Armor Slot 1', category: 'Armor', defaultMain: 'Physical / Magic DEF +1,950' },
  { id: 'armor_2', label: 'Armor Slot 2', category: 'Armor', defaultMain: 'Physical / Magic DEF +1,950' },
  { id: 'accessory', label: 'Accessory', category: 'Accessory', defaultMain: 'Max HP +8,200 & CC Immunity' }
];

const GEAR_GRADES = [
  { id: 'mythic', name: 'Mythic (Awakened / Radiant)', color: 'text-amber-400', border: 'border-amber-500/50', bg: 'bg-amber-950/20', baseGold: 95000 },
  { id: 'legendary', name: 'Legendary (6★ High Tier)', color: 'text-red-400', border: 'border-red-500/40', bg: 'bg-red-950/20', baseGold: 50000 },
  { id: 'epic', name: 'Epic (5★ Tier)', color: 'text-purple-400', border: 'border-purple-500/40', bg: 'bg-purple-950/20', baseGold: 20000 },
  { id: 'rare', name: 'Rare (4★ Tier)', color: 'text-blue-400', border: 'border-blue-500/40', bg: 'bg-blue-950/20', baseGold: 6000 }
];

const SET_BONUSES = [
  { id: 'dragon_slayer', name: 'Dragon Slayer (Raid): Crit Rate +20%, Lethal Attack +20%' },
  { id: 'destruction', name: 'Destruction Set: All Damage +20%, Crit DMG +35%' },
  { id: 'swiftness', name: 'Swiftness Set: Speed +15, Turn Priority' },
  { id: 'guardian', name: 'Guardian / Aegis Set: Block Rate +20%, DMG Reduction +15%' },
  { id: 'bloodthirst', name: 'Bloodthirst Set: Lifesteal +20%, Max HP +15%' },
  { id: 'seven_knights', name: 'Seven Knights Relic: Skill Cooldown -10%, Counter Rate +25%' }
];

const SUBSTAT_OPTIONS = [
  { id: 'crit_rate', name: 'Crit Rate %', min: 2.5, max: 6.0, unit: '%' },
  { id: 'lethal_atk', name: 'Lethal / Weak Point %', min: 2.5, max: 6.0, unit: '%' },
  { id: 'speed', name: 'Speed', min: 2, max: 5, unit: '' },
  { id: 'counter_rate', name: 'Counter Rate %', min: 3.0, max: 6.0, unit: '%' },
  { id: 'block_rate', name: 'Block Rate %', min: 3.0, max: 6.0, unit: '%' },
  { id: 'max_hp_pct', name: 'Max HP %', min: 3.0, max: 8.0, unit: '%' },
  { id: 'atk_pct', name: 'Attack %', min: 3.0, max: 8.0, unit: '%' },
  { id: 'def_pct', name: 'Defense %', min: 3.0, max: 8.0, unit: '%' }
];

export default function SkGearManager() {
  const [selectedSlot, setSelectedSlot] = useState<string>('weapon_1');
  const [gradeId, setGradeId] = useState<string>('mythic');
  const [setId, setSetId] = useState<string>('dragon_slayer');
  const [refinementLevel, setRefinementLevel] = useState<number>(10);
  
  // 4 substats
  const [substats, setSubstats] = useState<{ type: string; value: number }[]>([
    { type: 'crit_rate', value: 5.5 },
    { type: 'lethal_atk', value: 5.2 },
    { type: 'atk_pct', value: 7.2 },
    { type: 'speed', value: 4 }
  ]);

  const updateSubstat = (index: number, field: 'type' | 'value', val: any) => {
    setSubstats(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const valuation = useMemo(() => {
    let score = 0;
    const offensiveStats = ['crit_rate', 'lethal_atk', 'atk_pct', 'speed'];
    const defensiveStats = ['counter_rate', 'block_rate', 'max_hp_pct', 'def_pct'];
    let desirableCount = 0;

    const currentSlotObj = GEAR_SLOTS.find(s => s.id === selectedSlot) || GEAR_SLOTS[0];
    const isWeapon = currentSlotObj.category === 'Weapon';
    const relevantStats = isWeapon ? offensiveStats : defensiveStats;

    substats.forEach(s => {
      if (relevantStats.includes(s.type)) {
        desirableCount++;
        score += 25 * (s.value / 6.0);
      } else {
        score += 12;
      }
    });

    // Grade modifier
    if (gradeId === 'mythic') score *= 1.2;
    else if (gradeId === 'legendary') score *= 1.0;
    else if (gradeId === 'epic') score *= 0.75;
    else score *= 0.5;

    // Sell gold calculation
    const currentGrade = GEAR_GRADES.find(g => g.id === gradeId) || GEAR_GRADES[0];
    const sellGold = Math.floor(currentGrade.baseGold * (1 + refinementLevel * 0.15));

    let decision: 'KEEP_GOD' | 'KEEP_SOLID' | 'REROLL' | 'SELL';
    let verdictTitle: string;
    let verdictColor: string;
    let verdictIcon = CheckCircle2;
    let reason: string;

    if (gradeId === 'rare') {
      decision = 'SELL';
      verdictTitle = 'DISMANTLE / SELL FOR GOLD';
      verdictColor = 'text-rose-400 border-rose-500/40 bg-rose-950/20';
      verdictIcon = Trash2;
      reason = 'Rare gear has lower stat ceilings and should be dismantled or sold for gold.';
    } else if (score >= 88) {
      decision = 'KEEP_GOD';
      verdictTitle = 'LOCK GEAR: GOD-ROLL PIECE';
      verdictColor = 'text-amber-400 border-amber-500/40 bg-amber-950/20';
      verdictIcon = Award;
      reason = 'Excellent stat synergy with high roll ranges. Priority for +15 Awakening refinement!';
    } else if (score >= 58 || desirableCount >= 2) {
      decision = 'KEEP_SOLID';
      verdictTitle = 'KEEP: SOLID VIABLE GEAR';
      verdictColor = 'text-emerald-400 border-emerald-500/40 bg-emerald-950/20';
      verdictIcon = CheckCircle2;
      reason = 'Good base stats suitable for secondary arena heroes or Raid team DPS.';
    } else if (gradeId === 'mythic' || gradeId === 'legendary') {
      decision = 'REROLL';
      verdictTitle = 'RE-ROLL SUBSTATS VIA REFORGING';
      verdictColor = 'text-cyan-400 border-cyan-500/40 bg-cyan-950/20';
      verdictIcon = RefreshCw;
      reason = 'Equipment tier is high, but substats lack synergy. Re-roll with Reforge Stones.';
    } else {
      decision = 'SELL';
      verdictTitle = 'SELL GEAR';
      verdictColor = 'text-rose-400 border-rose-500/40 bg-rose-950/20';
      verdictIcon = Trash2;
      reason = 'Low substat synergy with insufficient combat utility.';
    }

    return {
      score: Math.min(100, Math.round(score)),
      desirableCount,
      sellGold,
      decision,
      verdictTitle,
      verdictColor,
      verdictIcon,
      reason
    };
  }, [gradeId, refinementLevel, substats, selectedSlot]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-950/40 via-blue-900/20 to-zinc-900 border border-blue-500/30 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
              <Shield className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 font-mono">
                  Seven Knights Gear Chamber
                </span>
                <span className="text-zinc-600">·</span>
                <span className="text-[10px] font-mono text-zinc-400">Weapon / Armor / Accessory Sets</span>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Gear Reforge & Valuation Engine</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Evaluate Seven Knights Weapon (Slots 1 & 2), Armor (Slots 1 & 2), and Accessory gear sets, refinement grades, and substats.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 px-4 py-3 rounded-xl border border-zinc-800">
            <div>
              <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Gear Quality Score</div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                {valuation.score} / 100
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Equipment Slot Selector (Real Seven Knights slots: Weapon 1, Weapon 2, Armor 1, Armor 2, Accessory) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {GEAR_SLOTS.map(slot => (
          <button
            key={slot.id}
            onClick={() => setSelectedSlot(slot.id)}
            className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              selectedSlot === slot.id
                ? 'bg-blue-500/20 border-blue-400 text-white shadow-md shadow-blue-950/20'
                : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
            }`}
          >
            <div className="text-xs font-bold">{slot.label}</div>
            <div className="text-[10px] text-zinc-500 truncate mt-0.5">{slot.defaultMain}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Specifications */}
        <div className="lg:col-span-7 bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">
                Equipment Grade
              </label>
              <select
                value={gradeId}
                onChange={e => setGradeId(e.target.value)}
                className="w-full bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-white text-xs font-medium cursor-pointer"
              >
                {GEAR_GRADES.map(g => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">
                Set Affinity
              </label>
              <select
                value={setId}
                onChange={e => setSetId(e.target.value)}
                className="w-full bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-white text-xs font-medium cursor-pointer"
              >
                {SET_BONUSES.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-zinc-400 font-bold uppercase tracking-wider">Refinement Level (+0 to +15)</span>
              <span className="text-blue-400 font-mono font-bold">+{refinementLevel}</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              value={refinementLevel}
              onChange={e => setRefinementLevel(Number(e.target.value))}
              className="w-full h-2 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Substats */}
          <div className="space-y-3 pt-2 border-t border-zinc-800">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
              Substats Configuration (4 Rolls)
            </span>

            <div className="space-y-2.5">
              {substats.map((s, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-zinc-950 p-2.5 rounded-lg border border-zinc-850">
                  <div className="col-span-7">
                    <select
                      value={s.type}
                      onChange={e => updateSubstat(idx, 'type', e.target.value)}
                      className="w-full bg-transparent text-white text-xs outline-none cursor-pointer"
                    >
                      {SUBSTAT_OPTIONS.map(opt => (
                        <option key={opt.id} value={opt.id} className="bg-zinc-900 text-white">
                          {opt.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-5 flex items-center gap-1.5 justify-end">
                    <input
                      type="number"
                      step="0.1"
                      value={s.value}
                      onChange={e => updateSubstat(idx, 'value', Number(e.target.value))}
                      className="w-16 bg-zinc-900 px-2 py-1 rounded text-right text-white font-mono text-xs border border-zinc-800"
                    />
                    <span className="text-zinc-500 text-xs w-4">
                      {SUBSTAT_OPTIONS.find(o => o.id === s.type)?.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Recommendation & Gold Value */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className={`p-5 rounded-xl border ${valuation.verdictColor} space-y-3`}>
            <div className="flex items-center gap-2.5">
              <valuation.verdictIcon className="w-5 h-5 shrink-0" />
              <h4 className="text-sm font-bold font-mono uppercase tracking-wider">
                {valuation.verdictTitle}
              </h4>
            </div>
            <p className="text-xs leading-relaxed opacity-90">
              {valuation.reason}
            </p>
          </div>

          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Seven Knights Gear Rules</h4>
            <ul className="text-xs text-zinc-300 space-y-2 list-disc pl-4">
              <li>Seven Knights heroes equip <strong>2 Weapons, 2 Armors, and 1 Accessory</strong>.</li>
              <li>Weapons grant Physical/Magic Attack and roll Crit Rate, Lethal Attack, or Speed.</li>
              <li>Armors grant Physical/Magic Defense and roll Counter Rate, Block Rate, or Max HP.</li>
              <li>Accessories provide unique CC immunities, extra Crit DMG, or Lifesteal.</li>
            </ul>

            <div className="pt-2 border-t border-zinc-800 flex justify-between items-center text-xs text-zinc-400">
              <span>Estimated Salvage / Sell:</span>
              <span className="font-mono text-amber-400 font-bold">{valuation.sellGold.toLocaleString()} Gold</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
