/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  COX_CONSTANTS,
  COX_UNIQUES,
  TOA_CONSTANTS,
  TOA_NPC_MULTIPLIERS,
  TOA_UNIQUE_NAMES,
  TOB_CONSTANTS,
  TOB_MVP_BREAKDOWN,
  TOB_UNIQUES,
  ToaUniqueKey,
  TobMode,
  calculateCoxPurple,
  calculateToaPurple,
  calculateTobPurple
} from '../../data/osrsRaidPurpleData';

type RaidTab = 'toa' | 'cox' | 'tob';

export default function OsrsRaidPurpleChanceCalculator() {
  const [activeRaid, setActiveRaid] = useState<RaidTab>('toa');

  // ToA state
  const [toaRaidLevelRaw, setToaRaidLevelRaw] = useState<string>('300');
  const [toaTeamSizeRaw, setToaTeamSizeRaw] = useState<string>('1');
  const [toaPointsMode, setToaPointsMode] = useState<
    'post_subtraction' | 'pre_subtraction'
  >('post_subtraction');
  const [toaTeamPointsRaw, setToaTeamPointsRaw] = useState<string>('20000');
  const [toaPersonalPointsRaw, setToaPersonalPointsRaw] =
    useState<string>('20000');

  // CoX state
  const [coxMode, setCoxMode] = useState<'normal' | 'cm'>('normal');
  const [coxTeamPointsRaw, setCoxTeamPointsRaw] = useState<string>('30000');
  const [coxPersonalPointsRaw, setCoxPersonalPointsRaw] =
    useState<string>('30000');

  // ToB state
  const [tobMode, setTobMode] = useState<TobMode>('normal');
  const [tobTeamSizeRaw, setTobTeamSizeRaw] = useState<string>('4');
  const [tobDeathsRaw, setTobDeathsRaw] = useState<string>('0');
  const [tobSkippedRaw, setTobSkippedRaw] = useState<string>('0');
  const [tobYourScoreRaw, setTobYourScoreRaw] = useState<string>('22');

  const toaResult = useMemo(
    () =>
      calculateToaPurple({
        raidLevel: Number(toaRaidLevelRaw) || 0,
        teamPointsInput: Number(toaTeamPointsRaw) || 0,
        pointsMode: toaPointsMode,
        teamSize: Number(toaTeamSizeRaw) || 1,
        personalPointsInput: Number(toaPersonalPointsRaw) || 0
      }),
    [
      toaRaidLevelRaw,
      toaTeamPointsRaw,
      toaPointsMode,
      toaTeamSizeRaw,
      toaPersonalPointsRaw
    ]
  );

  const coxResult = useMemo(
    () =>
      calculateCoxPurple({
        mode: coxMode,
        teamTotalPoints: Number(coxTeamPointsRaw) || 0,
        personalPoints: Number(coxPersonalPointsRaw) || 0
      }),
    [coxMode, coxTeamPointsRaw, coxPersonalPointsRaw]
  );

  const tobResult = useMemo(
    () =>
      calculateTobPurple({
        mode: tobMode,
        teamSize: Number(tobTeamSizeRaw) || 1,
        deaths: Number(tobDeathsRaw) || 0,
        skippedRooms: Number(tobSkippedRaw) || 0,
        yourScore: Number(tobYourScoreRaw) || 0
      }),
    [tobMode, tobTeamSizeRaw, tobDeathsRaw, tobSkippedRaw, tobYourScoreRaw]
  );

  const handleReset = () => {
    setToaRaidLevelRaw('300');
    setToaTeamSizeRaw('1');
    setToaPointsMode('post_subtraction');
    setToaTeamPointsRaw('20000');
    setToaPersonalPointsRaw('20000');
    setCoxMode('normal');
    setCoxTeamPointsRaw('30000');
    setCoxPersonalPointsRaw('30000');
    setTobMode('normal');
    setTobTeamSizeRaw('4');
    setTobDeathsRaw('0');
    setTobSkippedRaw('0');
    setTobYourScoreRaw('22');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Raid Purple Chance Calculator (ToA · CoX · ToB)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Chance math only (zero item values or GE prices). Switch between Tombs of Amascut,
            Chambers of Xeric, and Theatre of Blood.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Raid Selector Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[var(--bg)] p-1.5 rounded-xl border border-[var(--border)]">
        {(
          [
            { id: 'toa', label: 'Tombs of Amascut (ToA)' },
            { id: 'cox', label: 'Chambers of Xeric (CoX)' },
            { id: 'tob', label: 'Theatre of Blood (ToB)' }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveRaid(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              activeRaid === tab.id
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================================================================ */}
      {/* TAB 1: TOMBS OF AMASCUT                                          */}
      {/* ================================================================ */}
      {activeRaid === 'toa' && (
        <div className="space-y-5">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[var(--text-soft)]">
                  ToA Points Input Basis:
                </span>
                <div className="inline-flex bg-[var(--surface)] p-1 rounded-lg border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setToaPointsMode('post_subtraction')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      toaPointsMode === 'post_subtraction'
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)]'
                    }`}
                  >
                    Post-Subtraction (After 5,000/player)
                  </button>
                  <button
                    type="button"
                    onClick={() => setToaPointsMode('pre_subtraction')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      toaPointsMode === 'pre_subtraction'
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)]'
                    }`}
                  >
                    Pre-Subtraction (Raw Total Points)
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setToaRaidLevelRaw('300');
                    setToaTeamSizeRaw('1');
                    setToaPointsMode('post_subtraction');
                    setToaTeamPointsRaw('20000');
                    setToaPersonalPointsRaw('20000');
                  }}
                  className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
                >
                  RL 300 · 20k post (4.44%)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToaRaidLevelRaw('400');
                    setToaTeamSizeRaw('1');
                    setToaPointsMode('post_subtraction');
                    setToaTeamPointsRaw('37000');
                    setToaPersonalPointsRaw('37000');
                  }}
                  className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
                >
                  RL 400 · 37k post (10.00%)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="osrs-toa-rl"
                    className="text-xs font-semibold text-[var(--text-soft)]"
                  >
                    Raid Level (0–600)
                  </label>
                  <span className="text-[11px] font-mono text-[var(--accent)]">
                    {toaResult.band}
                  </span>
                </div>
                <input
                  id="osrs-toa-rl"
                  type="number"
                  min={0}
                  max={600}
                  step={5}
                  value={toaRaidLevelRaw}
                  onChange={(e) => setToaRaidLevelRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-toa-team-size"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Team Size (1–8)
                </label>
                <input
                  id="osrs-toa-team-size"
                  type="number"
                  min={1}
                  max={8}
                  step={1}
                  value={toaTeamSizeRaw}
                  onChange={(e) => setToaTeamSizeRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-toa-team-pts"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Team Points (
                  {toaPointsMode === 'post_subtraction'
                    ? 'Post-5k Subtraction'
                    : 'Pre-Subtraction Raw'}
                  )
                </label>
                <input
                  id="osrs-toa-team-pts"
                  type="number"
                  min={0}
                  step={100}
                  value={toaTeamPointsRaw}
                  onChange={(e) => setToaTeamPointsRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-toa-personal-pts"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Your Points (
                  {toaPointsMode === 'post_subtraction'
                    ? 'Post-5k Subtraction'
                    : 'Pre-Subtraction Raw'}
                  )
                </label>
                <input
                  id="osrs-toa-personal-pts"
                  type="number"
                  min={0}
                  step={100}
                  value={toaPersonalPointsRaw}
                  onChange={(e) => setToaPersonalPointsRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
            </div>
          </div>

          {toaResult.belowNormalLootThreshold && (
            <div className="bg-[rgba(245,158,11,0.12)] border border-amber-500/40 rounded-xl p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Your effective points ({toaResult.effectivePersonalPoints.toLocaleString()}) are
                below {TOA_CONSTANTS.minPointsForNormalLoot.toLocaleString()}: no normal loot is
                awarded.
              </span>
            </div>
          )}

          {/* ToA KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Team Purple Chance (Cap 55%)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {toaResult.teamPurpleChancePct.toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {toaResult.teamPurpleChancePct > 0
                  ? `≈ 1 in ${(100 / toaResult.teamPurpleChancePct).toFixed(2)}`
                  : '0%'}
                {toaResult.isCapped ? ' (capped at 55%)' : ' · max 1 unique/raid'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Your Purple Chance ({(toaResult.personalShare * 100).toFixed(1)}% share)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {toaResult.personalPurpleChancePct.toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {toaResult.personalPurpleChancePct > 0
                  ? `≈ 1 in ${(100 / toaResult.personalPurpleChancePct).toFixed(2)}`
                  : '—'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Scaled RL &amp; Points per 1%
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {toaResult.pointsPerOnePercent.toLocaleString(undefined, {
                  maximumFractionDigits: 1
                })}{' '}
                pts
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                Scaled RL: {toaResult.scaledRl.toFixed(2)} (from RL {toaResult.rl})
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Effective Team Points (After 5k/player)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {toaResult.effectiveTeamPoints.toLocaleString()}
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {toaPointsMode === 'pre_subtraction'
                  ? `Subtracted ${(5000 * (Number(toaTeamSizeRaw) || 1)).toLocaleString()} base pts`
                  : 'Entered post-subtraction'}
              </div>
            </div>
          </div>

          {toaResult.gatingNote && (
            <div className="bg-[rgba(245,158,11,0.1)] border border-amber-500/35 rounded-xl p-3.5 text-xs text-[var(--text-soft)] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{toaResult.gatingNote}</span>
            </div>
          )}

          {/* ToA Unique Split Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <section className="lg:col-span-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text)]">
                  ToA Unique Split at Raid Level {toaResult.rl} (5-Level Step Interpolation)
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Conditional share if a purple rolls, plus combined per-raid chance (chance math
                  only, no item values).
                </p>
              </div>
              <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
                <table className="w-full text-xs font-mono tabular-nums">
                  <thead className="bg-[var(--surface)] text-[var(--muted)]">
                    <tr>
                      <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                        Unique Item
                      </th>
                      <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                        Share if Purple
                      </th>
                      <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                        1 in X (of Purple)
                      </th>
                      <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                        Your Chance / Raid
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Object.keys(TOA_UNIQUE_NAMES) as ToaUniqueKey[]).map((key) => {
                      const share = toaResult.uniqueShares[key];
                      const perRaidPct = toaResult.personalPurpleChancePct * share;
                      return (
                        <tr
                          key={key}
                          className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                        >
                          <td className="px-3 py-2 font-sans font-semibold text-[var(--text)]">
                            {TOA_UNIQUE_NAMES[key]}
                          </td>
                          <td className="px-3 py-2 text-right text-[var(--accent)]">
                            {(share * 100).toFixed(2)}%
                          </td>
                          <td className="px-3 py-2 text-right">
                            1 / {(1 / share).toFixed(2)}
                          </td>
                          <td className="px-3 py-2 text-right text-[var(--primary-light)]">
                            {perRaidPct.toFixed(3)}%{' '}
                            {perRaidPct > 0
                              ? `(1/${Math.round(100 / perRaidPct).toLocaleString()})`
                              : ''}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ToA Points Mechanics Reference */}
            <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[var(--text)]">
                ToA Points &amp; NPC Multipliers
              </h3>
              <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                Start 5,000 pts/player (subtracted at end). Caps: 20,000/room, 64,000/player. MVP:
                300 × team size. Death: −20% current points (min loss 1,000).
              </p>
              <div className="border border-[var(--border)] rounded-xl overflow-hidden">
                <table className="w-full text-xs font-mono tabular-nums">
                  <tbody>
                    {TOA_NPC_MULTIPLIERS.map((n) => (
                      <tr
                        key={n.npc}
                        className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                      >
                        <td className="px-3 py-1.5 font-sans">{n.npc}</td>
                        <td className="px-3 py-1.5 text-right text-[var(--accent)]">
                          {n.multiplier}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: CHAMBERS OF XERIC                                         */}
      {/* ================================================================ */}
      {activeRaid === 'cox' && (
        <div className="space-y-5">
          {/* Mandatory 12 Aug 2026 Live Wiki Verification Reminder */}
          <div className="bg-[rgba(245,158,11,0.12)] border border-amber-500/40 rounded-xl p-4 flex items-start gap-3 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-amber-300">
                CoX Unique Table Notice (12 Aug 2026 Change) — Verify Live Wiki Ancient Chest Page
              </div>
              <p className="text-[var(--text-soft)] leading-relaxed">
                Normal Mode uses the verified <strong>/60</strong> table (triple-sourced post–12 Aug
                2026 change; older snapshots show /69). Challenge Mode uses <strong>/56</strong>{' '}
                (scrolls 12 each, others same as Normal), which is{' '}
                <strong>partially verified / single-sourced</strong> — please confirm on the live
                OSRS Wiki Ancient chest page. Chance formula uses{' '}
                <strong>8,676 points per 1%</strong> (not the 8,675 strategy-page typo).
              </p>
            </div>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex bg-[var(--surface)] p-1 rounded-lg border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setCoxMode('normal')}
                  className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    coxMode === 'normal'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)]'
                  }`}
                >
                  Normal Mode (/60 Verified)
                </button>
                <button
                  type="button"
                  onClick={() => setCoxMode('cm')}
                  className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    coxMode === 'cm'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)]'
                  }`}
                >
                  Challenge Mode (/56 Partially Verified)
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCoxTeamPointsRaw('30000');
                  setCoxPersonalPointsRaw('30000');
                }}
                className="px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
              >
                30,000 pts Check (3.46%)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-cox-team-pts"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Team Total Points (8,676 pts = 1% · 570,000 pts/roll · max 6 rolls)
                </label>
                <input
                  id="osrs-cox-team-pts"
                  type="number"
                  min={0}
                  step={500}
                  value={coxTeamPointsRaw}
                  onChange={(e) => setCoxTeamPointsRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-cox-personal-pts"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Your Personal Points (Death: −40% personal, or −5% team if &lt;5% share)
                </label>
                <input
                  id="osrs-cox-personal-pts"
                  type="number"
                  min={0}
                  step={500}
                  value={coxPersonalPointsRaw}
                  onChange={(e) => setCoxPersonalPointsRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Team ≥1 Purple Chance ({coxResult.rolls.length} roll
                {coxResult.rolls.length === 1 ? '' : 's'})
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {coxResult.atLeastOneTeamPurplePct.toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                Expected team purples: {coxResult.expectedTeamPurples.toFixed(3)}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Your ≥1 Purple Chance ({(coxResult.personalShare * 100).toFixed(1)}% share)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {coxResult.atLeastOnePersonalPurplePct.toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {coxResult.atLeastOnePersonalPurplePct > 0
                  ? `≈ 1 in ${(100 / coxResult.atLeastOnePersonalPurplePct).toFixed(2)}`
                  : '—'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Roll 1 Rate (Cap 65.7% @ 570k)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {coxResult.firstRollChancePct.toFixed(2)}%
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                Same formula for Normal &amp; CM
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Olmlet Pet (1/53 on Your Unique)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {coxResult.olmletPersonalChancePct.toFixed(4)}%
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                Rolled only if you receive a unique
              </div>
            </div>
          </div>

          {/* CoX Unique Table */}
          <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--text)]">
                Chambers of Xeric Unique Split —{' '}
                {coxMode === 'normal'
                  ? 'Normal Mode (Total /60 Verified)'
                  : 'Challenge Mode (Total /56 Partially Verified)'}
              </h3>
              <span className="text-[11px] text-[var(--muted)]">
                No item values · Chance math only
              </span>
            </div>
            <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead className="bg-[var(--surface)] text-[var(--muted)]">
                  <tr>
                    <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                      Unique Item
                    </th>
                    <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                      Weight
                    </th>
                    <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                      Share if Purple
                    </th>
                    <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                      Your Chance / Raid
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COX_UNIQUES.map((u) => {
                    const weight = coxMode === 'cm' ? u.weightCm : u.weightNormal;
                    const share = weight / coxResult.totalWeight;
                    const yourChance = coxResult.expectedPersonalPurples * share * 100;
                    return (
                      <tr
                        key={u.id}
                        className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                      >
                        <td className="px-3 py-1.5 font-sans font-semibold text-[var(--text)]">
                          {u.name}
                        </td>
                        <td className="px-3 py-1.5 text-right">
                          {weight} / {coxResult.totalWeight}
                        </td>
                        <td className="px-3 py-1.5 text-right text-[var(--accent)]">
                          {(share * 100).toFixed(2)}%
                        </td>
                        <td className="px-3 py-1.5 text-right text-[var(--primary-light)]">
                          {yourChance.toFixed(3)}%{' '}
                          {yourChance > 0
                            ? `(1/${Math.round(100 / yourChance).toLocaleString()})`
                            : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 3: THEATRE OF BLOOD                                          */}
      {/* ================================================================ */}
      {activeRaid === 'tob' && (
        <div className="space-y-5">
          {/* Mandatory Methodology Flag */}
          <div className="bg-[rgba(34,211,238,0.08)] border border-cyan-500/30 rounded-xl p-4 flex items-start gap-3 text-xs">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <p className="text-[var(--text-soft)] leading-relaxed">
              <strong className="text-[var(--text)]">Methodology Note (Calculator Model):</strong>{' '}
              ToB&apos;s <strong className="font-mono">−4 per death</strong> and{' '}
              <strong className="font-mono">−3 per skipped room</strong> (per player-room) score
              arithmetic is the Wiki rewards-calculator model (implemented identically by runetools
              &amp; osrstools), not a verbatim Wiki prose formula. Players ending on 0 contribution
              points receive a cabbage instead of loot.
            </p>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex bg-[var(--surface)] p-1 rounded-lg border border-[var(--border)]">
                {(
                  [
                    { id: 'normal', label: 'Normal Mode (1/9.1)' },
                    { id: 'hard', label: 'Hard Mode (1/7.7)' },
                    { id: 'entry', label: 'Entry Mode (No Unique)' }
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setTobMode(m.id)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                      tobMode === m.id
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono text-[var(--muted)]">
                Max Team Score = 18 × {tobResult.teamSize} + 14 = {tobResult.maxTeamScore}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-tob-size"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Team Size (1–5)
                </label>
                <input
                  id="osrs-tob-size"
                  type="number"
                  min={1}
                  max={5}
                  value={tobTeamSizeRaw}
                  onChange={(e) => setTobTeamSizeRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-tob-deaths"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Team Deaths (−4 each)
                </label>
                <input
                  id="osrs-tob-deaths"
                  type="number"
                  min={0}
                  value={tobDeathsRaw}
                  onChange={(e) => setTobDeathsRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-tob-skipped"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Skipped Player-Rooms (−3 each)
                </label>
                <input
                  id="osrs-tob-skipped"
                  type="number"
                  min={0}
                  value={tobSkippedRaw}
                  onChange={(e) => setTobSkippedRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="osrs-tob-score"
                  className="text-xs font-semibold text-[var(--text-soft)] block"
                >
                  Your Score (18 base + MVP pts)
                </label>
                <input
                  id="osrs-tob-score"
                  type="number"
                  min={0}
                  max={32}
                  value={tobYourScoreRaw}
                  onChange={(e) => setTobYourScoreRaw(e.target.value)}
                  className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">Team Purple Chance</span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {tobResult.teamPurpleChancePct.toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {tobResult.teamPurpleChancePct > 0
                  ? `≈ 1 in ${(100 / tobResult.teamPurpleChancePct).toFixed(2)}`
                  : 'Entry Mode: no unique pre-roll'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Your Purple Chance ({(tobResult.yourShare * 100).toFixed(1)}% share)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {tobResult.personalPurpleChancePct.toFixed(2)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {tobResult.getsCabbageInsteadOfLoot
                  ? '0 pts = cabbage instead of loot'
                  : tobResult.personalPurpleChancePct > 0
                  ? `≈ 1 in ${(100 / tobResult.personalPurpleChancePct).toFixed(2)}`
                  : '—'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Team Score / Max Score
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {tobResult.teamScore} / {tobResult.maxTeamScore}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                Score ratio: {(tobResult.scoreRatio * 100).toFixed(1)}%
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Lil&apos; Zik Pet (Tertiary, Non-Purple)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {tobMode === 'normal'
                  ? `1/${TOB_CONSTANTS.lilZikNormalDenominator}`
                  : tobMode === 'hard'
                  ? `1/${TOB_CONSTANTS.lilZikHardDenominator}`
                  : '—'}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {tobResult.lilZikChancePct > 0
                  ? `${tobResult.lilZikChancePct.toFixed(3)}% (not part of purple roll)`
                  : 'Not rolled in Entry Mode'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <section className="lg:col-span-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-[var(--text)]">
                ToB Unique Split ({tobMode === 'hard' ? 'Hard Mode /18' : 'Normal Mode /19'})
              </h3>
              <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
                <table className="w-full text-xs font-mono tabular-nums">
                  <thead className="bg-[var(--surface)] text-[var(--muted)]">
                    <tr>
                      <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                        Unique Item
                      </th>
                      <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                        Weight
                      </th>
                      <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                        Share if Purple
                      </th>
                      <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                        Team / Personal Odds
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {TOB_UNIQUES.map((u) => {
                      const weight = tobMode === 'hard' ? u.weightHard : u.weightNormal;
                      const share = weight / tobResult.totalWeight;
                      const yourPct = tobResult.personalPurpleChancePct * share;
                      return (
                        <tr
                          key={u.id}
                          className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                        >
                          <td className="px-3 py-1.5 font-sans font-semibold text-[var(--text)]">
                            {u.name}
                          </td>
                          <td className="px-3 py-1.5 text-right">
                            {weight} / {tobResult.totalWeight}
                          </td>
                          <td className="px-3 py-1.5 text-right text-[var(--accent)]">
                            {(share * 100).toFixed(2)}%
                          </td>
                          <td className="px-3 py-1.5 text-right text-[var(--primary-light)]">
                            {tobMode === 'entry'
                              ? '—'
                              : yourPct > 0
                              ? `${yourPct.toFixed(3)}% (1/${Math.round(100 / yourPct).toLocaleString()})`
                              : '0%'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[var(--text)]">
                MVP Room Breakdown (14 Pts)
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                Each player earns 3 base pts × 6 rooms = 18 max base pts + up to 14 MVP points:
              </p>
              <div className="border border-[var(--border)] rounded-xl overflow-hidden">
                <table className="w-full text-xs font-mono tabular-nums">
                  <tbody>
                    {TOB_MVP_BREAKDOWN.map((m) => (
                      <tr
                        key={m.room}
                        className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                      >
                        <td className="px-3 py-1.5 font-sans">{m.room}</td>
                        <td className="px-3 py-1.5 text-right text-[var(--accent)]">
                          +{m.mvpPoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
