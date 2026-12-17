/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Info,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  LOL_ROLE_QUEST_ROLES,
  LolMidRangeType,
  LolQuestRoleId,
  SEASON_16_ROLE_QUEST_CONFIG,
  Season16RoleQuestConfig,
  calculateLolRoleQuest,
} from '../../data/lolMatchStatsData';

export default function LolRoleQuestCalculator() {
  const [role, setRole] = useState<LolQuestRoleId>('top');
  const [ownLaneMinions, setOwnLaneMinions] = useState<string>('100');
  const [otherLaneMinions, setOtherLaneMinions] = useState<string>('0');
  const [ownLanePlates, setOwnLanePlates] = useState<string>('4');
  const [otherLanePlates, setOtherLanePlates] = useState<string>('0');
  const [ownLaneTurrets, setOwnLaneTurrets] = useState<string>('0');
  const [otherLaneTurrets, setOtherLaneTurrets] = useState<string>('0');
  const [epicMonsters, setEpicMonsters] = useState<string>('0');
  const [championTakedowns, setChampionTakedowns] = useState<string>('10');
  const [passiveOwnLaneSeconds, setPassiveOwnLaneSeconds] = useState<string>('360');
  const [passiveOutsideLaneSeconds, setPassiveOutsideLaneSeconds] = useState<string>('60');
  const [midRangeType, setMidRangeType] = useState<LolMidRangeType>('ranged');
  const [championDamageDealt, setChampionDamageDealt] = useState<string>('10000');
  const [supportAtlasGold, setSupportAtlasGold] = useState<string>('400');
  const [petStacks, setPetStacks] = useState<string>('35');

  // Single editable Season 16 config state (§12 highest season-change risk)
  const [config, setConfig] = useState<Season16RoleQuestConfig>(() =>
    structuredClone(SEASON_16_ROLE_QUEST_CONFIG)
  );
  const [showConfigEditor, setShowConfigEditor] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateLolRoleQuest(
        {
          role,
          ownLaneMinions: parseInt(ownLaneMinions, 10) || 0,
          otherLaneMinions: parseInt(otherLaneMinions, 10) || 0,
          ownLanePlates: parseInt(ownLanePlates, 10) || 0,
          otherLanePlates: parseInt(otherLanePlates, 10) || 0,
          ownLaneTurrets: parseInt(ownLaneTurrets, 10) || 0,
          otherLaneTurrets: parseInt(otherLaneTurrets, 10) || 0,
          epicMonsterTakedowns: parseInt(epicMonsters, 10) || 0,
          championTakedowns: parseInt(championTakedowns, 10) || 0,
          passiveOwnLaneSeconds: parseInt(passiveOwnLaneSeconds, 10) || 0,
          passiveOutsideLaneSeconds: parseInt(passiveOutsideLaneSeconds, 10) || 0,
          midRangeType,
          championDamageDealt: parseInt(championDamageDealt, 10) || 0,
          supportAtlasGold: parseInt(supportAtlasGold, 10) || 0,
          petStacks: parseInt(petStacks, 10) || 0,
        },
        config
      ),
    [
      role,
      ownLaneMinions,
      otherLaneMinions,
      ownLanePlates,
      otherLanePlates,
      ownLaneTurrets,
      otherLaneTurrets,
      epicMonsters,
      championTakedowns,
      passiveOwnLaneSeconds,
      passiveOutsideLaneSeconds,
      midRangeType,
      championDamageDealt,
      supportAtlasGold,
      petStacks,
      config,
    ]
  );

  const handleResetInputs = () => {
    setRole('top');
    setOwnLaneMinions('100');
    setOtherLaneMinions('0');
    setOwnLanePlates('4');
    setOtherLanePlates('0');
    setOwnLaneTurrets('0');
    setOtherLaneTurrets('0');
    setEpicMonsters('0');
    setChampionTakedowns('10');
    setPassiveOwnLaneSeconds('360');
    setPassiveOutsideLaneSeconds('60');
    setMidRangeType('ranged');
    setChampionDamageDealt('10000');
    setSupportAtlasGold('400');
    setPetStacks('35');
  };

  const handleResetConfig = () => {
    setConfig(structuredClone(SEASON_16_ROLE_QUEST_CONFIG));
  };

  const handleCopy = async () => {
    const statusLine =
      result.modelType === 'pet_stacks'
        ? `${result.roleMeta.label}: ${result.totalEarned} / ${result.threshold} pet stacks (${result.progressPct}% — ${result.isComplete ? 'COMPLETE' : `${result.remaining} remaining`})`
        : `${result.roleMeta.label}: ${result.totalEarned.toLocaleString()} / ${result.threshold.toLocaleString()} pts (${result.progressPct}% — ${result.isComplete ? 'COMPLETE' : `${result.remaining.toLocaleString()} remaining`})`;
    const text = `${config.seasonLabel} Role Quest Tracker\n${statusLine}\nReward: ${result.roleMeta.rewardHeadline}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Compass className="w-4 h-4 shrink-0" />
            <span>{config.seasonLabel} ({config.patchIntroduced}) · §12 Editable Role Quest Config</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Role Quest Tracker &amp; Calculator (Season 16)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Quest'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetInputs}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Role Selector */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] gap-1">
            {LOL_ROLE_QUEST_ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  role === r.id
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowConfigEditor((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{showConfigEditor ? 'Hide Season 16 Config' : 'Edit Season 16 Config'}</span>
          </button>
        </div>

        {/* Role-Specific Inputs */}

        {result.modelType === 'pet_stacks' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lol-quest-petstacks" className="block text-xs text-[var(--muted)] mb-1">
                Jungle Pet Stacks (Season 16 Target: {config.thresholds.junglePetStacks} — was 40 pre-26.1)
              </label>
              <input
                id="lol-quest-petstacks"
                type="number"
                min={0}
                max={100}
                value={petStacks}
                onChange={(e) => setPetStacks(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div className="flex items-end">
              <div className="w-full p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-soft)]">
                Milestone reference: 15 treats unlocks first pet evolution (1,000 Smite); {config.thresholds.junglePetStacks} stacks completes the Jungle Role Quest (1,400 Smite).
              </div>
            </div>
          </div>
        )}

        {result.modelType === 'points' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="lol-q-own-cs" className="block text-[11px] text-[var(--muted)] mb-1">
                  Own-Lane Minion Kills (×{config.pointSources.ownLaneMultiplier})
                </label>
                <input
                  id="lol-q-own-cs"
                  type="number"
                  min={0}
                  max={1000}
                  value={ownLaneMinions}
                  onChange={(e) => setOwnLaneMinions(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label htmlFor="lol-q-other-cs" className="block text-[11px] text-[var(--muted)] mb-1">
                  Other-Lane Minion Kills ({result.otherLaneScalePct}% scale)
                </label>
                <input
                  id="lol-q-other-cs"
                  type="number"
                  min={0}
                  max={1000}
                  value={otherLaneMinions}
                  onChange={(e) => setOtherLaneMinions(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label htmlFor="lol-q-own-plates" className="block text-[11px] text-[var(--muted)] mb-1">
                  Own-Lane Plates (+{config.pointSources.turretPlateBase * config.pointSources.ownLaneMultiplier})
                </label>
                <input
                  id="lol-q-own-plates"
                  type="number"
                  min={0}
                  max={15}
                  value={ownLanePlates}
                  onChange={(e) => setOwnLanePlates(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label htmlFor="lol-q-other-plates" className="block text-[11px] text-[var(--muted)] mb-1">
                  Other-Lane Plates ({result.otherLaneScalePct}% scale)
                </label>
                <input
                  id="lol-q-other-plates"
                  type="number"
                  min={0}
                  max={15}
                  value={otherLanePlates}
                  onChange={(e) => setOtherLanePlates(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label htmlFor="lol-q-own-turrets" className="block text-[11px] text-[var(--muted)] mb-1">
                  Own-Lane Turrets (+{config.pointSources.turretBase * config.pointSources.ownLaneMultiplier})
                </label>
                <input
                  id="lol-q-own-turrets"
                  type="number"
                  min={0}
                  max={11}
                  value={ownLaneTurrets}
                  onChange={(e) => setOwnLaneTurrets(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label htmlFor="lol-q-other-turrets" className="block text-[11px] text-[var(--muted)] mb-1">
                  Other-Lane Turrets ({result.otherLaneScalePct}% scale)
                </label>
                <input
                  id="lol-q-other-turrets"
                  type="number"
                  min={0}
                  max={11}
                  value={otherLaneTurrets}
                  onChange={(e) => setOtherLaneTurrets(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label htmlFor="lol-q-epic" className="block text-[11px] text-[var(--muted)] mb-1">
                  Epic-Monster Takedowns (+{config.pointSources.epicMonsterTakedown})
                </label>
                <input
                  id="lol-q-epic"
                  type="number"
                  min={0}
                  max={30}
                  value={epicMonsters}
                  onChange={(e) => setEpicMonsters(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label htmlFor="lol-q-takedowns" className="block text-[11px] text-[var(--muted)] mb-1">
                  Champion Takedowns (+
                  {role === 'mid'
                    ? config.pointSources.midChampionTakedown
                    : config.pointSources.championTakedown}
                  )
                </label>
                <input
                  id="lol-q-takedowns"
                  type="number"
                  min={0}
                  max={100}
                  value={championTakedowns}
                  onChange={(e) => setChampionTakedowns(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>

            {/* Passive Time Accumulation (Starts at 1:05) */}
            <div className="p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="lol-q-passive-own" className="block text-[11px] text-[var(--muted)] mb-1">
                  Seconds in Own Lane from 1:05 ({config.pointSources.passiveOwnLanePerSec} pts/sec)
                </label>
                <input
                  id="lol-q-passive-own"
                  type="number"
                  min={0}
                  max={3600}
                  step={15}
                  value={passiveOwnLaneSeconds}
                  onChange={(e) => setPassiveOwnLaneSeconds(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
              <div>
                <label htmlFor="lol-q-passive-out" className="block text-[11px] text-[var(--muted)] mb-1">
                  Seconds Outside Own Lane from 1:05 (1 pt / 3 sec)
                </label>
                <input
                  id="lol-q-passive-out"
                  type="number"
                  min={0}
                  max={3600}
                  step={15}
                  value={passiveOutsideLaneSeconds}
                  onChange={(e) => setPassiveOutsideLaneSeconds(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
              <p className="sm:col-span-2 text-[11px] text-[var(--muted)]">
                Other-lane CS, plates, and turrets scale from 25% (at 0% quest progress) up to 100% (at 100% fill) of own-lane values — currently{' '}
                <span className="font-mono font-semibold text-[var(--text-soft)]">
                  {result.otherLaneScalePct}%
                </span>
                .
              </p>
            </div>

            {/* Mid-Specific Champion Damage Dealt Input */}
            {role === 'mid' && (
              <div className="p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label htmlFor="lol-q-mid-dmg" className="block text-[11px] text-[var(--muted)] mb-1">
                    Mid Champion Damage Dealt ({midRangeType === 'ranged' ? '1.5% Ranged' : '3.0% Melee'} as points)
                  </label>
                  <input
                    id="lol-q-mid-dmg"
                    type="number"
                    min={0}
                    max={500000}
                    step={500}
                    value={championDamageDealt}
                    onChange={(e) => setChampionDamageDealt(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div className="inline-flex p-1 rounded-lg bg-[var(--bg)] border border-[var(--border)] gap-1">
                  <button
                    type="button"
                    onClick={() => setMidRangeType('ranged')}
                    className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      midRangeType === 'ranged'
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    Ranged ({(config.pointSources.midDamageRateRanged * 100).toFixed(1)}%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMidRangeType('melee')}
                    className={`flex-1 py-1.5 px-3 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      midRangeType === 'melee'
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    Melee ({(config.pointSources.midDamageRateMelee * 100).toFixed(1)}%)
                  </button>
                </div>
              </div>
            )}

            {/* Support-Specific World Atlas Quest Gold Input */}
            {role === 'support' && (
              <div className="p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                <label htmlFor="lol-q-sup-atlas" className="block text-[11px] text-[var(--muted)] mb-1">
                  World Atlas Quest Gold Earned ({config.pointSources.supportAtlasGoldPerPoint} pt per 1g — Target: {config.thresholds.support} pts)
                </label>
                <input
                  id="lol-q-sup-atlas"
                  type="number"
                  min={0}
                  max={2000}
                  step={20}
                  value={supportAtlasGold}
                  onChange={(e) => setSupportAtlasGold(e.target.value)}
                  className="w-full sm:w-64 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Editable Season 16 Config Constants Drawer */}
      {showConfigEditor && (
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                Season 16 Editable Config Object (§12 Constants)
              </h3>
              <p className="text-[11px] text-[var(--muted)]">{config.highRiskNote}</p>
            </div>
            <button
              type="button"
              onClick={handleResetConfig}
              className="px-2.5 py-1 rounded-md bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] cursor-pointer"
            >
              Restore Season 16 Defaults
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] text-[var(--muted)] mb-1">Top Threshold</label>
              <input
                type="number"
                value={config.thresholds.top}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    thresholds: { ...prev.thresholds, top: Math.max(1, Number(e.target.value) || 1200) },
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--muted)] mb-1">Mid Threshold</label>
              <input
                type="number"
                value={config.thresholds.mid}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    thresholds: { ...prev.thresholds, mid: Math.max(1, Number(e.target.value) || 1350) },
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--muted)] mb-1">Bot Threshold</label>
              <input
                type="number"
                value={config.thresholds.bot}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    thresholds: { ...prev.thresholds, bot: Math.max(1, Number(e.target.value) || 1350) },
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--muted)] mb-1">Support Threshold</label>
              <input
                type="number"
                value={config.thresholds.support}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    thresholds: {
                      ...prev.thresholds,
                      support: Math.max(1, Number(e.target.value) || 800),
                    },
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--muted)] mb-1">Jungle Stacks</label>
              <input
                type="number"
                value={config.thresholds.junglePetStacks}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    thresholds: {
                      ...prev.thresholds,
                      junglePetStacks: Math.max(1, Number(e.target.value) || 35),
                    },
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums"
              />
            </div>
          </div>
        </div>
      )}

      {/* Primary KPI Grid (Points / Pet Stacks) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
            <div className="text-xs font-semibold text-[var(--primary-light)]">
              {result.modelType === 'pet_stacks' ? 'Pet Stacks Earned' : 'Total Quest Points'}
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
              {result.totalEarned.toLocaleString()}
            </div>
            <div className="text-xs text-[var(--muted)] tabular-nums">
              Out of {result.threshold.toLocaleString()}{' '}
              {result.modelType === 'pet_stacks' ? 'stacks' : 'pts'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Progress %
            </div>
            <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
              {result.progressPct.toFixed(1)}%
            </div>
            <div className="text-xs text-[var(--muted)]">
              {result.isComplete ? 'Quest Complete' : 'In Progress'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              {result.modelType === 'pet_stacks' ? 'Stacks Remaining' : 'Points Remaining'}
            </div>
            <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
              {result.remaining.toLocaleString()}
            </div>
            <div className="text-xs text-[var(--muted)]">
              {result.isComplete ? 'Threshold reached' : 'Left until unlock'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
            <div className="text-xs font-semibold text-emerald-400">
              Status ({config.seasonLabel})
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              {result.isComplete ? 'Complete' : 'Active'}
            </div>
            <div className="text-xs text-[var(--muted)]">
              {result.roleMeta.label} Quest
            </div>
          </div>
        </div>

      {/* Breakdown Table (Lane / Jungle Roles) */}
      {result.breakdown.length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">
              {result.roleMeta.label} Quest Breakdown ({config.seasonLabel})
            </h3>
            <span className="text-xs font-mono text-[var(--muted)]">
              Target: {result.threshold.toLocaleString()}{' '}
              {result.modelType === 'pet_stacks' ? 'stacks' : 'pts'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2.5 px-4 font-semibold">Source</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Count</th>
                  <th className="py-2.5 px-4 font-semibold">Rate ({config.seasonLabel})</th>
                  <th className="py-2.5 px-4 font-semibold text-right">
                    {result.modelType === 'pet_stacks' ? 'Stacks' : 'Points'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {result.breakdown.map((row) => (
                  <tr key={row.id} className="text-[var(--text)]">
                    <td className="py-2 px-4 font-medium">{row.label}</td>
                    <td className="py-2 px-4 font-mono text-right tabular-nums">{row.countDisplay}</td>
                    <td className="py-2 px-4 font-mono text-[var(--muted)]">{row.rateDisplay}</td>
                    <td className="py-2 px-4 font-mono font-bold text-right text-[var(--accent)] tabular-nums">
                      {row.points.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Completion Reward Card */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="font-bold text-[var(--text)] flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>
            {result.roleMeta.label} Completion Reward ({config.seasonLabel} · {config.patchIntroduced}):{' '}
            {result.roleMeta.rewardHeadline}
          </span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          {result.roleMeta.rewardDetails.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
        <p className="text-[11px] text-[var(--muted)] pt-1">{config.highRiskNote}</p>
      </div>
    </div>
  );
}
