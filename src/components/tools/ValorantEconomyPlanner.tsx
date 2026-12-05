/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Copy,
  Info,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  BuyTypeCall,
  PlayerBuySelection,
  RoundSimulationStepResult,
  VALORANT_ECONOMY_PATCH_LABEL,
  VALORANT_PATCH_13_11_ABILITIES_CONFIG,
  VALORANT_PATCH_13_11_EQUIPMENT_PRICES,
  VALORANT_ROUND_ECONOMY_RULES,
  ValorantShieldPriceItem,
  WeaponCategory,
  calculatePlayerBuyCost,
  getAgentKitById,
  getFullBuyCostForAgent,
  getRecommendedBuyCall,
  getShieldById,
  getWeaponById,
  simulatePlayerRoundStep,
} from '../../data/valorantEconomyData';

type PlannerMode = 'solo' | 'team';

interface SoloRoundLogEntry {
  roundNumber: number;
  label: string;
  agentName: string;
  buyLabel: string;
  outcomeLabel: string;
  result: RoundSimulationStepResult;
}

interface TeamPlayerState {
  slotLabel: string;
  agentId: string;
  credits: number;
  lossStreak: number;
  selection: PlayerBuySelection;
  kills: number;
  survivorException: boolean;
}

interface TeamRoundLogEntry {
  roundNumber: number;
  outcomeLabel: string;
  avgCreditsBefore: number;
  avgCreditsAfter: number;
  teamBuyCall: BuyTypeCall;
  playerSummaries: string[];
}

const WEAPON_CATEGORY_ORDER: WeaponCategory[] = [
  'Sidearms',
  'SMGs',
  'Shotguns',
  'Rifles',
  'Snipers',
  'Machine Guns',
];

const INITIAL_SOLO_BUY: PlayerBuySelection = {
  weaponId: 'ghost',
  shieldId: 'none',
  abilityCharges: [0, 0, 0],
};

function createInitialTeam(): TeamPlayerState[] {
  const defaultAgents = ['jett', 'sova', 'omen', 'killjoy', 'skye'];
  return defaultAgents.map((agentId, idx) => ({
    slotLabel: `Player ${idx + 1}`,
    agentId,
    credits: VALORANT_ROUND_ECONOMY_RULES.startOfHalfCredits,
    lossStreak: 0,
    selection: {
      weaponId: 'classic',
      shieldId: 'none',
      abilityCharges: [0, 0, 0],
    },
    kills: 0,
    survivorException: false,
  }));
}

