/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Verified §6 Round Economy Rules, §7 Weapon & Shield Prices, and §8 Agent Ability Costs
// Single editable configuration dataset labelled: "patch 13.11 (Dec 2026)"
// STRICT: Prices ONLY — no weapon damage, fire-rate, or falloff stats.

export const VALORANT_ECONOMY_PATCH_LABEL = 'patch 13.11 (Dec 2026)';

export const VALORANT_ROUND_ECONOMY_RULES = {
  patchLabel: VALORANT_ECONOMY_PATCH_LABEL,
  startOfHalfCredits: 800,
  sideSwapResetCredits: 800,
  overtimeRoundCredits: 5000,
  creditCap: 9000,
  roundWinReward: 3000,
  lossStreakRewards: [1900, 2400, 2900] as const, // 1st / 2nd / 3rd+ consecutive loss
  killReward: 200,
  spikePlantBonus: 300, // +300 to every attacker when Spike is planted
  survivorExceptionReward: 1000, // Replaces loss bonus when flagged (no plant survival / defender detonation survival)
  buyPhaseSecondsStandard: 30,
  buyPhaseSecondsFirstOrOt: 45,
  referenceRiflePrice: 2900, // Phantom / Vandal / Warden
  referenceHeavyArmorPrice: 1000,
  forceMidBuyFloorCredits: 2000, // Tool guidance baseline (e.g. Spectre 1,600 + Light Armor 400)
};

export type WeaponCategory =
  | 'Sidearms'
  | 'SMGs'
  | 'Shotguns'
  | 'Rifles'
  | 'Snipers'
  | 'Machine Guns';

export interface ValorantWeaponPriceItem {
  id: string;
  name: string;
  category: WeaponCategory;
  price: number;
}

export interface ValorantShieldPriceItem {
  id: 'none' | 'light' | 'regen' | 'heavy';
  name: string;
  price: number;
  poolNote: string;
}

export interface ValorantWeaponShieldConfig {
  patchLabel: string;
  weapons: ValorantWeaponPriceItem[];
  shields: ValorantShieldPriceItem[];
}

// Single editable §7 Weapon & Shield Prices configuration object (patch 13.11, Dec 2026)
export const VALORANT_PATCH_13_11_EQUIPMENT_PRICES: ValorantWeaponShieldConfig = {
  patchLabel: VALORANT_ECONOMY_PATCH_LABEL,
  weapons: [
    // Sidearms
    { id: 'classic', name: 'Classic', category: 'Sidearms', price: 0 },
    { id: 'shorty', name: 'Shorty', category: 'Sidearms', price: 300 },
    { id: 'frenzy', name: 'Frenzy', category: 'Sidearms', price: 450 },
    { id: 'ghost', name: 'Ghost', category: 'Sidearms', price: 500 },
    { id: 'bandit', name: 'Bandit', category: 'Sidearms', price: 600 },
    { id: 'sheriff', name: 'Sheriff', category: 'Sidearms', price: 800 },
    // SMGs
    { id: 'stinger', name: 'Stinger', category: 'SMGs', price: 1100 },
    { id: 'spectre', name: 'Spectre', category: 'SMGs', price: 1600 },
    // Shotguns
    { id: 'bucky', name: 'Bucky', category: 'Shotguns', price: 850 },
    { id: 'judge', name: 'Judge', category: 'Shotguns', price: 1850 },
    // Rifles
    { id: 'bulldog', name: 'Bulldog', category: 'Rifles', price: 2050 },
    { id: 'guardian', name: 'Guardian', category: 'Rifles', price: 2250 },
    { id: 'phantom', name: 'Phantom', category: 'Rifles', price: 2900 },
    { id: 'vandal', name: 'Vandal', category: 'Rifles', price: 2900 },
    { id: 'warden', name: 'Warden', category: 'Rifles', price: 2900 },
    // Snipers
    { id: 'marshal', name: 'Marshal', category: 'Snipers', price: 950 },
    { id: 'outlaw', name: 'Outlaw', category: 'Snipers', price: 2400 },
    { id: 'operator', name: 'Operator', category: 'Snipers', price: 4700 },
    // Machine guns
    { id: 'ares', name: 'Ares', category: 'Machine Guns', price: 1600 },
    { id: 'odin', name: 'Odin', category: 'Machine Guns', price: 3200 },
  ],
  shields: [
    { id: 'none', name: 'No Armor', price: 0, poolNote: '0 shield pool (100 HP)' },
    { id: 'light', name: 'Light Armor', price: 400, poolNote: '25 pool · absorbs 66%' },
    {
      id: 'regen',
      name: 'Regen Shield',
      price: 650,
      poolNote: '50 pool · absorbs 100% · regenerates (rate not modelled)',
    },
    { id: 'heavy', name: 'Heavy Armor', price: 1000, poolNote: '50 pool · absorbs 66%' },
  ],
};

