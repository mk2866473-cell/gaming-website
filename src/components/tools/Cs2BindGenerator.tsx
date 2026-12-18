/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bomb,
  Check,
  Copy,
  Download,
  FileCode2,
  Info,
  Keyboard,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShoppingCart,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  CS2_BUY_ITEMS,
  CS2_BUY_KEY_SUGGESTIONS,
  CS2_CORE_SLOTS_REFERENCE,
  CS2_GRENADE_SLOTS,
  CS2_KEY_SUGGESTIONS,
  Cs2BuyBindSlot,
  Cs2BuyCategory,
  Cs2GrenadeBindConfig,
  Cs2JumpThrowConfig,
  Cs2UtilityBindConfig,
  buildCs2AutoexecBlock,
  buildJumpThrowPracticeAliasLines,
  calculateBuyBindTotal,
  formatBuyBindLine,
  formatGrenadeBindLine,
  getCs2DefaultKeyConflict,
  sanitizeCs2Key,
} from '../../data/cs2LaunchAndBindData';

const INITIAL_GRENADE_BINDS: Cs2GrenadeBindConfig[] = [
  { slotCommand: 'slot8', enabled: true, key: 'mouse5' },
  { slotCommand: 'slot6', enabled: true, key: 'v' },
  { slotCommand: 'slot7', enabled: true, key: 'mouse4' },
  { slotCommand: 'slot10', enabled: true, key: 'capslock' },
  { slotCommand: 'slot9', enabled: false, key: '6' },
];

const INITIAL_BUY_BINDS: Cs2BuyBindSlot[] = [
  {
    id: 'buy-1',
    label: 'T Rifle Loadout',
    key: 'kp_1',
    buyNames: ['ak47', 'vesthelm', 'flashbang'],
  },
];

const INITIAL_UTILITY_BINDS: Cs2UtilityBindConfig = {
  wheelDownJump: true,
  wheelUpJump: false,
  lastinvEnabled: false,
  lastinvKey: 'q',
  switchhandsEnabled: true,
  switchhandsKey: 'h',
  voiceToggleEnabled: true,
  voiceToggleKey: 'n',
  dropEnabled: false,
  dropKey: 'g',
};

const INITIAL_JUMPTHROW: Cs2JumpThrowConfig = {
  key: 'alt',
  includePracticeOnlyBinds: false,
};

interface BuyPreset {
  id: string;
  label: string;
  buyNames: string[];
}

const BUY_PRESETS: BuyPreset[] = [
  {
    id: 'ak-kit',
    label: 'AK-47 + VestHelm + Flash ($3,900)',
    buyNames: ['ak47', 'vesthelm', 'flashbang'],
  },
  {
    id: 'ct-full',
    label: 'M4 + VestHelm + Defuser + Smoke ($4,600)',
    buyNames: ['m4a1', 'vesthelm', 'defuser', 'smokegrenade'],
  },
  {
    id: 'awp-setup',
    label: 'AWP + Kevlar Vest + Flash ($5,600)',
    buyNames: ['awp', 'vest', 'flashbang'],
  },
  {
    id: 'util-pack',
    label: 'Full Utility Pack ($1,200)',
    buyNames: ['flashbang', 'smokegrenade', 'hegrenade', 'molotov'],
  },
];

