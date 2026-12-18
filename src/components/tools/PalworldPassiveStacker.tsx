/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Filter,
  Info,
  Moon,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Utensils,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';

export type PassiveCategory = 'all' | 'combat' | 'work' | 'speed' | 'utility';

export interface PalPassiveTrait {
  id: string;
  name: string;
  tier: 1 | 2 | 3 | 4; // 4 = gold/legend
  category: 'combat' | 'work' | 'speed' | 'utility';
  attackPercent?: number;
  defensePercent?: number;
  workSpeedPercent?: number;
  moveSpeedPercent?: number;
  hungerRatePercent?: number; // negative = consumes less food / hungers slower
  nocturnal?: boolean;
  description: string;
}

export const COMMON_PASSIVE_SUBSET: PalPassiveTrait[] = [
  {
    id: 'legend',
    name: 'Legend',
    tier: 4,
    category: 'combat',
    attackPercent: 20,
    defensePercent: 20,
    moveSpeedPercent: 15,
    description: '+20% Attack, +20% Defense, +15% Move Speed (Legendary Pals)',
  },
  {
    id: 'musclehead',
    name: 'Musclehead',
    tier: 3,
    category: 'combat',
    attackPercent: 30,
    workSpeedPercent: -50,
    description: '+30% Attack, −50% Work Speed',
  },
  {
    id: 'ferocious',
    name: 'Ferocious',
    tier: 3,
    category: 'combat',
    attackPercent: 20,
    description: '+20% Attack',
  },
  {
    id: 'serenity',
    name: 'Serenity',
    tier: 3,
    category: 'combat',
    attackPercent: 10,
    description: '+10% Attack, −30% Active Skill Cooldown',
  },
  {
    id: 'lucky',
    name: 'Lucky',
    tier: 4,
    category: 'utility',
    attackPercent: 15,
    defensePercent: 15,
    workSpeedPercent: 20,
    description: '+15% Attack, +15% Defense, +20% Work Speed (Rare/Shiny Pals)',
  },
  {
    id: 'burly_body',
    name: 'Burly Body',
    tier: 3,
    category: 'combat',
    defensePercent: 20,
    description: '+20% Defense',
  },
  {
    id: 'artisan',
    name: 'Artisan',
    tier: 3,
    category: 'work',
    workSpeedPercent: 50,
    description: '+50% Work Speed (Premier base worker trait)',
  },
  {
    id: 'work_slave',
    name: 'Work Slave',
    tier: 1,
    category: 'work',
    workSpeedPercent: 30,
    attackPercent: -30,
    description: '+30% Work Speed, −30% Attack',
  },
  {
    id: 'serious',
    name: 'Serious',
    tier: 1,
    category: 'work',
    workSpeedPercent: 20,
    description: '+20% Work Speed',
  },
  {
    id: 'swift',
    name: 'Swift',
    tier: 4,
    category: 'speed',
    moveSpeedPercent: 30,
    description: '+30% Move Speed',
  },
  {
    id: 'runner',
    name: 'Runner',
    tier: 2,
    category: 'speed',
    moveSpeedPercent: 20,
    description: '+20% Move Speed',
  },
  {
    id: 'nimble',
    name: 'Nimble',
    tier: 1,
    category: 'speed',
    moveSpeedPercent: 10,
    description: '+10% Move Speed',
  },
  {
    id: 'diet_lover',
    name: 'Diet Lover',
    tier: 3,
    category: 'utility',
    hungerRatePercent: -15,
    description: '−15% Hunger depletion rate (Pals stay full longer)',
  },
  {
    id: 'dainty_eater',
    name: 'Dainty Eater',
    tier: 2,
    category: 'utility',
    hungerRatePercent: -10,
    description: '−10% Hunger depletion rate',
  },
  {
    id: 'nocturnal',
    name: 'Nocturnal',
    tier: 2,
    category: 'utility',
    nocturnal: true,
    description: 'Works at night without sleeping (Sakurajima update)',
  },
];

