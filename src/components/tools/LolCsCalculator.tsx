/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Coins,
  Copy,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  LOL_CHAMPION_XP_CURVE,
  LOL_COMBAT_GOLD_CONSTANTS,
  LOL_CS_WAVE_CONSTANTS,
  calculateLolCsAndGold,
} from '../../data/lolMatchStatsData';

export default function LolCsCalculator() {
  const [gameMinutesInput, setGameMinutesInput] = useState<string>('10');
  const [totalCsInput, setTotalCsInput] = useState<string>('95');

  // Optional Gold Breakdown state
  const [showGoldBreakdown, setShowGoldBreakdown] = useState<boolean>(true);
  const [meleeCsInput, setMeleeCsInput] = useState<string>('60');
  const [casterCsInput, setCasterCsInput] = useState<string>('30');
  const [cannonCsInput, setCannonCsInput] = useState<string>('5');
  const [useTimeScaledCannon, setUseTimeScaledCannon] = useState<boolean>(false);

  const [killsInput, setKillsInput] = useState<string>('1');
  const [victimLevelInput, setVictimLevelInput] = useState<string>('10');
  const [assistsInput, setAssistsInput] = useState<string>('0');
  const [assistSplitInput, setAssistSplitInput] = useState<string>('1');
  const [firstBlood, setFirstBlood] = useState<boolean>(false);

  const [outerPlatesInput, setOuterPlatesInput] = useState<string>('3');
  const [innerInhibPlatesInput, setInnerInhibPlatesInput] = useState<string>('0');
  const [plateAlliesInput, setPlateAlliesInput] = useState<string>('1');
  const [firstTurret, setFirstTurret] = useState<boolean>(false);
  const [firstTurretAlliesInput, setFirstTurretAlliesInput] = useState<string>('1');

  const [includeAmbientGold, setIncludeAmbientGold] = useState<boolean>(false);
  const [ambientGoldInput, setAmbientGoldInput] = useState<string>('0');
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateLolCsAndGold({
        gameMinutes: parseFloat(gameMinutesInput) || 0,
        totalCs: parseInt(totalCsInput, 10) || 0,
        meleeCs: parseInt(meleeCsInput, 10) || 0,
        casterCs: parseInt(casterCsInput, 10) || 0,
        cannonCs: parseInt(cannonCsInput, 10) || 0,
        useTimeScaledCannonGold: useTimeScaledCannon,
        kills: parseInt(killsInput, 10) || 0,
        victimLevel: parseInt(victimLevelInput, 10) || 6,
        assists: parseInt(assistsInput, 10) || 0,
        assistSplitCount: parseInt(assistSplitInput, 10) || 1,
        firstBlood,
        outerPlatesBroken: parseInt(outerPlatesInput, 10) || 0,
        innerInhibPlatesBroken: parseInt(innerInhibPlatesInput, 10) || 0,
        plateNearbyAllies: parseInt(plateAlliesInput, 10) || 1,
        firstTurret,
        firstTurretNearbyAllies: parseInt(firstTurretAlliesInput, 10) || 1,
        includeAmbientGold,
        ambientGoldUserAmount: parseInt(ambientGoldInput, 10) || 0,
      }),
    [
      gameMinutesInput,
      totalCsInput,
      meleeCsInput,
      casterCsInput,
      cannonCsInput,
      useTimeScaledCannon,
      killsInput,
      victimLevelInput,
      assistsInput,
      assistSplitInput,
      firstBlood,
      outerPlatesInput,
      innerInhibPlatesInput,
      plateAlliesInput,
      firstTurret,
      firstTurretAlliesInput,
      includeAmbientGold,
      ambientGoldInput,
    ]
  );

  const handleReset = () => {
    setGameMinutesInput('10');
    setTotalCsInput('95');
    setMeleeCsInput('60');
    setCasterCsInput('30');
    setCannonCsInput('5');
    setUseTimeScaledCannon(false);
    setKillsInput('1');
    setVictimLevelInput('10');
    setAssistsInput('0');
    setAssistSplitInput('1');
    setFirstBlood(false);
    setOuterPlatesInput('3');
    setInnerInhibPlatesInput('0');
    setPlateAlliesInput('1');
    setFirstTurret(false);
    setFirstTurretAlliesInput('1');
    setIncludeAmbientGold(false);
    setAmbientGoldInput('0');
  };

  const applyPreset = (minutes: string, cs: string, melee: string, caster: string, cannon: string) => {
    setGameMinutesInput(minutes);
    setTotalCsInput(cs);
    setMeleeCsInput(melee);
    setCasterCsInput(caster);
    setCannonCsInput(cannon);
  };

  const handleCopy = async () => {
    const lines = [
      `LoL Season 16 CS & Gold Efficiency (${result.waveSummary.gameMinutes} min)`,
      `CS: ${totalCsInput || 0} / ${result.waveSummary.totalMinionsSpawned} spawned max (${result.csPerMin} CS/min · ${result.efficiencyPct}%)`,
      `Gold Total: ${result.totalGoldEarned.toLocaleString()}g (CS ${result.csGoldTotal.toLocaleString()}g · Kills/Assists ${(result.killsGold + result.firstBloodGold + result.assistsGold).toLocaleString()}g · Plates/Turret ${(result.outerPlatesGold + result.innerInhibPlatesGold + result.firstTurretGold).toLocaleString()}g${includeAmbientGold ? ` · Ambient ${result.ambientGold.toLocaleString()}g` : ''})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const goldBreakdownRows = [
    {
      source: 'Melee Minions (20g)',
      detail: `${parseInt(meleeCsInput, 10) || 0} × 20g`,
      gold: result.meleeGold,
    },
    {
      source: 'Caster Minions (14g)',
      detail: `${parseInt(casterCsInput, 10) || 0} × 14g`,
      gold: result.casterGold,
    },
    {
      source: `Cannon Minions (${result.cannonGoldEach}g)`,
      detail: `${parseInt(cannonCsInput, 10) || 0} × ${result.cannonGoldEach}g${useTimeScaledCannon ? ' (time-scaled)' : ' (base)'}`,
      gold: result.cannonGold,
    },
    {
      source: `Champion Kills (Lv ${Math.max(1, Math.min(18, parseInt(victimLevelInput, 10) || 1))})`,
      detail: `${parseInt(killsInput, 10) || 0} × ${result.killGoldEach}g`,
      gold: result.killsGold,
    },
    {
      source: 'First Blood Bonus',
      detail: firstBlood && (parseInt(killsInput, 10) || 0) > 0 ? '+100g (Patch 26.1+)' : 'Not active',
      gold: result.firstBloodGold,
    },
    {
      source: 'Champion Assists (50% Pool)',
      detail: `${parseInt(assistsInput, 10) || 0} × ${result.assistGoldEach}g`,
      gold: result.assistsGold,
    },
    {
      source: `Outer Turret Plates (${result.outerPlateGoldEach}g)`,
      detail: `${parseInt(outerPlatesInput, 10) || 0} × ${result.outerPlateGoldEach}g (${result.plateNearbyAllies} nearby) at ${result.waveSummary.gameMinutes}m`,
      gold: result.outerPlatesGold,
    },
    {
      source: `Inner / Inhibitor Plates (${result.innerInhibPlateGoldEach}g)`,
      detail: `${parseInt(innerInhibPlatesInput, 10) || 0} × ${result.innerInhibPlateGoldEach}g (${result.plateNearbyAllies} nearby)`,
      gold: result.innerInhibPlatesGold,
    },
    {
      source: 'First Turret of Game (+300g Shared)',
      detail: firstTurret ? `300g ÷ ${Math.max(1, Math.min(5, parseInt(firstTurretAlliesInput, 10) || 1))} nearby` : 'Not claimed',
      gold: result.firstTurretGold,
    },
    ...(includeAmbientGold
      ? [
          {
            source: 'Ambient / Passive Gold (User Entered)',
            detail: 'Starts 1:05 (rate unverified — manual input)',
            gold: result.ambientGold,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Calculator className="w-4 h-4 shrink-0" />
            <span>{LOL_CS_WAVE_CONSTANTS.seasonLabel} · First Wave 0:30 · Spawned CS Baseline</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends CS &amp; Gold Efficiency Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Primary CS & Time Inputs */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text)]">
            Match Time &amp; Creep Score
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: '10:00 (95 CS)', m: '10', cs: '95', me: '60', ca: '30', cn: '5' },
              { label: '15:00 (135 CS)', m: '15', cs: '135', me: '65', ca: '62', cn: '8' },
              { label: '20:00 (180 CS)', m: '20', cs: '180', me: '85', ca: '82', cn: '13' },
              { label: '30:00 (260 CS)', m: '30', cs: '260', me: '120', ca: '115', cn: '25' },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.m, p.cs, p.me, p.ca, p.cn)}
                className="px-2.5 py-1 rounded-md bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-soft)] hover:text-[var(--text)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="lol-cs-minutes" className="block text-xs text-[var(--muted)] mb-1">
              Game Time (Minutes)
            </label>
            <input
              id="lol-cs-minutes"
              type="number"
              min={0}
              max={180}
              step={0.5}
              value={gameMinutesInput}
              onChange={(e) => setGameMinutesInput(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="mt-1 text-[11px] font-mono text-[var(--muted)]">
              Cadence: {result.waveSummary.currentCadenceLabel}
            </div>
          </div>

          <div>
            <label htmlFor="lol-cs-total" className="block text-xs text-[var(--muted)] mb-1">
              Your Total CS
            </label>
            <input
              id="lol-cs-total"
              type="number"
              min={0}
              max={2000}
              value={totalCsInput}
              onChange={(e) => setTotalCsInput(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="mt-1 text-[11px] font-mono text-[var(--muted)] tabular-nums">
              {result.missedSpawnedCs} CS below max spawned ({result.waveSummary.wavesSpawned} waves)
            </div>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            CS Efficiency (% of Spawned)
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.efficiencyPct.toFixed(1)}%
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {parseInt(totalCsInput, 10) || 0} / {result.waveSummary.totalMinionsSpawned} spawned max
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            CS Per Minute
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.csPerMin.toFixed(2)} CS/min
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Over {result.waveSummary.gameMinutes} game min
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Theoretical Max CS Spawned
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.waveSummary.totalMinionsSpawned} CS
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Spawned, before lane travel time ({result.waveSummary.wavesSpawned} waves · {result.waveSummary.cannonsSpawned} cannons)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-emerald-400">
            Estimated Gold Earned
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
            {result.totalGoldEarned.toLocaleString()}g
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            CS {result.csGoldTotal.toLocaleString()}g + Combat/Plates{' '}
            {(result.totalGoldEarned - result.csGoldTotal - result.ambientGold).toLocaleString()}g
          </div>
        </div>
      </div>

      {/* Optional Gold Breakdown Section */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Optional Gold Breakdown (§7 Minions &amp; §17 Kills / Plates)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowGoldBreakdown((prev) => !prev)}
            className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            {showGoldBreakdown ? 'Hide Gold Inputs' : 'Edit Gold Inputs'}
          </button>
        </div>

        {showGoldBreakdown && (
          <div className="p-4 sm:p-5 space-y-5 border-b border-[var(--border)]">
            {/* Minion Breakdown Inputs */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Minion Kills by Type (Melee 20g · Caster 14g · Cannon 50g +1g/90s)
                </span>
                <label className="inline-flex items-center gap-2 text-xs text-[var(--text-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useTimeScaledCannon}
                    onChange={(e) => setUseTimeScaledCannon(e.target.checked)}
                    className="rounded border-[var(--border)] accent-[var(--primary)]"
                  />
                  <span>
                    Scale cannon gold by game time ({result.waveSummary.currentCannonGoldAtTime}g at {result.waveSummary.gameMinutes}m)
                  </span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="lol-gold-melee" className="block text-[11px] text-[var(--muted)] mb-1">
                    Melee CS (20g each)
                  </label>
                  <input
                    id="lol-gold-melee"
                    type="number"
                    min={0}
                    max={1500}
                    value={meleeCsInput}
                    onChange={(e) => setMeleeCsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="lol-gold-caster" className="block text-[11px] text-[var(--muted)] mb-1">
                    Caster CS (14g each)
                  </label>
                  <input
                    id="lol-gold-caster"
                    type="number"
                    min={0}
                    max={1500}
                    value={casterCsInput}
                    onChange={(e) => setCasterCsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="lol-gold-cannon" className="block text-[11px] text-[var(--muted)] mb-1">
                    Cannon CS ({result.cannonGoldEach}g each)
                  </label>
                  <input
                    id="lol-gold-cannon"
                    type="number"
                    min={0}
                    max={500}
                    value={cannonCsInput}
                    onChange={(e) => setCannonCsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
              </div>
            </div>

            {/* Kills & Assists */}
            <div className="space-y-2.5 pt-3 border-t border-[var(--border)]/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Champion Kills &amp; Assists (300g Lv1–6 · +10g/lvl up to 420g · Assists 50%)
                </span>
                <label className="inline-flex items-center gap-2 text-xs text-[var(--text-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={firstBlood}
                    onChange={(e) => setFirstBlood(e.target.checked)}
                    className="rounded border-[var(--border)] accent-[var(--primary)]"
                  />
                  <span>Include First Blood (+100g)</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="lol-gold-kills" className="block text-[11px] text-[var(--muted)] mb-1">
                    Kills
                  </label>
                  <input
                    id="lol-gold-kills"
                    type="number"
                    min={0}
                    max={100}
                    value={killsInput}
                    onChange={(e) => setKillsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="lol-gold-vlevel" className="block text-[11px] text-[var(--muted)] mb-1">
                    Victim Level (1–18)
                  </label>
                  <input
                    id="lol-gold-vlevel"
                    type="number"
                    min={1}
                    max={18}
                    value={victimLevelInput}
                    onChange={(e) => setVictimLevelInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="lol-gold-assists" className="block text-[11px] text-[var(--muted)] mb-1">
                    Assists
                  </label>
                  <input
                    id="lol-gold-assists"
                    type="number"
                    min={0}
                    max={100}
                    value={assistsInput}
                    onChange={(e) => setAssistsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="lol-gold-asplit" className="block text-[11px] text-[var(--muted)] mb-1">
                    Assisters Sharing Pool (1–4)
                  </label>
                  <input
                    id="lol-gold-asplit"
                    type="number"
                    min={1}
                    max={4}
                    value={assistSplitInput}
                    onChange={(e) => setAssistSplitInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
              </div>
            </div>

            {/* Plates, First Turret & Optional Ambient Gold */}
            <div className="space-y-3 pt-3 border-t border-[var(--border)]/60">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="lol-gold-outerplates" className="block text-[11px] text-[var(--muted)] mb-1">
                    Outer Turret Plates ({result.outerPlateGoldEach}g share)
                  </label>
                  <input
                    id="lol-gold-outerplates"
                    type="number"
                    min={0}
                    max={15}
                    value={outerPlatesInput}
                    onChange={(e) => setOuterPlatesInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="lol-gold-innerplates" className="block text-[11px] text-[var(--muted)] mb-1">
                    Inner/Inhib Plates ({result.innerInhibPlateGoldEach}g share)
                  </label>
                  <input
                    id="lol-gold-innerplates"
                    type="number"
                    min={0}
                    max={30}
                    value={innerInhibPlatesInput}
                    onChange={(e) => setInnerInhibPlatesInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="lol-gold-plateallies" className="block text-[11px] text-[var(--muted)] mb-1">
                    Plate Gold Split (Nearby Allies 1–5)
                  </label>
                  <input
                    id="lol-gold-plateallies"
                    type="number"
                    min={1}
                    max={5}
                    value={plateAlliesInput}
                    onChange={(e) => setPlateAlliesInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="lol-gold-ftallies" className="block text-[11px] text-[var(--muted)] mb-1">
                    First Turret Nearby Allies (1–5)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-soft)] cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={firstTurret}
                        onChange={(e) => setFirstTurret(e.target.checked)}
                        className="rounded border-[var(--border)] accent-[var(--primary)]"
                      />
                      <span>+300g</span>
                    </label>
                    <input
                      id="lol-gold-ftallies"
                      type="number"
                      min={1}
                      max={5}
                      disabled={!firstTurret}
                      value={firstTurretAlliesInput}
                      onChange={(e) => setFirstTurretAlliesInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums disabled:opacity-45 focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                <label className="inline-flex items-center gap-2 text-xs text-[var(--text-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAmbientGold}
                    onChange={(e) => setIncludeAmbientGold(e.target.checked)}
                    className="rounded border-[var(--border)] accent-[var(--primary)]"
                  />
                  <span>
                    Include Ambient Gold (optional user input — starts 1:05; 2026 passive rate unverified)
                  </span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={50000}
                  disabled={!includeAmbientGold}
                  value={ambientGoldInput}
                  onChange={(e) => setAmbientGoldInput(e.target.value)}
                  aria-label="Manual ambient gold amount"
                  className="w-full sm:w-36 px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums disabled:opacity-45 focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Gold Breakdown Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2.5 px-4 font-semibold">Gold Source</th>
                <th className="py-2.5 px-4 font-semibold">Formula / Count</th>
                <th className="py-2.5 px-4 font-semibold text-right">Gold Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {goldBreakdownRows.map((row) => (
                <tr key={row.source} className="text-[var(--text)]">
                  <td className="py-2 px-4 font-medium">{row.source}</td>
                  <td className="py-2 px-4 font-mono text-[var(--muted)]">{row.detail}</td>
                  <td className="py-2 px-4 font-mono font-bold text-right tabular-nums">
                    {row.gold.toLocaleString()}g
                  </td>
                </tr>
              ))}
              <tr className="bg-[var(--surface)] text-[var(--text)] font-bold">
                <td className="py-2.5 px-4">Total Estimated Gold</td>
                <td className="py-2.5 px-4 font-mono text-[var(--muted)]">
                  CS + Kills/Assists + Plates{includeAmbientGold ? ' + Ambient' : ''}
                </td>
                <td className="py-2.5 px-4 font-mono text-emerald-400 text-right tabular-nums">
                  {result.totalGoldEarned.toLocaleString()}g
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* §7 Champion XP Curve Reference Table (Strictly Reference Only — No Second Mode) */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            §7 In-Game Champion XP Curve (Labelled Reference Table Only)
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Melee: 62 XP · Caster: 31 XP · Cannon: 75 XP
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2 px-3 font-semibold">Level Reached</th>
                <th className="py-2 px-3 font-semibold text-right">XP for Level</th>
                <th className="py-2 px-3 font-semibold text-right">Cumulative XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {LOL_CHAMPION_XP_CURVE.map((row) => (
                <tr key={row.level} className="text-[var(--text)]">
                  <td className="py-1.5 px-3 font-mono font-bold">Level {row.level}</td>
                  <td className="py-1.5 px-3 font-mono text-right tabular-nums text-[var(--text-soft)]">
                    {row.xpForLevel.toLocaleString()} XP
                  </td>
                  <td className="py-1.5 px-3 font-mono text-right tabular-nums text-[var(--accent)] font-semibold">
                    {row.cumulativeXp.toLocaleString()} XP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* §7 & §17 Verified Rules Footer Note */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2 text-xs text-[var(--text-soft)]">
        <div className="font-bold text-[var(--text)] flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>Season 16 (26.1–26.23) Wave, Plate &amp; Lane-Swap Rules</span>
        </div>
        <p>
          Waves spawn starting at <strong className="text-[var(--text)]">0:30</strong> every 30s
          (every 25s from 14:00, every 20s from 30:00). Cannons spawn every 3rd wave from wave 3,
          every 2nd wave from 14:00, and every wave from 25:00. Theoretical max CS measures minions{' '}
          <strong className="text-[var(--text)]">spawned, before lane travel time</strong>.
        </p>
        <p>{LOL_CS_WAVE_CONSTANTS.laneSwapNote}</p>
        <p className="text-[11px] text-[var(--muted)]">
          §17 Turret Plates: Outer (9,000 HP), Inner (5,000 HP), and Inhibitor (4,750 HP) turrets
          each have 5 permanent plates at 120g base (outer plates decay −10g/min from 11:00 to an 80g
          floor at 15:00; breaks at {LOL_COMBAT_GOLD_CONSTANTS.plateThresholdsPct.join('/')}% missing HP).
        </p>
      </div>
    </div>
  );
}
