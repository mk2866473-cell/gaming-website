/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Coins,
  Copy,
  Flame,
  Info,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trash2,
} from 'lucide-react';
import {
  CS2_BUY_THRESHOLDS,
  CS2_ECONOMY_RULES,
  CS2_KILL_REWARD_CLASSES,
  CS2_LOSS_BONUS_LADDER,
  CS2_PRICES_DATASET_LABEL,
  CS2_SHOP_ITEMS,
  Cs2BuyCall,
  Cs2ItemCategory,
  Cs2RoundIncomeBreakdown,
  Cs2RoundOutcome,
  Cs2Side,
  getCs2BuyCall,
  getLossBonusForCounter,
  getShopItemsForSide,
  simulateCs2Round,
} from '../../data/cs2EconomyData';

interface RoundHistoryEntry {
  roundNumber: number;
  side: Cs2Side;
  startingMoney: number;
  lossCounterBefore: number;
  purchasesLabel: string;
  purchasesCost: number;
  outcomeLabel: string;
  result: Cs2RoundIncomeBreakdown;
}

const SHOP_CATEGORY_TABS: Array<{ id: Cs2ItemCategory; label: string }> = [
  { id: 'equipment', label: 'Armor & Gear' },
  { id: 'grenades', label: 'Grenades' },
  { id: 'pistols', label: 'Pistols' },
  { id: 'smgs', label: 'SMGs' },
  { id: 'rifles', label: 'Rifles' },
  { id: 'snipers', label: 'Snipers' },
  { id: 'heavy', label: 'Shotguns & Heavy' },
];

function getBuyCallBadgeClasses(call: Cs2BuyCall): string {
  if (call === 'Full buy') {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
  }
  if (call === 'Force') {
    return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
  }
  return 'bg-rose-500/15 text-rose-300 border-rose-500/40';
}

