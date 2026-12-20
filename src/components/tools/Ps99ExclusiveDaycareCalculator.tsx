/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Building2, Sparkles, Diamond, Clock, Award, CheckCircle2, 
  RotateCcw, Copy, Check, ShieldCheck, Flame, Info, ChevronRight 
} from 'lucide-react';
import { formatGems } from '../../data/ps99Data';

export type ExclusiveDaycareTier = 'huge_common' | 'huge_mid' | 'huge_rare' | 'huge_ultra' | 'titanic' | 'gargantuan';

interface PetSlotInput {
  id: string;
  name: string;
  tier: ExclusiveDaycareTier;
  level: number;
  shiny: boolean;
  golden: boolean;
  rainbow: boolean;
}

const TIER_CONFIG: Record<ExclusiveDaycareTier, { label: string; baseDaily: number; existDesc: string; badgeColor: string }> = {
  huge_common: {
    label: 'Huge (Common, >50k exist)',
    baseDaily: 1500000, // 1.5M/day
    existDesc: 'e.g. Huge Happy Rock, Hell Rock',
    badgeColor: 'text-amber-300 bg-amber-950/40 border-amber-600/40'
  },
  huge_mid: {
    label: 'Huge (Mid-Tier, 10k–50k exist)',
    baseDaily: 3500000, // 3.5M/day
    existDesc: 'e.g. Huge Poseidon Corgi, Peacock',
    badgeColor: 'text-sky-300 bg-sky-950/40 border-sky-600/40'
  },
  huge_rare: {
    label: 'Huge (Rare, 1k–10k exist)',
    baseDaily: 7500000, // 7.5M/day
    existDesc: 'e.g. Huge Balloon Dragon, Mini-Game Huges',
    badgeColor: 'text-purple-300 bg-purple-950/40 border-purple-600/40'
  },
  huge_ultra: {
    label: 'Huge (Ultra Rare, <1k exist)',
    baseDaily: 15000000, // 15M/day
    existDesc: 'e.g. Huge Cat, Secret / Kiosk Exclusives',
    badgeColor: 'text-rose-300 bg-rose-950/40 border-rose-600/40'
  },
  titanic: {
    label: 'Titanic Pet (<500 exist)',
    baseDaily: 50000000, // 50M/day
    existDesc: 'e.g. Titanic Hubert, Dominus Astra',
    badgeColor: 'text-amber-400 bg-amber-950/60 border-amber-500'
  },
  gargantuan: {
    label: 'Gargantuan Pet (<50 exist)',
    baseDaily: 150000000, // 150M/day
    existDesc: 'e.g. Gargantuan Dominus, Ultimate flex',
    badgeColor: 'text-cyan-300 bg-cyan-950/60 border-cyan-400'
  }
};

const DURATION_BONUS: Record<number, number> = {
  4: 1.0,   // Standard term (4 days)
  12: 1.15, // +15% commitment bonus (12 days)
  30: 1.35  // +35% commitment bonus (30 days)
};