export interface StackerStatSummary {
  attackPercent: number;
  attackMultiplier: number;
  defensePercent: number;
  defenseMultiplier: number;
  workSpeedPercent: number;
  workSpeedMultiplier: number;
  moveSpeedPercent: number;
  moveSpeedMultiplier: number;
  hungerRatePercent: number;
  hungerRateMultiplier: number;
  isNocturnal: boolean;
}

export interface ConflictWarning {
  severity: 'conflict' | 'synergy' | 'info';
  title: string;
  message: string;
}

export interface PassiveStackerResult {
  selectedPassives: PalPassiveTrait[];
  stats: StackerStatSummary;
  warnings: ConflictWarning[];
}

export function calculatePassiveStack(
  passiveIds: string[]
): PassiveStackerResult {
  // Enforce no duplicates and maximum of 4 passives
  const uniqueIds = Array.from(new Set(passiveIds)).slice(0, 4);

  const selectedPassives = uniqueIds
    .map((id) => COMMON_PASSIVE_SUBSET.find((p) => p.id === id))
    .filter((p): p is PalPassiveTrait => Boolean(p));

  let attackPercent = 0;
  let defensePercent = 0;
  let workSpeedPercent = 0;
  let moveSpeedPercent = 0;
  let hungerRatePercent = 0;
  let isNocturnal = false;

  for (const p of selectedPassives) {
    if (p.attackPercent) attackPercent += p.attackPercent;
    if (p.defensePercent) defensePercent += p.defensePercent;
    if (p.workSpeedPercent) workSpeedPercent += p.workSpeedPercent;
    if (p.moveSpeedPercent) moveSpeedPercent += p.moveSpeedPercent;
    if (p.hungerRatePercent) hungerRatePercent += p.hungerRatePercent;
    if (p.nocturnal) isNocturnal = true;
  }

  const roundMult = (pct: number) => {
    const mult = 1 + pct / 100;
    return Number(mult.toFixed(2));
  };

  const stats: StackerStatSummary = {
    attackPercent,
    attackMultiplier: roundMult(attackPercent),
    defensePercent,
    defenseMultiplier: roundMult(defensePercent),
    workSpeedPercent,
    workSpeedMultiplier: roundMult(workSpeedPercent),
    moveSpeedPercent,
    moveSpeedMultiplier: roundMult(moveSpeedPercent),
    hungerRatePercent,
    hungerRateMultiplier: roundMult(hungerRatePercent),
    isNocturnal,
  };

  const warnings: ConflictWarning[] = [];
  const hasWorkSlave = selectedPassives.some((p) => p.id === 'work_slave');
  const hasMusclehead = selectedPassives.some((p) => p.id === 'musclehead');
  const hasArtisan = selectedPassives.some((p) => p.id === 'artisan');
  const hasCombatBuff = selectedPassives.some(
    (p) =>
      p.id === 'ferocious' ||
      p.id === 'legend' ||
      p.id === 'musclehead' ||
      p.id === 'serenity'
  );
  const hasWorkerBuff = selectedPassives.some(
    (p) => p.id === 'artisan' || p.id === 'work_slave' || p.id === 'serious'
  );
  const hasSpeedBuff = selectedPassives.some(
    (p) => p.id === 'swift' || p.id === 'runner'
  );

  // Severe Anti-Synergies
  if (hasWorkSlave && (hasMusclehead || (hasCombatBuff && attackPercent > 0))) {
    warnings.push({
      severity: 'conflict',
      title: 'Anti-Synergy: Work Slave on Combat Pal',
      message:
        'Work Slave imposes a −30% Attack penalty, directly counteracting your Attack-boosting combat passives.',
    });
  }

  if (hasMusclehead && (hasArtisan || hasWorkerBuff)) {
    warnings.push({
      severity: 'conflict',
      title: 'Anti-Synergy: Musclehead on Base Worker',
      message:
        'Musclehead inflicts a steep −50% Work Speed penalty, heavily penalizing your Pal’s crafting and gathering speed.',
    });
  }

  if (hasWorkerBuff && hasSpeedBuff && !hasCombatBuff) {
    warnings.push({
      severity: 'info',
      title: 'Movement Speed on Base Worker',
      message:
        'Mount/Move Speed traits (Swift / Runner) do not accelerate Pal crafting or transport cycle times as effectively as Work Speed passives.',
    });
  }

  // Positive Synergies
  if (
    attackPercent >= 50 &&
    !hasWorkSlave &&
    selectedPassives.length >= 2
  ) {
    warnings.push({
      severity: 'synergy',
      title: `High-Damage Combat Synergy (+${attackPercent}% Attack)`,
      message: `Massive attack stacking yields a ${stats.attackMultiplier.toFixed(2)}× damage multiplier for world bosses and raids.`,
    });
  }

  if (
    workSpeedPercent >= 70 &&
    !hasMusclehead &&
    selectedPassives.length >= 2
  ) {
    warnings.push({
      severity: 'synergy',
      title: `Prime Base Worker Synergy (+${workSpeedPercent}% Work Speed)`,
      message: `High work speed stacking grants a ${stats.workSpeedMultiplier.toFixed(2)}× speed multiplier on handiwork, smelting, and mining.`,
    });
  }

  if (moveSpeedPercent >= 40) {
    warnings.push({
      severity: 'synergy',
      title: `Fast Mount Synergy (+${moveSpeedPercent}% Move Speed)`,
      message: `Riding mount reaches ${stats.moveSpeedMultiplier.toFixed(2)}× base sprint speed across Palpagos Island terrain.`,
    });
  }

  return {
    selectedPassives,
    stats,
    warnings,
  };
}