export default function Cs2EconomyPlanner() {
  const [side, setSide] = useState<Cs2Side>('T');
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [moneyInput, setMoneyInput] = useState<string>(
    String(CS2_ECONOMY_RULES.halfStartMoney)
  );
  const [lossCounter, setLossCounter] = useState<number>(
    CS2_ECONOMY_RULES.initialLossCounter
  );
  const [isOvertime, setIsOvertime] = useState<boolean>(false);

  // Selected buy quantities: itemId -> count (0, 1, or up to 2 for Flashbang)
  const [buyCounts, setBuyCounts] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState<Cs2ItemCategory>('equipment');

  // Round outcome & combat parameters
  const [outcome, setOutcome] = useState<Cs2RoundOutcome>('loss');
  const [bombPlanted, setBombPlanted] = useState<boolean>(false);
  const [iPlanted, setIPlanted] = useState<boolean>(false);
  const [iDefused, setIDefused] = useState<boolean>(false);
  const [survivedTimeExpiredWithoutPlant, setSurvivedTimeExpiredWithoutPlant] =
    useState<boolean>(false);
  const [killsByClass, setKillsByClass] = useState<Record<string, number>>({});
  const [teamCtKills, setTeamCtKills] = useState<number>(0);

  // History log & clipboard state
  const [history, setHistory] = useState<RoundHistoryEntry[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  const startingMoney = useMemo(() => {
    const val = parseInt(moneyInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(CS2_ECONOMY_RULES.moneyCap, val);
  }, [moneyInput]);

  const sideShopItems = useMemo(() => getShopItemsForSide(side), [side]);

  const visibleCategoryItems = useMemo(
    () => sideShopItems.filter((item) => item.category === activeCategory),
    [sideShopItems, activeCategory]
  );

  // Selected items breakdown
  const selectedBuyItems = useMemo(() => {
    const items: Array<{ id: string; name: string; qty: number; subtotal: number }> = [];
    for (const item of sideShopItems) {
      const qty = buyCounts[item.id] ?? 0;
      if (qty > 0) {
        items.push({
          id: item.id,
          name: item.name,
          qty,
          subtotal: item.price * qty,
        });
      }
    }
    return items;
  }, [sideShopItems, buyCounts]);

  const purchasesCost = useMemo(
    () => selectedBuyItems.reduce((sum, item) => sum + item.subtotal, 0),
    [selectedBuyItems]
  );

  const isOverspent = purchasesCost > startingMoney;

  const effectiveBombPlanted =
    side === 'T' ? (outcome === 'win-obj' ? true : bombPlanted) : outcome === 'win-obj';

  const currentSimulation = useMemo(
    () =>
      simulateCs2Round({
        side,
        startingMoney,
        lossCounter,
        purchasesCost,
        outcome,
        bombPlanted: effectiveBombPlanted,
        iPlanted: side === 'T' && effectiveBombPlanted ? iPlanted : false,
        iDefused: side === 'CT' && outcome === 'win-obj' ? iDefused : false,
        killsByClass,
        teamCtKills: side === 'CT' ? teamCtKills : 0,
        survivedTimeExpiredWithoutPlant:
          side === 'T' && outcome === 'loss' && !effectiveBombPlanted
            ? survivedTimeExpiredWithoutPlant
            : false,
      }),
    [
      side,
      startingMoney,
      lossCounter,
      purchasesCost,
      outcome,
      effectiveBombPlanted,
      iPlanted,
      iDefused,
      killsByClass,
      teamCtKills,
      survivedTimeExpiredWithoutPlant,
    ]
  );

  const currentBuyCall = useMemo(
    () => getCs2BuyCall(side, startingMoney),
    [side, startingMoney]
  );

  const nextBuyCallInfo = useMemo(
    () => getCs2BuyCall(side, currentSimulation.nextRoundMoney),
    [side, currentSimulation.nextRoundMoney]
  );

  const handleSideChange = (nextSide: Cs2Side) => {
    if (nextSide === side) return;
    setSide(nextSide);
    // Filter out side-restricted items when switching T <-> CT
    const allowedIds = new Set(getShopItemsForSide(nextSide).map((i) => i.id));
    setBuyCounts((prev) => {
      const next: Record<string, number> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (allowedIds.has(k) && v > 0) next[k] = v;
      }
      return next;
    });
    setBombPlanted(false);
    setIPlanted(false);
    setIDefused(false);
    setSurvivedTimeExpiredWithoutPlant(false);
  };

  const toggleItemBuy = (itemId: string, maxQty = 1) => {
    setBuyCounts((prev) => {
      const current = prev[itemId] ?? 0;
      const nextQty = (current + 1) % (maxQty + 1);
      const next = { ...prev, [itemId]: nextQty };
      // Kevlar vs Kevlar+Helmet mutual exclusivity
      if (itemId === 'kevlar' && nextQty > 0) {
        next['kevlar-helmet'] = 0;
      } else if (itemId === 'kevlar-helmet' && nextQty > 0) {
        next['kevlar'] = 0;
      }
      return next;
    });
  };

  const applyQuickLoadout = (preset: 'full' | 'force' | 'pistol-armor' | 'clear') => {
    if (preset === 'clear') {
      setBuyCounts({});
      return;
    }
    if (preset === 'pistol-armor') {
      setBuyCounts({ kevlar: 1 });
      return;
    }
    if (preset === 'force') {
      setBuyCounts(
        side === 'T'
          ? { 'galil-ar': 1, kevlar: 1 }
          : { famas: 1, kevlar: 1 }
      );
      return;
    }
    // Full buy matching verified §4 benchmarks ($4,600 T / $5,300 CT)
    if (side === 'T') {
      setBuyCounts({
        'ak-47': 1,
        'kevlar-helmet': 1,
        smoke: 1,
        flashbang: 1,
        molotov: 1,
      });
    } else {
      setBuyCounts({
        m4a4: 1,
        'kevlar-helmet': 1,
        'defuse-kit': 1,
        smoke: 1,
        flashbang: 1,
        incendiary: 1,
      });
    }
  };

  const adjustKillClass = (classId: string, delta: number) => {
    setKillsByClass((prev) => {
      const cur = prev[classId] ?? 0;
      const next = Math.max(0, Math.min(5, cur + delta));
      return { ...prev, [classId]: next };
    });
  };

  const handleNewHalf = () => {
    setIsOvertime(false);
    setRoundNumber(1);
    setMoneyInput(String(CS2_ECONOMY_RULES.halfStartMoney));
    setLossCounter(CS2_ECONOMY_RULES.initialLossCounter);
    setBuyCounts({});
    setKillsByClass({});
    setTeamCtKills(0);
    setBombPlanted(false);
    setIPlanted(false);
    setIDefused(false);
    setSurvivedTimeExpiredWithoutPlant(false);
    setHistory([]);
  };

  const handleOvertime = () => {
    setIsOvertime(true);
    setMoneyInput(String(CS2_ECONOMY_RULES.overtimeStartMoney));
    setLossCounter(CS2_ECONOMY_RULES.initialLossCounter);
    setBuyCounts({});
  };

  const handleCommitRound = () => {
    const purchasesLabel =
      selectedBuyItems.length > 0
        ? selectedBuyItems
            .map((i) => (i.qty > 1 ? `${i.name} ×${i.qty}` : i.name))
            .join(', ')
        : 'No buy (Save)';

    const outcomeLabel =
      outcome === 'win-elim'
        ? side === 'CT'
          ? 'Win (Elim / Time)'
          : 'Win (Elimination)'
        : outcome === 'win-obj'
        ? side === 'T'
          ? 'Win (Detonation)'
          : 'Win (Defusal)'
        : effectiveBombPlanted && side === 'T'
        ? 'Loss (Bomb Planted)'
        : survivedTimeExpiredWithoutPlant && side === 'T'
        ? 'Loss (Survived Time)'
        : 'Loss';

    const entry: RoundHistoryEntry = {
      roundNumber,
      side,
      startingMoney,
      lossCounterBefore: lossCounter,
      purchasesLabel,
      purchasesCost,
      outcomeLabel,
      result: currentSimulation,
    };

    setHistory((prev) => [...prev, entry]);
    setRoundNumber((r) => r + 1);
    setMoneyInput(String(currentSimulation.nextRoundMoney));
    setLossCounter(currentSimulation.newLossCounter);
    setBuyCounts({});
    setKillsByClass({});
    setTeamCtKills(0);
    setBombPlanted(false);
    setIPlanted(false);
    setIDefused(false);
    setSurvivedTimeExpiredWithoutPlant(false);
  };

  // Loads and simulates the 4-round T-side Pistol Script from Worked Check 1
  const runPistolScriptDemo = () => {
    setIsOvertime(false);
    setSide('T');
    const itemsMap = new Map(CS2_SHOP_ITEMS.map((i) => [i.id, i]));
    const costOf = (ids: string[]) =>
      ids.reduce((acc, id) => acc + (itemsMap.get(id)?.price ?? 0), 0);

    const log: RoundHistoryEntry[] = [];
    let money: number = CS2_ECONOMY_RULES.halfStartMoney;
    let counter: number = CS2_ECONOMY_RULES.initialLossCounter;

    // R1: Buy Kevlar ($650), Lose
    const r1Cost = costOf(['kevlar']);
    const r1Res = simulateCs2Round({
      side: 'T',
      startingMoney: money,
      lossCounter: counter,
      purchasesCost: r1Cost,
      outcome: 'loss',
      bombPlanted: false,
      iPlanted: false,
      iDefused: false,
      killsByClass: {},
      teamCtKills: 0,
      survivedTimeExpiredWithoutPlant: false,
    });
    log.push({
      roundNumber: 1,
      side: 'T',
      startingMoney: money,
      lossCounterBefore: counter,
      purchasesLabel: 'Kevlar Vest',
      purchasesCost: r1Cost,
      outcomeLabel: 'Loss',
      result: r1Res,
    });
    money = r1Res.nextRoundMoney;
    counter = r1Res.newLossCounter;

    // R2: No buy, Lose
    const r2Res = simulateCs2Round({
      side: 'T',
      startingMoney: money,
      lossCounter: counter,
      purchasesCost: 0,
      outcome: 'loss',
      bombPlanted: false,
      iPlanted: false,
      iDefused: false,
      killsByClass: {},
      teamCtKills: 0,
      survivedTimeExpiredWithoutPlant: false,
    });
    log.push({
      roundNumber: 2,
      side: 'T',
      startingMoney: money,
      lossCounterBefore: counter,
      purchasesLabel: 'No buy (Save)',
      purchasesCost: 0,
      outcomeLabel: 'Loss',
      result: r2Res,
    });
    money = r2Res.nextRoundMoney;
    counter = r2Res.newLossCounter;

    // R3: Buy AK-47 + Kevlar+Helmet + Smoke + Flash ($4,200), Win by elim
    const r3Cost = costOf(['ak-47', 'kevlar-helmet', 'smoke', 'flashbang']);
    const r3Res = simulateCs2Round({
      side: 'T',
      startingMoney: money,
      lossCounter: counter,
      purchasesCost: r3Cost,
      outcome: 'win-elim',
      bombPlanted: false,
      iPlanted: false,
      iDefused: false,
      killsByClass: {},
      teamCtKills: 0,
      survivedTimeExpiredWithoutPlant: false,
    });
    log.push({
      roundNumber: 3,
      side: 'T',
      startingMoney: money,
      lossCounterBefore: counter,
      purchasesLabel: 'AK-47, Kevlar + Helmet, Smoke, Flash',
      purchasesCost: r3Cost,
      outcomeLabel: 'Win (Elimination)',
      result: r3Res,
    });
    money = r3Res.nextRoundMoney;
    counter = r3Res.newLossCounter;

    // R4: No buy, Lose (steps down counter 2 payout $2,400!)
    const r4Res = simulateCs2Round({
      side: 'T',
      startingMoney: money,
      lossCounter: counter,
      purchasesCost: 0,
      outcome: 'loss',
      bombPlanted: false,
      iPlanted: false,
      iDefused: false,
      killsByClass: {},
      teamCtKills: 0,
      survivedTimeExpiredWithoutPlant: false,
    });
    log.push({
      roundNumber: 4,
      side: 'T',
      startingMoney: money,
      lossCounterBefore: counter,
      purchasesLabel: 'No buy (Save)',
      purchasesCost: 0,
      outcomeLabel: 'Loss',
      result: r4Res,
    });

    setHistory(log);
    setRoundNumber(5);
    setMoneyInput(String(r4Res.nextRoundMoney)); // $5,900
    setLossCounter(r4Res.newLossCounter); // 3
    setBuyCounts({});
    setKillsByClass({});
  };

  const handleCopySummary = async () => {
    const lines = [
      `CS2 Economy Simulation — Round ${roundNumber} (${side} Side)`,
      `Current Money: $${startingMoney.toLocaleString()} · Current Loss Counter: ${lossCounter} ($${getLossBonusForCounter(lossCounter).toLocaleString()} next loss payout)`,
      `Purchases ($${purchasesCost.toLocaleString()}): ${
        selectedBuyItems.length > 0
          ? selectedBuyItems.map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(', ')
          : 'None'
      }`,
      `Round Income: +$${currentSimulation.totalIncome.toLocaleString()}`,
      `Next-Round Money: $${currentSimulation.nextRoundMoney.toLocaleString()} (Counter → ${currentSimulation.newLossCounter})`,
      `Next-Round Buy Call: ${currentSimulation.nextBuyCall}`,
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

  return (
    <div className="space-y-6">
      {/* Header & Half Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Coins className="w-4 h-4 shrink-0" />
            <span>MR12 Economy Rules · Loss Counter (1–4) · {CS2_PRICES_DATASET_LABEL}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Economy &amp; Buy Planner
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleNewHalf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>New Half ($800)</span>
          </button>
          <button
            type="button"
            onClick={handleOvertime}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Overtime ($10,000)</span>
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Round</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Top Setup Bar: Side, Money, Loss Counter, Worked Demo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 items-center">
        {/* Side Toggle */}
        <div className="lg:col-span-3 space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
            Team Side
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleSideChange('T')}
              className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                side === 'T'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              T Side
            </button>
            <button
              type="button"
              onClick={() => handleSideChange('CT')}
              className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                side === 'CT'
                  ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                  : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              CT Side
            </button>
          </div>
        </div>

        {/* Starting Money */}
        <div className="lg:col-span-3 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <label className="font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Round {roundNumber} {isOvertime ? '(OT) ' : ''}Cash
            </label>
            <span className="font-mono text-[var(--text-muted)]">Max $16,000</span>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono font-bold text-emerald-400">
              $
            </span>
            <input
              type="number"
              min="0"
              max={CS2_ECONOMY_RULES.moneyCap}
              step="50"
              value={moneyInput}
              onChange={(e) => setMoneyInput(e.target.value)}
              className="w-full pl-7 pr-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-black font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">
            Current Call:{' '}
            <span className="font-bold text-[var(--text)]">{currentBuyCall.call}</span>
          </div>
        </div>

        {/* Loss Counter */}
        <div className="lg:col-span-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <label className="font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Loss Counter (Starts at 1)
            </label>
            <span className="font-mono text-amber-300 font-semibold">
              Loss pays ${getLossBonusForCounter(lossCounter).toLocaleString()}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {CS2_LOSS_BONUS_LADDER.map((rung) => (
              <button
                key={rung.counter}
                type="button"
                onClick={() => setLossCounter(rung.counter)}
                className={`py-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                  lossCounter === rung.counter
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white font-bold shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                <div className="text-xs font-mono font-bold">{rung.counter}</div>
                <div className="text-[9px] font-mono opacity-85">${rung.payout}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Demo Button */}
        <div className="lg:col-span-2 space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
            Script Example
          </span>
          <button
            type="button"
            onClick={runPistolScriptDemo}
            className="w-full py-2 px-2.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[11px] font-semibold text-[var(--accent)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            title="Simulate 4-round T-side loss-counter step-down sequence"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>4-Rd Pistol Demo</span>
          </button>
        </div>
      </div>

      {/* Main Buy Picker + Round Result Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Buy Picker */}
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
                {side} Side Buy Menu ({CS2_PRICES_DATASET_LABEL})
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                Tick items to buy this round. Side-restricted gear updates automatically.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyQuickLoadout('full')}
                className="px-2 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300 cursor-pointer"
              >
                Full Buy (${CS2_BUY_THRESHOLDS[side].fullBuyCost.toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => applyQuickLoadout('force')}
                className="px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-[10px] font-semibold text-amber-300 cursor-pointer"
              >
                Force (${CS2_BUY_THRESHOLDS[side].forceCost.toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => applyQuickLoadout('pistol-armor')}
                className="px-2 py-1 rounded bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[10px] font-semibold text-[var(--text-soft)] cursor-pointer"
              >
                Kevlar
              </button>
              <button
                type="button"
                onClick={() => applyQuickLoadout('clear')}
                className="px-2 py-1 rounded bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[10px] font-semibold text-rose-300 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {SHOP_CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] border border-[var(--border)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Shop Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {visibleCategoryItems.map((item) => {
              const qty = buyCounts[item.id] ?? 0;
              const isSelected = qty > 0;
              const maxQty = item.maxQty ?? 1;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItemBuy(item.id, maxQty)}
                  className={`flex items-center justify-between p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)]'
                      : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--text-soft)]/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold border ${
                        isSelected
                          ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                          : 'border-[var(--border)] bg-[var(--surface)]'
                      }`}
                    >
                      {isSelected ? (maxQty > 1 ? qty : '✓') : ''}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-[var(--text)]">
                        {item.name}
                        {item.side !== 'BOTH' && (
                          <span className="ml-1.5 text-[9px] font-mono px-1 py-0.2 rounded bg-[var(--surface)] text-[var(--text-muted)]">
                            {item.side}
                          </span>
                        )}
                      </div>
                      {item.killReward && (
                        <div className="text-[10px] text-[var(--text-muted)] font-mono">
                          Kill: +${item.killReward}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    ${item.price.toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Buy Cart Summary */}
          <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--text)]">
                Round {roundNumber} Purchases ({selectedBuyItems.length} items)
              </span>
              <div className="font-mono font-bold">
                <span className={isOverspent ? 'text-rose-400' : 'text-amber-300'}>
                  -${purchasesCost.toLocaleString()}
                </span>
                <span className="text-[var(--text-muted)] ml-2">
                  (Left: ${(startingMoney - purchasesCost).toLocaleString()})
                </span>
              </div>
            </div>

            {selectedBuyItems.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {selectedBuyItems.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[11px] text-[var(--text)]"
                  >
                    <span>
                      {item.name}
                      {item.qty > 1 ? ` ×${item.qty}` : ''}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      (${item.subtotal.toLocaleString()})
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[var(--text-muted)]">
                No purchases selected — full save / eco round ($0 spent).
              </p>
            )}

            {isOverspent && (
              <div className="flex items-center gap-2 text-[11px] text-rose-400 pt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Purchase total (${purchasesCost.toLocaleString()}) exceeds starting cash ($
                  {startingMoney.toLocaleString()}). Remove items or increase cash.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Round Outcome, Kills & Live Next-Round Projection */}
        <div className="lg:col-span-5 space-y-4">
          {/* Outcome & Combat Card */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider pb-2 border-b border-[var(--border)] flex items-center gap-2">
              <Swords className="w-4 h-4 text-[var(--accent)]" />
              <span>Round {roundNumber} Result &amp; Kills</span>
            </h3>

            {/* Outcome Buttons */}
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: 'win-elim' as Cs2RoundOutcome,
                  label:
                    side === 'CT'
                      ? 'Win by Elimination or Time Expiry'
                      : 'Win by Elimination',
                  sub: '+$3,250 per player · Loss counter −1 (min 0)',
                },
                {
                  id: 'win-obj' as Cs2RoundOutcome,
                  label:
                    side === 'T' ? 'Win by Bomb Detonation' : 'Win by Bomb Defusal',
                  sub: '+$3,500 per player · Loss counter −1 (min 0)',
                },
                {
                  id: 'loss' as Cs2RoundOutcome,
                  label: 'Round Loss',
                  sub: `Pays counter ${lossCounter} (+$${getLossBonusForCounter(
                    lossCounter
                  ).toLocaleString()}) · Counter +1 (max 4)`,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOutcome(opt.id)}
                  className={`text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                    outcome === opt.id
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)]'
                      : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="text-[10px] text-[var(--text-muted)] font-mono">{opt.sub}</div>
                </button>
              ))}
            </div>

            {/* Side-Specific Objective & Advanced Toggles */}
            <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2.5 text-xs">
              {side === 'T' && (
                <>
                  {outcome !== 'win-obj' && (
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={bombPlanted}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setBombPlanted(checked);
                          if (!checked) setIPlanted(false);
                          if (checked) setSurvivedTimeExpiredWithoutPlant(false);
                        }}
                        className="rounded border-[var(--border)] text-[var(--accent)] cursor-pointer"
                      />
                      <span className="font-semibold text-[var(--text)]">
                        Bomb planted{' '}
                        {outcome === 'loss' && (
                          <span className="text-emerald-400 font-mono text-[11px]">
                            (+$600 team bonus on loss)
                          </span>
                        )}
                      </span>
                    </label>
                  )}

                  {(outcome === 'win-obj' || bombPlanted) && (
                    <label className="flex items-center gap-2 cursor-pointer select-none pl-4">
                      <input
                        type="checkbox"
                        checked={iPlanted}
                        onChange={(e) => setIPlanted(e.target.checked)}
                        className="rounded border-[var(--border)] text-[var(--accent)] cursor-pointer"
                      />
                      <span className="font-semibold text-amber-300">
                        I planted the bomb (+$300 personal bonus)
                      </span>
                    </label>
                  )}

                  {outcome === 'loss' && !bombPlanted && (
                    <label className="flex items-center gap-2 cursor-pointer select-none pt-1 border-t border-[var(--border)]">
                      <input
                        type="checkbox"
                        checked={survivedTimeExpiredWithoutPlant}
                        onChange={(e) =>
                          setSurvivedTimeExpiredWithoutPlant(e.target.checked)
                        }
                        className="rounded border-[var(--border)] text-rose-400 cursor-pointer"
                      />
                      <span className="text-[11px] text-rose-300 font-medium">
                        I survived a time-expired loss without planting ($0 team income)
                      </span>
                    </label>
                  )}
                </>
              )}

              {side === 'CT' && (
                <>
                  {outcome === 'win-obj' && (
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={iDefused}
                        onChange={(e) => setIDefused(e.target.checked)}
                        className="rounded border-[var(--border)] text-[var(--accent)] cursor-pointer"
                      />
                      <span className="font-semibold text-sky-300">
                        I defused the bomb (+$300 personal bonus)
                      </span>
                    </label>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-[var(--text)]">
                        Total Team CT Kills (0–5)
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        +$50 per T eliminated by any CT (since 15 Jul 2025)
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTeamCtKills((k) => Math.max(0, k - 1))}
                        className="w-6 h-6 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-mono font-bold text-[var(--text)]">
                        {teamCtKills}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTeamCtKills((k) => Math.min(5, k + 1))}
                        className="w-6 h-6 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Personal Kills by Weapon Class */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text)]">
                  My Kills by Weapon Class
                </span>
                <span className="font-mono text-emerald-400 font-bold">
                  +${currentSimulation.personalKillRewards.toLocaleString()}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1">
                {CS2_KILL_REWARD_CLASSES.map((cls) => {
                  const count = killsByClass[cls.id] ?? 0;
                  return (
                    <div
                      key={cls.id}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-xs"
                    >
                      <div>
                        <span className="font-medium text-[var(--text)]">{cls.label}</span>
                        <span className="ml-1.5 text-[10px] font-mono text-emerald-400">
                          +${cls.reward}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustKillClass(cls.id, -1)}
                          className="w-5 h-5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-4 text-center font-mono font-bold text-[var(--text)]">
                          {count}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustKillClass(cls.id, 1)}
                          className="w-5 h-5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Next-Round Projection & Commit Action Card */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Projected Round {roundNumber + 1} Cash
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black font-mono text-emerald-300">
                    ${currentSimulation.nextRoundMoney.toLocaleString()}
                  </span>
                  {currentSimulation.wasCappedAt16k && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Capped at $16,000
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  New Loss Counter
                </span>
                <span className="text-xl font-black font-mono text-[var(--text)]">
                  {lossCounter} → {currentSimulation.newLossCounter}
                </span>
              </div>
            </div>

            {/* Buy Call Guidance Badge */}
            <div
              className={`p-3 rounded-lg border flex flex-col gap-0.5 ${getBuyCallBadgeClasses(
                currentSimulation.nextBuyCall
              )}`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Next-Round Call: {currentSimulation.nextBuyCall}</span>
                <span className="text-[10px] font-mono opacity-85">
                  Full: ${nextBuyCallInfo.fullBuyCost.toLocaleString()} · Force: $
                  {nextBuyCallInfo.forceCost.toLocaleString()}
                </span>
              </div>
              <div className="text-[11px] opacity-90">{nextBuyCallInfo.guidanceLabel}</div>
              <div className="text-[10px] opacity-75">
                Guidance computed from verified {side} full-buy and force-buy costs.
              </div>
            </div>

            {/* Income Notes Breakdown */}
            <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] space-y-1">
              <div className="flex justify-between font-bold text-[var(--text)] pb-1 border-b border-[var(--border)]">
                <span>Total Round Income:</span>
                <span className="font-mono text-emerald-400">
                  +${currentSimulation.totalIncome.toLocaleString()}
                </span>
              </div>
              {currentSimulation.notes.map((n, idx) => (
                <div key={idx} className="text-[var(--text-soft)]">
                  • {n}
                </div>
              ))}
            </div>

            {/* Step / Commit Button */}
            <button
              type="button"
              onClick={handleCommitRound}
              disabled={isOverspent}
              className="w-full py-2.5 rounded-lg bg-[var(--accent)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Commit Round {roundNumber} &amp; Advance to Round {roundNumber + 1}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Round History Table */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Simulated Round History ({history.length} rounds logged)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Tracks buys, loss counter progression, round income, and next-round cash.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleNewHalf}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[11px] text-rose-300 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Reset Half</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--text-muted)]">
            No rounds committed yet. Configure buys and result above, then click{' '}
            <strong className="text-[var(--text)]">Commit Round 1</strong> (or try the{' '}
            <button
              type="button"
              onClick={runPistolScriptDemo}
              className="text-[var(--accent)] underline cursor-pointer"
            >
              4-Round Pistol Demo
            </button>
            ).
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
                  <th className="py-2 px-3">Round</th>
                  <th className="py-2 px-3">Start Cash</th>
                  <th className="py-2 px-3">Buys</th>
                  <th className="py-2 px-3">Result</th>
                  <th className="py-2 px-3">Income</th>
                  <th className="py-2 px-3">Loss Counter</th>
                  <th className="py-2 px-3">Money After</th>
                  <th className="py-2 px-3">Next Call</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {history.map((entry) => (
                  <tr key={entry.roundNumber} className="hover:bg-[var(--surface-raised)]/30">
                    <td className="py-2 px-3 font-mono font-bold text-[var(--text)]">
                      R{entry.roundNumber} ({entry.side})
                    </td>
                    <td className="py-2 px-3 font-mono text-[var(--text-soft)]">
                      ${entry.startingMoney.toLocaleString()}
                    </td>
                    <td className="py-2 px-3 text-[var(--text)]">
                      {entry.purchasesLabel}{' '}
                      {entry.purchasesCost > 0 && (
                        <span className="font-mono text-amber-300">
                          (-${entry.purchasesCost.toLocaleString()})
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-[var(--text-soft)]">{entry.outcomeLabel}</td>
                    <td className="py-2 px-3 font-mono font-bold text-emerald-400">
                      +${entry.result.totalIncome.toLocaleString()}
                    </td>
                    <td className="py-2 px-3 font-mono text-[var(--text-soft)]">
                      {entry.lossCounterBefore} → {entry.result.newLossCounter}
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-[var(--text)]">
                      ${entry.result.nextRoundMoney.toLocaleString()}
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold ${getBuyCallBadgeClasses(
                          entry.result.nextBuyCall
                        )}`}
                      >
                        {entry.result.nextBuyCall}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verified Reference Panel: Loss-Bonus Ladder + Full Weapon/Gear Price Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Loss-Bonus Ladder */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              MR12 Loss-Bonus Ladder &amp; Rules
            </h3>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Counter starts at <strong className="text-[var(--text)]">1</strong> each half, increases by 1 on loss (max 4), and steps down by 1 on win (min 0 — never resets to 0 on one win).
          </p>
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] text-[10px] uppercase">
                <th className="py-2 px-2">Counter</th>
                <th className="py-2 px-2">Loss Payout</th>
                <th className="py-2 px-2">Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {CS2_LOSS_BONUS_LADDER.map((r) => (
                <tr key={r.counter}>
                  <td className="py-2 px-2 font-mono font-bold text-[var(--text)]">
                    {r.counter}
                  </td>
                  <td className="py-2 px-2 font-mono font-bold text-emerald-400">
                    ${r.payout.toLocaleString()}
                  </td>
                  <td className="py-2 px-2 text-[11px] text-[var(--text-muted)]">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] text-[var(--text-soft)] space-y-1">
            <div>
              • <strong className="text-[var(--text)]">T Full Buy:</strong> $
              {CS2_BUY_THRESHOLDS.T.fullBuyCost.toLocaleString()} (
              {CS2_BUY_THRESHOLDS.T.fullBuyBreakdown})
            </div>
            <div>
              • <strong className="text-[var(--text)]">CT Full Buy:</strong> $
              {CS2_BUY_THRESHOLDS.CT.fullBuyCost.toLocaleString()} (
              {CS2_BUY_THRESHOLDS.CT.fullBuyBreakdown})
            </div>
            <div>
              • <strong className="text-[var(--text)]">Force Refs:</strong> T $
              {CS2_BUY_THRESHOLDS.T.forceCost.toLocaleString()} · CT $
              {CS2_BUY_THRESHOLDS.CT.forceCost.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Verified Weapon & Gear Price Reference */}
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="text-sm font-bold text-[var(--text)]">
                Verified CS2 Buy Menu Prices
              </h3>
            </div>
            <span className="text-[10px] font-mono text-[var(--accent)] font-semibold">
              {CS2_PRICES_DATASET_LABEL}
            </span>
          </div>

          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 bg-[var(--surface)]">
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)] text-[10px] uppercase">
                  <th className="py-2 px-2">Item</th>
                  <th className="py-2 px-2">Category</th>
                  <th className="py-2 px-2">Side</th>
                  <th className="py-2 px-2">Price</th>
                  <th className="py-2 px-2">Kill Reward</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {CS2_SHOP_ITEMS.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--surface-raised)]/30">
                    <td className="py-1.5 px-2 font-semibold text-[var(--text)]">
                      {item.name}
                    </td>
                    <td className="py-1.5 px-2 capitalize text-[var(--text-muted)]">
                      {item.category}
                    </td>
                    <td className="py-1.5 px-2 font-mono text-[var(--text-soft)]">
                      {item.side}
                    </td>
                    <td className="py-1.5 px-2 font-mono font-bold text-emerald-400">
                      ${item.price.toLocaleString()}
                    </td>
                    <td className="py-1.5 px-2 font-mono text-[var(--text-soft)]">
                      {item.killReward ? `$${item.killReward.toLocaleString()}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
