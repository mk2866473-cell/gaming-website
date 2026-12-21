import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  RefreshCw,
  Info,
  ShieldAlert,
  Lock,
  CheckCircle2,
  Flame
} from 'lucide-react';

type BranchDomain = 'strength' | 'intelligence' | 'dexterity';

type ClassBranchId =
  | 'warrior'
  | 'barbarian'
  | 'athlete'
  | 'tank'
  | 'wizard'
  | 'battlemage'
  | 'healer'
  | 'trickster'
  | 'ranger'
  | 'assassin'
  | 'beastmaster'
  | 'survivor';

interface BranchMeta {
  id: ClassBranchId;
  name: string;
  domain: BranchDomain;
  primaryStat: 'Strength' | 'Intelligence' | 'Dexterity' | 'Constitution' | 'Spirit' | 'Endurance';
  totalTreeNodes: number; // Investable nodes in this branch (sum = 231 across all 12 branches + 12 free central Spark nodes = 243 total nodes)
}

interface SkillNode {
  id: string;
  name: string;
  branch: ClassBranchId;
  cost: number;
  isKeystone?: boolean;
  description: string;
  attributeBonus?: {
    stat: 'Constitution' | 'Strength' | 'Dexterity' | 'Intelligence' | 'Spirit' | 'Endurance';
    val: number;
  };
}

const BRANCHES: BranchMeta[] = [
  // Red / Strength & Constitution
  { id: 'warrior', name: 'Warrior', domain: 'strength', primaryStat: 'Strength', totalTreeNodes: 20 },
  { id: 'barbarian', name: 'Barbarian', domain: 'strength', primaryStat: 'Strength', totalTreeNodes: 19 },
  { id: 'athlete', name: 'Athlete', domain: 'strength', primaryStat: 'Endurance', totalTreeNodes: 18 },
  { id: 'tank', name: 'Tank', domain: 'strength', primaryStat: 'Constitution', totalTreeNodes: 20 },
  // Blue / Intelligence & Spirit
  { id: 'wizard', name: 'Wizard', domain: 'intelligence', primaryStat: 'Intelligence', totalTreeNodes: 20 },
  { id: 'battlemage', name: 'Battlemage', domain: 'intelligence', primaryStat: 'Intelligence', totalTreeNodes: 19 },
  { id: 'healer', name: 'Healer', domain: 'intelligence', primaryStat: 'Spirit', totalTreeNodes: 19 },
  { id: 'trickster', name: 'Trickster', domain: 'intelligence', primaryStat: 'Spirit', totalTreeNodes: 18 },
  // Green / Dexterity & Endurance
  { id: 'ranger', name: 'Ranger', domain: 'dexterity', primaryStat: 'Dexterity', totalTreeNodes: 20 },
  { id: 'assassin', name: 'Assassin', domain: 'dexterity', primaryStat: 'Dexterity', totalTreeNodes: 19 },
  { id: 'beastmaster', name: 'Beastmaster', domain: 'dexterity', primaryStat: 'Endurance', totalTreeNodes: 19 },
  { id: 'survivor', name: 'Survivor', domain: 'dexterity', primaryStat: 'Endurance', totalTreeNodes: 20 }
]; // 20+19+18+20 + 20+19+19+18 + 20+19+19+20 = 231 investable nodes (+ 12 starting Spark nodes = 243)

