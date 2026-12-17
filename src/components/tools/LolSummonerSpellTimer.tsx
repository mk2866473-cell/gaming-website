/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import {
  LOL_ENEMY_SLOTS,
  LOL_SMITE_TIMING_REFERENCE,
  LOL_TIMER_SUMMONER_SPELLS,
  calculateSummonerTimerCooldown,
  formatLolClock,
  getUnleashedTeleportBaseCooldown,
  parseLolClockInput,
} from '../../data/lolTimerData';
import { useLolGameClock } from '../../utils/useLolGameClock';

interface EnemySlotState {
  id: string;
  role: string;
  spellId: string;
  hasCosmicInsight: boolean;
  hasLucidityBoots: boolean;
  hasCrimsonLucidity: boolean;
  isUnleashedTp: boolean;
  unleashedLevel: number;
  customUnleashedTpInput: string;
  castClockSec: number | null;
  manualCastInput: string;
}

const createInitialSlots = (): EnemySlotState[] =>
  LOL_ENEMY_SLOTS.map((s) => ({
    id: s.id,
    role: s.role,
    spellId: s.defaultSpellId,
    hasCosmicInsight: false,
    hasLucidityBoots: false,
    hasCrimsonLucidity: false,
    isUnleashedTp: false,
    unleashedLevel: 10,
    customUnleashedTpInput: '',
    castClockSec: null,
    manualCastInput: '',
  }));

