/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Dices, Info, Lock, RefreshCw, Unlock } from 'lucide-react';
import {
  EAFC_FORMATIONS,
  LEAGUE_SPINE_THRESHOLDS,
  NATION_SPINE_THRESHOLDS,
  SpineTierPoints,
  SquadRollConfig,
  SquadRollMode,
  SquadSlotAssignment,
  formatSpineBriefLabel,
  rerollSquadSlot,
  rollSquadBriefs,
} from '../../data/eafcSquadAndEvolutionData';

interface EafcRandomSquadBuilderProps {
  onNavigate?: (path: string) => void;
}

const BRIEF_STYLES: Record<
  SquadSlotAssignment['briefType'],
  { badge: string; border: string }
> = {
  'spine-league': {
    badge: 'bg-violet-500/20 border-violet-400/60 text-violet-200',
    border: 'border-violet-500/35',
  },
  'spine-nation': {
    badge: 'bg-sky-500/20 border-sky-400/60 text-sky-200',
    border: 'border-sky-500/35',
  },
  'same-club-pair': {
    badge: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200',
    border: 'border-emerald-500/35',
  },
  'icon-hero-wildcard': {
    badge: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
    border: 'border-amber-500/35',
  },
  'free-pick': {
    badge: 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]',
    border: 'border-[var(--border)]',
  },
};