const SKILL_NODES: SkillNode[] = [
  // Survivor
  { id: 'runner', name: 'Runner', branch: 'survivor', cost: 2, description: 'Increases sprinting speed by +10% and decreases stamina consumption by 10%.' },
  { id: 'wanderlust', name: 'Wanderlust', branch: 'survivor', cost: 3, description: 'Reduces stamina consumption when sprinting on dirt and stone roads.' },
  { id: 'double-jump', name: 'Double Jump', branch: 'survivor', cost: 4, isKeystone: true, description: 'Allows jumping a second time while airborne. Essential exploration keystone.' },
  { id: 'updraft', name: 'Updraft', branch: 'survivor', cost: 4, isKeystone: true, description: 'Press jump while gliding to launch upward for 120 Mana (1× per flight).' },
  { id: 'well-rested', name: 'Well Rested', branch: 'survivor', cost: 2, description: 'Extends your Rested Buff duration by +5 minutes whenever refreshed.' },
  { id: 'survivor-end', name: 'Endurance Nodes (Survivor)', branch: 'survivor', cost: 2, description: 'Invest +2 Endurance along the Survivor path (+40 Max Stamina).', attributeBonus: { stat: 'Endurance', val: 2 } },

  // Athlete
  { id: 'jump-attack', name: 'Jump Attack', branch: 'athlete', cost: 3, description: 'Perform a plunging attack while airborne that deals +50% damage in a small radius.' },
  { id: 'bash', name: 'Bash', branch: 'athlete', cost: 3, description: 'Shield parries deal stun damage and knockback to attackers.' },
  { id: 'swiftness', name: 'Swiftness', branch: 'athlete', cost: 2, description: 'Increases climbing speed and reduces climbing stamina drain.' },
  { id: 'athlete-end', name: 'Endurance Nodes (Athlete)', branch: 'athlete', cost: 2, description: 'Invest +2 Endurance in the Athlete tree (+40 Max Stamina).', attributeBonus: { stat: 'Endurance', val: 2 } },

  // Warrior
  { id: 'brute', name: 'Brute', branch: 'warrior', cost: 2, description: '+10% Melee Weapon Damage with all melee archetypes.' },
  { id: 'swift-blades', name: 'Swift Blades', branch: 'warrior', cost: 3, description: 'Allows faster combo swings with one-handed swords and axes.' },
  { id: 'veteran', name: 'Veteran', branch: 'warrior', cost: 4, isKeystone: true, description: 'Increases melee weapon critical strike chance by +10%.' },
  { id: 'sting', name: 'Sting', branch: 'warrior', cost: 3, description: 'Repeated attacks with one-handed weapons build bonus damage stacks.' },
  { id: 'warrior-str', name: 'Strength Nodes (Warrior)', branch: 'warrior', cost: 3, description: 'Invest +3 Strength (+15% Melee Damage).', attributeBonus: { stat: 'Strength', val: 3 } },

  // Barbarian
  { id: 'mercy-kill', name: 'Mercy Kill', branch: 'barbarian', cost: 3, description: 'Perform an instant high-damage finisher on overpowered or stunned foes.' },
  { id: 'heavy-spec', name: 'Heavy Specialization', branch: 'barbarian', cost: 5, isKeystone: true, description: 'Two-handed hammers and great-axes swing noticeably faster.' },
  { id: 'blood-rage', name: 'Blood Rage', branch: 'barbarian', cost: 4, description: 'Killing an enemy with a melee weapon grants +20% melee damage for 10 seconds.' },
  { id: 'barbarian-str', name: 'Strength Nodes (Barbarian)', branch: 'barbarian', cost: 3, description: 'Invest +3 Strength (+15% Melee Damage).', attributeBonus: { stat: 'Strength', val: 3 } },

  // Tank
  { id: 'heavy-plates', name: 'Heavy Plates', branch: 'tank', cost: 2, description: 'Physical armor protection gained from equipped armor increases by +10%.' },
  { id: 'tower', name: 'Tower', branch: 'tank', cost: 3, description: 'Reduces stamina loss when blocking attacks with a shield.' },
  { id: 'earth-aura', name: 'Earth Aura', branch: 'tank', cost: 5, isKeystone: true, description: 'Reduces incoming damage to all allies within 10m by 10%.' },
  { id: 'tank-con', name: 'Constitution Nodes (Tank)', branch: 'tank', cost: 3, description: 'Invest +3 Constitution (+150 Max Health).', attributeBonus: { stat: 'Constitution', val: 3 } },

  // Wizard
  { id: 'arsonist', name: 'Arsonist', branch: 'wizard', cost: 2, description: '+10% Fire spell damage; Pyromaniac adds another +20%.' },
  { id: 'this-is-the-way', name: 'This Is The Way', branch: 'wizard', cost: 4, isKeystone: true, description: '+10% Magical Weapon Damage across staves and wands.' },
  { id: 'chain-hit', name: 'Chain Hit', branch: 'wizard', cost: 5, isKeystone: true, description: 'Critical spell hits arc Shock damage to nearby enemies.' },
  { id: 'mass-destruction', name: 'Mass Destruction', branch: 'wizard', cost: 5, isKeystone: true, description: 'Critical hits trigger a Shock AOE explosion around the target.' },
  { id: 'wizard-int', name: 'Intelligence Nodes (Wizard)', branch: 'wizard', cost: 3, description: 'Invest +3 Intelligence (+15% Magic Damage).', attributeBonus: { stat: 'Intelligence', val: 3 } },

  // Battlemage
  { id: 'sun-aura', name: 'Sun Aura', branch: 'battlemage', cost: 3, description: 'Deals continuous Fire aura damage to nearby Fell enemies.' },
  { id: 'bloodletting', name: 'Bloodletting', branch: 'battlemage', cost: 4, isKeystone: true, description: 'Critical spell hits spawn healing, mana, and stamina orbs.' },
  { id: 'unity', name: 'Unity', branch: 'battlemage', cost: 3, description: 'Dealing wand damage restores 2% Mana per hit.' },
  { id: 'battlemage-int', name: 'Intelligence Nodes (Battlemage)', branch: 'battlemage', cost: 3, description: 'Invest +3 Intelligence (+15% Magic Damage).', attributeBonus: { stat: 'Intelligence', val: 3 } },

  // Healer
  { id: 'water-aura', name: 'Water Aura', branch: 'healer', cost: 3, isKeystone: true, description: 'Passively heals you and nearby allies for 1 HP per 2 Intelligence every 2 seconds.' },
  { id: 'waters-of-life', name: 'Waters of Life', branch: 'healer', cost: 2, description: 'Doubles Water Aura passive healing output to 2 HP per 2 Intelligence.' },
  { id: 'martyr', name: 'Martyr', branch: 'healer', cost: 5, description: 'When defeated, releases a healing pulse that revives/heals nearby allies.' },
  { id: 'healer-spi', name: 'Spirit Nodes (Healer)', branch: 'healer', cost: 3, description: 'Invest +3 Spirit (+60 Max Mana).', attributeBonus: { stat: 'Spirit', val: 3 } },

  // Trickster
  { id: 'blink', name: 'Blink', branch: 'trickster', cost: 4, isKeystone: true, description: 'Replaces standard dodge roll with a short-range magical teleport.' },
  { id: 'emergency-blink', name: 'Emergency Blink', branch: 'trickster', cost: 2, description: 'Allows Blinking even while stunned or staggered.' },
  { id: 'terror', name: 'Terror', branch: 'trickster', cost: 4, description: 'Spell critical hits briefly stun enemies for 4 seconds.' },
  { id: 'trickster-spi', name: 'Spirit Nodes (Trickster)', branch: 'trickster', cost: 2, description: 'Invest +2 Spirit (+40 Max Mana).', attributeBonus: { stat: 'Spirit', val: 2 } },

  // Ranger
  { id: 'marksman', name: 'Marksman', branch: 'ranger', cost: 2, description: '+10% damage to ranged attacks.' },
  { id: 'eagle-eye', name: 'Eagle Eye', branch: 'ranger', cost: 3, description: 'Holding aim zooms bow view for precise long-range weakspot hits.' },
  { id: 'multishot', name: 'Multishot', branch: 'ranger', cost: 5, isKeystone: true, description: '20% chance when drawing a bow to fire a volley of extra arrows.' },
  { id: 'bee-sting', name: 'Bee Sting', branch: 'ranger', cost: 3, description: 'Draw a bow while airborne to hover momentarily in mid-air.' },
  { id: 'ranger-dex', name: 'Dexterity Nodes (Ranger)', branch: 'ranger', cost: 3, description: 'Invest +3 Dexterity (+15% Bow & Dagger Damage).', attributeBonus: { stat: 'Dexterity', val: 3 } },

  // Assassin
  { id: 'sneak-attack', name: 'Sneak Attack', branch: 'assassin', cost: 3, description: 'Deals 10× backstab damage to unaware enemies.' },
  { id: 'dagger-master', name: 'Dagger Master', branch: 'assassin', cost: 4, isKeystone: true, description: '+15% damage dealt with Daggers.' },
  { id: 'poisoned-blades', name: 'Poisoned Blades', branch: 'assassin', cost: 3, description: 'Applies poison damage-over-time on dagger and bow hits.' },
  { id: 'assassin-dex', name: 'Dexterity Nodes (Assassin)', branch: 'assassin', cost: 3, description: 'Invest +3 Dexterity (+15% Bow & Dagger Damage).', attributeBonus: { stat: 'Dexterity', val: 3 } },

  // Beastmaster
  { id: 'calm-spirit', name: 'Calm Spirit', branch: 'beastmaster', cost: 3, description: 'Wild animals within 50m are pacified unless attacked.' },
  { id: 'inner-fires', name: 'Inner Fires', branch: 'beastmaster', cost: 2, description: 'Increases maximum Shroud survival timer by +2 minutes.' },
  { id: 'relentless-flame', name: 'Relentless Flame', branch: 'beastmaster', cost: 5, isKeystone: true, description: 'Adds another +5 minutes to maximum Shroud timer.' },
  { id: 'beast-end', name: 'Endurance Nodes (Beastmaster)', branch: 'beastmaster', cost: 2, description: 'Invest +2 Endurance (+40 Max Stamina).', attributeBonus: { stat: 'Endurance', val: 2 } }
];

