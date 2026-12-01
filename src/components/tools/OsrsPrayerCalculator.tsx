/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  OSRS_PRAYER_BONES,
  OSRS_PRAYER_METHODS,
  OsrsPrayerBoneId,
  OsrsPrayerMethodId,
  calculateOsrsPrayerPlan,
  getOsrsPrayerXpPerBone
} from '../../data/osrsPrayerData';
import {
  OSRS_MAX_LEVEL,
  OSRS_MAX_XP,
  OSRS_MIN_LEVEL,
  getOsrsXpForLevel
} from '../../data/osrsXpData';

export default function OsrsPrayerCalculator() {
  const [currentXpRaw, setCurrentXpRaw] = useState<string>('0');
  const [targetLevelRaw, setTargetLevelRaw] = useState<string>('99');
  const [boneId, setBoneId] = useState<OsrsPrayerBoneId>('dragon_bones');
  const [methodId, setMethodId] = useState<OsrsPrayerMethodId>('gilded_altar');
  const [optionalPriceRaw, setOptionalPriceRaw] = useState<string>('');

  const parsedCurrentXp = currentXpRaw.trim() === '' ? 0 : Number(currentXpRaw);
  const parsedTargetLevel =
    targetLevelRaw.trim() === '' ? OSRS_MAX_LEVEL : Number(targetLevelRaw);
  const parsedPrice =
    optionalPriceRaw.trim() === '' ? null : Number(optionalPriceRaw);

  const plan = useMemo(
    () =>
      calculateOsrsPrayerPlan({
        currentXp: Number.isFinite(parsedCurrentXp) ? parsedCurrentXp : 0,
        targetLevel: Number.isFinite(parsedTargetLevel)
          ? parsedTargetLevel
          : OSRS_MAX_LEVEL,
        boneId,
        methodId,
        pricePerBone:
          parsedPrice !== null && Number.isFinite(parsedPrice) && parsedPrice > 0
            ? parsedPrice
            : null
      }),
    [parsedCurrentXp, parsedTargetLevel, boneId, methodId, parsedPrice]
  );

  const handleCurrentLevelChange = (lvl: number) => {
    const clamped = Math.max(
      OSRS_MIN_LEVEL,
      Math.min(OSRS_MAX_LEVEL, Math.floor(lvl || OSRS_MIN_LEVEL))
    );
    setCurrentXpRaw(String(getOsrsXpForLevel(clamped)));
  };

  const handleReset = () => {
    setCurrentXpRaw('0');
    setTargetLevelRaw('99');
    setBoneId('dragon_bones');
    setMethodId('gilded_altar');
    setOptionalPriceRaw('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Prayer Bone &amp; Altar Calculator (Levels 1–99)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Uses the shared Prompt 1 OSRS XP table (Level 99 = 13,034,431 XP) and verified
            bone XP rates across Bury, Gilded Altar, Chaos Altar, Ectofuntus, and Teomat
            Libation Bowl. No GE prices are embedded.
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

      {/* Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
          {/* Current Prayer XP */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-prayer-current-xp"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Current Prayer XP
              </label>
              <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                Lv {plan.currentLevel}
              </span>
            </div>
            <input
              id="osrs-prayer-current-xp"
              type="number"
              min={0}
              max={OSRS_MAX_XP}
              step={1}
              value={currentXpRaw}
              onChange={(e) => setCurrentXpRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* Current Prayer Level */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-prayer-current-lvl"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Or Current Level (1–99)
            </label>
            <input
              id="osrs-prayer-current-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={plan.currentLevel}
              onChange={(e) => handleCurrentLevelChange(Number(e.target.value))}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* Target Prayer Level */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label
                htmlFor="osrs-prayer-target-lvl"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Target Level
              </label>
              <div className="flex gap-1">
                {[43, 70, 77, 99].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setTargetLevelRaw(String(lvl))}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                      plan.targetLevel === lvl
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
              id="osrs-prayer-target-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={targetLevelRaw}
              onChange={(e) => setTargetLevelRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>

          {/* Bone Type */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-prayer-bone"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Bone Type
            </label>
            <select
              id="osrs-prayer-bone"
              value={boneId}
              onChange={(e) => setBoneId(e.target.value as OsrsPrayerBoneId)}
              className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_PRAYER_BONES.map((bone) => (
                <option key={bone.id} value={bone.id}>
                  {bone.name}
                  {bone.minPrayerLevel > 1 ? ` (Req ${bone.minPrayerLevel} Prayer)` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Method */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-prayer-method"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Offering Method
            </label>
            <select
              id="osrs-prayer-method"
              value={methodId}
              onChange={(e) => setMethodId(e.target.value as OsrsPrayerMethodId)}
              className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
            >
              {OSRS_PRAYER_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.shortLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional User-Entered Price per Bone */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <label
              htmlFor="osrs-prayer-optional-price"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Optional Price per Bone (Leave Blank for No Cost Calculation)
            </label>
            <p className="text-[11px] text-[var(--muted)]">
              No Grand Exchange prices are bundled. Cost is hidden unless you enter a custom
              price per bone.
            </p>
          </div>
          <input
            id="osrs-prayer-optional-price"
            type="number"
            min={1}
            step="any"
            placeholder="Optional GP / bone"
            value={optionalPriceRaw}
            onChange={(e) => setOptionalPriceRaw(e.target.value)}
            className="field w-full sm:w-52 px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
          />
        </div>
      </div>

      {/* Superior Dragon Bones Level 70 Warning */}
      {plan.belowSuperiorRequirement && (
        <div className="bg-[rgba(245,158,11,0.12)] border border-amber-500/40 rounded-xl p-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-amber-300">
              Level {plan.bone.minPrayerLevel} Prayer Required for {plan.bone.name}
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              Your current Prayer level is {plan.currentLevel}. {plan.bone.name} require
              Level {plan.bone.minPrayerLevel} Prayer (737,627 XP) before they can be used
              — you need {(737627 - plan.currentXp).toLocaleString()} XP to unlock Level 70.
            </p>
          </div>
        </div>
      )}

      {/* Unsupported Method/Bone Combination Notice (e.g. Libation Bowl non-Dragon or Hydra Bury) */}
      {plan.xpPerBone === null && (
        <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)]/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-[var(--primary-light)]">
              Rate Not Available for This Bone + Method Pairing
            </div>
            <p className="text-[var(--text-soft)]">
              {methodId === 'libation_bowl'
                ? 'The verified Libation Bowl (Teomat, sunfire wine) rate in this calculator is 348 XP for Dragon bones only.'
                : 'Hydra bones are included with their verified Gilded Altar rate (385 XP); Bury and Ectofuntus base XP are not listed.'}
            </p>
          </div>
          {methodId === 'libation_bowl' ? (
            <button
              type="button"
              onClick={() => setBoneId('dragon_bones')}
              className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white font-semibold whitespace-nowrap cursor-pointer shrink-0"
            >
              Switch to Dragon Bones (348 XP)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMethodId('gilded_altar')}
              className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white font-semibold whitespace-nowrap cursor-pointer shrink-0"
            >
              Switch to Gilded Altar (385 XP)
            </button>
          )}
        </div>
      )}

      {/* Primary Outputs */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-3 ${
          plan.totalCost !== null ? 'lg:grid-cols-4' : ''
        } gap-3.5`}
      >
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            XP Remaining (Lv {plan.currentLevel} → {plan.targetLevel})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {plan.xpRemaining.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Target Lv {plan.targetLevel}: {plan.targetXp.toLocaleString()} XP
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            XP per Bone ({plan.method.shortLabel})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {plan.xpPerBone !== null ? `${plan.xpPerBone.toLocaleString()} XP` : 'N/A'}
          </div>
          <div className="text-[11px] text-[var(--muted)]">
            {plan.bone.name}
            {plan.bone.minPrayerLevel > 1
              ? ` · Req Lv ${plan.bone.minPrayerLevel}`
              : ''}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Bones Needed
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {plan.bonesNeeded !== null ? plan.bonesNeeded.toLocaleString() : '—'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {methodId === 'chaos_altar'
              ? 'Expected consumed (3.5× + 50% save)'
              : 'ceil(XP remaining ÷ XP per bone)'}
          </div>
        </div>

        {plan.totalCost !== null && (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
            <span className="text-[11px] font-medium text-[var(--muted)] block">
              Estimated Total Cost (User Price)
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
              {Math.round(plan.totalCost).toLocaleString()}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
              {plan.bonesNeeded?.toLocaleString()} × {plan.pricePerBone?.toLocaleString()}
            </div>
          </div>
        )}
      </div>

      {/* Method Comparison for Selected Bone */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-[var(--text)]">
            All Methods for {plan.bone.name} (XP Remaining: {plan.xpRemaining.toLocaleString()})
          </h3>
          <p className="text-xs text-[var(--muted)]">
            Compare bones required across Bury, Gilded Altar, Chaos Altar, Ectofuntus, and
            Libation Bowl.
          </p>
        </div>

        <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[var(--surface)] text-[var(--muted)]">
              <tr>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                  Method
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  XP / Bone
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Bones Needed
                </th>
                {plan.pricePerBone !== null && (
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    User Total Cost
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {OSRS_PRAYER_METHODS.map((m) => {
                const xp = getOsrsPrayerXpPerBone(plan.bone, m.id);
                const count =
                  xp !== null && xp > 0
                    ? plan.xpRemaining === 0
                      ? 0
                      : Math.ceil(plan.xpRemaining / xp)
                    : null;
                const isActive = m.id === methodId;
                return (
                  <tr
                    key={m.id}
                    onClick={() => setMethodId(m.id)}
                    className={`border-b border-[var(--border)]/60 last:border-b-0 cursor-pointer ${
                      isActive
                        ? 'bg-[rgba(139,92,246,0.14)] text-[var(--text)]'
                        : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
                    }`}
                  >
                    <td className="px-3 py-2 font-sans font-semibold">{m.name}</td>
                    <td className="px-3 py-2 text-right">
                      {xp !== null ? xp.toLocaleString() : '—'}
                    </td>
                    <td className="px-3 py-2 text-right font-bold">
                      {count !== null ? count.toLocaleString() : '—'}
                    </td>
                    {plan.pricePerBone !== null && (
                      <td className="px-3 py-2 text-right">
                        {count !== null
                          ? Math.round(count * plan.pricePerBone).toLocaleString()
                          : '—'}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* All Bones Table at Chosen Method */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-[var(--text)]">
            All Bones at {plan.method.name}
          </h3>
          <p className="text-xs text-[var(--muted)]">
            Verified base XP and gilded altar values for Level {plan.currentLevel} → Level{' '}
            {plan.targetLevel}.
          </p>
        </div>

        <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[var(--surface)] text-[var(--muted)]">
              <tr>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                  Bone Type
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Bury (1×)
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Gilded (3.5×)
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Selected Method XP
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Bones Needed
                </th>
              </tr>
            </thead>
            <tbody>
              {OSRS_PRAYER_BONES.map((bone) => {
                const gildedXp = getOsrsPrayerXpPerBone(bone, 'gilded_altar');
                const methodXp = getOsrsPrayerXpPerBone(bone, methodId);
                const count =
                  methodXp !== null && methodXp > 0
                    ? plan.xpRemaining === 0
                      ? 0
                      : Math.ceil(plan.xpRemaining / methodXp)
                    : null;
                const isSelected = bone.id === boneId;
                return (
                  <tr
                    key={bone.id}
                    onClick={() => setBoneId(bone.id)}
                    className={`border-b border-[var(--border)]/60 last:border-b-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[rgba(34,211,238,0.1)] text-[var(--text)]'
                        : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
                    }`}
                  >
                    <td className="px-3 py-2 font-sans font-semibold">
                      {bone.name}
                      {bone.minPrayerLevel > 1 ? (
                        <span className="ml-2 text-[10px] font-mono text-amber-400">
                          Req Lv {bone.minPrayerLevel}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {bone.buryXp !== null ? bone.buryXp.toLocaleString() : '—'}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {gildedXp !== null ? gildedXp.toLocaleString() : '—'}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {methodXp !== null ? methodXp.toLocaleString() : '—'}
                    </td>
                    <td className="px-3 py-2 text-right font-bold">
                      {count !== null ? count.toLocaleString() : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Formula Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Verified OSRS Bone XP Data:</strong>{' '}
          Remaining XP comes directly from the shared Prompt 1 XP curve (Level 99 =
          13,034,431 XP). Level 1 to 99 at a Gilded Altar requires 51,724 Dragon bones (252 XP)
          or 24,828 Superior dragon bones (525 XP, requires 70 Prayer). No Grand Exchange prices
          are included.
        </p>
      </div>
    </div>
  );
}