export default function EafcRandomSquadBuilder({
  onNavigate,
}: EafcRandomSquadBuilderProps) {
  const [formationId, setFormationId] = useState<string>(EAFC_FORMATIONS[0].id);
  const [formationLocked, setFormationLocked] = useState<boolean>(false);
  const [rollMode, setRollMode] = useState<SquadRollMode>('mixed');
  const [leagueSpinePoints, setLeagueSpinePoints] = useState<SpineTierPoints>(3);
  const [nationSpinePoints, setNationSpinePoints] = useState<SpineTierPoints>(2);

  const rollConfig: SquadRollConfig = useMemo(
    () => ({
      rollMode,
      leagueSpinePoints,
      nationSpinePoints,
    }),
    [rollMode, leagueSpinePoints, nationSpinePoints]
  );

  const selectedFormation = useMemo(
    () => EAFC_FORMATIONS.find((f) => f.id === formationId) || EAFC_FORMATIONS[0],
    [formationId]
  );

  const [slots, setSlots] = useState<SquadSlotAssignment[]>(() =>
    rollSquadBriefs(EAFC_FORMATIONS[0], {
      rollMode: 'mixed',
      leagueSpinePoints: 3,
      nationSpinePoints: 2,
    })
  );

  const handleFullReroll = () => {
    let targetFormation = selectedFormation;
    if (!formationLocked) {
      const idx = Math.floor(Math.random() * EAFC_FORMATIONS.length);
      targetFormation = EAFC_FORMATIONS[idx];
      setFormationId(targetFormation.id);
    }
    setSlots(rollSquadBriefs(targetFormation, rollConfig));
  };

  const handleSelectFormation = (newId: string) => {
    const nextFormation =
      EAFC_FORMATIONS.find((f) => f.id === newId) || EAFC_FORMATIONS[0];
    setFormationId(nextFormation.id);
    setSlots(rollSquadBriefs(nextFormation, rollConfig));
  };

  const handleChangeRollMode = (mode: SquadRollMode) => {
    setRollMode(mode);
    const nextConfig: SquadRollConfig = {
      rollMode: mode,
      leagueSpinePoints,
      nationSpinePoints,
    };
    setSlots(rollSquadBriefs(selectedFormation, nextConfig));
  };

  const handleUpdateSpinePoints = (
    kind: 'league' | 'nation',
    pts: SpineTierPoints
  ) => {
    const nextConfig: SquadRollConfig = {
      rollMode,
      leagueSpinePoints: kind === 'league' ? pts : leagueSpinePoints,
      nationSpinePoints: kind === 'nation' ? pts : nationSpinePoints,
    };
    if (kind === 'league') setLeagueSpinePoints(pts);
    else setNationSpinePoints(pts);
    setSlots(rollSquadBriefs(selectedFormation, nextConfig));
  };

  const handleRerollSlot = (slotIndex: number) => {
    setSlots((prev) =>
      rerollSquadSlot(prev, selectedFormation, slotIndex, rollConfig)
    );
  };

  const briefCounts = useMemo(() => {
    const counts = {
      'spine-league': 0,
      'spine-nation': 0,
      'same-club-pair': 0,
      'free-pick': 0,
      'icon-hero-wildcard': 0,
    };
    for (const s of slots) {
      counts[s.briefType] += 1;
    }
    return counts;
  }, [slots]);

  const handleOpenChemistry = () => {
    if (onNavigate) {
      onNavigate('/tools/eafc-chemistry-calculator');
    } else {
      window.location.href = '/tools/eafc-chemistry-calculator';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Main Roll Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Dices className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              EA FC Random Squad Builder
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Roll one of 10 verified 11-slot formations and deal position link briefs with no player names or invented ratings.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFullReroll}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
        >
          <Dices className="w-4 h-4" />
          {formationLocked ? 'Re-Roll 11 Briefs' : 'Full Re-Roll (Formation + 11)'}
        </button>
      </div>

      {/* Formation Selector + Lock + Roll Mode Controls */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          {/* Pick / Lock Formation */}
          <div className="lg:col-span-5 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-violet-400 block">
              Formation (10 Verified Shapes · 11 Positions)
            </label>
            <div className="flex gap-2">
              <select
                value={selectedFormation.id}
                onChange={(e) => handleSelectFormation(e.target.value)}
                aria-label="Select formation"
                className="flex-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2.5 text-sm font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
              >
                {EAFC_FORMATIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} (11 slots)
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setFormationLocked((v) => !v)}
                aria-pressed={formationLocked}
                className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                  formationLocked
                    ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                }`}
              >
                {formationLocked ? (
                  <>
                    <Lock className="w-3.5 h-3.5" /> Locked
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5" /> Unlocked
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Roll Mode */}
          <div className="lg:col-span-7 space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400 block">
              Brief Roll Mode
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'mixed', label: 'Mixed All 5 Briefs' },
                  { id: 'spine-league', label: 'League Spine Mode' },
                  { id: 'spine-nation', label: 'Nation Spine Mode' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleChangeRollMode(m.id)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    rollMode === m.id
                      ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Spine Chemistry Target Thresholds (Verified: League 3/5/8, Nation 2/5/8) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-violet-300">
                League Spine Target (3 / 5 / 8 players)
              </span>
              <span className="text-[11px] font-mono text-[var(--muted)]">
                {formatSpineBriefLabel('league', leagueSpinePoints)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {([1, 2, 3] as const).map((pts) => (
                <button
                  key={pts}
                  type="button"
                  onClick={() => handleUpdateSpinePoints('league', pts)}
                  className={`py-1.5 px-2 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                    leagueSpinePoints === pts
                      ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                  }`}
                >
                  +{pts} ({LEAGUE_SPINE_THRESHOLDS[pts]} players)
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-sky-300">
                Nation Spine Target (2 / 5 / 8 players)
              </span>
              <span className="text-[11px] font-mono text-[var(--muted)]">
                {formatSpineBriefLabel('nation', nationSpinePoints)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {([1, 2, 3] as const).map((pts) => (
                <button
                  key={pts}
                  type="button"
                  onClick={() => handleUpdateSpinePoints('nation', pts)}
                  className={`py-1.5 px-2 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                    nationSpinePoints === pts
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:border-sky-500/40'
                  }`}
                >
                  +{pts} ({NATION_SPINE_THRESHOLDS[pts]} players)
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Spine Threshold Callout when Spine Mode is chosen */}
        {rollMode !== 'mixed' && (
          <div className="bg-violet-500/10 border border-violet-500/35 rounded-xl p-3.5 text-xs text-[var(--text-soft)] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
            <div>
              {rollMode === 'spine-league' ? (
                <span>
                  <strong className="text-[var(--text)]">
                    League Spine Mode (+{leagueSpinePoints} ={' '}
                    {LEAGUE_SPINE_THRESHOLDS[leagueSpinePoints]} players):
                  </strong>{' '}
                  Verified league thresholds grant +1 at 3 players, +2 at 5 players, and +3 at 8 players.{' '}
                  {briefCounts['spine-league']} of {LEAGUE_SPINE_THRESHOLDS[leagueSpinePoints]} slots below are assigned to your league spine (single-slot re-rolls preserve this spine total).
                </span>
              ) : (
                <span>
                  <strong className="text-[var(--text)]">
                    Nation Spine Mode (+{nationSpinePoints} ={' '}
                    {NATION_SPINE_THRESHOLDS[nationSpinePoints]} players):
                  </strong>{' '}
                  Verified nation thresholds grant +1 at 2 players, +2 at 5 players, and +3 at 8 players.{' '}
                  {briefCounts['spine-nation']} of {NATION_SPINE_THRESHOLDS[nationSpinePoints]} slots below are assigned to your nation spine (single-slot re-rolls preserve this spine total).
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 11-Slot Squad Board */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
              {selectedFormation.name} — {slots.length} Starting Positions
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Re-roll any single position or click Full Re-Roll above.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
            <span className="px-2 py-0.5 rounded bg-violet-500/15 border border-violet-500/30 text-violet-300">
              League: {briefCounts['spine-league']}
            </span>
            <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300">
              Nation: {briefCounts['spine-nation']}
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              Club Pair: {briefCounts['same-club-pair']}
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
              Wildcard: {briefCounts['icon-hero-wildcard']}
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)]">
              Free: {briefCounts['free-pick']}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {slots.map((slot) => {
            const style = BRIEF_STYLES[slot.briefType];
            return (
              <div
                key={`${slot.slotIndex}-${slot.position}`}
                className={`bg-[var(--surface)] border ${style.border} rounded-xl p-3.5 flex flex-col justify-between gap-2.5`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-xs font-mono font-extrabold text-[var(--text)]">
                      {slot.position}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--muted)]">
                      Slot {slot.slotIndex + 1}/11
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRerollSlot(slot.slotIndex)}
                    title={`Re-roll ${slot.position} brief`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" /> Re-roll
                  </button>
                </div>

                <div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold mb-1.5 ${style.badge}`}
                  >
                    {slot.briefTitle}
                  </span>
                  <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                    {slot.briefDetail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Handoff CTA to Chemistry Calculator (Builder calculates zero chemistry itself) */}
      <div className="bg-[var(--surface)] border border-violet-500/35 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Ready to verify your 0–33 squad chemistry?
          </h3>
          <p className="text-xs text-[var(--muted)]">
            This randomizer creates formation prompts only and does not compute chemistry. Test your finished 11-player picks inside the live Chemistry Calculator.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenChemistry}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400 text-xs font-bold text-violet-200 transition-colors cursor-pointer shrink-0"
        >
          Open Chemistry Calculator <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