export default function ValorantEconomyPlanner() {
  const [mode, setMode] = useState<PlannerMode>('solo');
  const [overtimeMode, setOvertimeMode] = useState<boolean>(false);

  // Solo simulator state
  const [agentId, setAgentId] = useState<string>('sova');
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [credits, setCredits] = useState<number>(800);
  const [lossStreak, setLossStreak] = useState<number>(0);
  const [buySelection, setBuySelection] = useState<PlayerBuySelection>(INITIAL_SOLO_BUY);
  const [wonRound, setWonRound] = useState<boolean>(true);
  const [kills, setKills] = useState<number>(1);
  const [teamPlantedSpike, setTeamPlantedSpike] = useState<boolean>(false);
  const [survivorException, setSurvivorException] = useState<boolean>(false);
  const [soloLog, setSoloLog] = useState<SoloRoundLogEntry[]>([]);

  // 5-player team mode state
  const [teamPlayers, setTeamPlayers] = useState<TeamPlayerState[]>(() => createInitialTeam());
  const [teamRoundNumber, setTeamRoundNumber] = useState<number>(1);
  const [teamWonRound, setTeamWonRound] = useState<boolean>(true);
  const [teamPlanted, setTeamPlanted] = useState<boolean>(false);
  const [teamLog, setTeamLog] = useState<TeamRoundLogEntry[]>([]);

  const [copied, setCopied] = useState<boolean>(false);

  const selectedAgent = useMemo(() => getAgentKitById(agentId), [agentId]);
  const selectedWeapon = useMemo(
    () => getWeaponById(buySelection.weaponId),
    [buySelection.weaponId]
  );
  const selectedShield = useMemo(
    () => getShieldById(buySelection.shieldId),
    [buySelection.shieldId]
  );

  const soloBuyCost = useMemo(
    () => calculatePlayerBuyCost(selectedAgent, buySelection),
    [selectedAgent, buySelection]
  );

  const soloBuyGuidance = useMemo(
    () => getRecommendedBuyCall(credits, selectedAgent),
    [credits, selectedAgent]
  );

  const soloPreview = useMemo(
    () =>
      simulatePlayerRoundStep(credits, soloBuyCost, lossStreak, {
        won: wonRound,
        kills,
        teamPlantedSpike,
        survivorException: wonRound ? false : survivorException,
      }),
    [credits, soloBuyCost, lossStreak, wonRound, kills, teamPlantedSpike, survivorException]
  );

  const soloBudgetExceeded = soloBuyCost > credits;

  // Handlers for Solo Mode
  const handleSelectAgent = (nextId: string) => {
    setAgentId(nextId);
    setBuySelection((prev) => ({ ...prev, abilityCharges: [0, 0, 0] }));
  };

  const handleSetAbilityCharge = (slotIndex: number, nextCount: number) => {
    const maxAllowed = selectedAgent.slots[slotIndex]?.maxCharges ?? 0;
    const clamped = Math.max(0, Math.min(maxAllowed, nextCount));
    setBuySelection((prev) => {
      const next: [number, number, number] = [...prev.abilityCharges] as [
        number,
        number,
        number,
      ];
      next[slotIndex] = clamped;
      return { ...prev, abilityCharges: next };
    });
  };

  const handleBuyFullUtility = () => {
    setBuySelection((prev) => ({
      ...prev,
      abilityCharges: [
        selectedAgent.slots[0]?.maxCharges ?? 0,
        selectedAgent.slots[1]?.maxCharges ?? 0,
        selectedAgent.slots[2]?.maxCharges ?? 0,
      ],
    }));
  };

  const handleCommitSoloRound = () => {
    if (soloBudgetExceeded) return;
    const utilLabel =
      soloBuyCost - selectedWeapon.price - selectedShield.price > 0
        ? ` + ${soloBuyCost - selectedWeapon.price - selectedShield.price} util`
        : '';
    const buyLabel = `${selectedWeapon.name}${
      selectedShield.price > 0 ? ` + ${selectedShield.name}` : ''
    }${utilLabel} (${soloBuyCost.toLocaleString()})`;

    const outcomeParts = [
      wonRound ? 'Win (+3,000)' : survivorException ? 'Loss · Survivor (+1,000)' : 'Loss',
    ];
    if (kills > 0) outcomeParts.push(`${kills}K (+${kills * 200})`);
    if (teamPlantedSpike) outcomeParts.push('Plant (+300)');

    setSoloLog((prev) => [
      ...prev,
      {
        roundNumber,
        label: overtimeMode ? `OT R${roundNumber}` : `R${roundNumber}`,
        agentName: selectedAgent.name,
        buyLabel,
        outcomeLabel: outcomeParts.join(' · '),
        result: soloPreview,
      },
    ]);

    setRoundNumber((r) => r + 1);
    setCredits(
      overtimeMode
        ? VALORANT_ROUND_ECONOMY_RULES.overtimeRoundCredits
        : soloPreview.nextCredits
    );
    setLossStreak(overtimeMode ? 0 : soloPreview.nextLossStreak);
    setBuySelection({ weaponId: 'classic', shieldId: 'none', abilityCharges: [0, 0, 0] });
    setSurvivorException(false);
  };

  const handleSideSwapReset = () => {
    setOvertimeMode(false);
    setCredits(VALORANT_ROUND_ECONOMY_RULES.sideSwapResetCredits);
    setLossStreak(0);
    setBuySelection({ weaponId: 'classic', shieldId: 'none', abilityCharges: [0, 0, 0] });
    setTeamPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        credits: VALORANT_ROUND_ECONOMY_RULES.sideSwapResetCredits,
        lossStreak: 0,
        selection: { weaponId: 'classic', shieldId: 'none', abilityCharges: [0, 0, 0] },
        kills: 0,
        survivorException: false,
      }))
    );
  };

  const handleToggleOvertime = (enabled: boolean) => {
    setOvertimeMode(enabled);
    if (enabled) {
      setCredits(VALORANT_ROUND_ECONOMY_RULES.overtimeRoundCredits);
      setLossStreak(0);
      setTeamPlayers((prev) =>
        prev.map((p) => ({
          ...p,
          credits: VALORANT_ROUND_ECONOMY_RULES.overtimeRoundCredits,
          lossStreak: 0,
        }))
      );
    }
  };

  const handleApplySoloQuickExample = (type: 'pistol' | 'loss3' | 'cap') => {
    setOvertimeMode(false);
    setSoloLog([]);
    setRoundNumber(1);
    if (type === 'pistol') {
      setCredits(800);
      setLossStreak(0);
      setBuySelection({ weaponId: 'ghost', shieldId: 'none', abilityCharges: [0, 0, 0] });
      setWonRound(true);
      setKills(1);
      setTeamPlantedSpike(false);
      setSurvivorException(false);
    } else if (type === 'loss3') {
      setCredits(800);
      setLossStreak(0);
      setBuySelection({ weaponId: 'classic', shieldId: 'none', abilityCharges: [0, 0, 0] });
      setWonRound(false);
      setKills(0);
      setTeamPlantedSpike(false);
      setSurvivorException(false);
    } else {
      setCredits(8500);
      setLossStreak(0);
      setBuySelection({ weaponId: 'classic', shieldId: 'none', abilityCharges: [0, 0, 0] });
      setWonRound(true);
      setKills(2);
      setTeamPlantedSpike(true);
      setSurvivorException(false);
    }
  };

  const handleResetAll = () => {
    setOvertimeMode(false);
    setAgentId('sova');
    setRoundNumber(1);
    setCredits(VALORANT_ROUND_ECONOMY_RULES.startOfHalfCredits);
    setLossStreak(0);
    setBuySelection(INITIAL_SOLO_BUY);
    setWonRound(true);
    setKills(1);
    setTeamPlantedSpike(false);
    setSurvivorException(false);
    setSoloLog([]);
    setTeamPlayers(createInitialTeam());
    setTeamRoundNumber(1);
    setTeamWonRound(true);
    setTeamPlanted(false);
    setTeamLog([]);
  };

  // Team Mode Computed Summaries
  const teamAnalysis = useMemo(() => {
    const perPlayer = teamPlayers.map((p) => {
      const kit = getAgentKitById(p.agentId);
      const buyCost = calculatePlayerBuyCost(kit, p.selection);
      const guidance = getRecommendedBuyCall(p.credits, kit);
      const step = simulatePlayerRoundStep(p.credits, buyCost, p.lossStreak, {
        won: teamWonRound,
        kills: p.kills,
        teamPlantedSpike: teamPlanted,
        survivorException: teamWonRound ? false : p.survivorException,
      });
      return { player: p, kit, buyCost, guidance, step };
    });

    const avgCredits =
      perPlayer.reduce((s, item) => s + item.player.credits, 0) / perPlayer.length;
    const avgNextCredits =
      perPlayer.reduce((s, item) => s + item.step.nextCredits, 0) / perPlayer.length;
    const fullBuyReadyCount = perPlayer.filter(
      (item) => item.guidance.call === 'Full Buy'
    ).length;
    const forceReadyCount = perPlayer.filter(
      (item) => item.guidance.call !== 'Eco'
    ).length;

    const teamCall: BuyTypeCall =
      fullBuyReadyCount >= 4
        ? 'Full Buy'
        : forceReadyCount >= 3 || avgCredits >= 2200
        ? 'Force'
        : 'Eco';

    return {
      perPlayer,
      avgCredits,
      avgNextCredits,
      fullBuyReadyCount,
      teamCall,
    };
  }, [teamPlayers, teamWonRound, teamPlanted]);

  const handleUpdateTeamPlayer = (
    idx: number,
    patch: Partial<TeamPlayerState>
  ) => {
    setTeamPlayers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, ...patch } : p))
    );
  };

  const handleCommitTeamRound = () => {
    const hasOverBudget = teamAnalysis.perPlayer.some(
      (item) => item.buyCost > item.player.credits
    );
    if (hasOverBudget) return;

    setTeamLog((prev) => [
      ...prev,
      {
        roundNumber: teamRoundNumber,
        outcomeLabel: `${teamWonRound ? 'Win' : 'Loss'}${teamPlanted ? ' + Plant' : ''}`,
        avgCreditsBefore: Math.round(teamAnalysis.avgCredits),
        avgCreditsAfter: Math.round(teamAnalysis.avgNextCredits),
        teamBuyCall: teamAnalysis.teamCall,
        playerSummaries: teamAnalysis.perPlayer.map(
          (item) => `${item.kit.name}: ${item.player.credits} → ${item.step.nextCredits}`
        ),
      },
    ]);

    setTeamRoundNumber((r) => r + 1);
    setTeamPlayers((prev) =>
      prev.map((p, i) => {
        const nextStep = teamAnalysis.perPlayer[i].step;
        return {
          ...p,
          credits: overtimeMode
            ? VALORANT_ROUND_ECONOMY_RULES.overtimeRoundCredits
            : nextStep.nextCredits,
          lossStreak: overtimeMode ? 0 : nextStep.nextLossStreak,
          selection: { weaponId: 'classic', shieldId: 'none', abilityCharges: [0, 0, 0] },
          kills: 0,
          survivorException: false,
        };
      })
    );
  };

  const handleCopy = async () => {
    const text =
      mode === 'solo'
        ? [
            `Valorant Economy Simulator (${VALORANT_ECONOMY_PATCH_LABEL}) — ${selectedAgent.name}`,
            `Round ${roundNumber} Start: ${credits.toLocaleString()} | Buy: ${soloBuyCost.toLocaleString()} | Guidance: ${soloBuyGuidance.call} (Full Buy: ${soloBuyGuidance.fullBuyCost.toLocaleString()})`,
            `Projected Next Round: ${
              overtimeMode ? '5,000 (OT Reset)' : soloPreview.nextCredits.toLocaleString()
            } credits (+${soloPreview.totalIncome.toLocaleString()} income)`,
          ].join('\n')
        : [
            `Valorant 5-Player Economy (${VALORANT_ECONOMY_PATCH_LABEL}) — Round ${teamRoundNumber}`,
            `Team Avg Credits: ${Math.round(teamAnalysis.avgCredits).toLocaleString()} | Team Guidance: ${teamAnalysis.teamCall} (${teamAnalysis.fullBuyReadyCount}/5 Full Buy)`,
            `Next Round Avg: ${Math.round(teamAnalysis.avgNextCredits).toLocaleString()}`,
          ].join('\n');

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
            <Coins className="w-4 h-4 shrink-0" />
            <span>
              Unrated / Competitive Economy · Prices Only · {VALORANT_ECONOMY_PATCH_LABEL}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant Economy &amp; Buy Planner — Round Simulator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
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
                <span>Copy Summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Match</span>
          </button>
        </div>
      </div>

      {/* Top Mode & Match Phase Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] w-fit">
          <button
            type="button"
            onClick={() => setMode('solo')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              mode === 'solo'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            <span>Single Player Round Simulator</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('team')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              mode === 'team'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>5-Player Team Mode</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSideSwapReset}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            Side Swap (Reset 800 &amp; Streak)
          </button>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer">
            <input
              type="checkbox"
              checked={overtimeMode}
              onChange={(e) => handleToggleOvertime(e.target.checked)}
              className="rounded accent-[var(--primary)] cursor-pointer"
            />
            <span>Overtime Mode (5,000/round)</span>
          </label>
        </div>
      </div>

      {mode === 'solo' ? (
        <div className="space-y-6">
          {/* Quick Worked Scenarios */}
          <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
            <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Quick Scenario Starters</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleApplySoloQuickExample('pistol')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer"
              >
                Pistol Script (800 Ghost + Win + 1K → 3,500)
              </button>
              <button
                type="button"
                onClick={() => handleApplySoloQuickExample('loss3')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer"
              >
                Pure Loss Streak Start (800 → 2,700 → 5,100 → 8,000)
              </button>
              <button
                type="button"
                onClick={() => handleApplySoloQuickExample('cap')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer"
              >
                9,000 Cap Test (8,500 + Win/2K/Plant)
              </button>
            </div>
          </div>

          {/* Setup Row: Agent, Starting Credits, Loss Streak & Buy Guidance */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3 lg:col-span-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="val-econ-agent"
                    className="block text-xs font-semibold text-[var(--text)] mb-1"
                  >
                    Agent (§8 Utility Kit)
                  </label>
                  <select
                    id="val-econ-agent"
                    value={agentId}
                    onChange={(e) => handleSelectAgent(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  >
                    {VALORANT_PATCH_13_11_ABILITIES_CONFIG.agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.role} · {a.fullUtilityTotal} util)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="val-econ-credits"
                    className="block text-xs font-semibold text-[var(--text)] mb-1"
                  >
                    Round {roundNumber} Starting Credits
                  </label>
                  <input
                    id="val-econ-credits"
                    type="number"
                    min={0}
                    max={9000}
                    step={50}
                    value={credits}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      setCredits(
                        Number.isFinite(v) ? Math.max(0, Math.min(9000, v)) : 0
                      );
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="val-econ-streak"
                    className="block text-xs font-semibold text-[var(--text)] mb-1"
                  >
                    Prior Consecutive Losses
                  </label>
                  <select
                    id="val-econ-streak"
                    value={lossStreak}
                    onChange={(e) => setLossStreak(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  >
                    <option value={0}>0 (Win / Fresh Half)</option>
                    <option value={1}>1 Consecutive Loss (Next loss +2,400)</option>
                    <option value={2}>2 Consecutive Losses (Next loss +2,900)</option>
                    <option value={3}>3+ Consecutive Losses (Max +2,900)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Tool Buy-Type Guidance Card */}
            <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary-light)]">
                  Tool Guidance (Not a Game Rule)
                </span>
                <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  Full Buy: {soloBuyGuidance.fullBuyCost.toLocaleString()}
                </span>
              </div>
              <div className="text-2xl font-black text-[var(--text)]">
                {soloBuyGuidance.call}
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                {soloBuyGuidance.note}
              </p>
            </div>
          </div>

          {/* Per-Round Buy Menu & Outcome Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Buy Picker */}
            <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text)]">
                  1. Select Round {roundNumber} Buy ({VALORANT_ECONOMY_PATCH_LABEL})
                </h3>
                <span
                  className={`text-xs font-mono font-bold tabular-nums ${
                    soloBudgetExceeded ? 'text-rose-400' : 'text-[var(--accent)]'
                  }`}
                >
                  Buy Total: {soloBuyCost.toLocaleString()} cr
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="val-econ-weapon"
                    className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
                  >
                    Weapon (§7 Prices Only)
                  </label>
                  <select
                    id="val-econ-weapon"
                    value={buySelection.weaponId}
                    onChange={(e) =>
                      setBuySelection((prev) => ({ ...prev, weaponId: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  >
                    {WEAPON_CATEGORY_ORDER.map((cat) => (
                      <optgroup key={cat} label={cat}>
                        {VALORANT_PATCH_13_11_EQUIPMENT_PRICES.weapons
                          .filter((w) => w.category === cat)
                          .map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name} ({w.price === 0 ? 'Free' : `${w.price.toLocaleString()} cr`})
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="val-econ-shield"
                    className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
                  >
                    Shield (§7)
                  </label>
                  <select
                    id="val-econ-shield"
                    value={buySelection.shieldId}
                    onChange={(e) =>
                      setBuySelection((prev) => ({
                        ...prev,
                        shieldId: e.target.value as ValorantShieldPriceItem['id'],
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  >
                    {VALORANT_PATCH_13_11_EQUIPMENT_PRICES.shields.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.price === 0 ? '0 cr' : `${s.price.toLocaleString()} cr`})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Agent Utility Charges */}
              <div className="space-y-2 pt-2 border-t border-[var(--border)]/60">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    {selectedAgent.name} Abilities (§8 · Full Utility:{' '}
                    {selectedAgent.fullUtilityTotal.toLocaleString()})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleBuyFullUtility}
                      className="px-2 py-0.5 rounded bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--accent)] cursor-pointer"
                    >
                      Buy Full Util
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBuySelection((prev) => ({ ...prev, abilityCharges: [0, 0, 0] }))
                      }
                      className="px-2 py-0.5 rounded bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] text-[var(--muted)] cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {selectedAgent.slots.map((slot, idx) => {
                    const count = buySelection.abilityCharges[idx] ?? 0;
                    const subtotal = count * slot.costPerCharge;
                    return (
                      <div
                        key={slot.slot}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[var(--text)]">{slot.name}</div>
                          <div className="text-[11px] text-[var(--muted)] tabular-nums">
                            {slot.costPerCharge === 0
                              ? 'Free Signature'
                              : `${slot.costPerCharge} cr × max ${slot.maxCharges}`}
                            {slot.note ? ` · ${slot.note}` : ''}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[11px] text-[var(--text-soft)] tabular-nums">
                            {subtotal > 0 ? `${subtotal} cr` : '0 cr'}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleSetAbilityCharge(idx, count - 1)}
                              className="w-6 h-6 rounded bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-6 text-center font-mono font-bold text-[var(--text)] tabular-nums">
                              {count}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSetAbilityCharge(idx, count + 1)}
                              className="w-6 h-6 rounded bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {soloBudgetExceeded && (
                <div className="p-2.5 rounded-lg bg-rose-950/35 border border-rose-500/40 text-xs text-rose-300 font-semibold">
                  Buy cost ({soloBuyCost.toLocaleString()} cr) exceeds your{' '}
                  {credits.toLocaleString()} starting credits. Lower weapon/shield/utility to
                  commit this round.
                </div>
              )}
            </div>

            {/* Outcome & Next Round Calculator */}
            <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[var(--text)]">
                  2. Enter Round {roundNumber} Result &amp; Project Next Round
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setWonRound(true);
                      setSurvivorException(false);
                    }}
                    className={`py-2.5 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      wonRound
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
                    }`}
                  >
                    Round Win (+3,000 cr)
                  </button>
                  <button
                    type="button"
                    onClick={() => setWonRound(false)}
                    className={`py-2.5 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      !wonRound
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
                    }`}
                  >
                    Round Loss ({soloPreview.roundBaseIncome.toLocaleString()} cr)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="val-econ-kills"
                      className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
                    >
                      Kills in Round (0–5 · +200 each)
                    </label>
                    <select
                      id="val-econ-kills"
                      value={kills}
                      onChange={(e) => setKills(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                    >
                      {[0, 1, 2, 3, 4, 5].map((k) => (
                        <option key={k} value={k}>
                          {k} Kills (+{k * 200} cr)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col justify-end gap-2">
                    <label className="inline-flex items-center gap-2 text-xs text-[var(--text)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={teamPlantedSpike}
                        onChange={(e) => setTeamPlantedSpike(e.target.checked)}
                        className="rounded accent-[var(--primary)] cursor-pointer"
                      />
                      <span>Spike Planted by Your Team (+300 cr)</span>
                    </label>
                    {!wonRound && (
                      <label className="inline-flex items-center gap-2 text-xs text-[var(--text)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={survivorException}
                          onChange={(e) => setSurvivorException(e.target.checked)}
                          className="rounded accent-[var(--primary)] cursor-pointer"
                        />
                        <span>Survivor Exception (+1,000 only · replaces loss bonus)</span>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {/* Next Round Breakdown */}
              <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[var(--text-soft)] tabular-nums">
                  <span>Credits Left After Buy:</span>
                  <span className="font-mono font-bold text-[var(--text)]">
                    {soloPreview.remainingAfterBuy.toLocaleString()} cr
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[var(--text-soft)] tabular-nums">
                  <span>Round Income (Base + Kills + Plant):</span>
                  <span className="font-mono font-bold text-emerald-400">
                    +{soloPreview.totalIncome.toLocaleString()} cr
                  </span>
                </div>
                <div className="pt-2 border-t border-[var(--border)]/60 flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--accent)]">
                    {overtimeMode
                      ? `Next OT Round Credits (OT Reset):`
                      : `Round ${roundNumber + 1} Starting Credits:`}
                  </span>
                  <span className="text-2xl font-black font-mono text-[var(--text)] tabular-nums">
                    {overtimeMode ? '5,000' : soloPreview.nextCredits.toLocaleString()} cr
                  </span>
                </div>
                {soloPreview.wasCapped && !overtimeMode && (
                  <div className="text-[11px] font-mono text-amber-300">
                    Uncapped sum ({soloPreview.uncappedNextCredits.toLocaleString()}) clamped to
                    9,000 credit cap.
                  </div>
                )}

                <button
                  type="button"
                  disabled={soloBudgetExceeded}
                  onClick={handleCommitSoloRound}
                  className="w-full py-2.5 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Commit Round {roundNumber} &amp; Advance to Round {roundNumber + 1}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Round-by-Round Match Log */}
          {soloLog.length > 0 && (
            <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Simulated Round-by-Round Economy Ledger
                </h3>
                <button
                  type="button"
                  onClick={() => setSoloLog([])}
                  className="text-xs text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  Clear Log
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                      <th className="py-2 pr-3 font-semibold">Round</th>
                      <th className="py-2 px-3 font-semibold">Buy</th>
                      <th className="py-2 px-3 font-semibold">Outcome</th>
                      <th className="py-2 px-3 font-semibold text-right">Start → Next</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]/60">
                    {soloLog.map((entry) => (
                      <tr key={entry.roundNumber}>
                        <td className="py-2 pr-3 font-mono font-bold text-[var(--text)]">
                          {entry.label} ({entry.agentName})
                        </td>
                        <td className="py-2 px-3 text-[var(--text-soft)]">{entry.buyLabel}</td>
                        <td className="py-2 px-3 text-[var(--text-soft)]">
                          {entry.outcomeLabel}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                          {entry.result.startingCredits.toLocaleString()} →{' '}
                          {entry.result.nextCredits.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* 5-Player Team Mode */
        <div className="space-y-5">
          {/* Team Overview KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
              <div className="text-xs font-semibold text-[var(--primary-light)]">
                Team Buy Guidance (Round {teamRoundNumber})
              </div>
              <div className="text-2xl font-black text-[var(--text)]">
                {teamAnalysis.teamCall}
              </div>
              <div className="text-xs text-[var(--muted)] tabular-nums">
                {teamAnalysis.fullBuyReadyCount}/5 players can full buy
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
              <div className="text-xs font-semibold text-[var(--accent)]">
                Team Avg Credits (Current)
              </div>
              <div className="text-2xl font-black font-mono text-[var(--text)] tabular-nums">
                {Math.round(teamAnalysis.avgCredits).toLocaleString()} cr
              </div>
              <div className="text-xs text-[var(--muted)]">Across 5 roster slots</div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
              <div className="text-xs font-semibold text-[var(--text-soft)]">
                Projected Avg Next Round
              </div>
              <div className="text-2xl font-black font-mono text-emerald-400 tabular-nums">
                {overtimeMode
                  ? '5,000 cr (OT)'
                  : `${Math.round(teamAnalysis.avgNextCredits).toLocaleString()} cr`}
              </div>
              <div className="text-xs text-[var(--muted)]">
                Based on shared result + individual buys &amp; kills
              </div>
            </div>
          </div>

          {/* 5 Player Cards Table */}
          <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-[var(--text)]">
                5-Player Roster &amp; Per-Player Round Buys ({VALORANT_ECONOMY_PATCH_LABEL})
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTeamWonRound(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    teamWonRound
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  Team Win
                </button>
                <button
                  type="button"
                  onClick={() => setTeamWonRound(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    !teamWonRound
                      ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  Team Loss
                </button>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={teamPlanted}
                    onChange={(e) => setTeamPlanted(e.target.checked)}
                    className="rounded accent-[var(--primary)] cursor-pointer"
                  />
                  <span>Spike Planted (+300)</span>
                </label>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                    <th className="py-2 pr-2 font-semibold">Agent</th>
                    <th className="py-2 px-2 font-semibold">Credits</th>
                    <th className="py-2 px-2 font-semibold">Weapon</th>
                    <th className="py-2 px-2 font-semibold">Shield</th>
                    <th className="py-2 px-2 font-semibold">Full Util?</th>
                    <th className="py-2 px-2 font-semibold">Kills / Surv</th>
                    <th className="py-2 px-2 font-semibold text-right">Call / Full</th>
                    <th className="py-2 pl-2 font-semibold text-right">Next</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60">
                  {teamAnalysis.perPlayer.map((item, idx) => {
                    const p = item.player;
                    const kit = item.kit;
                    const utilSpent =
                      item.buyCost -
                      getWeaponById(p.selection.weaponId).price -
                      getShieldById(p.selection.shieldId).price;
                    const isFullUtil = utilSpent === kit.fullUtilityTotal;

                    return (
                      <tr key={p.slotLabel}>
                        <td className="py-2 pr-2">
                          <select
                            aria-label={`${p.slotLabel} agent`}
                            value={p.agentId}
                            onChange={(e) =>
                              handleUpdateTeamPlayer(idx, {
                                agentId: e.target.value,
                                selection: { ...p.selection, abilityCharges: [0, 0, 0] },
                              })
                            }
                            className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)]"
                          >
                            {VALORANT_PATCH_13_11_ABILITIES_CONFIG.agents.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-2 px-2">
                          <input
                            type="number"
                            min={0}
                            max={9000}
                            step={50}
                            aria-label={`${p.slotLabel} credits`}
                            value={p.credits}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              handleUpdateTeamPlayer(idx, {
                                credits: Number.isFinite(v)
                                  ? Math.max(0, Math.min(9000, v))
                                  : 0,
                              });
                            }}
                            className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono font-bold text-[var(--text)] tabular-nums"
                          />
                        </td>

                        <td className="py-2 px-2">
                          <select
                            aria-label={`${p.slotLabel} weapon`}
                            value={p.selection.weaponId}
                            onChange={(e) =>
                              handleUpdateTeamPlayer(idx, {
                                selection: { ...p.selection, weaponId: e.target.value },
                              })
                            }
                            className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)]"
                          >
                            {VALORANT_PATCH_13_11_EQUIPMENT_PRICES.weapons.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name} ({w.price})
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-2 px-2">
                          <select
                            aria-label={`${p.slotLabel} shield`}
                            value={p.selection.shieldId}
                            onChange={(e) =>
                              handleUpdateTeamPlayer(idx, {
                                selection: {
                                  ...p.selection,
                                  shieldId: e.target.value as ValorantShieldPriceItem['id'],
                                },
                              })
                            }
                            className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)]"
                          >
                            {VALORANT_PATCH_13_11_EQUIPMENT_PRICES.shields.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} ({s.price})
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-2 px-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateTeamPlayer(idx, {
                                selection: {
                                  ...p.selection,
                                  abilityCharges: isFullUtil
                                    ? [0, 0, 0]
                                    : [
                                        kit.slots[0]?.maxCharges ?? 0,
                                        kit.slots[1]?.maxCharges ?? 0,
                                        kit.slots[2]?.maxCharges ?? 0,
                                      ],
                                },
                              })
                            }
                            className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                              isFullUtil
                                ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)]'
                                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
                            }`}
                          >
                            {isFullUtil
                              ? `Full (${kit.fullUtilityTotal})`
                              : `0 (${kit.fullUtilityTotal} max)`}
                          </button>
                        </td>

                        <td className="py-2 px-2">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={5}
                              aria-label={`${p.slotLabel} kills`}
                              value={p.kills}
                              onChange={(e) =>
                                handleUpdateTeamPlayer(idx, {
                                  kills: Math.max(
                                    0,
                                    Math.min(5, parseInt(e.target.value, 10) || 0)
                                  ),
                                })
                              }
                              className="w-12 px-1.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-center text-[var(--text)]"
                            />
                            {!teamWonRound && (
                              <label className="text-[11px] text-[var(--muted)] inline-flex items-center gap-1 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={p.survivorException}
                                  onChange={(e) =>
                                    handleUpdateTeamPlayer(idx, {
                                      survivorException: e.target.checked,
                                    })
                                  }
                                />
                                <span>Surv</span>
                              </label>
                            )}
                          </div>
                        </td>

                        <td className="py-2 px-2 text-right font-mono tabular-nums">
                          <span className="text-[var(--text)] font-bold">
                            {item.guidance.call}
                          </span>
                          <span className="text-[var(--muted)] block text-[10px]">
                            Full {item.guidance.fullBuyCost}
                          </span>
                        </td>

                        <td className="py-2 pl-2 text-right font-mono font-bold tabular-nums">
                          <span
                            className={
                              item.buyCost > p.credits ? 'text-rose-400' : 'text-[var(--accent)]'
                            }
                          >
                            {item.buyCost > p.credits
                              ? `Over (${item.buyCost})`
                              : overtimeMode
                              ? '5,000'
                              : item.step.nextCredits.toLocaleString()}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCommitTeamRound}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <span>Simulate Team Round {teamRoundNumber}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {teamLog.length > 0 && (
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                Team Round History
              </h4>
              <div className="space-y-1.5 text-xs">
                {teamLog.map((entry) => (
                  <div
                    key={entry.roundNumber}
                    className="p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="font-semibold text-[var(--text)]">
                      R{entry.roundNumber} · {entry.outcomeLabel} · Call: {entry.teamBuyCall}
                    </div>
                    <div className="font-mono text-[var(--accent)] tabular-nums">
                      Team Avg {entry.avgCreditsBefore.toLocaleString()} →{' '}
                      {entry.avgCreditsAfter.toLocaleString()} cr
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Verified Reference Tables (§6, §7, §8 — All labelled patch 13.11 Dec 2026) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* §6 Rules */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">Round Credit Rules (§6)</h3>
            <p className="text-[11px] font-mono text-[var(--accent)]">
              {VALORANT_ECONOMY_PATCH_LABEL}
            </p>
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--text-soft)] leading-relaxed">
            <li>• Start of each half / side swap: 800 credits (clears streak).</li>
            <li>• Credit cap: 9,000 maximum.</li>
            <li>• Round win: +3,000 credits (resets loss streak).</li>
            <li>• Loss streak: +1,900 / +2,400 / +2,900 (1st / 2nd / 3rd+ loss).</li>
            <li>• Kill bonus: +200 credits; Team Spike plant: +300 to every attacker.</li>
            <li>
              • Survivor exception: +1,000 only (no loss bonus) if surviving a lost round
              without planting, or defender surviving detonation (loss streak still advances).
            </li>
            <li>• Overtime: credits reset to 5,000 at start of every OT round.</li>
            <li>• Buy phase: 30s standard (45s first round of half and OT rounds).</li>
          </ul>
        </div>

        {/* §7 Prices Only */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[var(--accent)]" />
              <span>Weapon &amp; Shield Prices (§7)</span>
            </h3>
            <p className="text-[11px] font-mono text-[var(--accent)]">
              {VALORANT_PATCH_13_11_EQUIPMENT_PRICES.patchLabel} · Prices Only
            </p>
          </div>
          <div className="overflow-x-auto max-h-72 overflow-y-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="py-1.5 pr-2 font-semibold">Item</th>
                  <th className="py-1.5 px-2 font-semibold">Category</th>
                  <th className="py-1.5 pl-2 font-semibold text-right">Credits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/50">
                {VALORANT_PATCH_13_11_EQUIPMENT_PRICES.weapons.map((w) => (
                  <tr key={w.id}>
                    <td className="py-1.5 pr-2 font-medium text-[var(--text)]">{w.name}</td>
                    <td className="py-1.5 px-2 text-[var(--muted)]">{w.category}</td>
                    <td className="py-1.5 pl-2 text-right font-mono text-[var(--text)] tabular-nums">
                      {w.price === 0 ? 'Free' : w.price.toLocaleString()}
                    </td>
                  </tr>
                ))}
                {VALORANT_PATCH_13_11_EQUIPMENT_PRICES.shields.map((s) => (
                  <tr key={s.id} className="bg-[var(--surface)]/40">
                    <td className="py-1.5 pr-2 font-semibold text-[var(--text)]">{s.name}</td>
                    <td className="py-1.5 px-2 text-[11px] text-[var(--muted)]">{s.poolNote}</td>
                    <td className="py-1.5 pl-2 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                      {s.price === 0 ? '0' : s.price.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* §8 Selected Agent Utility Table */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              {selectedAgent.name} Ability Kit (§8)
            </h3>
            <p className="text-[11px] font-mono text-[var(--accent)]">
              {VALORANT_PATCH_13_11_ABILITIES_CONFIG.patchLabel} · Full Util:{' '}
              {selectedAgent.fullUtilityTotal.toLocaleString()} cr
            </p>
          </div>
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="py-1.5 pr-2 font-semibold">Ability</th>
                  <th className="py-1.5 px-2 font-semibold text-right">Charges</th>
                  <th className="py-1.5 pl-2 font-semibold text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/50">
                {selectedAgent.slots.map((slot) => (
                  <tr key={slot.slot}>
                    <td className="py-2 pr-2 font-medium text-[var(--text)]">{slot.name}</td>
                    <td className="py-2 px-2 text-right font-mono text-[var(--muted)] tabular-nums">
                      ×{slot.maxCharges}
                    </td>
                    <td className="py-2 pl-2 text-right font-mono text-[var(--text)] tabular-nums">
                      {slot.costPerCharge === 0 ? 'Free' : `${slot.costPerCharge} ea`}
                    </td>
                  </tr>
                ))}
                <tr className="border-t border-[var(--border)] font-bold">
                  <td className="py-2 pr-2 text-[var(--text)]" colSpan={2}>
                    Full Buy Total (Rifle 2,900 + Heavy 1,000 + Util)
                  </td>
                  <td className="py-2 pl-2 text-right font-mono text-[var(--accent)] tabular-nums">
                    {getFullBuyCostForAgent(selectedAgent).toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[var(--muted)] flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent)]" />
            <span>
              All weapon, shield, and agent ability prices use {VALORANT_ECONOMY_PATCH_LABEL}
              — strictly equipment prices only (no weapon damage or falloff stats).
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
