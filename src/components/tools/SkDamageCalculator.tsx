/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Swords, Zap, Shield, Target } from 'lucide-react';

export default function SkDamageCalculatorTool() {
  const [atk, setAtk] = useState<number>(5500);
  const [skillCoeff, setSkillCoeff] = useState<number>(250); // percentage
  const [formationBuff, setFormationBuff] = useState<number>(100); // e.g. 100% backline, 20% frontline
  const [teamAtkBuff, setTeamAtkBuff] = useState<number>(50); // Eileen/Dellons +50% ATK buff
  const [critDmg, setCritDmg] = useState<number>(150); // percentage (150% base)
  const [isCrit, setIsCrit] = useState<boolean>(true);
  const [isLethal, setIsLethal] = useState<boolean>(true); // Lethal / Weak Point Attack (+30% damage)
  const [enemyDef, setEnemyDef] = useState<number>(2400);
  const [defShred, setDefShred] = useState<number>(30); // percentage
  const [ignoreDef, setIgnoreDef] = useState<boolean>(false); // Penetration / Ignore DEF skill

  const damageResults = useMemo(() => {
    // Effective ATK with formation & buff multipliers
    const effectiveAtk = atk * (1 + formationBuff / 100) * (1 + teamAtkBuff / 100);
    const rawSkillDamage = effectiveAtk * (skillCoeff / 100);

    // Defense factor: in Seven Knights, Defense reduces incoming damage via 1000 / (1000 + EffectiveDef)
    const effectiveDef = ignoreDef ? 0 : enemyDef * (1 - defShred / 100);
    const defFactor = 1000 / (1000 + Math.max(0, effectiveDef));

    // Base mitigated hit
    const baseDamage = rawSkillDamage * defFactor;

    // Critical modifier (+50% base or custom Crit DMG %)
    const critMult = isCrit ? (critDmg / 100) : 1.0;

    // Lethal attack modifier: Seven Knights Lethal Attack grants a flat +30% damage amplification
    const lethalMult = isLethal ? 1.30 : 1.0;

    const normalHit = Math.round(baseDamage);
    const finalDamage = Math.round(baseDamage * critMult * lethalMult);

    return {
      effectiveAtk: Math.round(effectiveAtk),
      rawSkillDamage: Math.round(rawSkillDamage),
      effectiveDef: Math.round(effectiveDef),
      mitigationPct: Math.round((1 - defFactor) * 100),
      normalHit,
      finalDamage
    };
  }, [atk, skillCoeff, formationBuff, teamAtkBuff, critDmg, isCrit, isLethal, enemyDef, defShred, ignoreDef]);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-950/40 via-blue-900/20 to-zinc-900 border border-blue-500/30 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Swords className="w-6 h-6 text-blue-400" />
          Seven Knights Damage Output Calculator
        </h2>
        <p className="text-sm text-zinc-300 mt-1">
          Calculate hero damage output using real Seven Knights formation ATK buffs, skill multipliers, 1000-defense factor curve, Lethal Attack (+30%), and Critical strikes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 space-y-4">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Attacker Stats & Skill</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1.5">Hero Base ATK</label>
              <input 
                type="number" 
                value={atk} 
                onChange={e => setAtk(Number(e.target.value))} 
                className="w-full bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-white font-mono focus:border-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1.5">Skill Multiplier (%)</label>
              <input 
                type="number" 
                value={skillCoeff} 
                onChange={e => setSkillCoeff(Number(e.target.value))} 
                className="w-full bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-white font-mono focus:border-blue-500 outline-none" 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1.5">
                Formation Buff (%)
              </label>
              <select
                value={formationBuff}
                onChange={e => setFormationBuff(Number(e.target.value))}
                className="w-full bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-white text-xs cursor-pointer"
              >
                <option value={100}>Backline Solo DPS (+100% ATK)</option>
                <option value={50}>Backline Duo (+50% ATK)</option>
                <option value={20}>Standard Frontline (+20% ATK)</option>
                <option value={0}>No Formation Bonus (0%)</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1.5">
                Team Passive Buff (%)
              </label>
              <input 
                type="number" 
                value={teamAtkBuff} 
                onChange={e => setTeamAtkBuff(Number(e.target.value))} 
                className="w-full bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-white font-mono focus:border-blue-500 outline-none" 
              />
              <span className="text-[10px] text-zinc-500 mt-1 block">e.g. Eileen (+50% ATK) or Dellons (+40% DMG)</span>
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1.5">Critical Damage (%)</label>
              <input 
                type="number" 
                value={critDmg} 
                onChange={e => setCritDmg(Number(e.target.value))} 
                className="w-full bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 text-white font-mono focus:border-blue-500 outline-none" 
              />
            </div>

            <div className="flex flex-col justify-end gap-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                <input 
                  type="checkbox" 
                  checked={isCrit} 
                  onChange={e => setIsCrit(e.target.checked)} 
                  className="rounded text-blue-500 focus:ring-0" 
                />
                <span>Critical Hit Active</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                <input 
                  type="checkbox" 
                  checked={isLethal} 
                  onChange={e => setIsLethal(e.target.checked)} 
                  className="rounded text-blue-500 focus:ring-0" 
                />
                <span>Lethal Attack Active (+30% Amp)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="p-5 bg-zinc-950 rounded-xl border border-blue-500/20">
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Estimated Final Damage</div>
              <div className="text-4xl font-black text-blue-400 font-mono">
                {damageResults.finalDamage.toLocaleString()}
              </div>
              <div className="text-xs text-zinc-400 mt-1 flex justify-between">
                <span>Non-Crit Hit: {damageResults.normalHit.toLocaleString()}</span>
                <span>Mitigated: {damageResults.mitigationPct}%</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">Target Enemy Defense:</span>
                <input 
                  type="number" 
                  value={enemyDef} 
                  onChange={e => setEnemyDef(Number(e.target.value))} 
                  className="w-24 bg-zinc-950 p-1.5 rounded border border-zinc-800 text-right text-white font-bold outline-none font-mono" 
                />
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">Defense Shred / Debuff (%):</span>
                <input 
                  type="number" 
                  value={defShred} 
                  onChange={e => setDefShred(Number(e.target.value))} 
                  className="w-24 bg-zinc-950 p-1.5 rounded border border-zinc-800 text-right text-blue-400 font-bold outline-none font-mono" 
                />
              </div>
              <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                  <input 
                    type="checkbox" 
                    checked={ignoreDef} 
                    onChange={e => setIgnoreDef(e.target.checked)} 
                    className="rounded text-amber-500 focus:ring-0" 
                  />
                  <span>Ignore Defense (Penetration Skill)</span>
                </label>
              </div>
            </div>
          </div>

          <div className="p-3 bg-blue-500/5 border border-blue-500/10 rounded-lg text-[11px] text-zinc-400 leading-relaxed">
            Seven Knights formula: <code className="text-blue-300">Final = (ATK × Formation × Buffs × Skill%) × (1000 / (1000 + EffectiveDEF)) × Crit × Lethal(1.3×)</code>.
          </div>
        </div>
      </div>
    </div>
  );
}
