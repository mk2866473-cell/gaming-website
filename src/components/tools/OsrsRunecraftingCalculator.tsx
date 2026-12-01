/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  ARCEUUS_DENSE_BLOCK_MATH,
  OSRS_COMBINATION_RUNES,
  OSRS_GOTR_CELL_TIERS,
  OSRS_GOTR_CONSTANTS,
  OSRS_RUNECRAFT_RUNES,
  OSRS_ZMI_LEVEL_BAND_AVERAGES,
  getRuneMultiplierAtLevel
} from '../../data/osrsRunecraftingData';
import { calculateOsrsSkillMethodPlan } from '../../data/osrsSkillMethodEngine';
import {
  OSRS_MAX_LEVEL,
  OSRS_MAX_XP,
  OSRS_MIN_LEVEL,
  getOsrsXpForLevel
} from '../../data/osrsXpData';

type RcMode = 'standard' | 'combination' | 'zmi' | 'gotr' | 'multiples';

export default function OsrsRunecraftingCalculator() {
  const [mode, setMode] = useState<RcMode>('standard');
  const [currentXpRaw, setCurrentXpRaw] = useState<string>('0');
  const [targetLevelRaw, setTargetLevelRaw] = useState<string>('99');
  const [selectedRuneId, setSelectedRuneId] = useState<string>('nature_rune');
  const [useDaeyalt, setUseDaeyalt] = useState<boolean>(false);
  const [optionalCostRaw, setOptionalCostRaw] = useState<string>('');

  // Combination runes state
  const [selectedComboId, setSelectedComboId] = useState<string>('lava');
  const [comboAltarChoice, setComboAltarChoice] = useState<'lower' | 'higher'>(
    'higher'
  );
  const [hasBindingOrImbue, setHasBindingOrImbue] = useState<boolean>(true);

  // ZMI state
  const [zmiEstimatorId, setZmiEstimatorId] = useState<string>('zmi_50_69');

  // GOTR game inputs
  const [gotrEssenceCraftedRaw, setGotrEssenceCraftedRaw] =
    useState<string>('140');
  const [gotrAvgEssXpRaw, setGotrAvgEssXpRaw] = useState<string>('8.5');
  const [gotrStonesHandedRaw, setGotrStonesHandedRaw] = useState<string>('120');
  const [gotrCellsCountRaw, setGotrCellsCountRaw] = useState<string>('6');
  const [gotrCellTier, setGotrCellTier] = useState<
    'Weak' | 'Medium' | 'Strong' | 'Overcharged'
  >('Strong');
  const [gotrCreateGuardians, setGotrCreateGuardians] = useState<boolean>(false);
  const [gotrElemEnergyRaw, setGotrElemEnergyRaw] = useState<string>('280');
  const [gotrCatEnergyRaw, setGotrCatEnergyRaw] = useState<string>('320');

  const parsedCurrentXp = currentXpRaw.trim() === '' ? 0 : Number(currentXpRaw);
  const parsedTargetLevel =
    targetLevelRaw.trim() === '' ? OSRS_MAX_LEVEL : Number(targetLevelRaw);
  const parsedCost =
    optionalCostRaw.trim() === '' ? null : Number(optionalCostRaw);

  const validCurrentXp = Number.isFinite(parsedCurrentXp) ? parsedCurrentXp : 0;
  const validTargetLevel = Number.isFinite(parsedTargetLevel)
    ? parsedTargetLevel
    : OSRS_MAX_LEVEL;
  const validUserCost =
    parsedCost !== null && Number.isFinite(parsedCost) && parsedCost !== 0
      ? parsedCost
      : null;

  const selectedRune = useMemo(
    () =>
      OSRS_RUNECRAFT_RUNES.find((r) => r.id === selectedRuneId) ??
      OSRS_RUNECRAFT_RUNES[0],
    [selectedRuneId]
  );

  const effectiveStandardXpPerEssence = useMemo(() => {
    if (useDaeyalt && selectedRune.supportsDaeyalt) {
      return selectedRune.xpPerAction * 1.5;
    }
    return selectedRune.xpPerAction;
  }, [useDaeyalt, selectedRune]);

  const standardPlan = useMemo(
    () =>
      calculateOsrsSkillMethodPlan({
        currentXp: validCurrentXp,
        targetLevel: validTargetLevel,
        xpPerAction: effectiveStandardXpPerEssence,
        userPricePerAction: validUserCost
      }),
    [validCurrentXp, validTargetLevel, effectiveStandardXpPerEssence, validUserCost]
  );

  const currentMultiplier = getRuneMultiplierAtLevel(
    selectedRune,
    standardPlan.currentLevel
  );
  const runesProducedAtCurrent = standardPlan.actionsNeededCeil * currentMultiplier;

  // Arceuus block breakdown if Arceuus blood/soul selected
  const isArceuusBlood = selectedRune.id === 'blood_rune_arceuus';
  const isArceuusSoul = selectedRune.id === 'soul_rune_arceuus';
  const arceuusXpPerBlock = isArceuusBlood
    ? ARCEUUS_DENSE_BLOCK_MATH.bloodXpPerBlock
    : isArceuusSoul
    ? ARCEUUS_DENSE_BLOCK_MATH.soulXpPerBlock
    : null;
  const arceuusBlocksNeeded =
    arceuusXpPerBlock !== null && standardPlan.xpRemaining > 0
      ? Math.ceil(standardPlan.xpRemaining / arceuusXpPerBlock)
      : 0;

  // Combination rune calculation
  const selectedCombo = useMemo(
    () =>
      OSRS_COMBINATION_RUNES.find((c) => c.id === selectedComboId) ??
      OSRS_COMBINATION_RUNES[0],
    [selectedComboId]
  );
  const comboXpPerCreatedRune =
    comboAltarChoice === 'higher' && selectedCombo.xpHigherAltar !== null
      ? selectedCombo.xpHigherAltar
      : selectedCombo.xpLowerAltar;

  const comboPlan = useMemo(
    () =>
      calculateOsrsSkillMethodPlan({
        currentXp: validCurrentXp,
        targetLevel: validTargetLevel,
        xpPerAction: comboXpPerCreatedRune,
        userPricePerAction: validUserCost
      }),
    [validCurrentXp, validTargetLevel, comboXpPerCreatedRune, validUserCost]
  );
  const expectedEssenceForCombo = hasBindingOrImbue
    ? comboPlan.actionsNeededCeil
    : comboPlan.actionsNeededCeil * 2; // 50% base failure without Binding necklace / Magic Imbue

  // ZMI calculation (average, level-dependent)
  const selectedZmiBand = useMemo(
    () =>
      OSRS_ZMI_LEVEL_BAND_AVERAGES.find((z) => z.id === zmiEstimatorId) ??
      OSRS_ZMI_LEVEL_BAND_AVERAGES[1],
    [zmiEstimatorId]
  );
  const effectiveZmiAvgXp = useDaeyalt
    ? selectedZmiBand.avgXpPerPureEssence * 1.5
    : selectedZmiBand.avgXpPerPureEssence;
  const zmiPlan = useMemo(
    () =>
      calculateOsrsSkillMethodPlan({
        currentXp: validCurrentXp,
        targetLevel: validTargetLevel,
        xpPerAction: effectiveZmiAvgXp,
        userPricePerAction: validUserCost
      }),
    [validCurrentXp, validTargetLevel, effectiveZmiAvgXp, validUserCost]
  );

  // GOTR calculations
  const gotrStats = useMemo(() => {
    const essCrafted = Math.max(0, Number(gotrEssenceCraftedRaw) || 0);
    const avgEssXp = Math.max(0, Number(gotrAvgEssXpRaw) || 0);
    const stonesHanded = Math.max(0, Number(gotrStonesHandedRaw) || 0);
    const cellsCount = Math.max(0, Number(gotrCellsCountRaw) || 0);
    const tierObj =
      OSRS_GOTR_CELL_TIERS.find((t) => t.tier === gotrCellTier) ??
      OSRS_GOTR_CELL_TIERS[2];

    const rawElem = Math.max(0, Math.floor(Number(gotrElemEnergyRaw) || 0));
    const rawCat = Math.max(0, Math.floor(Number(gotrCatEnergyRaw) || 0));
    const cappedElem = Math.min(OSRS_GOTR_CONSTANTS.maxEnergyPerType, rawElem);
    const cappedCat = Math.min(OSRS_GOTR_CONSTANTS.maxEnergyPerType, rawCat);
    const totalEnergy = Math.min(
      OSRS_GOTR_CONSTANTS.maxTotalEnergyPerGame,
      cappedElem + cappedCat
    );

    const bonusEligible =
      totalEnergy >= OSRS_GOTR_CONSTANTS.endOfGameMinTotalEnergy;
    const endOfGameBonusXp = bonusEligible
      ? OSRS_GOTR_CONSTANTS.endOfGameBonusMultiplier * standardPlan.currentLevel
      : 0;

    const essenceXp = essCrafted * avgEssXp;
    const stoneXp = stonesHanded * OSRS_GOTR_CONSTANTS.guardianStoneXp;
    const cellRcXp = cellsCount * tierObj.cellUseRunecraftXp;
    const cellCraftXp = gotrCreateGuardians
      ? cellsCount * tierObj.createGuardianCraftingXp
      : 0;

    const totalRcXpPerGame =
      essenceXp + stoneXp + cellRcXp + endOfGameBonusXp;

    const elemPts = Math.floor(
      cappedElem / OSRS_GOTR_CONSTANTS.energyPerRewardPoint
    );
    const elemRemPct = cappedElem % OSRS_GOTR_CONSTANTS.energyPerRewardPoint;
    const catPts = Math.floor(
      cappedCat / OSRS_GOTR_CONSTANTS.energyPerRewardPoint
    );
    const catRemPct = cappedCat % OSRS_GOTR_CONSTANTS.energyPerRewardPoint;

    const gamesNeeded =
      standardPlan.xpRemaining === 0
        ? 0
        : totalRcXpPerGame > 0
        ? Math.ceil(standardPlan.xpRemaining / totalRcXpPerGame)
        : null;

    return {
      totalEnergy,
      bonusEligible,
      endOfGameBonusXp,
      essenceXp,
      stoneXp,
      cellRcXp,
      cellCraftXp,
      totalRcXpPerGame,
      elemPts,
      elemRemPct,
      catPts,
      catRemPct,
      gamesNeeded
    };
  }, [
    gotrEssenceCraftedRaw,
    gotrAvgEssXpRaw,
    gotrStonesHandedRaw,
    gotrCellsCountRaw,
    gotrCellTier,
    gotrCreateGuardians,
    gotrElemEnergyRaw,
    gotrCatEnergyRaw,
    standardPlan.currentLevel,
    standardPlan.xpRemaining
  ]);

  const handleCurrentLevelChange = (lvl: number) => {
    const clamped = Math.max(
      OSRS_MIN_LEVEL,
      Math.min(OSRS_MAX_LEVEL, Math.floor(lvl || OSRS_MIN_LEVEL))
    );
    setCurrentXpRaw(String(getOsrsXpForLevel(clamped)));
  };

  const handleReset = () => {
    setMode('standard');
    setCurrentXpRaw('0');
    setTargetLevelRaw('99');
    setSelectedRuneId('nature_rune');
    setUseDaeyalt(false);
    setOptionalCostRaw('');
    setSelectedComboId('lava');
    setComboAltarChoice('higher');
    setHasBindingOrImbue(true);
    setZmiEstimatorId('zmi_50_69');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Runecrafting Calculator (Standard, Combo, ZMI, GOTR &amp; Multiples)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Core rule: standard Runecrafting awards XP per <strong>essence used</strong>, NOT per
            rune produced (multiple runes do not increase XP). Combination runes award XP per
            rune created.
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

      {/* Mode Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[var(--bg)] p-1.5 rounded-xl border border-[var(--border)]">
        {(
          [
            { id: 'standard', label: 'Standard Altars & Arceuus' },
            { id: 'combination', label: 'Combination Runes' },
            { id: 'zmi', label: 'ZMI / Ourania Altar' },
            { id: 'gotr', label: 'Guardians of the Rift' },
            { id: 'multiples', label: 'Multiple-Rune Thresholds' }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              mode === tab.id
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Shared XP Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-rc-current-xp"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Current Runecraft XP
              </label>
              <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                Lv {standardPlan.currentLevel}
              </span>
            </div>
            <input
              id="osrs-rc-current-xp"
              type="number"
              min={0}
              max={OSRS_MAX_XP}
              step={1}
              value={currentXpRaw}
              onChange={(e) => setCurrentXpRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-rc-current-lvl"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Or Current Level (1–99)
            </label>
            <input
              id="osrs-rc-current-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={standardPlan.currentLevel}
              onChange={(e) => handleCurrentLevelChange(Number(e.target.value))}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label
                htmlFor="osrs-rc-target-lvl"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Target Level
              </label>
              <div className="flex gap-1">
                {[27, 50, 77, 91, 99].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setTargetLevelRaw(String(lvl))}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                      standardPlan.targetLevel === lvl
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
              id="osrs-rc-target-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={targetLevelRaw}
              onChange={(e) => setTargetLevelRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>

          {/* Optional User GP */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-rc-user-gp"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Optional Net GP / Essence (Blank = Hide)
            </label>
            <input
              id="osrs-rc-user-gp"
              type="number"
              step="any"
              placeholder="Optional GP / essence"
              value={optionalCostRaw}
              onChange={(e) => setOptionalCostRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
            />
          </div>
        </div>

        {(mode === 'standard' || mode === 'zmi') && (
          <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 text-xs text-[var(--text-soft)] cursor-pointer">
              <input
                type="checkbox"
                checked={useDaeyalt}
                onChange={(e) => setUseDaeyalt(e.target.checked)}
                className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
              />
              <span>
                Use Daeyalt Essence (+50% XP / ×1.5 on Pure/Rune &amp; ZMI altars; same
                runes as pure)
              </span>
            </label>
            <span className="text-[11px] text-[var(--muted)]">
              Arceuus dark essence fragments do not use Daeyalt essence.
            </span>
          </div>
        )}
      </div>

      {/* MODE 1: STANDARD ALTARS & ARCEUUS */}
      {mode === 'standard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                XP Remaining (Lv {standardPlan.currentLevel} → {standardPlan.targetLevel})
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {standardPlan.xpRemaining.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                Target XP: {standardPlan.targetXp.toLocaleString()}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                {selectedRune.name} ({selectedRune.essenceType})
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {effectiveStandardXpPerEssence.toFixed(
                  Number.isInteger(effectiveStandardXpPerEssence) ? 0 : 2
                )}{' '}
                XP
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                Per {selectedRune.essenceType === 'Dark essence fragment' ? 'fragment' : 'essence used'}
                {useDaeyalt && selectedRune.supportsDaeyalt ? ' (Daeyalt ×1.5)' : ''}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                {selectedRune.essenceType === 'Dark essence fragment'
                  ? 'Dark Fragments Needed'
                  : useDaeyalt && selectedRune.supportsDaeyalt
                  ? 'Daeyalt Essence Needed'
                  : `${selectedRune.essenceType} Essence Needed`}
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {standardPlan.actionsNeededCeil.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {arceuusXpPerBlock !== null
                  ? `≈ ${arceuusBlocksNeeded.toLocaleString()} dense blocks (${arceuusXpPerBlock} XP/block)`
                  : `Exact: ${standardPlan.actionsNeededExact.toLocaleString(undefined, {
                      maximumFractionDigits: 2
                    })}`}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Runes Out (At Lv {standardPlan.currentLevel}: {currentMultiplier}×)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {runesProducedAtCurrent.toLocaleString()}
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {standardPlan.totalUserCost !== null
                  ? `User GP: ${Math.round(standardPlan.totalUserCost).toLocaleString()} gp`
                  : 'Multiples do NOT increase XP'}
              </div>
            </div>
          </div>

          <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                Standard Altar &amp; Arceuus Table (Click Row to Select)
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Arceuus dense block math: 1 dense block → 2.5 XP at Dark Altar → 4 dark
                fragments (Blood = 97.7 XP/block; Soul = 121.3 XP/block).
              </p>
            </div>

            <div className="max-h-96 overflow-y-auto border border-[var(--border)] rounded-xl">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead className="bg-[var(--surface)] text-[var(--muted)] sticky top-0 z-10">
                  <tr>
                    <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                      Lvl
                    </th>
                    <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                      Rune / Method
                    </th>
                    <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans hidden sm:table-cell">
                      Essence
                    </th>
                    <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                      XP / Ess
                    </th>
                    <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                      Needed
                    </th>
                    <th className="text-right px-3 py-2 border-b border-[var(--border)] hidden md:table-cell">
                      Mult @ Lv {standardPlan.currentLevel}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {OSRS_RUNECRAFT_RUNES.map((rune) => {
                    const effXp =
                      useDaeyalt && rune.supportsDaeyalt
                        ? rune.xpPerAction * 1.5
                        : rune.xpPerAction;
                    const count =
                      standardPlan.xpRemaining === 0
                        ? 0
                        : Math.ceil(standardPlan.xpRemaining / effXp);
                    const mult = getRuneMultiplierAtLevel(
                      rune,
                      standardPlan.currentLevel
                    );
                    const isSelected = rune.id === selectedRune.id;
                    return (
                      <tr
                        key={rune.id}
                        onClick={() => setSelectedRuneId(rune.id)}
                        className={`border-b border-[var(--border)]/60 last:border-b-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[rgba(139,92,246,0.16)] text-[var(--text)]'
                            : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
                        }`}
                      >
                        <td className="px-3 py-2 text-right font-bold">
                          {rune.requiredLevel}
                        </td>
                        <td className="px-3 py-2 font-sans font-semibold">
                          {rune.name}
                        </td>
                        <td className="px-3 py-2 font-sans hidden sm:table-cell">
                          {useDaeyalt && rune.supportsDaeyalt
                            ? 'Daeyalt essence'
                            : rune.essenceType}
                        </td>
                        <td className="px-3 py-2 text-right text-[var(--accent)]">
                          {Number.isInteger(effXp) ? effXp : effXp.toFixed(2)}
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-[var(--primary-light)]">
                          {count.toLocaleString()}
                        </td>
                        <td className="px-3 py-2 text-right hidden md:table-cell">
                          {mult}× ({(count * mult).toLocaleString()} runes)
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

      {/* MODE 2: COMBINATION RUNES */}
      {mode === 'combination' && (
        <div className="space-y-5">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="osrs-rc-combo-select"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Combination Rune:
              </label>
              <select
                id="osrs-rc-combo-select"
                value={selectedCombo.id}
                onChange={(e) => setSelectedComboId(e.target.value)}
                className="field px-3 py-1.5 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_COMBINATION_RUNES.map((c) => (
                  <option key={c.id} value={c.id}>
                    Lv {c.requiredLevel} · {c.name} ({c.components})
                  </option>
                ))}
              </select>

              {selectedCombo.xpHigherAltar !== null && (
                <div className="inline-flex items-center gap-1 bg-[var(--surface)] p-1 rounded-lg border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setComboAltarChoice('lower')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      comboAltarChoice === 'lower'
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)]'
                    }`}
                  >
                    {selectedCombo.lowerAltarLabel} ({selectedCombo.xpLowerAltar} XP)
                  </button>
                  <button
                    type="button"
                    onClick={() => setComboAltarChoice('higher')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      comboAltarChoice === 'higher'
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-soft)]'
                    }`}
                  >
                    {selectedCombo.higherAltarLabel} ({selectedCombo.xpHigherAltar} XP)
                  </button>
                </div>
              )}
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-soft)] cursor-pointer">
              <input
                type="checkbox"
                checked={hasBindingOrImbue}
                onChange={(e) => setHasBindingOrImbue(e.target.checked)}
                className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
              />
              <span>Binding Necklace / Magic Imbue (100% vs 50% fail)</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                XP per Rune Created
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {comboXpPerCreatedRune} XP
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                XP awarded per rune CREATED (not per essence)
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                {selectedCombo.name}s Needed
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {comboPlan.actionsNeededCeil.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                For {comboPlan.xpRemaining.toLocaleString()} XP remaining
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Expected Pure Essence Required
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {expectedEssenceForCombo.toLocaleString()}
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {hasBindingOrImbue
                  ? '100% success rate (Binding / Imbue)'
                  : '50% base failure rate (2× essence expected)'}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-[var(--border)] rounded-xl bg-[var(--bg)]">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="bg-[var(--surface)] text-[var(--muted)]">
                <tr>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Lvl
                  </th>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Combo Rune
                  </th>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Lower Altar XP
                  </th>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Higher Altar XP
                  </th>
                </tr>
              </thead>
              <tbody>
                {OSRS_COMBINATION_RUNES.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedComboId(c.id)}
                    className={`border-b border-[var(--border)]/60 last:border-b-0 cursor-pointer ${
                      c.id === selectedCombo.id
                        ? 'bg-[rgba(139,92,246,0.16)] text-[var(--text)]'
                        : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
                    }`}
                  >
                    <td className="px-3 py-2 text-right font-bold">{c.requiredLevel}</td>
                    <td className="px-3 py-2 font-sans font-semibold">
                      {c.name} ({c.components})
                    </td>
                    <td className="px-3 py-2 font-sans">
                      {c.xpLowerAltar} XP ({c.lowerAltarLabel})
                    </td>
                    <td className="px-3 py-2 font-sans">
                      {c.xpHigherAltar !== null
                        ? `${c.xpHigherAltar} XP (${c.higherAltarLabel})`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 3: ZMI / OURANIA ALTAR */}
      {mode === 'zmi' && (
        <div className="space-y-5">
          <div className="bg-[rgba(245,158,11,0.1)] border border-amber-500/35 rounded-xl p-4 flex items-start gap-3 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-[var(--text-soft)] leading-relaxed">
              <strong className="text-amber-300">ZMI / Ourania Altar Rules:</strong> Fixed rule
              is <strong>170% (×1.7)</strong> of normal XP of the rune randomly produced per
              essence (<strong>{useDaeyalt ? '×2.55' : '×1.7'}</strong>{' '}
              {useDaeyalt ? 'with Daeyalt' : 'on Pure essence'}). 1 rune per essence (no
              multiples); no talisman or level requirement; Wrath, Sunfire, and Combination runes
              cannot be crafted here. Level-band rates below are{' '}
              <strong>average, level-dependent</strong> estimates, not fixed XP.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
              <label
                htmlFor="osrs-zmi-band"
                className="text-[11px] font-medium text-[var(--muted)] block"
              >
                Level-Band Estimator (Average, Level-Dependent)
              </label>
              <select
                id="osrs-zmi-band"
                value={selectedZmiBand.id}
                onChange={(e) => setZmiEstimatorId(e.target.value)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_ZMI_LEVEL_BAND_AVERAGES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bandLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Average XP / Essence (Level-Dependent)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {effectiveZmiAvgXp.toFixed(2)} XP
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {useDaeyalt ? 'Includes Daeyalt ×1.5' : 'Pure essence (×1.7 base)'}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Est. Essence Needed (Average, Level-Dependent)
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {zmiPlan.actionsNeededCeil.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                For {zmiPlan.xpRemaining.toLocaleString()} XP remaining
              </div>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto border border-[var(--border)] rounded-xl bg-[var(--bg)]">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="bg-[var(--surface)] text-[var(--muted)] sticky top-0">
                <tr>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Eligible Rune at ZMI
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Normal Base XP
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    ZMI Pure (×1.7)
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    ZMI Daeyalt (1.5 × 1.7)
                  </th>
                </tr>
              </thead>
              <tbody>
                {OSRS_RUNECRAFT_RUNES.filter((r) => r.zmiEligible).map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                  >
                    <td className="px-3 py-2 font-sans font-semibold">{r.name}</td>
                    <td className="px-3 py-2 text-right">{r.xpPerAction}</td>
                    <td className="px-3 py-2 text-right text-[var(--accent)]">
                      {(r.xpPerAction * 1.7).toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right text-[var(--primary-light)]">
                      {(r.xpPerAction * 1.5 * 1.7).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 4: GUARDIANS OF THE RIFT */}
      {mode === 'gotr' && (
        <div className="space-y-5">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Guardians of the Rift (GOTR) Game &amp; Session Planner
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Requirement: Level {OSRS_GOTR_CONSTANTS.minRunecraftLevel} Runecraft +{' '}
                  {OSRS_GOTR_CONSTANTS.questRequirement}. End-of-game bonus = 45 × Runecraft level
                  (requires ≥300 total energy).
                </p>
              </div>
              {standardPlan.currentLevel < OSRS_GOTR_CONSTANTS.minRunecraftLevel && (
                <span className="text-xs font-semibold text-amber-400">
                  Requires Lv 27 Runecraft
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
                  Essence Imbued / Game
                </label>
                <input
                  type="number"
                  min={0}
                  value={gotrEssenceCraftedRaw}
                  onChange={(e) => setGotrEssenceCraftedRaw(e.target.value)}
                  className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
                  Avg Altar XP / Essence
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={gotrAvgEssXpRaw}
                  onChange={(e) => setGotrAvgEssXpRaw(e.target.value)}
                  className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
                  Guardian Stones Handed (5 XP)
                </label>
                <input
                  type="number"
                  min={0}
                  value={gotrStonesHandedRaw}
                  onChange={(e) => setGotrStonesHandedRaw(e.target.value)}
                  className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
                  Charged Cells Used ({gotrCellTier})
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={0}
                    value={gotrCellsCountRaw}
                    onChange={(e) => setGotrCellsCountRaw(e.target.value)}
                    className="field w-16 px-2 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                  />
                  <select
                    value={gotrCellTier}
                    onChange={(e) =>
                      setGotrCellTier(
                        e.target.value as 'Weak' | 'Medium' | 'Strong' | 'Overcharged'
                      )
                    }
                    className="field flex-1 px-2 py-1.5 text-xs font-semibold text-[var(--text)]"
                  >
                    {OSRS_GOTR_CELL_TIERS.map((t) => (
                      <option key={t.tier} value={t.tier}>
                        {t.tier} ({t.cellUseRunecraftXp})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2 border-t border-[var(--border)]">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
                  Elemental Energy (Cap 1,000)
                </label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={gotrElemEnergyRaw}
                  onChange={(e) => setGotrElemEnergyRaw(e.target.value)}
                  className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[var(--text-soft)] block">
                  Catalytic Energy (Cap 1,000)
                </label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={gotrCatEnergyRaw}
                  onChange={(e) => setGotrCatEnergyRaw(e.target.value)}
                  className="field w-full px-3 py-1.5 text-xs font-mono font-bold tabular-nums text-[var(--text)]"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-soft)] cursor-pointer pb-1.5">
                <input
                  type="checkbox"
                  checked={gotrCreateGuardians}
                  onChange={(e) => setGotrCreateGuardians(e.target.checked)}
                  className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
                />
                <span>Creating Rift Guardians (+80 Crafting XP/cell)</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                End-of-Game Bonus (45 × Lv {standardPlan.currentLevel})
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
                {gotrStats.endOfGameBonusXp.toLocaleString()} XP
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {gotrStats.bonusEligible
                  ? `${gotrStats.totalEnergy} total energy (≥300 req met)`
                  : `${gotrStats.totalEnergy} energy (<300 = 0 bonus)`}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Total Runecraft XP / Game
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
                {Math.round(gotrStats.totalRcXpPerGame).toLocaleString()} XP
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                Ess {Math.round(gotrStats.essenceXp)} + Stones {gotrStats.stoneXp} + Cells{' '}
                {gotrStats.cellRcXp} + Bonus {gotrStats.endOfGameBonusXp}
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Reward Points / Game
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {gotrStats.elemPts} Elem · {gotrStats.catPts} Cat
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                +{gotrStats.elemRemPct}% Elem / +{gotrStats.catRemPct}% Cat chance
              </div>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
              <span className="text-[11px] text-[var(--muted)] block">
                Games Needed (Lv {standardPlan.currentLevel} → {standardPlan.targetLevel})
              </span>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {gotrStats.gamesNeeded !== null
                  ? gotrStats.gamesNeeded.toLocaleString()
                  : '—'}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
                {gotrCreateGuardians
                  ? `+${gotrStats.cellCraftXp.toLocaleString()} Crafting XP/game`
                  : 'Repair tile: 12 frags → 25 both'}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-[var(--border)] rounded-xl bg-[var(--bg)]">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="bg-[var(--surface)] text-[var(--muted)]">
                <tr>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Cell Tier
                  </th>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Portal Altars
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Place Barrier
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Strengthen
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Recharge
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Guardian Energy
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    RC XP (+Craft)
                  </th>
                </tr>
              </thead>
              <tbody>
                {OSRS_GOTR_CELL_TIERS.map((t) => (
                  <tr
                    key={t.tier}
                    className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                  >
                    <td className="px-3 py-2 font-sans font-semibold text-[var(--text)]">
                      {t.tier}
                    </td>
                    <td className="px-3 py-2 font-sans">{t.altars}</td>
                    <td className="px-3 py-2 text-right">{t.placeBarrierEnergy}</td>
                    <td className="px-3 py-2 text-right">
                      {t.strengthenEnergy ?? '—'}
                    </td>
                    <td className="px-3 py-2 text-right">{t.rechargeEnergy}</td>
                    <td className="px-3 py-2 text-right">{t.createGuardianEnergy}</td>
                    <td className="px-3 py-2 text-right text-[var(--accent)]">
                      {t.cellUseRunecraftXp} (+{t.createGuardianCraftingXp})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 5: MULTIPLE-RUNE THRESHOLDS */}
      {mode === 'multiples' && (
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Multiple-Rune Level Thresholds (XP per Essence Unchanged)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Blood, Soul, and Wrath runes never multiply. *Earth 5× (Lv 104) requires a +5
              Runecraft boost.
            </p>
          </div>
          <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="bg-[var(--surface)] text-[var(--muted)]">
                <tr>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Rune (Base Lvl)
                  </th>
                  {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => (
                    <th key={m} className="text-right px-2.5 py-2 border-b border-[var(--border)]">
                      {m}×
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {OSRS_RUNECRAFT_RUNES.filter((r) => r.multiThresholds.length > 0).map(
                  (rune) => (
                    <tr
                      key={rune.id}
                      className="border-b border-[var(--border)]/60 last:border-b-0 text-[var(--text-soft)]"
                    >
                      <td className="px-3 py-2 font-sans font-semibold text-[var(--text)]">
                        {rune.name.replace(' rune', '')} ({rune.requiredLevel})
                      </td>
                      {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => {
                        const t = rune.multiThresholds.find((x) => x.multiplier === m);
                        const unlocked = t && standardPlan.currentLevel >= t.level;
                        return (
                          <td
                            key={m}
                            className={`px-2.5 py-2 text-right ${
                              unlocked ? 'text-[var(--accent)] font-bold' : ''
                            }`}
                          >
                            {t ? `${t.level}${t.note ? '*' : ''}` : '–'}
                          </td>
                        );
                      })}
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Formula & Scope Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Verified Runecrafting Rules:</strong>{' '}
          Standard altar XP is awarded strictly per essence used (multiple runes never multiply
          XP). Daeyalt gives +50% (×1.5) XP on eligible altars. Combination runes award XP per
          rune created with a 50% base failure rate without Binding necklace or Magic Imbue.
          ZMI uses 170% (×1.7) of the random rune&apos;s XP, and level-band averages are
          level-dependent estimates. No GE prices are embedded.
        </p>
      </div>
    </div>
  );
}