export default function Cs2BindGenerator() {
  const [grenades, setGrenades] = useState<Cs2GrenadeBindConfig[]>(
    INITIAL_GRENADE_BINDS.map((g) => ({ ...g }))
  );
  const [buyBinds, setBuyBinds] = useState<Cs2BuyBindSlot[]>(
    INITIAL_BUY_BINDS.map((b) => ({ ...b, buyNames: [...b.buyNames] }))
  );
  const [activeBuySlotId, setActiveBuySlotId] = useState<string>('buy-1');
  const [buyCategoryFilter, setBuyCategoryFilter] = useState<'all' | Cs2BuyCategory>('all');
  const [utility, setUtility] = useState<Cs2UtilityBindConfig>({ ...INITIAL_UTILITY_BINDS });
  const [jumpThrow, setJumpThrow] = useState<Cs2JumpThrowConfig>({ ...INITIAL_JUMPTHROW });
  const [copiedAutoexec, setCopiedAutoexec] = useState<boolean>(false);
  const [copiedJumpThrow, setCopiedJumpThrow] = useState<boolean>(false);

  const activeBuySlot = useMemo(
    () => buyBinds.find((slot) => slot.id === activeBuySlotId) ?? buyBinds[0],
    [buyBinds, activeBuySlotId]
  );

  const filteredBuyItems = useMemo(() => {
    if (buyCategoryFilter === 'all') return CS2_BUY_ITEMS;
    return CS2_BUY_ITEMS.filter((item) => item.category === buyCategoryFilter);
  }, [buyCategoryFilter]);

  const jumpThrowAliasBlock = useMemo(
    () => buildJumpThrowPracticeAliasLines(jumpThrow.key).join('\n'),
    [jumpThrow.key]
  );

  const combinedAutoexec = useMemo(
    () =>
      buildCs2AutoexecBlock({
        grenades,
        buyBinds,
        utility,
        jumpThrow,
      }),
    [grenades, buyBinds, utility, jumpThrow]
  );

  const updateGrenade = (
    slotCommand: Cs2GrenadeBindConfig['slotCommand'],
    patch: Partial<Cs2GrenadeBindConfig>
  ) => {
    setGrenades((prev) =>
      prev.map((g) => (g.slotCommand === slotCommand ? { ...g, ...patch } : g))
    );
  };

  const toggleBuyItem = (slotId: string, buyName: string) => {
    setBuyBinds((prev) =>
      prev.map((slot) => {
        if (slot.id !== slotId) return slot;
        const exists = slot.buyNames.includes(buyName);
        return {
          ...slot,
          buyNames: exists
            ? slot.buyNames.filter((n) => n !== buyName)
            : [...slot.buyNames, buyName],
        };
      })
    );
  };

  const updateBuySlotKey = (slotId: string, key: string) => {
    setBuyBinds((prev) =>
      prev.map((slot) => (slot.id === slotId ? { ...slot, key } : slot))
    );
  };

  const applyBuyPresetToActive = (preset: BuyPreset) => {
    if (!activeBuySlot) return;
    setBuyBinds((prev) =>
      prev.map((slot) =>
        slot.id === activeBuySlot.id
          ? { ...slot, buyNames: [...preset.buyNames] }
          : slot
      )
    );
  };

  const addBuySlot = () => {
    const nextIdx = buyBinds.length + 1;
    const defaultKey = `kp_${Math.min(9, nextIdx)}`;
    const newId = `buy-${Date.now()}`;
    setBuyBinds((prev) => [
      ...prev,
      {
        id: newId,
        label: `Buy Key #${nextIdx}`,
        key: defaultKey,
        buyNames: ['vesthelm'],
      },
    ]);
    setActiveBuySlotId(newId);
  };

  const removeBuySlot = (slotId: string) => {
    if (buyBinds.length <= 1) return;
    const remaining = buyBinds.filter((s) => s.id !== slotId);
    setBuyBinds(remaining);
    if (activeBuySlotId === slotId && remaining[0]) {
      setActiveBuySlotId(remaining[0].id);
    }
  };

  const handleCopyAutoexec = async () => {
    try {
      await navigator.clipboard.writeText(combinedAutoexec);
      setCopiedAutoexec(true);
      window.setTimeout(() => setCopiedAutoexec(false), 2000);
    } catch {
      setCopiedAutoexec(true);
      window.setTimeout(() => setCopiedAutoexec(false), 2000);
    }
  };

  const handleDownloadAutoexec = () => {
    const blob = new Blob([`${combinedAutoexec}\n`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'autoexec.cfg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyJumpThrow = async () => {
    try {
      await navigator.clipboard.writeText(jumpThrowAliasBlock);
      setCopiedJumpThrow(true);
      window.setTimeout(() => setCopiedJumpThrow(false), 2000);
    } catch {
      setCopiedJumpThrow(true);
      window.setTimeout(() => setCopiedJumpThrow(false), 2000);
    }
  };

  const handleReset = () => {
    setGrenades(INITIAL_GRENADE_BINDS.map((g) => ({ ...g })));
    setBuyBinds(INITIAL_BUY_BINDS.map((b) => ({ ...b, buyNames: [...b.buyNames] })));
    setActiveBuySlotId('buy-1');
    setUtility({ ...INITIAL_UTILITY_BINDS });
    setJumpThrow({ ...INITIAL_JUMPTHROW });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Keyboard className="w-4 h-4 shrink-0" />
            <span>Grenade Slots · Buy Binds (§4 Prices) · Utility Binds · Autoexec Export</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Bind Generator
          </h2>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Module 1: Grenade Binds */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Bomb className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              1. Grenade Slot Binds (Official Servers)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Verified Source 2 slot6–slot10 mapping
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {CS2_GRENADE_SLOTS.map((slotInfo) => {
            const cfg = grenades.find((g) => g.slotCommand === slotInfo.slotCommand) ?? {
              slotCommand: slotInfo.slotCommand,
              enabled: false,
              key: slotInfo.defaultKey,
            };
            const preview = formatGrenadeBindLine(cfg.key, cfg.slotCommand);
            const conflictLabel = cfg.enabled ? getCs2DefaultKeyConflict(cfg.key) : null;
            return (
              <div
                key={slotInfo.slotCommand}
                className={`p-3.5 rounded-xl border transition-colors space-y-2.5 ${
                  cfg.enabled
                    ? 'bg-[var(--surface-raised)] border-[var(--accent)]/40'
                    : 'bg-[var(--bg)] border-[var(--border)] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.enabled}
                      onChange={(e) =>
                        updateGrenade(slotInfo.slotCommand, { enabled: e.target.checked })
                      }
                      className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-[var(--text)]">{slotInfo.name}</span>
                  </label>
                  <code className="text-[11px] font-mono text-[var(--accent)]">
                    {slotInfo.slotCommand}
                  </code>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[var(--muted)] shrink-0">Key:</span>
                  <input
                    type="text"
                    value={cfg.key}
                    onChange={(e) =>
                      updateGrenade(slotInfo.slotCommand, { key: e.target.value })
                    }
                    list="cs2-key-list"
                    placeholder={slotInfo.defaultKey}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                {conflictLabel && (
                  <div className="flex items-start gap-1.5 text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded px-2 py-1">
                    <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                    <span>Overwrites CS2 default: {conflictLabel}</span>
                  </div>
                )}

                <div className="text-[11px] font-mono text-[var(--text-soft)] bg-[var(--bg)] border border-[var(--border)] rounded px-2.5 py-1.5 truncate">
                  {cfg.enabled && preview ? preview : '// disabled'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Core Weapon Slots Reference */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--muted)] pt-1">
          <span className="font-semibold text-[var(--text-soft)]">Other CS2 slots:</span>
          {CS2_CORE_SLOTS_REFERENCE.map((ref) => (
            <span key={ref.slot} className="font-mono">
              <strong className="text-[var(--text)]">{ref.slot}</strong> = {ref.label}
            </span>
          ))}
        </div>
      </section>

      {/* Module 2: Buy Binds */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[var(--primary-light)]" />
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              2. Buy Binds &amp; Total Loadout Cost
            </h3>
          </div>
          <button
            type="button"
            onClick={addBuySlot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Buy Bind Key</span>
          </button>
        </div>

        {/* Buy Key Tabs */}
        <div className="flex flex-wrap gap-2">
          {buyBinds.map((slot, idx) => {
            const total = calculateBuyBindTotal(slot.buyNames);
            const isActive = activeBuySlot?.id === slot.id;
            return (
              <div
                key={slot.id}
                className={`inline-flex items-center rounded-lg border transition-colors ${
                  isActive
                    ? 'bg-[var(--primary)]/15 border-[var(--primary-light)] text-white'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveBuySlotId(slot.id)}
                  className="px-3 py-1.5 text-xs font-mono flex items-center gap-2 cursor-pointer"
                >
                  <span className="font-bold">
                    #{idx + 1} [{sanitizeCs2Key(slot.key) || 'key'}]
                  </span>
                  <span className="text-[var(--accent)] tabular-nums">
                    ${total.toLocaleString()}
                  </span>
                </button>
                {buyBinds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBuySlot(slot.id)}
                    aria-label="Remove buy bind slot"
                    className="pr-2.5 pl-1 py-1.5 text-[var(--muted)] hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {activeBuySlot && (
          <div className="space-y-4">
            {/* Key input + Quick Presets + Total Cost */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
              <div className="lg:col-span-4 space-y-1.5">
                <label className="text-xs font-bold text-[var(--text)] block">
                  Bind Key (e.g. kp_1, f1, ins)
                </label>
                <input
                  type="text"
                  value={activeBuySlot.key}
                  onChange={(e) => updateBuySlotKey(activeBuySlot.id, e.target.value)}
                  list="cs2-buy-key-list"
                  placeholder="kp_1"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="lg:col-span-5 space-y-1.5">
                <div className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Loadout Presets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BUY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyBuyPresetToActive(preset)}
                      className="px-2.5 py-1 rounded bg-[var(--surface-raised)] hover:border-[var(--accent)] border border-[var(--border)] text-[11px] text-[var(--text-soft)] hover:text-white cursor-pointer transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3 lg:text-right space-y-0.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--muted)]">
                  Loadout Cost (§4 Prices)
                </div>
                <div className="text-2xl font-extrabold font-mono tabular-nums text-[var(--accent)]">
                  ${calculateBuyBindTotal(activeBuySlot.buyNames).toLocaleString()}
                </div>
              </div>
            </div>

            {/* Generated Single-Line Buy Bind Preview */}
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3.5 py-2.5 font-mono text-xs text-[var(--accent)] break-all">
              {formatBuyBindLine(activeBuySlot.key, activeBuySlot.buyNames) ||
                '// Tick at least one item below to build your buy bind'}
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All Items (${CS2_BUY_ITEMS.length})` },
                  { id: 'rifles', label: 'Rifles' },
                  { id: 'snipers', label: 'Snipers' },
                  { id: 'smgs', label: 'SMGs' },
                  { id: 'heavy', label: 'Shotguns & Heavy' },
                  { id: 'pistols', label: 'Pistols' },
                  { id: 'gear', label: 'Armor & Grenades' },
                ] as Array<{ id: 'all' | Cs2BuyCategory; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBuyCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                    buyCategoryFilter === tab.id
                      ? 'bg-[var(--primary)]/20 border-[var(--primary-light)] text-white'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Verified Buy Items Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {filteredBuyItems.map((item) => {
                const checked = activeBuySlot.buyNames.includes(item.buyName);
                return (
                  <label
                    key={item.buyName}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors text-xs ${
                      checked
                        ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--text)]'
                        : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--text-soft)]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBuyItem(activeBuySlot.id, item.buyName)}
                        className="accent-[var(--primary)] w-3.5 h-3.5 shrink-0 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">
                          {item.label}
                          {item.sideNote ? (
                            <span className="ml-1 text-[10px] font-mono text-[var(--muted)]">
                              ({item.sideNote})
                            </span>
                          ) : null}
                        </div>
                        <div className="text-[10px] font-mono text-[var(--muted)] truncate">
                          buy {item.buyName}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-[var(--accent)] shrink-0">
                      ${item.price.toLocaleString()}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Module 3: Utility Binds */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              3. Utility Binds (Single-Action · Official Servers)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Single actions are permitted in Premier &amp; Competitive
          </span>
        </div>

        {/* Scroll Wheel Jump */}
        <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[var(--text)]">
                Scroll Wheel Jump (<code className="font-mono text-[var(--accent)]">+jump</code>)
              </div>
              <p className="text-[11px] text-[var(--muted)]">
                Single-action bind allowed on official Valve servers.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={utility.wheelDownJump}
                  onChange={(e) =>
                    setUtility((prev) => ({ ...prev, wheelDownJump: e.target.checked }))
                  }
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                />
                <span>mwheeldown</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={utility.wheelUpJump}
                  onChange={(e) =>
                    setUtility((prev) => ({ ...prev, wheelUpJump: e.target.checked }))
                  }
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                />
                <span>mwheelup</span>
              </label>
            </div>
          </div>
        </div>

        {/* Other Utility Key Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              {
                id: 'lastinv',
                title: 'Quick Switch',
                cmd: 'lastinv',
                enabled: utility.lastinvEnabled,
                keyVal: utility.lastinvKey,
                onToggle: (v: boolean) =>
                  setUtility((prev) => ({ ...prev, lastinvEnabled: v })),
                onKey: (k: string) => setUtility((prev) => ({ ...prev, lastinvKey: k })),
              },
              {
                id: 'switchhands',
                title: 'Switch Weapon Hand',
                cmd: 'switchhands',
                enabled: utility.switchhandsEnabled,
                keyVal: utility.switchhandsKey,
                onToggle: (v: boolean) =>
                  setUtility((prev) => ({ ...prev, switchhandsEnabled: v })),
                onKey: (k: string) =>
                  setUtility((prev) => ({ ...prev, switchhandsKey: k })),
              },
              {
                id: 'voice',
                title: 'Voice Chat Toggle',
                cmd: 'voice_modenable_toggle',
                enabled: utility.voiceToggleEnabled,
                keyVal: utility.voiceToggleKey,
                onToggle: (v: boolean) =>
                  setUtility((prev) => ({ ...prev, voiceToggleEnabled: v })),
                onKey: (k: string) =>
                  setUtility((prev) => ({ ...prev, voiceToggleKey: k })),
              },
              {
                id: 'drop',
                title: 'Drop Weapon / Bomb',
                cmd: 'drop',
                enabled: utility.dropEnabled,
                keyVal: utility.dropKey,
                onToggle: (v: boolean) =>
                  setUtility((prev) => ({ ...prev, dropEnabled: v })),
                onKey: (k: string) => setUtility((prev) => ({ ...prev, dropKey: k })),
              },
            ] as const
          ).map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-xl border space-y-2 ${
                item.enabled
                  ? 'bg-[var(--surface-raised)] border-[var(--accent)]/40'
                  : 'bg-[var(--bg)] border-[var(--border)] opacity-75'
              }`}
            >
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(e) => item.onToggle(e.target.checked)}
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-bold text-[var(--text)]">{item.title}</span>
              </label>
              <code className="text-[11px] font-mono text-[var(--accent)] block truncate">
                {item.cmd}
              </code>
              <input
                type="text"
                value={item.keyVal}
                onChange={(e) => item.onKey(e.target.value)}
                list="cs2-key-list"
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Module 4: Jump-Throw Module (Practice / Local Servers Only) */}
      <section className="bg-[var(--surface)] border border-amber-500/40 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-amber-500/20">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-sm font-bold text-amber-300">
              Jump-Throw Module — Blocked on official servers since Aug 2024 — practice/local servers only
            </h3>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
          <p>
            <strong className="text-amber-300">Why it is blocked:</strong> Since Valve&apos;s{' '}
            <em>19 Aug 2024 (&ldquo;Side-stepping Skill&rdquo;)</em> update, any bind combining{' '}
            <strong>two or more protected actions</strong> (<code>jump</code>, <code>attack</code>,{' '}
            <code>attack2</code>, <code>duck</code>, movement keys, <code>reload</code>,{' '}
            <code>use</code>, <code>zoom</code>, <code>sprint</code>) is{' '}
            <strong>ignored on official servers</strong>. This blocks jump-throw aliases, crouch-jump
            binds, and null binds; re-enabling them requires{' '}
            <code className="font-mono text-amber-300">cl_allow_multi_input_binds 1</code>, which is
            cheat-protected (<code>sv_cheats 1</code> servers only). Hardware Snap Tap / SOCD
            counter-strafe features also trigger kicks on Valve servers.
          </p>
          <p>
            <strong className="text-[var(--text)]">Official CS2 method (no bind needed):</strong>{' '}
            CS2&apos;s built-in jump-throw is consistent without any script — simply hold{' '}
            <strong>attack</strong> (left/right click) and press <strong>jump</strong> cleanly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-[var(--text)] block mb-1">
                Practice Server Key
              </label>
              <input
                type="text"
                value={jumpThrow.key}
                onChange={(e) =>
                  setJumpThrow((prev) => ({ ...prev, key: e.target.value }))
                }
                list="cs2-key-list"
                placeholder="alt"
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-amber-400"
              />
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--bg)] border border-[var(--border)] cursor-pointer">
              <input
                type="checkbox"
                checked={jumpThrow.includePracticeOnlyBinds}
                onChange={(e) =>
                  setJumpThrow((prev) => ({
                    ...prev,
                    includePracticeOnlyBinds: e.target.checked,
                  }))
                }
                className="mt-0.5 accent-amber-500 w-4 h-4 cursor-pointer"
              />
              <div className="text-xs">
                <div className="font-bold text-[var(--text)]">Include practice-only binds</div>
                <div className="text-[11px] text-[var(--muted)]">
                  Unchecked by default so your combined autoexec stays 100% official-server clean.
                </div>
              </div>
            </label>
          </div>

          <div className="lg:col-span-8 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                Classic Alias (Local sv_cheats 1 Practice Only)
              </span>
              <button
                type="button"
                onClick={handleCopyJumpThrow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] text-amber-300 cursor-pointer"
              >
                {copiedJumpThrow ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedJumpThrow ? 'Copied' : 'Copy Alias Only'}</span>
              </button>
            </div>
            <pre className="bg-[var(--bg)] border border-amber-500/30 rounded-lg p-3.5 text-xs font-mono text-amber-200 overflow-x-auto leading-relaxed">
              <code>{jumpThrowAliasBlock}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Combined Autoexec Output + Persistence Note */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              <FileCode2 className="w-4 h-4 text-[var(--accent)]" />
              <span>Combined autoexec.cfg Output</span>
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              {jumpThrow.includePracticeOnlyBinds
                ? 'Includes official binds plus practice-only jump-throw alias.'
                : 'Official-server safe — practice-only jump-throw alias excluded.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadAutoexec}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download autoexec.cfg</span>
            </button>
            <button
              type="button"
              onClick={handleCopyAutoexec}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {copiedAutoexec ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied autoexec</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy autoexec</span>
                </>
              )}
            </button>
          </div>
        </div>

        <pre className="bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl p-4 text-xs font-mono text-[var(--accent)] overflow-x-auto leading-relaxed whitespace-pre">
          <code>{combinedAutoexec}</code>
        </pre>

        {/* Persistence Note */}
        <div className="p-3.5 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-start gap-2.5 text-xs">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1 text-[var(--text-soft)]">
            <div className="font-bold text-[var(--text)]">
              How to make CS2 binds survive restarts:
            </div>
            <p>
              Console binds reset on restart unless saved in{' '}
              <code className="font-mono text-[var(--accent)]">game/csgo/cfg/autoexec.cfg</code>{' '}
              and loaded automatically via{' '}
              <code className="font-mono text-[var(--accent)]">+exec autoexec.cfg</code> in Steam
              Launch Options (or run <code className="font-mono text-[var(--accent)]">exec autoexec</code> in console).
            </p>
          </div>
        </div>
      </section>

      {/* Datalists for rapid key picking */}
      <datalist id="cs2-key-list">
        {CS2_KEY_SUGGESTIONS.map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
      <datalist id="cs2-buy-key-list">
        {CS2_BUY_KEY_SUGGESTIONS.map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
    </div>
  );
}