export default function Ps99ExclusiveDaycareCalculator() {
  const [slots, setSlots] = useState<PetSlotInput[]>([
    { id: '1', name: 'Huge Happy Rock', tier: 'huge_common', level: 99, shiny: false, golden: true, rainbow: false },
    { id: '2', name: 'Huge Poseidon Corgi', tier: 'huge_mid', level: 85, shiny: false, golden: false, rainbow: false },
    { id: '3', name: 'Huge Balloon Dragon', tier: 'huge_rare', level: 99, shiny: true, golden: false, rainbow: false },
    { id: '4', name: 'Titanic Hubert', tier: 'titanic', level: 99, shiny: false, golden: false, rainbow: false }
  ]);
  const [durationDays, setDurationDays] = useState<4 | 12 | 30>(12);
  const [copied, setCopied] = useState(false);

  const addSlot = () => {
    if (slots.length >= 10) return;
    setSlots(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        name: `Huge Pet #${prev.length + 1}`,
        tier: 'huge_common',
        level: 80,
        shiny: false,
        golden: false,
        rainbow: false
      }
    ]);
  };

  const removeSlot = (id: string) => {
    if (slots.length <= 1) return;
    setSlots(prev => prev.filter(s => s.id !== id));
  };

  const updateSlot = (id: string, updates: Partial<PetSlotInput>) => {
    setSlots(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const earnings = useMemo(() => {
    let totalDiamonds = 0;
    let totalDiamondsPerDay = 0;
    const termBonus = DURATION_BONUS[durationDays] || 1.0;

    const details = slots.map(slot => {
      const config = TIER_CONFIG[slot.tier] || TIER_CONFIG.huge_common;
      const baseDaily = config.baseDaily;

      // Level scaling: +0.5% per level, up to +50% at level 99
      const levelMult = 1 + (Math.min(99, Math.max(1, slot.level)) / 99) * 0.5;

      // Variant multipliers: gold +20%, rainbow +50%, shiny +100%
      let variantMult = 1.0;
      if (slot.golden) variantMult += 0.20;
      if (slot.rainbow) variantMult += 0.50;
      if (slot.shiny) variantMult += 1.00;

      const dailyRate = Math.round(baseDaily * levelMult * variantMult * termBonus);
      const totalPayout = dailyRate * durationDays;

      totalDiamondsPerDay += dailyRate;
      totalDiamonds += totalPayout;

      return {
        ...slot,
        dailyRate,
        totalPayout,
        config
      };
    });

    return {
      totalDiamonds,
      totalDiamondsPerDay,
      details
    };
  }, [slots, durationDays]);

  const handleCopy = () => {
    const text = [
      `🏰 PS99 EXCLUSIVE DAYCARE EARNINGS MANIFEST`,
      `• Total Pets Enrolled: ${slots.length} (Huge / Titanic / Gargantuan only)`,
      `• Lockup Term: ${durationDays} Days (+${Math.round(((DURATION_BONUS[durationDays] || 1) - 1) * 100)}% Duration Bonus)`,
      `• Projected Total Payout: 💎 ${formatGems(earnings.totalDiamonds)} Gems`,
      `• Daily Generation Rate: 💎 ${formatGems(earnings.totalDiamondsPerDay)} Gems / Day`,
      `• Enrolled Breakdown:`,
      ...earnings.details.map((d, i) => `  ${i + 1}. ${d.name} (${d.config.label}, Lv ${d.level}) → 💎 ${formatGems(d.dailyRate)}/day (Total: 💎 ${formatGems(d.totalPayout)})`)
    ].join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 font-sans text-slate-100">
      {/* Header Card */}
      <div className="relative bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border-2 border-sky-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-sky-500/20 pb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-sky-950 border border-sky-500/50 rounded-xl text-sky-400 shadow-lg">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-sky-400 bg-sky-950/80 px-2.5 py-0.5 rounded border border-sky-500/30">
                PET SIMULATOR 99 EXCLUSIVE DAYCARE
              </span>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white uppercase mt-1">
                Exclusive Daycare Calculator
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Authentic exist-count rarity model for Huge, Titanic, and Gargantuan pets over 4, 12, or 30 day lockups.
              </p>
            </div>
          </div>

          <button
            onClick={handleCopy}
            className="px-4 py-2.5 text-xs font-bold rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 transition font-mono flex items-center gap-1.5 shadow-lg shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Manifest Copied!' : 'Copy Daycare Manifest'}
          </button>
        </div>

        {/* Live Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
          <div className="bg-[#090d16] border border-sky-500/30 rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-400 block">Total Lockup Payout</span>
              <span className="text-xl sm:text-2xl font-black text-amber-400 font-mono">
                💎 {formatGems(earnings.totalDiamonds)}
              </span>
              <span className="text-[10px] text-slate-400 block font-mono">over {durationDays} days</span>
            </div>
            <Diamond className="w-6 h-6 text-amber-400 animate-pulse" />
          </div>

          <div className="bg-[#090d16] border border-sky-500/30 rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-400 block">Daily Generation Rate</span>
              <span className="text-xl sm:text-2xl font-black text-sky-400 font-mono">
                💎 {formatGems(earnings.totalDiamondsPerDay)} / day
              </span>
              <span className="text-[10px] text-slate-400 block font-mono">combined all slots</span>
            </div>
            <Clock className="w-6 h-6 text-sky-400" />
          </div>

          <div className="bg-[#090d16] border border-sky-500/30 rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-400 block">Lockup Duration Term</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">
                {durationDays} Days
              </span>
              <span className="text-[10px] text-emerald-400/80 block font-mono">
                +{Math.round(((DURATION_BONUS[durationDays] || 1) - 1) * 100)}% commitment bonus
              </span>
            </div>
            <Award className="w-6 h-6 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Main Interactive Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Slots Configuration (7 Cols) */}
        <div className="lg:col-span-7 bg-[#0e1422] border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white">Enrolled Pets ({slots.length}/10)</h2>
              <p className="text-xs text-slate-400">Exclusive Daycare strictly accepts Huge, Titanic, and Gargantuan pets.</p>
            </div>
            <button
              onClick={addSlot}
              disabled={slots.length >= 10}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition cursor-pointer"
            >
              + Add Pet Slot
            </button>
          </div>

          <div className="space-y-4">
            {slots.map((slot, index) => {
              const detail = earnings.details[index];
              return (
                <div key={slot.id} className="bg-[#090d16] border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-sky-400">Pet Slot #{index + 1}</span>
                    <button
                      onClick={() => removeSlot(slot.id)}
                      className="text-xs text-rose-400 hover:text-rose-300 transition cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-[10px] uppercase text-slate-400 font-mono block mb-1">Rarity / Exist Count Tier</label>
                      <select
                        value={slot.tier}
                        onChange={e => updateSlot(slot.id, { tier: e.target.value as ExclusiveDaycareTier })}
                        className="w-full bg-[#0e1422] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                      >
                        <option value="huge_common">Huge (Common &gt;50k exist) — 1.5M/day base</option>
                        <option value="huge_mid">Huge (Mid 10k–50k exist) — 3.5M/day base</option>
                        <option value="huge_rare">Huge (Rare 1k–10k exist) — 7.5M/day base</option>
                        <option value="huge_ultra">Huge (Ultra Rare &lt;1k exist) — 15M/day base</option>
                        <option value="titanic">Titanic Pet (&lt;500 exist) — 50M/day base</option>
                        <option value="gargantuan">Gargantuan Pet (&lt;50 exist) — 150M/day base</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-slate-400 font-mono block mb-1">Pet Level ({slot.level})</label>
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={slot.level}
                        onChange={e => updateSlot(slot.id, { level: Math.min(99, Math.max(1, parseInt(e.target.value) || 1)) })}
                        className="w-full bg-[#0e1422] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  {/* Variants */}
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <span className="text-[10px] uppercase text-slate-500 font-mono">Variants:</span>
                    <label className="flex items-center gap-1.5 text-xs text-amber-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slot.golden}
                        onChange={e => updateSlot(slot.id, { golden: e.target.checked })}
                        className="rounded bg-slate-900 border-slate-700 text-amber-500"
                      />
                      Golden (+20%)
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-cyan-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slot.rainbow}
                        onChange={e => updateSlot(slot.id, { rainbow: e.target.checked })}
                        className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                      />
                      Rainbow (+50%)
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-fuchsia-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slot.shiny}
                        onChange={e => updateSlot(slot.id, { shiny: e.target.checked })}
                        className="rounded bg-slate-900 border-slate-700 text-fuchsia-500"
                      />
                      Shiny (+100%)
                    </label>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/60 font-mono">
                    <span>Daily Rate: <strong className="text-sky-300">💎 {formatGems(detail?.dailyRate || 0)}/day</strong></span>
                    <span>{durationDays}-Day Total: <strong className="text-amber-400">💎 {formatGems(detail?.totalPayout || 0)}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Duration & Payout Analysis (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-2 border-b border-slate-800">
              Lockup Duration Term
            </h3>

            <div className="space-y-3">
              <label className="text-xs text-slate-300 block font-medium">
                Choose Daycare Lockup: <span className="text-sky-400 font-bold font-mono">{durationDays} Days</span>
              </label>

              <div className="grid grid-cols-3 gap-2">
                {([4, 12, 30] as const).map(days => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDurationDays(days)}
                    className={`py-3 px-2 rounded-xl text-xs font-mono font-bold border transition text-center cursor-pointer ${
                      durationDays === days
                        ? 'bg-sky-600 border-sky-400 text-white shadow-lg shadow-sky-600/30'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div>{days} Days</div>
                    <div className="text-[10px] opacity-75 font-normal">
                      {days === 4 ? 'Standard' : days === 12 ? '+15% Bonus' : '+35% Bonus'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#090d16] border border-slate-800 rounded-xl p-4 space-y-3 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span>Total Pets Enrolled:</span>
                <span className="font-mono font-bold text-white">{slots.length} Pets</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Daily Gem Yield:</span>
                <span className="font-mono font-bold text-sky-400">💎 {formatGems(earnings.totalDiamondsPerDay)} / day</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Total Term Payout:</span>
                <span className="font-mono font-bold text-amber-400">💎 {formatGems(earnings.totalDiamonds)} Gems</span>
              </div>
            </div>

            <div className="bg-sky-950/40 border border-sky-500/30 rounded-xl p-4 space-y-2 text-xs text-sky-200">
              <div className="font-bold flex items-center gap-1.5 text-sky-300">
                <Sparkles className="w-4 h-4 text-amber-400" /> Exclusive Daycare Mechanics
              </div>
              <p className="leading-relaxed text-slate-300 text-[11px]">
                Unlike the Normal Daycare (which accepts regular pets and pays small amounts of coins), the <strong>Exclusive Daycare</strong> strictly requires Huge, Titanic, or Gargantuan pets. Daily payouts scale in millions of diamonds based on the pet&apos;s global exist count, level, and golden/rainbow/shiny variants.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