export const META_PRESETS = [
  {
    name: 'Verified Combat Meta (+70% ATK, +45% Speed)',
    passives: ['legend', 'musclehead', 'ferocious', 'swift'],
    description: 'Legend + Musclehead + Ferocious + Swift',
  },
  {
    name: 'Ultimate Worker (+115% Work)',
    passives: ['artisan', 'work_slave', 'serious', 'lucky'],
    description: 'Artisan + Work Slave + Serious + Lucky',
  },
  {
    name: 'Supersonic Mount (+75% Speed)',
    passives: ['swift', 'runner', 'legend', 'nimble'],
    description: 'Swift + Runner + Legend + Nimble',
  },
  {
    name: 'Nocturnal Base Worker',
    passives: ['artisan', 'work_slave', 'nocturnal', 'diet_lover'],
    description: 'Artisan + Work Slave + Nocturnal + Diet Lover',
  },
  {
    name: 'Anti-Synergy Test (Debuff Conflict)',
    passives: ['musclehead', 'work_slave'],
    description: 'Musclehead (−50% Work) + Work Slave (−30% ATK)',
  },
];

export default function PalworldPassiveStacker() {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'legend',
    'musclehead',
    'ferocious',
    'swift',
  ]);
  const [categoryFilter, setCategoryFilter] = useState<PassiveCategory>('all');

  const result = useMemo(
    () => calculatePassiveStack(selectedIds),
    [selectedIds]
  );

  const togglePassive = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return prev; // Strictly enforce max 4 passives
      }
      // Strictly prevent duplicates
      return Array.from(new Set([...prev, id])).slice(0, 4);
    });
  };

  const removePassive = (id: string) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleReset = () => {
    setSelectedIds([]);
  };

  const applyPreset = (presetIds: string[]) => {
    setSelectedIds(Array.from(new Set(presetIds)).slice(0, 4));
  };

  const formatSignedPercent = (val: number) => {
    if (val > 0) return `+${val}%`;
    return `${val}%`;
  };

  const filteredCatalog = useMemo(() => {
    if (categoryFilter === 'all') return COMMON_PASSIVE_SUBSET;
    return COMMON_PASSIVE_SUBSET.filter((p) => p.category === categoryFilter);
  }, [categoryFilter]);

  // Helper for rendering stat progress meter bars
  const renderStatBar = (
    valPercent: number,
    minScale: number,
    maxScale: number,
    barColor: string
  ) => {
    const isNegative = valPercent < 0;
    const isZero = valPercent === 0;

    if (minScale < 0) {
      // Diverging bar from center zero (e.g. Work Speed -50% to +100%)
      const totalRange = maxScale - minScale;
      const zeroPositionPct = (Math.abs(minScale) / totalRange) * 100;
      const widthPct = Math.min(
        100,
        (Math.abs(valPercent) / totalRange) * 100
      );

      return (
        <div className="relative h-2 w-full rounded-full bg-[var(--surface-raised)] overflow-hidden border border-[var(--border)]">
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/40 z-10"
            style={{ left: `${zeroPositionPct}%` }}
          />
          {!isZero && (
            <div
              className={`absolute top-0 bottom-0 rounded-full transition-all duration-300 ${
                isNegative ? 'bg-amber-400' : barColor
              }`}
              style={{
                left: isNegative ? `${zeroPositionPct - widthPct}%` : `${zeroPositionPct}%`,
                width: `${widthPct}%`,
              }}
            />
          )}
        </div>
      );
    }

    // Unidirectional bar from 0%
    const clampedPct = Math.min(100, Math.max(0, (valPercent / maxScale) * 100));
    return (
      <div className="relative h-2 w-full rounded-full bg-[var(--surface-raised)] overflow-hidden border border-[var(--border)]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clampedPct}%` }}
        />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Information Header Banner */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <span>
          <strong>Common Palworld Passives Subset:</strong> Pals can hold up to{' '}
          <strong>4 passive skills</strong> without duplicates. Matching stat
          bonuses <strong>add together</strong> (e.g. Musclehead +30% +
          Ferocious +20% = +50% total Attack, yielding a 1.50&times; stat
          multiplier). This planner includes a curated subset of popular meta
          traits.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left Column: Passive Selector (Pick up to 4, No Duplicates) */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Select Passives (Max 4 &bull; No Duplicates)
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {selectedIds.length} of 4 slots filled
                {selectedIds.length >= 4 && ' &bull; Maximum reached'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-amber-400/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear All
            </button>
          </div>

          {/* Currently Selected 4 Slots Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-soft)]">
                Equipped Passive Slots (Max 4)
              </span>
              <span className="text-[11px] font-mono text-amber-300">
                {selectedIds.length}/4 Equipped
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((slotIndex) => {
                const passiveId = selectedIds[slotIndex];
                const passive = passiveId
                  ? COMMON_PASSIVE_SUBSET.find((p) => p.id === passiveId)
                  : null;

                if (!passive) {
                  return (
                    <div
                      key={`empty-${slotIndex}`}
                      className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)]/40 p-3 min-h-[64px] flex items-center justify-center text-xs text-[var(--muted)] font-mono"
                    >
                      <Plus className="w-4 h-4 mr-1 opacity-50" />
                      Slot {slotIndex + 1} (Empty)
                    </div>
                  );
                }

                return (
                  <div
                    key={passive.id}
                    className="rounded-xl border border-amber-400/50 bg-amber-500/10 p-3 flex items-start justify-between gap-2 min-h-[64px]"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-amber-100 truncate">
                          {passive.name}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-200">
                          Tier {passive.tier}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-soft)] leading-snug line-clamp-2">
                        {passive.description}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePassive(passive.id)}
                      aria-label={`Remove ${passive.name}`}
                      title={`Remove ${passive.name}`}
                      className="text-[var(--muted)] hover:text-rose-400 p-1.5 rounded-md transition-colors shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Meta Presets */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-semibold text-[var(--text-soft)]">
              Quick Meta Presets
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {META_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset.passives)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-left text-[11px] text-[var(--text-soft)] hover:border-amber-400/50 hover:text-[var(--text)] transition-colors min-h-[44px]"
                >
                  <div className="font-bold text-amber-200">{preset.name}</div>
                  <div className="text-[10px] text-[var(--muted)] truncate">
                    {preset.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Common Passives Catalog with Category Filter */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-soft)]">
                Available Passives (Curated Subset)
              </span>
              <div className="flex items-center gap-1 overflow-x-auto text-[11px]">
                {(['all', 'combat', 'work', 'speed', 'utility'] as PassiveCategory[]).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`capitalize px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors ${
                        categoryFilter === cat
                          ? 'bg-amber-400 text-slate-900 font-bold'
                          : 'bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredCatalog.map((p) => {
                const isSelected = selectedIds.includes(p.id);
                const isMaxedOut = !isSelected && selectedIds.length >= 4;

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isMaxedOut}
                    onClick={() => togglePassive(p.id)}
                    aria-pressed={isSelected}
                    className={`rounded-xl border p-2.5 text-left transition-all min-h-[62px] ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100 ring-1 ring-amber-400'
                        : isMaxedOut
                          ? 'border-[var(--border)] bg-[var(--bg)]/40 text-[var(--muted)] opacity-50 cursor-not-allowed'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold truncate">
                        {p.name}
                      </span>
                      <span className="text-[10px] font-mono px-1 rounded bg-[var(--surface-raised)] text-[var(--muted)]">
                        {p.category}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5 line-clamp-2">
                      {p.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Column: Combined Stat Multipliers, Stat Bars & Conflict Audit */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Combined Stat Multipliers &amp; Summary Bars
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Additive sums of matching stats across your 4 active passives.
            </p>
          </div>

          {/* Stat Cards Grid with Visual Summary Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Attack */}
            <div
              className={`rounded-xl border p-3.5 space-y-2 ${
                result.stats.attackPercent > 0
                  ? 'border-rose-500/40 bg-rose-500/10'
                  : result.stats.attackPercent < 0
                    ? 'border-amber-500/40 bg-amber-500/10'
                    : 'border-[var(--border)] bg-[var(--bg)]'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[var(--text-soft)]">
                <span className="flex items-center gap-1.5 font-medium">
                  <Swords className="w-3.5 h-3.5 text-rose-400" />
                  Attack
                </span>
                <span className="font-mono text-xs font-bold text-rose-300">
                  &times;{result.stats.attackMultiplier.toFixed(2)}
                </span>
              </div>
              <div
                data-testid="pal-stack-attack"
                className={`text-2xl font-bold font-mono tabular-nums ${
                  result.stats.attackPercent > 0
                    ? 'text-rose-300'
                    : result.stats.attackPercent < 0
                      ? 'text-amber-300'
                      : 'text-[var(--text)]'
                }`}
              >
                {formatSignedPercent(result.stats.attackPercent)}
              </div>
              {renderStatBar(result.stats.attackPercent, -30, 100, 'bg-rose-500')}
              <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
                <span>−30%</span>
                <span>Base 0%</span>
                <span>+100%</span>
              </div>
            </div>

            {/* Defense */}
            <div
              className={`rounded-xl border p-3.5 space-y-2 ${
                result.stats.defensePercent > 0
                  ? 'border-sky-500/40 bg-sky-500/10'
                  : 'border-[var(--border)] bg-[var(--bg)]'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[var(--text-soft)]">
                <span className="flex items-center gap-1.5 font-medium">
                  <Shield className="w-3.5 h-3.5 text-sky-400" />
                  Defense
                </span>
                <span className="font-mono text-xs font-bold text-sky-300">
                  &times;{result.stats.defenseMultiplier.toFixed(2)}
                </span>
              </div>
              <div
                data-testid="pal-stack-defense"
                className={`text-2xl font-bold font-mono tabular-nums ${
                  result.stats.defensePercent > 0
                    ? 'text-sky-300'
                    : 'text-[var(--text)]'
                }`}
              >
                {formatSignedPercent(result.stats.defensePercent)}
              </div>
              {renderStatBar(result.stats.defensePercent, 0, 50, 'bg-sky-500')}
              <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
                <span>Base 0%</span>
                <span>+25%</span>
                <span>+50%</span>
              </div>
            </div>

            {/* Work Speed */}
            <div
              className={`rounded-xl border p-3.5 space-y-2 ${
                result.stats.workSpeedPercent > 0
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : result.stats.workSpeedPercent < 0
                    ? 'border-amber-500/40 bg-amber-500/10'
                    : 'border-[var(--border)] bg-[var(--bg)]'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[var(--text-soft)]">
                <span className="flex items-center gap-1.5 font-medium">
                  <Wrench className="w-3.5 h-3.5 text-emerald-400" />
                  Work Speed
                </span>
                <span className="font-mono text-xs font-bold text-emerald-300">
                  &times;{result.stats.workSpeedMultiplier.toFixed(2)}
                </span>
              </div>
              <div
                data-testid="pal-stack-work-speed"
                className={`text-2xl font-bold font-mono tabular-nums ${
                  result.stats.workSpeedPercent > 0
                    ? 'text-emerald-300'
                    : result.stats.workSpeedPercent < 0
                      ? 'text-amber-300'
                      : 'text-[var(--text)]'
                }`}
              >
                {formatSignedPercent(result.stats.workSpeedPercent)}
              </div>
              {renderStatBar(result.stats.workSpeedPercent, -50, 120, 'bg-emerald-500')}
              <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
                <span>−50%</span>
                <span>Base 0%</span>
                <span>+120%</span>
              </div>
            </div>

            {/* Move Speed */}
            <div
              className={`rounded-xl border p-3.5 space-y-2 ${
                result.stats.moveSpeedPercent > 0
                  ? 'border-amber-500/40 bg-amber-500/10'
                  : 'border-[var(--border)] bg-[var(--bg)]'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[var(--text-soft)]">
                <span className="flex items-center gap-1.5 font-medium">
                  <Wind className="w-3.5 h-3.5 text-amber-400" />
                  Move Speed
                </span>
                <span className="font-mono text-xs font-bold text-amber-300">
                  &times;{result.stats.moveSpeedMultiplier.toFixed(2)}
                </span>
              </div>
              <div
                data-testid="pal-stack-move-speed"
                className={`text-2xl font-bold font-mono tabular-nums ${
                  result.stats.moveSpeedPercent > 0
                    ? 'text-amber-300'
                    : 'text-[var(--text)]'
                }`}
              >
                {formatSignedPercent(result.stats.moveSpeedPercent)}
              </div>
              {renderStatBar(result.stats.moveSpeedPercent, 0, 80, 'bg-amber-500')}
              <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
                <span>Base 0%</span>
                <span>+40%</span>
                <span>+80%</span>
              </div>
            </div>
          </div>

          {/* Secondary Utility Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[var(--text-soft)]">
                <Utensils className="w-3.5 h-3.5 text-orange-400" />
                Hunger Depletion Rate
              </span>
              <span
                data-testid="pal-stack-hunger"
                className="font-mono font-bold text-[var(--text)]"
              >
                {result.stats.hungerRatePercent < 0
                  ? `${result.stats.hungerRatePercent}% (Slower)`
                  : 'Standard (0%)'}
              </span>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[var(--text-soft)]">
                <Moon className="w-3.5 h-3.5 text-purple-400" />
                Nocturnal Worker
              </span>
              <span
                data-testid="pal-stack-nocturnal"
                className="font-mono font-bold text-[var(--text)]"
              >
                {result.stats.isNocturnal ? 'Active (Works 24/7)' : 'Inactive'}
              </span>
            </div>
          </div>

          {/* Conflict Warnings & Synergy Callouts */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[var(--text)]">
              Synergies &amp; Conflict Audit
            </h3>

            {result.warnings.length === 0 ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--muted)] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  No direct trait conflicts detected in this combination.
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                {result.warnings.map((warn, idx) => (
                  <div
                    key={`warn-${idx}`}
                    className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                      warn.severity === 'conflict'
                        ? 'border-rose-500/40 bg-rose-500/10 text-rose-100'
                        : warn.severity === 'synergy'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      {warn.severity === 'conflict' ? (
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                      ) : warn.severity === 'synergy' ? (
                        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Info className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                      <span>{warn.title}</span>
                    </div>
                    <p className="text-[11px] opacity-90 pl-5">
                      {warn.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