export default function LolSummonerSpellTimer() {
  const clock = useLolGameClock(600); // 10:00 default for immediate spell testing
  const [slots, setSlots] = useState<EnemySlotState[]>(createInitialSlots);
  const [copied, setCopied] = useState<boolean>(false);

  const computedSlots = useMemo(
    () =>
      slots.map((slot) => {
        const spellDef =
          LOL_TIMER_SUMMONER_SPELLS.find((sp) => sp.id === slot.spellId) ??
          LOL_TIMER_SUMMONER_SPELLS[0];
        const parsedCustomTp = parseFloat(slot.customUnleashedTpInput);
        const calc = calculateSummonerTimerCooldown({
          baseCooldownSec: spellDef.baseCooldownSec,
          hasCosmicInsight: slot.hasCosmicInsight,
          hasLucidityBoots: slot.hasLucidityBoots,
          hasCrimsonLucidity: slot.hasCrimsonLucidity,
          customUnleashedTeleportSec: Number.isFinite(parsedCustomTp) ? parsedCustomTp : null,
          isTeleport: Boolean(spellDef.isTeleport),
          isUnleashedTp: slot.isUnleashedTp,
          unleashedLevel: slot.unleashedLevel,
        });

        const upAtClockSec =
          slot.castClockSec !== null ? slot.castClockSec + calc.adjustedCooldownSec : null;
        const remainingSec =
          upAtClockSec !== null ? Math.max(0, upAtClockSec - clock.gameClockSec) : null;
        const isUp = upAtClockSec !== null && clock.gameClockSec >= upAtClockSec;

        return {
          slot,
          spellDef,
          calc,
          upAtClockSec,
          remainingSec,
          isUp,
        };
      }),
    [slots, clock.gameClockSec]
  );

  const updateSlot = (id: string, patch: Partial<EnemySlotState>) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleCastNow = (id: string) => {
    const nowSec = clock.gameClockSec;
    updateSlot(id, {
      castClockSec: nowSec,
      manualCastInput: formatLolClock(nowSec),
    });
  };

  const handleApplyManualCast = (id: string) => {
    const target = slots.find((s) => s.id === id);
    if (!target) return;
    const parsed = parseLolClockInput(target.manualCastInput);
    if (parsed === null) return;
    updateSlot(id, {
      castClockSec: parsed,
      manualCastInput: formatLolClock(parsed),
    });
  };

  const handleResetSlot = (id: string) => {
    updateSlot(id, {
      castClockSec: null,
      manualCastInput: '',
    });
  };

  const handleResetAll = () => {
    clock.resetClock(600);
    setSlots(createInitialSlots());
  };

  const loadFlashPreset = (preset: 'no_haste' | 'cosmic' | 'both' | 'crimson' | 'crimson_cosmic') => {
    clock.jumpToSeconds(600); // 10:00
    setSlots((prev) =>
      prev.map((s) =>
        s.id === 'mid'
          ? {
              ...s,
              spellId: 'flash',
              hasCosmicInsight: preset === 'cosmic' || preset === 'both' || preset === 'crimson_cosmic',
              hasLucidityBoots: preset === 'both',
              hasCrimsonLucidity: preset === 'crimson' || preset === 'crimson_cosmic',
              castClockSec: 600,
              manualCastInput: '10:00',
            }
          : s
      )
    );
  };

  const handleCopyCallouts = async () => {
    const activeLines = computedSlots
      .filter((item) => item.upAtClockSec !== null && !item.isUp)
      .map(
        (item) =>
          `${item.slot.role} ${item.spellDef.name} ${formatLolClock(item.upAtClockSec!)}`
      );
    const text =
      activeLines.length > 0
        ? activeLines.join(' · ')
        : `No active enemy spell cooldowns tracked (Clock ${formatLolClock(clock.gameClockSec)})`;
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Timer className="w-4 h-4 shrink-0" />
            <span>§11 Data Dragon 26.23 · 5 Enemy Cooldown Slots</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Summoner Spell Timer
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyCallouts}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Enemy CDs</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
        </div>
      </div>

      {/* Shared Match Clock & Worked Presets */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40">
              <div className="text-[11px] text-[var(--primary-light)] font-semibold">
                Match Game Clock
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
                {formatLolClock(clock.gameClockSec)}
              </div>
            </div>

            <button
              type="button"
              onClick={clock.toggleRun}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                clock.isRunning
                  ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300'
                  : 'bg-[var(--primary)] text-white'
              }`}
            >
              {clock.isRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Clock</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Clock</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={clock.clockInput}
                onChange={(e) => clock.setClockInput(e.target.value)}
                placeholder="MM:SS"
                aria-label="Set summoner timer game clock"
                className="w-20 px-2.5 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
              <button
                type="button"
                onClick={clock.applyClockInput}
                className="px-2.5 py-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] cursor-pointer"
              >
                Sync
              </button>
            </div>
          </div>

          <div className="text-xs font-mono text-[var(--muted)]">
            CD = Base × 100 / (100 + Haste)
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
          <span className="text-[var(--muted)] mr-1">§11 Worked Flash Checks (10:00):</span>
          <button
            type="button"
            onClick={() => loadFlashPreset('no_haste')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Mid Flash @ 10:00 (0 SH → 15:00 · 300s)
          </button>
          <button
            type="button"
            onClick={() => loadFlashPreset('cosmic')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            +Cosmic Insight (254s → 14:14)
          </button>
          <button
            type="button"
            onClick={() => loadFlashPreset('both')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            +Cosmic &amp; Lucidity (234s → 13:54)
          </button>
          <button
            type="button"
            onClick={() => loadFlashPreset('crimson')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            +Crimson Lucidity (+20 SH → 250s · 14:10)
          </button>
          <button
            type="button"
            onClick={() => loadFlashPreset('crimson_cosmic')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            +Cosmic &amp; Crimson (+38 SH → 217s · 13:37)
          </button>
        </div>
      </div>

      {/* 5 Enemy Slots */}
      <div className="space-y-3">
        {computedSlots.map(({ slot, spellDef, calc, upAtClockSec, remainingSec, isUp }) => (
          <div
            key={slot.id}
            className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-24 text-xs font-bold uppercase tracking-wide text-[var(--primary-light)]">
                  {slot.role}
                </span>

                <select
                  value={slot.spellId}
                  onChange={(e) => updateSlot(slot.id, { spellId: e.target.value })}
                  aria-label={`${slot.role} summoner spell`}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                >
                  {LOL_TIMER_SUMMONER_SPELLS.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name} ({sp.baseCooldownSec}s)
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slot.hasCosmicInsight}
                    onChange={(e) =>
                      updateSlot(slot.id, { hasCosmicInsight: e.target.checked })
                    }
                    className="accent-[var(--primary)]"
                  />
                  <span>Cosmic Insight (+18)</span>
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slot.hasLucidityBoots}
                    onChange={(e) =>
                      updateSlot(slot.id, {
                        hasLucidityBoots: e.target.checked,
                        hasCrimsonLucidity: e.target.checked ? false : slot.hasCrimsonLucidity,
                      })
                    }
                    className="accent-[var(--primary)]"
                  />
                  <span>Lucidity (+10)</span>
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slot.hasCrimsonLucidity}
                    onChange={(e) =>
                      updateSlot(slot.id, {
                        hasCrimsonLucidity: e.target.checked,
                        hasLucidityBoots: e.target.checked ? false : slot.hasLucidityBoots,
                      })
                    }
                    className="accent-[var(--primary)]"
                  />
                  <span>Crimson Lucidity (+20)</span>
                </label>

                <span className="text-xs font-mono font-bold text-[var(--accent)] tabular-nums">
                  CD: {calc.adjustedCooldownSec}s (Base {calc.effectiveBaseSec}s · {calc.totalHaste} SH)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {upAtClockSec !== null && (
                  <div
                    className={`px-3 py-1 rounded-lg border text-xs font-mono font-bold tabular-nums ${
                      isUp
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-[var(--surface-raised)] border-[var(--primary)]/40 text-[var(--accent)]'
                    }`}
                  >
                    {isUp
                      ? `UP NOW (was ${formatLolClock(upAtClockSec)})`
                      : `Up at ${formatLolClock(upAtClockSec)} (${formatLolClock(remainingSec ?? 0)} left)`}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleCastNow(slot.id)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--primary)] hover:opacity-90 text-xs font-bold text-white cursor-pointer"
                >
                  Cast Now
                </button>

                <input
                  type="text"
                  value={slot.manualCastInput}
                  onChange={(e) =>
                    updateSlot(slot.id, { manualCastInput: e.target.value })
                  }
                  placeholder="MM:SS"
                  aria-label={`${slot.role} cast time`}
                  className="w-16 px-2 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
                <button
                  type="button"
                  onClick={() => handleApplyManualCast(slot.id)}
                  className="px-2 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] cursor-pointer"
                >
                  Set
                </button>
                <button
                  type="button"
                  onClick={() => handleResetSlot(slot.id)}
                  className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                  aria-label={`Reset ${slot.role} timer`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {spellDef.isTeleport && (
              <div className="pt-2 border-t border-[var(--border)]/60 flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slot.isUnleashedTp}
                    onChange={(e) =>
                      updateSlot(slot.id, { isUnleashedTp: e.target.checked })
                    }
                    className="accent-[var(--primary)]"
                  />
                  <span className="font-semibold text-[var(--accent)]">
                    Unleashed Teleport (330–240s by level)
                  </span>
                </label>

                {slot.isUnleashedTp && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[var(--muted)]">Level:</span>
                    <select
                      value={slot.unleashedLevel}
                      onChange={(e) =>
                        updateSlot(slot.id, { unleashedLevel: parseInt(e.target.value, 10) || 10 })
                      }
                      aria-label="Unleashed Teleport level"
                      className="px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                    >
                      {Array.from({ length: 18 }, (_, i) => i + 1).map((lvl) => (
                        <option key={lvl} value={lvl}>
                          Lv {lvl} ({getUnleashedTeleportBaseCooldown(lvl)}s)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor={`lol-tp-custom-${slot.id}`}
                    className="text-[var(--muted)] shrink-0"
                  >
                    Custom Base CD:
                  </label>
                  <input
                    id={`lol-tp-custom-${slot.id}`}
                    type="number"
                    min={1}
                    max={600}
                    value={slot.customUnleashedTpInput}
                    onChange={(e) =>
                      updateSlot(slot.id, { customUnleashedTpInput: e.target.value })
                    }
                    placeholder="Override (s)"
                    className="w-28 px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* §11 Reference Table */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Summoner Spell Base Cooldowns (Data Dragon 26.23)
          </h3>
          <span className="text-xs font-mono text-[var(--accent)]">
            {LOL_SMITE_TIMING_REFERENCE}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {LOL_TIMER_SUMMONER_SPELLS.map((sp) => (
            <div
              key={sp.id}
              className="p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between"
            >
              <span className="font-semibold text-[var(--text)]">{sp.name}</span>
              <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                {sp.baseCooldownSec}s
              </span>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted)]">
          <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            Exhaust, Ghost, Cleanse, and Heal are all 240s in Data Dragon 26.23. Teleport starts at 300s base cooldown, transforming into Unleashed Teleport scaling from 330s at Lv 1 down to 240s at Lv 18. Boots include Ionian (+10 SH) and Crimson Lucidity (+20 SH preset).
          </span>
        </div>
      </div>
    </div>
  );
}
