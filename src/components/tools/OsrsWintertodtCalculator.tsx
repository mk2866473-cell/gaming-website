/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  OSRS_PYROMANCER_PIECES,
  OSRS_PYROMANCER_SET_BONUS_PCT,
  OSRS_WINTERTODT_ACTIONS,
  OSRS_WINTERTODT_HEAL_PYROMANCER_POINTS,
  OSRS_WINTERTODT_MIN_REWARD_POINTS,
  OSRS_WINTERTODT_PHOENIX_DENOMINATOR,
  OSRS_WINTERTODT_REQ_FIREMAKING,
  OSRS_WINTERTODT_SUBDUE_FM_MULTIPLIER,
  OsrsWintertodtActionCounts,
  OsrsWintertodtLevels,
  OsrsWintertodtOutfitState,
  calculateWintertodtGame,
  calculateWintertodtRolls
} from '../../data/osrsWintertodtData';
import {
  OSRS_MAX_LEVEL,
  OSRS_MAX_XP,
  OSRS_MIN_LEVEL,
  getOsrsLevelForXp,
  getOsrsXpForLevel
} from '../../data/osrsXpData';

export default function OsrsWintertodtCalculator() {
  const [currentFmXpRaw, setCurrentFmXpRaw] = useState<string>(
    String(getOsrsXpForLevel(50))
  );
  const [targetFmLevelRaw, setTargetFmLevelRaw] = useState<string>('99');

  const [wcLevelRaw, setWcLevelRaw] = useState<string>('50');
  const [fletchLevelRaw, setFletchLevelRaw] = useState<string>('50');
  const [conLevelRaw, setConLevelRaw] = useState<string>('50');
  const [herbLevelRaw, setHerbLevelRaw] = useState<string>('50');
  const [ownsPoh, setOwnsPoh] = useState<boolean>(true);

  const [counts, setCounts] = useState<OsrsWintertodtActionCounts>({
    lightBrazier: 1,
    cutRoot: 50,
    feedRoot: 50,
    fletchKindling: 0,
    feedKindling: 0,
    fixBrazier: 0,
    healPyromancer: 0,
    makePotion: 0
  });

  const [outfit, setOutfit] = useState<OsrsWintertodtOutfitState>({
    hood: false,
    garb: false,
    robe: false,
    boots: false
  });

  const [customPointsInputRaw, setCustomPointsInputRaw] =
    useState<string>('750');

  const parsedCurrentFmXp =
    currentFmXpRaw.trim() === '' ? 0 : Number(currentFmXpRaw);
  const clampedCurrentFmXp = Math.max(
    0,
    Math.min(
      OSRS_MAX_XP,
      Math.floor(Number.isFinite(parsedCurrentFmXp) ? parsedCurrentFmXp : 0)
    )
  );
  const currentFmLevel = getOsrsLevelForXp(clampedCurrentFmXp);

  const parsedTargetFmLevel =
    targetFmLevelRaw.trim() === '' ? 99 : Number(targetFmLevelRaw);
  const targetFmLevel = Math.max(
    OSRS_MIN_LEVEL,
    Math.min(
      OSRS_MAX_LEVEL,
      Math.floor(
        Number.isFinite(parsedTargetFmLevel) ? parsedTargetFmLevel : 99
      )
    )
  );
  const targetFmXp = getOsrsXpForLevel(targetFmLevel);
  const fmXpRemaining = Math.max(0, targetFmXp - clampedCurrentFmXp);

  const levels: OsrsWintertodtLevels = {
    firemaking: currentFmLevel,
    woodcutting: Math.max(1, Math.min(99, Number(wcLevelRaw) || 1)),
    fletching: Math.max(1, Math.min(99, Number(fletchLevelRaw) || 1)),
    construction: Math.max(1, Math.min(99, Number(conLevelRaw) || 1)),
    herblore: Math.max(1, Math.min(99, Number(herbLevelRaw) || 1)),
    ownsPoh
  };

  const gameResult = useMemo(
    () => calculateWintertodtGame(counts, levels, outfit),
    [counts, levels, outfit]
  );

  const gamesNeededBase =
    fmXpRemaining === 0
      ? 0
      : gameResult.totalFiremakingXpBase > 0
      ? Math.ceil(fmXpRemaining / gameResult.totalFiremakingXpBase)
      : null;

  const gamesNeededActionsOutfit =
    fmXpRemaining === 0
      ? 0
      : gameResult.totalFiremakingXpActionsWithOutfit > 0
      ? Math.ceil(fmXpRemaining / gameResult.totalFiremakingXpActionsWithOutfit)
      : null;

  const customRollsResult = useMemo(() => {
    const pts = Number(customPointsInputRaw) || 0;
    return calculateWintertodtRolls(pts);
  }, [customPointsInputRaw]);

  const phoenixCumulativePct = useMemo(() => {
    if (!gamesNeededBase || gameResult.expectedRolls <= 0) return 0;
    const totalExpectedRolls = gamesNeededBase * gameResult.expectedRolls;
    const pMiss = 1 - 1 / OSRS_WINTERTODT_PHOENIX_DENOMINATOR;
    return (1 - Math.pow(pMiss, totalExpectedRolls)) * 100;
  }, [gamesNeededBase, gameResult.expectedRolls]);

  const handleFmLevelChange = (lvl: number) => {
    const clamped = Math.max(
      OSRS_MIN_LEVEL,
      Math.min(OSRS_MAX_LEVEL, Math.floor(lvl || OSRS_MIN_LEVEL))
    );
    setCurrentFmXpRaw(String(getOsrsXpForLevel(clamped)));
  };

  const applyPreset = (preset: 'fm50_roots' | 'fm99_kindling') => {
    setOutfit({ hood: false, garb: false, robe: false, boots: false });
    if (preset === 'fm50_roots') {
      setCurrentFmXpRaw(String(getOsrsXpForLevel(50)));
      setTargetFmLevelRaw('99');
      setCounts({
        lightBrazier: 1,
        cutRoot: 50,
        feedRoot: 50,
        fletchKindling: 0,
        feedKindling: 0,
        fixBrazier: 0,
        healPyromancer: 0,
        makePotion: 0
      });
    } else {
      setCurrentFmXpRaw(String(getOsrsXpForLevel(99)));
      setTargetFmLevelRaw('99');
      setCounts({
        lightBrazier: 1,
        cutRoot: 40,
        feedRoot: 0,
        fletchKindling: 40,
        feedKindling: 40,
        fixBrazier: 0,
        healPyromancer: 0,
        makePotion: 0
      });
    }
  };

  const handleReset = () => {
    applyPreset('fm50_roots');
    setWcLevelRaw('50');
    setFletchLevelRaw('50');
    setConLevelRaw('50');
    setHerbLevelRaw('50');
    setOwnsPoh(true);
    setCustomPointsInputRaw('750');
  };

  const setCount = (key: keyof OsrsWintertodtActionCounts, val: string) => {
    const n = Math.max(0, Math.floor(Number(val) || 0));
    setCounts((prev) => ({ ...prev, [key]: n }));
  };

  const toggleAllOutfit = (wearAll: boolean) => {
    setOutfit({
      hood: wearAll,
      garb: wearAll,
      robe: wearAll,
      boots: wearAll
    });
  };

  const allOutfitWorn =
    outfit.hood && outfit.garb && outfit.robe && outfit.boots;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Wintertodt XP, Points &amp; Reward Cart Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Requirement: Level 50 Firemaking. Models fixed points per action, level-scaled skill
            XP, Reward Cart rolls (500 = 2 rolls + 1% per 5 leftover pts), Phoenix pet, and
            Pyromancer outfit bonuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => applyPreset('fm50_roots')}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
          >
            FM 50 Roots Check
          </button>
          <button
            type="button"
            onClick={() => applyPreset('fm99_kindling')}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
          >
            FM 99 Kindling Check
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Requirement Warning */}
      {currentFmLevel < OSRS_WINTERTODT_REQ_FIREMAKING && (
        <div className="bg-[rgba(245,158,11,0.12)] border border-amber-500/40 rounded-xl p-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-[var(--text-soft)] leading-relaxed">
            <strong className="text-amber-300">Level 50 Firemaking Required:</strong> Wintertodt
            requires at least Level {OSRS_WINTERTODT_REQ_FIREMAKING} Firemaking to participate.
            You are currently at Level {currentFmLevel}.
          </p>
        </div>
      )}

      {/* Skill Levels & Outfit Panel */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-wt-fm-xp"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Current Firemaking XP
              </label>
              <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                Lv {currentFmLevel}
              </span>
            </div>
            <input
              id="osrs-wt-fm-xp"
              type="number"
              min={0}
              max={OSRS_MAX_XP}
              step={1}
              value={currentFmXpRaw}
              onChange={(e) => setCurrentFmXpRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-wt-fm-lvl"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Current FM Level (1–99)
            </label>
            <input
              id="osrs-wt-fm-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={currentFmLevel}
              onChange={(e) => handleFmLevelChange(Number(e.target.value))}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label
                htmlFor="osrs-wt-target-lvl"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Target FM Level
              </label>
              <div className="flex gap-1">
                {[75, 85, 90, 99].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setTargetFmLevelRaw(String(lvl))}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                      targetFmLevel === lvl
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="osrs-wt-target-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={targetFmLevelRaw}
              onChange={(e) => setTargetFmLevelRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Secondary Skill Levels
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              <div>
                <span className="text-[10px] text-[var(--muted)] block">WC</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={wcLevelRaw}
                  onChange={(e) => setWcLevelRaw(e.target.value)}
                  className="field w-full px-2 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
              <div>
                <span className="text-[10px] text-[var(--muted)] block">Fletch</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={fletchLevelRaw}
                  onChange={(e) => setFletchLevelRaw(e.target.value)}
                  className="field w-full px-2 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
              <div>
                <span className="text-[10px] text-[var(--muted)] block">Con</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={conLevelRaw}
                  onChange={(e) => setConLevelRaw(e.target.value)}
                  className="field w-full px-2 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
              <div>
                <span className="text-[10px] text-[var(--muted)] block">Herb</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={herbLevelRaw}
                  onChange={(e) => setHerbLevelRaw(e.target.value)}
                  className="field w-full px-2 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pyromancer Outfit & POH Toggle */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-[var(--text-soft)]">
              Pyromancer Outfit ({gameResult.outfitBonusPct > 0 ? `+${gameResult.outfitBonusPct}%` : '0%'}):
            </span>
            {OSRS_PYROMANCER_PIECES.map((piece) => (
              <label
                key={piece.id}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--text-soft)] cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={outfit[piece.id]}
                  onChange={(e) =>
                    setOutfit((prev) => ({ ...prev, [piece.id]: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 accent-[var(--primary)] cursor-pointer"
                />
                <span>
                  {piece.label.replace('Pyromancer ', '')} (+{piece.bonusPct}%)
                </span>
              </label>
            ))}
            <button
              type="button"
              onClick={() => toggleAllOutfit(!allOutfitWorn)}
              className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] text-[11px] font-semibold text-[var(--primary-light)] cursor-pointer"
            >
              {allOutfitWorn ? 'Clear Set' : `Full Set (+2.5% incl. +${OSRS_PYROMANCER_SET_BONUS_PCT}% set)`}
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[var(--text-soft)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={ownsPoh}
              onChange={(e) => setOwnsPoh(e.target.checked)}
              className="w-3.5 h-3.5 accent-[var(--primary)] cursor-pointer"
            />
            <span>Owns a POH (enables 4× Con XP on brazier repair)</span>
          </label>
        </div>
      </div>

      {/* Per-Game Action Planner */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Per-Game Wintertodt Actions
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Adjust action counts per round. Subduing Wintertodt awards 100 × FM level Firemaking
              XP automatically when points ≥ 500.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
            Subdue Bonus (≥500 pts): +{(OSRS_WINTERTODT_SUBDUE_FM_MULTIPLIER * currentFmLevel).toLocaleString()} FM XP
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Light Brazier (25 pts · 6×FM)
            </label>
            <input
              type="number"
              min={0}
              value={counts.lightBrazier}
              onChange={(e) => setCount('lightBrazier', e.target.value)}
              className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Feed Bruma Root (10 pts · 3×FM)
            </label>
            <input
              type="number"
              min={0}
              value={counts.feedRoot}
              onChange={(e) => setCount('feedRoot', e.target.value)}
              className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Feed Kindling (25 pts · 3.8×FM)
            </label>
            <input
              type="number"
              min={0}
              value={counts.feedKindling}
              onChange={(e) => setCount('feedKindling', e.target.value)}
              className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Fix Brazier (25 pts · 4×Con)
            </label>
            <input
              type="number"
              min={0}
              value={counts.fixBrazier}
              onChange={(e) => setCount('fixBrazier', e.target.value)}
              className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Heal Pyromancer ({OSRS_WINTERTODT_HEAL_PYROMANCER_POINTS} pts)
            </label>
            <input
              type="number"
              min={0}
              value={counts.healPyromancer}
              onChange={(e) => setCount('healPyromancer', e.target.value)}
              className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Cut Bruma Roots (0 pts · 0.3×WC)
            </label>
            <input
              type="number"
              min={0}
              value={counts.cutRoot}
              onChange={(e) => setCount('cutRoot', e.target.value)}
              className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Fletch Kindling (0 pts · 0.6×Fletch)
            </label>
            <input
              type="number"
              min={0}
              value={counts.fletchKindling}
              onChange={(e) => setCount('fletchKindling', e.target.value)}
              className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
              Make Potions (0 pts · 0.1×Herb)
            </label>
            <input
              type="number"
              min={0}
              value={counts.makePotion}
              onChange={(e) => setCount('makePotion', e.target.value)}
              className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>
        </div>
      </section>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Points &amp; Reward Cart Rolls
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {gameResult.totalPoints.toLocaleString()} pts
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {gameResult.qualifiesForReward
              ? `${gameResult.guaranteedRolls} rolls + ${gameResult.bonusRollChancePct.toFixed(0)}% of next (${gameResult.expectedRolls.toFixed(2)} exp)`
              : `Below ${OSRS_WINTERTODT_MIN_REWARD_POINTS} min (0 rolls / 0 subdue XP)`}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Firemaking XP / Game
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {gameResult.outfitBonusPct > 0
              ? gameResult.totalFiremakingXpActionsWithOutfit.toLocaleString(undefined, {
                  maximumFractionDigits: 1
                })
              : gameResult.totalFiremakingXpBase.toLocaleString(undefined, {
                  maximumFractionDigits: 1
                })}{' '}
            XP
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Actions{' '}
            {(gameResult.outfitBonusPct > 0
              ? gameResult.actionFiremakingXpWithOutfit
              : gameResult.actionFiremakingXpBase
            ).toLocaleString(undefined, { maximumFractionDigits: 1 })}{' '}
            + Subdue {gameResult.subdueFiremakingXp.toLocaleString()}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Games to Level {targetFmLevel}
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {(gameResult.outfitBonusPct > 0
              ? gamesNeededActionsOutfit
              : gamesNeededBase
            )?.toLocaleString() ?? '—'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {fmXpRemaining.toLocaleString()} FM XP remaining
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Phoenix Pet Odds (1/5,000 per Roll)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {gameResult.phoenixChanceExpectedPct.toFixed(4)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {gamesNeededBase
              ? `Over ${gamesNeededBase.toLocaleString()} games: ${phoenixCumulativePct.toFixed(2)}%`
              : `Guaranteed ${gameResult.guaranteedRolls} rolls: ${gameResult.phoenixChanceAtMinRollsPct.toFixed(4)}%`}
          </div>
        </div>
      </div>

      {/* Outfit & Secondary XP Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Points-to-Rolls Quick Check */}
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Direct Points → Reward Cart Rolls Converter
            </h3>
            <span className="text-[11px] text-[var(--muted)]">500 = 2 rolls</span>
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="osrs-wt-custom-pts"
              className="text-xs font-semibold text-[var(--text-soft)] whitespace-nowrap"
            >
              Points Scored:
            </label>
            <input
              id="osrs-wt-custom-pts"
              type="number"
              min={0}
              step={5}
              value={customPointsInputRaw}
              onChange={(e) => setCustomPointsInputRaw(e.target.value)}
              className="field w-32 px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
            />
            <div className="text-xs font-mono text-[var(--accent)] tabular-nums">
              {customRollsResult.qualifies
                ? `${customRollsResult.guaranteedRolls} guaranteed + ${customRollsResult.bonusRollChancePct.toFixed(
                    0
                  )}% of next (${customRollsResult.expectedRolls.toFixed(2)} exp)`
                : '0 rolls (<500 min)'}
            </div>
          </div>

          <div className="text-xs text-[var(--muted)] space-y-1">
            <p>
              Secondary skill XP/game — WC:{' '}
              <strong className="font-mono text-[var(--text-soft)]">
                {gameResult.woodcuttingXp.toFixed(1)}
              </strong>{' '}
              · Fletching:{' '}
              <strong className="font-mono text-[var(--text-soft)]">
                {gameResult.fletchingXp.toFixed(1)}
              </strong>{' '}
              · Construction:{' '}
              <strong className="font-mono text-[var(--text-soft)]">
                {gameResult.constructionXp.toFixed(1)}
              </strong>{' '}
              · Herblore:{' '}
              <strong className="font-mono text-[var(--text-soft)]">
                {gameResult.herbloreXp.toFixed(1)}
              </strong>
            </p>
            {gameResult.outfitBonusPct > 0 && (
              <p className="text-amber-300/90">
                Note: +{gameResult.outfitBonusPct}% Pyromancer bonus is applied to action XP;
                whether the outfit boosts the 100× subdue XP is unverified and left unasserted.
              </p>
            )}
          </div>
        </section>

        {/* Action Reference Table */}
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Verified Wintertodt Points &amp; XP Multipliers
          </h3>
          <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="bg-[var(--surface)] text-[var(--muted)]">
                <tr>
                  <th className="text-left px-3 py-1.5 border-b border-[var(--border)] font-sans">
                    Action
                  </th>
                  <th className="text-right px-3 py-1.5 border-b border-[var(--border)]">
                    Pts
                  </th>
                  <th className="text-left px-3 py-1.5 border-b border-[var(--border)] font-sans">
                    XP Formula
                  </th>
                </tr>
              </thead>
              <tbody>
                {OSRS_WINTERTODT_ACTIONS.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                  >
                    <td className="px-3 py-1.5 font-sans">{a.label}</td>
                    <td className="px-3 py-1.5 text-right text-[var(--accent)]">{a.points}</td>
                    <td className="px-3 py-1.5 font-sans">
                      {a.xpMultiplier} × {a.skill} Lv
                    </td>
                  </tr>
                ))}
                <tr className="border-b border-[var(--border)]/60 text-[var(--text-soft)]">
                  <td className="px-3 py-1.5 font-sans">Healing a pyromancer</td>
                  <td className="px-3 py-1.5 text-right text-[var(--accent)]">
                    {OSRS_WINTERTODT_HEAL_PYROMANCER_POINTS}
                  </td>
                  <td className="px-3 py-1.5 font-sans">Raised Oct 2024 (was 30)</td>
                </tr>
                <tr className="text-[var(--text-soft)]">
                  <td className="px-3 py-1.5 font-sans">Subduing Wintertodt (≥500 pts)</td>
                  <td className="px-3 py-1.5 text-right">—</td>
                  <td className="px-3 py-1.5 font-sans">100 × Firemaking Lv</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Verification & Scope Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Verified Mechanics &amp; Exclusions:</strong>{' '}
          500 points grants 2 Reward Cart rolls, each full +500 points adds +1 guaranteed roll,
          and every 5 leftover points adds a 1% chance of 1 extra roll (e.g. 750 pts = 2.5
          expected rolls). Unverified caps (26 vs 28 max-rolls conflict, 8,000 cart storage cap),
          whether Pyromancer boosts the 100× subdue XP, and all crate GP values are excluded.
        </p>
      </div>
    </div>
  );
}