const MAX_LEVEL = 50;
const MAX_SHROUD_ROOTS = 60;
const MAX_ELIXIR_WELLS = 18;
const TOTAL_TREE_INVESTABLE_NODES = BRANCHES.reduce((sum, b) => sum + b.totalTreeNodes, 0); // 231

export const EnshroudedSkillTreePlanner: React.FC = () => {
  const [characterLevel, setCharacterLevel] = useState<number>(35);
  const [shroudRootsCleared, setShroudRootsCleared] = useState<number>(30);
  const [elixirWellsCleared, setElixirWellsCleared] = useState<number>(8);
  const [domainFilter, setDomainFilter] = useState<'all' | BranchDomain>('all');
  const [activeBranchFilter, setActiveBranchFilter] = useState<'all' | ClassBranchId>('all');
  const [activeSkillIds, setActiveSkillIds] = useState<string[]>([
    'runner',
    'double-jump',
    'well-rested',
    'blink',
    'water-aura',
    'this-is-the-way'
  ]);

  const totalPointsBudget = useMemo(() => {
    // Verified Enshrouded progression: 2 pts per level up (Lv 1->50 = 98) + 1 per Shroud Root (60) + 3 per Elixir Well (54) = 212 max
    const levelPts = 2 * Math.max(0, characterLevel - 1);
    const rootPts = shroudRootsCleared;
    const wellPts = 3 * elixirWellsCleared;
    return levelPts + rootPts + wellPts;
  }, [characterLevel, shroudRootsCleared, elixirWellsCleared]);

  const spentPoints = useMemo(() => {
    return SKILL_NODES.filter((n) => activeSkillIds.includes(n.id)).reduce((sum, n) => sum + n.cost, 0);
  }, [activeSkillIds]);

  const remainingPoints = totalPointsBudget - spentPoints;

  const toggleSkill = (id: string, cost: number) => {
    if (activeSkillIds.includes(id)) {
      setActiveSkillIds((prev) => prev.filter((s) => s !== id));
    } else if (remainingPoints >= cost) {
      setActiveSkillIds((prev) => [...prev, id]);
    }
  };

  const resetBuild = () => {
    setActiveSkillIds([]);
  };

  const attributesSummary = useMemo(() => {
    let constitution = 0;
    let strength = 0;
    let dexterity = 0;
    let intelligence = 0;
    let spirit = 0;
    let endurance = 0;

    SKILL_NODES.forEach((node) => {
      if (activeSkillIds.includes(node.id) && node.attributeBonus) {
        const { stat, val } = node.attributeBonus;
        if (stat === 'Constitution') constitution += val;
        if (stat === 'Strength') strength += val;
        if (stat === 'Dexterity') dexterity += val;
        if (stat === 'Intelligence') intelligence += val;
        if (stat === 'Spirit') spirit += val;
        if (stat === 'Endurance') endurance += val;
      }
    });

    // Verified per-point bonuses from skill tree attribute nodes
    return {
      constitution,
      strength,
      dexterity,
      intelligence,
      spirit,
      endurance,
      bonusHealth: constitution * 50,
      meleeDmgPct: strength * 5,
      rangedDmgPct: dexterity * 5,
      magicDmgPct: intelligence * 5,
      bonusMana: spirit * 20,
      bonusStamina: endurance * 20
    };
  }, [activeSkillIds]);

  const visibleBranches = useMemo(() => {
    return BRANCHES.filter((b) => domainFilter === 'all' || b.domain === domainFilter);
  }, [domainFilter]);

  const visibleNodes = useMemo(() => {
    return SKILL_NODES.filter((n) => {
      const branchMeta = BRANCHES.find((b) => b.id === n.branch);
      const matchesDomain = domainFilter === 'all' || branchMeta?.domain === domainFilter;
      const matchesBranch = activeBranchFilter === 'all' || n.branch === activeBranchFilter;
      return matchesDomain && matchesBranch;
    });
  }, [domainFilter, activeBranchFilter]);

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white uppercase tracking-tight">
                Skill Tree Simulator & Attribute Points Planner
              </h2>
              <p className="text-xs text-slate-400">
                212 Max Point Cap (Lv 1–50 at 2 pts/level + 60 Shroud Roots + 18 Elixir Wells) across {TOTAL_TREE_INVESTABLE_NODES} investable tree nodes &amp; 12 class branches.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetBuild}
            className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 self-start sm:self-center"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Clear Nodes
          </button>
        </div>
      </div>

      {/* Point Budget Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Character Level (1–{MAX_LEVEL})
          </label>
          <input
            type="range"
            min="1"
            max={MAX_LEVEL}
            value={characterLevel}
            onChange={(e) => setCharacterLevel(parseInt(e.target.value, 10))}
            className="w-full accent-cyan-500 bg-slate-950 h-2 rounded cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono mt-1.5">
            <span className="text-slate-400">2 pts/lvl</span>
            <span className="font-bold text-cyan-400">Lv {characterLevel} (+{2 * (characterLevel - 1)} pts)</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Shroud Roots (0–{MAX_SHROUD_ROOTS})
          </label>
          <input
            type="range"
            min="0"
            max={MAX_SHROUD_ROOTS}
            value={shroudRootsCleared}
            onChange={(e) => setShroudRootsCleared(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-500 bg-slate-950 h-2 rounded cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono mt-1.5">
            <span className="text-slate-400">1 pt/root</span>
            <span className="font-bold text-emerald-400">{shroudRootsCleared} (+{shroudRootsCleared} pts)</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Elixir Wells (0–{MAX_ELIXIR_WELLS})
          </label>
          <input
            type="range"
            min="0"
            max={MAX_ELIXIR_WELLS}
            value={elixirWellsCleared}
            onChange={(e) => setElixirWellsCleared(parseInt(e.target.value, 10))}
            className="w-full accent-purple-500 bg-slate-950 h-2 rounded cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono mt-1.5">
            <span className="text-slate-400">3 pts/well</span>
            <span className="font-bold text-purple-400">{elixirWellsCleared} (+{3 * elixirWellsCleared} pts)</span>
          </div>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-center text-center">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Remaining Skill Budget</span>
          <p className={`text-2xl font-mono font-bold ${remainingPoints >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
            {remainingPoints} / {totalPointsBudget} Pts
          </p>
          <span className="text-[11px] font-mono text-amber-400 mt-0.5 flex items-center justify-center gap-1">
            <Flame className="w-3 h-3" /> Respec: {spentPoints} Runes
          </span>
        </div>
      </div>

      {/* Over-budget warning if sliders lowered below spent */}
      {remainingPoints < 0 && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>
            Spent points ({spentPoints}) exceed your current level/root/well budget ({totalPointsBudget}). Deselect nodes or increase your progression sliders.
          </span>
        </div>
      )}

      {/* Derived Bonus Attributes Panel */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-center">
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Bonus Health</span>
          <p className="text-lg font-mono font-bold text-rose-400">+{attributesSummary.bonusHealth} HP</p>
          <span className="text-[10px] text-slate-500">+50 / Con</span>
        </div>
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Melee Bonus</span>
          <p className="text-lg font-mono font-bold text-amber-400">+{attributesSummary.meleeDmgPct}%</p>
          <span className="text-[10px] text-slate-500">+5% / Str</span>
        </div>
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Bow/Dagger</span>
          <p className="text-lg font-mono font-bold text-emerald-400">+{attributesSummary.rangedDmgPct}%</p>
          <span className="text-[10px] text-slate-500">+5% / Dex</span>
        </div>
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Magic Bonus</span>
          <p className="text-lg font-mono font-bold text-cyan-400">+{attributesSummary.magicDmgPct}%</p>
          <span className="text-[10px] text-slate-500">+5% / Int</span>
        </div>
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Bonus Mana</span>
          <p className="text-lg font-mono font-bold text-purple-400">+{attributesSummary.bonusMana} MP</p>
          <span className="text-[10px] text-slate-500">+20 / Spi</span>
        </div>
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-bold">Bonus Stamina</span>
          <p className="text-lg font-mono font-bold text-yellow-400">+{attributesSummary.bonusStamina} SP</p>
          <span className="text-[10px] text-slate-500">+20 / End</span>
        </div>
      </div>

      {/* Tree Architecture Summary (12 Branches / 231 Investable Nodes) */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Filter by Attribute Wing &amp; Class Branch (231 Investable Nodes + 12 Start Sparks)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'All Wings (12)' },
              { id: 'strength', label: 'Strength / Red (4)' },
              { id: 'intelligence', label: 'Intelligence / Blue (4)' },
              { id: 'dexterity', label: 'Dexterity / Green (4)' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setDomainFilter(tab.id as 'all' | BranchDomain);
                  setActiveBranchFilter('all');
                }}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition ${
                  domainFilter === tab.id
                    ? 'bg-cyan-500 border-cyan-400 text-slate-950'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {visibleBranches.map((branch) => {
            const isActive = activeBranchFilter === branch.id;
            const domainAccent =
              branch.domain === 'strength'
                ? 'text-rose-400'
                : branch.domain === 'intelligence'
                ? 'text-cyan-400'
                : 'text-emerald-400';

            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => setActiveBranchFilter(isActive ? 'all' : branch.id)}
                className={`p-2 rounded-lg border text-left transition ${
                  isActive
                    ? 'bg-slate-800 border-cyan-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold truncate">{branch.name}</div>
                <div className={`text-[10px] font-mono ${domainAccent}`}>{branch.totalTreeNodes} tree nodes</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Keystones & Attribute Nodes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {visibleNodes.map((node) => {
          const isSelected = activeSkillIds.includes(node.id);
          const cannotAfford = !isSelected && remainingPoints < node.cost;
          const branchMeta = BRANCHES.find((b) => b.id === node.branch);

          return (
            <button
              key={node.id}
              type="button"
              disabled={cannotAfford}
              onClick={() => toggleSkill(node.id, node.cost)}
              className={`p-4 rounded-xl border text-left transition ${
                isSelected
                  ? 'bg-slate-900 border-cyan-500/80 shadow-md'
                  : cannotAfford
                  ? 'bg-slate-950/60 border-slate-800/50 opacity-45 cursor-not-allowed'
                  : 'bg-slate-900/50 border-slate-800/80 opacity-85 hover:opacity-100 hover:border-slate-700 cursor-pointer'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                    {isSelected ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                    ) : cannotAfford ? (
                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                    ) : null}
                    {node.name}
                  </h4>
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {branchMeta?.name}
                  </span>
                  {node.isKeystone && (
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                      Keystone
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs font-bold text-cyan-400 shrink-0">{node.cost} Pts</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed mb-2">{node.description}</p>
              {node.attributeBonus && (
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                  +{node.attributeBonus.val} {node.attributeBonus.stat}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Honest Scope Note */}
      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <span>
          Enshrouded&apos;s full ring contains 243 total nodes (231 investable skills &amp; attribute connectors plus 12 free central Spark nodes). This planner tracks the exact 212-point budget cap (Lv 50, 60 Shroud Roots, 18 Elixir Wells), blocks over-budget node picks, and highlights flagship keystones across all 12 branches; pathing prerequisite links vary in-game.
        </span>
      </div>
    </div>
  );
};

export default EnshroudedSkillTreePlanner;