export interface AgentAbilitySlot {
  slot: 'C' | 'Q' | 'E';
  name: string;
  costPerCharge: number; // 0 when free signature
  maxCharges: number;
  note?: string;
}

export type ValorantAgentRole = 'Duelist' | 'Initiator' | 'Controller' | 'Sentinel';

export interface ValorantAgentKit {
  id: string;
  name: string;
  role: ValorantAgentRole;
  slots: AgentAbilitySlot[];
  fullUtilityTotal: number;
}

export interface ValorantAbilitiesConfig {
  patchLabel: string;
  agents: ValorantAgentKit[];
}

function makeKit(
  id: string,
  name: string,
  role: ValorantAgentRole,
  slots: AgentAbilitySlot[]
): ValorantAgentKit {
  const fullUtilityTotal = slots.reduce(
    (sum, s) => sum + s.costPerCharge * s.maxCharges,
    0
  );
  return { id, name, role, slots, fullUtilityTotal };
}

// Single editable §8 Ability Credit Costs configuration object (patch 13.11, Dec 2026)
export const VALORANT_PATCH_13_11_ABILITIES_CONFIG: ValorantAbilitiesConfig = {
  patchLabel: VALORANT_ECONOMY_PATCH_LABEL,
  agents: [
    // Duelists
    makeKit('phoenix', 'Phoenix', 'Duelist', [
      { slot: 'C', name: 'Blaze (C)', costPerCharge: 150, maxCharges: 1 },
      { slot: 'Q', name: 'Hot Hands (Q)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'E', name: 'Curveball (E)', costPerCharge: 250, maxCharges: 2 },
    ]),
    makeKit('jett', 'Jett', 'Duelist', [
      { slot: 'C', name: 'Cloudburst (C)', costPerCharge: 200, maxCharges: 2 },
      { slot: 'Q', name: 'Updraft (Q)', costPerCharge: 150, maxCharges: 1 },
      { slot: 'E', name: 'Tailwind (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('reyna', 'Reyna', 'Duelist', [
      { slot: 'C', name: 'Leer (C)', costPerCharge: 250, maxCharges: 2 },
      {
        slot: 'Q',
        name: 'Devour (Q — Shared Charge 1)',
        costPerCharge: 200,
        maxCharges: 1,
        note: 'Q+E share 2 charges',
      },
      {
        slot: 'E',
        name: 'Dismiss (E — Shared Charge 2)',
        costPerCharge: 200,
        maxCharges: 1,
        note: 'Q+E share 2 charges',
      },
    ]),
    makeKit('raze', 'Raze', 'Duelist', [
      { slot: 'C', name: 'Boom Bot (C)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'Q', name: 'Blast Pack (Q)', costPerCharge: 200, maxCharges: 2 },
      { slot: 'E', name: 'Paint Shells (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('yoru', 'Yoru', 'Duelist', [
      { slot: 'C', name: 'Fakeout (C)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'Q', name: 'Blindside (Q)', costPerCharge: 250, maxCharges: 1 },
      { slot: 'E', name: 'Gatecrash (E)', costPerCharge: 150, maxCharges: 2 },
    ]),
    makeKit('neon', 'Neon', 'Duelist', [
      { slot: 'C', name: 'Fast Lane (C)', costPerCharge: 250, maxCharges: 1 },
      { slot: 'Q', name: 'Relay Bolt (Q)', costPerCharge: 250, maxCharges: 1 },
      { slot: 'E', name: 'High Gear (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('iso', 'Iso', 'Duelist', [
      { slot: 'C', name: 'Contingency (C)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'Q', name: 'Undercut (Q)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'E', name: 'Double Tap (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('waylay', 'Waylay', 'Duelist', [
      { slot: 'C', name: 'Saturate (C)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'Q', name: 'Lightspeed (Q)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'E', name: 'Refract (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('hush', 'Hush', 'Duelist', [
      { slot: 'C', name: 'Flow (C)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'Q', name: 'Flashbulb (Q)', costPerCharge: 250, maxCharges: 1 },
      { slot: 'E', name: 'Displacement (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature (2-kill recharge)' },
    ]),

    // Initiators
    makeKit('sova', 'Sova', 'Initiator', [
      { slot: 'C', name: 'Owl Drone (C)', costPerCharge: 400, maxCharges: 1 },
      { slot: 'Q', name: 'Shock Bolt (Q)', costPerCharge: 150, maxCharges: 2 },
      { slot: 'E', name: 'Recon Bolt (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('breach', 'Breach', 'Initiator', [
      { slot: 'C', name: 'Aftershock (C)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'Q', name: 'Flashpoint (Q)', costPerCharge: 250, maxCharges: 2 },
      { slot: 'E', name: 'Fault Line (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('skye', 'Skye', 'Initiator', [
      { slot: 'C', name: 'Regrowth (C)', costPerCharge: 150, maxCharges: 1 },
      { slot: 'Q', name: 'Trailblazer (Q)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'E', name: 'Guiding Light (E)', costPerCharge: 250, maxCharges: 2 },
    ]),
    makeKit('kayo', 'KAY/O', 'Initiator', [
      { slot: 'C', name: 'FRAG/ment (C)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'Q', name: 'FLASH/drive (Q)', costPerCharge: 250, maxCharges: 2 },
      { slot: 'E', name: 'ZERO/point (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('fade', 'Fade', 'Initiator', [
      { slot: 'C', name: 'Prowler (C)', costPerCharge: 250, maxCharges: 2 },
      { slot: 'Q', name: 'Seize (Q)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'E', name: 'Haunt (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('gekko', 'Gekko', 'Initiator', [
      { slot: 'C', name: 'Mosh Pit (C)', costPerCharge: 250, maxCharges: 1 },
      { slot: 'Q', name: 'Wingman (Q)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'E', name: 'Dizzy (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('tejo', 'Tejo', 'Initiator', [
      { slot: 'C', name: 'Stealth Drone (C)', costPerCharge: 400, maxCharges: 1 },
      { slot: 'Q', name: 'Special Delivery (Q)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'E', name: 'Guided Salvo (E)', costPerCharge: 150, maxCharges: 2 },
    ]),

    // Controllers
    makeKit('brimstone', 'Brimstone', 'Controller', [
      { slot: 'C', name: 'Stim Beacon (C)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'Q', name: 'Incendiary (Q)', costPerCharge: 250, maxCharges: 1 },
      { slot: 'E', name: 'Sky Smoke (E)', costPerCharge: 100, maxCharges: 3 },
    ]),
    makeKit('viper', 'Viper', 'Controller', [
      { slot: 'C', name: 'Snake Bite (C)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'Q', name: 'Poison Cloud (Q)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'E', name: 'Toxic Screen (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('omen', 'Omen', 'Controller', [
      { slot: 'C', name: 'Shrouded Step (C)', costPerCharge: 100, maxCharges: 2 },
      { slot: 'Q', name: 'Paranoia (Q)', costPerCharge: 250, maxCharges: 1 },
      { slot: 'E', name: 'Dark Cover (E)', costPerCharge: 150, maxCharges: 2 },
    ]),
    makeKit('astra', 'Astra', 'Controller', [
      {
        slot: 'C',
        name: 'Stars (C/Q/E consume Stars)',
        costPerCharge: 150,
        maxCharges: 5,
        note: 'Up to 5 Stars at 150 each',
      },
      { slot: 'Q', name: 'Nova Pulse (uses Star)', costPerCharge: 0, maxCharges: 1, note: 'Consumes Star' },
      { slot: 'E', name: 'Nebula (uses Star)', costPerCharge: 0, maxCharges: 1, note: 'Consumes Star' },
    ]),
    makeKit('harbor', 'Harbor', 'Controller', [
      { slot: 'C', name: 'Cascade (C)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'Q', name: 'Cove (Q)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'E', name: 'High Tide (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('clove', 'Clove', 'Controller', [
      { slot: 'C', name: 'Pick-Me-Up (C)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'Q', name: 'Meddle (Q)', costPerCharge: 250, maxCharges: 1 },
      { slot: 'E', name: 'Ruse (E)', costPerCharge: 150, maxCharges: 2 },
    ]),
    makeKit('miks', 'Miks', 'Controller', [
      { slot: 'C', name: 'M-Pulse (C)', costPerCharge: 250, maxCharges: 2 },
      { slot: 'Q', name: 'Harmonize (Q)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'E', name: 'Waveform (E)', costPerCharge: 100, maxCharges: 1, note: '1 free + 1 paid (100 cr)' },
    ]),

    // Sentinels
    makeKit('killjoy', 'Killjoy', 'Sentinel', [
      { slot: 'C', name: 'Nanoswarm (C)', costPerCharge: 200, maxCharges: 2 },
      { slot: 'Q', name: 'Alarmbot (Q)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'E', name: 'Turret (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('cypher', 'Cypher', 'Sentinel', [
      { slot: 'C', name: 'Trapwire (C)', costPerCharge: 200, maxCharges: 2 },
      { slot: 'Q', name: 'Cyber Cage (Q)', costPerCharge: 100, maxCharges: 2 },
      { slot: 'E', name: 'Spycam (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('sage', 'Sage', 'Sentinel', [
      { slot: 'C', name: 'Barrier Orb (C)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'Q', name: 'Slow Orb (Q)', costPerCharge: 200, maxCharges: 2 },
      { slot: 'E', name: 'Healing Orb (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('chamber', 'Chamber', 'Sentinel', [
      { slot: 'C', name: 'Trademark (C)', costPerCharge: 200, maxCharges: 1 },
      {
        slot: 'Q',
        name: 'Headhunter Bullets (Q)',
        costPerCharge: 100,
        maxCharges: 8,
        note: '100 per bullet × 8',
      },
      { slot: 'E', name: 'Rendezvous (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('deadlock', 'Deadlock', 'Sentinel', [
      { slot: 'C', name: 'GravNet (C)', costPerCharge: 300, maxCharges: 1 },
      { slot: 'Q', name: 'Sonic Sensor (Q)', costPerCharge: 200, maxCharges: 2 },
      { slot: 'E', name: 'Barrier Mesh (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('vyse', 'Vyse', 'Sentinel', [
      { slot: 'C', name: 'Razorvine (C)', costPerCharge: 150, maxCharges: 2 },
      { slot: 'Q', name: 'Shear (Q)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'E', name: 'Arc Rose (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
    makeKit('veto', 'Veto', 'Sentinel', [
      { slot: 'C', name: 'Crosscut (C)', costPerCharge: 200, maxCharges: 2 },
      { slot: 'Q', name: 'Chokehold (Q)', costPerCharge: 200, maxCharges: 1 },
      { slot: 'E', name: 'Interceptor (E)', costPerCharge: 0, maxCharges: 1, note: 'Free signature' },
    ]),
  ],
};

export function getAgentKitById(agentId: string): ValorantAgentKit {
  return (
    VALORANT_PATCH_13_11_ABILITIES_CONFIG.agents.find((a) => a.id === agentId) ??
    VALORANT_PATCH_13_11_ABILITIES_CONFIG.agents[0]
  );
}

export function getWeaponById(weaponId: string): ValorantWeaponPriceItem {
  return (
    VALORANT_PATCH_13_11_EQUIPMENT_PRICES.weapons.find((w) => w.id === weaponId) ??
    VALORANT_PATCH_13_11_EQUIPMENT_PRICES.weapons[0]
  );
}

export function getShieldById(
  shieldId: ValorantShieldPriceItem['id']
): ValorantShieldPriceItem {
  return (
    VALORANT_PATCH_13_11_EQUIPMENT_PRICES.shields.find((s) => s.id === shieldId) ??
    VALORANT_PATCH_13_11_EQUIPMENT_PRICES.shields[0]
  );
}

export function getFullBuyCostForAgent(agent: ValorantAgentKit): number {
  return (
    VALORANT_ROUND_ECONOMY_RULES.referenceRiflePrice +
    VALORANT_ROUND_ECONOMY_RULES.referenceHeavyArmorPrice +
    agent.fullUtilityTotal
  );
}

export type BuyTypeCall = 'Full Buy' | 'Force' | 'Eco';

export function getRecommendedBuyCall(credits: number, agent: ValorantAgentKit): {
  call: BuyTypeCall;
  fullBuyCost: number;
  note: string;
} {
  const fullBuyCost = getFullBuyCostForAgent(agent);
  if (credits >= fullBuyCost) {
    return {
      call: 'Full Buy',
      fullBuyCost,
      note: `Guidance: Can afford 2,900 Rifle + 1,000 Heavy Armor + ${agent.fullUtilityTotal.toLocaleString()} utility (${fullBuyCost.toLocaleString()} total).`,
    };
  }
  if (credits >= VALORANT_ROUND_ECONOMY_RULES.forceMidBuyFloorCredits) {
    return {
      call: 'Force',
      fullBuyCost,
      note: `Guidance: Below ${fullBuyCost.toLocaleString()} full buy, but can afford mid-tier buy (e.g. Spectre/Bulldog + Light Armor).`,
    };
  }
  return {
    call: 'Eco',
    fullBuyCost,
    note: `Guidance: Under 2,000 credits — save/eco to build toward ${fullBuyCost.toLocaleString()} full buy.`,
  };
}

export interface PlayerBuySelection {
  weaponId: string;
  shieldId: ValorantShieldPriceItem['id'];
  abilityCharges: [number, number, number]; // charges purchased for C, Q, E
}

export function calculatePlayerBuyCost(
  agent: ValorantAgentKit,
  selection: PlayerBuySelection
): number {
  const weaponCost = getWeaponById(selection.weaponId).price;
  const shieldCost = getShieldById(selection.shieldId).price;
  const utilCost = agent.slots.reduce((sum, slot, idx) => {
    const qty = Math.max(0, Math.min(slot.maxCharges, selection.abilityCharges[idx] ?? 0));
    return sum + qty * slot.costPerCharge;
  }, 0);
  return weaponCost + shieldCost + utilCost;
}

export interface RoundOutcomeInput {
  won: boolean;
  kills: number; // 0..5
  teamPlantedSpike: boolean;
  survivorException: boolean; // Survived lost round without planting, or defender survived after detonation -> 1,000 replaces loss bonus
}

export interface RoundSimulationStepResult {
  startingCredits: number;
  buySpent: number;
  remainingAfterBuy: number;
  roundBaseIncome: number;
  killIncome: number;
  plantIncome: number;
  totalIncome: number;
  uncappedNextCredits: number;
  nextCredits: number;
  wasCapped: boolean;
  nextLossStreak: number;
}

export function simulatePlayerRoundStep(
  startingCredits: number,
  buyCost: number,
  currentLossStreak: number,
  outcome: RoundOutcomeInput
): RoundSimulationStepResult {
  const safeBuy = Math.max(0, Math.min(startingCredits, buyCost));
  const remainingAfterBuy = Math.max(0, startingCredits - safeBuy);
  const safeKills = Math.max(0, Math.min(5, Math.floor(outcome.kills)));

  let roundBaseIncome = 0;
  let nextLossStreak = 0;

  if (outcome.won) {
    roundBaseIncome = VALORANT_ROUND_ECONOMY_RULES.roundWinReward;
    nextLossStreak = 0;
  } else {
    nextLossStreak = currentLossStreak + 1;
    if (outcome.survivorException) {
      roundBaseIncome = VALORANT_ROUND_ECONOMY_RULES.survivorExceptionReward;
    } else {
      const idx = Math.min(
        nextLossStreak - 1,
        VALORANT_ROUND_ECONOMY_RULES.lossStreakRewards.length - 1
      );
      roundBaseIncome = VALORANT_ROUND_ECONOMY_RULES.lossStreakRewards[idx];
    }
  }

  const killIncome = safeKills * VALORANT_ROUND_ECONOMY_RULES.killReward;
  const plantIncome = outcome.teamPlantedSpike
    ? VALORANT_ROUND_ECONOMY_RULES.spikePlantBonus
    : 0;
  const totalIncome = roundBaseIncome + killIncome + plantIncome;

  const uncappedNextCredits = remainingAfterBuy + totalIncome;
  const nextCredits = Math.min(
    VALORANT_ROUND_ECONOMY_RULES.creditCap,
    uncappedNextCredits
  );

  return {
    startingCredits,
    buySpent: safeBuy,
    remainingAfterBuy,
    roundBaseIncome,
    killIncome,
    plantIncome,
    totalIncome,
    uncappedNextCredits,
    nextCredits,
    wasCapped: uncappedNextCredits > VALORANT_ROUND_ECONOMY_RULES.creditCap,
    nextLossStreak,
  };
}
