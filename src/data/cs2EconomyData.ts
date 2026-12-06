/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Cs2Side = 'T' | 'CT';

export type Cs2ItemCategory =
  | 'pistols'
  | 'smgs'
  | 'heavy'
  | 'rifles'
  | 'snipers'
  | 'equipment'
  | 'grenades';

export interface Cs2ShopItem {
  id: string;
  name: string;
  category: Cs2ItemCategory;
  price: number;
  side: 'T' | 'CT' | 'BOTH';
  killReward?: number;
  maxQty?: number; // Default 1 (Flashbang = 2)
  note?: string;
}

export interface Cs2KillRewardClass {
  id: string;
  label: string;
  examples: string;
  reward: number;
}

// === VERIFIED DATA §4 - PRICES & KILL REWARDS (game files, 25 Oct 2026) ===
export const CS2_PRICES_DATASET_LABEL = 'Prices — game files, 25 Oct 2026';

export const CS2_SHOP_ITEMS: Cs2ShopItem[] = [
  // Pistols
  { id: 'glock-18', name: 'Glock-18', category: 'pistols', price: 200, side: 'T', killReward: 300 },
  { id: 'usp-s', name: 'USP-S', category: 'pistols', price: 200, side: 'CT', killReward: 300 },
  { id: 'p2000', name: 'P2000', category: 'pistols', price: 200, side: 'CT', killReward: 300 },
  { id: 'dual-berettas', name: 'Dual Berettas', category: 'pistols', price: 300, side: 'BOTH', killReward: 300 },
  { id: 'p250', name: 'P250', category: 'pistols', price: 300, side: 'BOTH', killReward: 300 },
  { id: 'five-seven', name: 'Five-SeveN', category: 'pistols', price: 500, side: 'CT', killReward: 300 },
  { id: 'tec-9', name: 'Tec-9', category: 'pistols', price: 500, side: 'T', killReward: 300 },
  { id: 'cz75-auto', name: 'CZ75-Auto', category: 'pistols', price: 500, side: 'BOTH', killReward: 300 },
  { id: 'r8-revolver', name: 'R8 Revolver', category: 'pistols', price: 600, side: 'BOTH', killReward: 300 },
  { id: 'desert-eagle', name: 'Desert Eagle', category: 'pistols', price: 700, side: 'BOTH', killReward: 300 },

  // SMGs
  { id: 'mac-10', name: 'MAC-10', category: 'smgs', price: 1050, side: 'T', killReward: 600 },
  { id: 'mp9', name: 'MP9', category: 'smgs', price: 1250, side: 'CT', killReward: 600 },
  { id: 'ump-45', name: 'UMP-45', category: 'smgs', price: 1200, side: 'BOTH', killReward: 600 },
  { id: 'pp-bizon', name: 'PP-Bizon', category: 'smgs', price: 1300, side: 'BOTH', killReward: 600 },
  { id: 'mp7', name: 'MP7', category: 'smgs', price: 1400, side: 'BOTH', killReward: 600 },
  { id: 'mp5-sd', name: 'MP5-SD', category: 'smgs', price: 1400, side: 'BOTH', killReward: 600 },
  { id: 'p90', name: 'P90', category: 'smgs', price: 2350, side: 'BOTH', killReward: 300 },

  // Shotguns & Heavy
  { id: 'nova', name: 'Nova', category: 'heavy', price: 1050, side: 'BOTH', killReward: 900 },
  { id: 'sawed-off', name: 'Sawed-Off', category: 'heavy', price: 1100, side: 'T', killReward: 900 },
  { id: 'mag-7', name: 'MAG-7', category: 'heavy', price: 1300, side: 'CT', killReward: 900 },
  { id: 'xm1014', name: 'XM1014', category: 'heavy', price: 2000, side: 'BOTH', killReward: 600 },
  { id: 'negev', name: 'Negev', category: 'heavy', price: 1700, side: 'BOTH', killReward: 300 },
  { id: 'm249', name: 'M249', category: 'heavy', price: 5200, side: 'BOTH', killReward: 300 },

  // Rifles
  { id: 'galil-ar', name: 'Galil AR', category: 'rifles', price: 1800, side: 'T', killReward: 300 },
  { id: 'famas', name: 'FAMAS', category: 'rifles', price: 1950, side: 'CT', killReward: 300 },
  { id: 'ak-47', name: 'AK-47', category: 'rifles', price: 2700, side: 'T', killReward: 300 },
  { id: 'm4a4', name: 'M4A4', category: 'rifles', price: 2900, side: 'CT', killReward: 300 },
  { id: 'm4a1-s', name: 'M4A1-S', category: 'rifles', price: 2900, side: 'CT', killReward: 300 },
  { id: 'sg-553', name: 'SG 553', category: 'rifles', price: 3000, side: 'T', killReward: 300 },
  { id: 'aug', name: 'AUG', category: 'rifles', price: 3300, side: 'CT', killReward: 300 },

  // Snipers
  { id: 'ssg-08', name: 'SSG 08', category: 'snipers', price: 1700, side: 'BOTH', killReward: 300 },
  { id: 'awp', name: 'AWP', category: 'snipers', price: 4750, side: 'BOTH', killReward: 100 },
  { id: 'g3sg1', name: 'G3SG1', category: 'snipers', price: 5000, side: 'T', killReward: 300 },
  { id: 'scar-20', name: 'SCAR-20', category: 'snipers', price: 5000, side: 'CT', killReward: 300 },

  // Equipment
  { id: 'kevlar', name: 'Kevlar Vest', category: 'equipment', price: 650, side: 'BOTH' },
  { id: 'kevlar-helmet', name: 'Kevlar + Helmet', category: 'equipment', price: 1000, side: 'BOTH' },
  { id: 'zeus-x27', name: 'Zeus x27', category: 'equipment', price: 200, side: 'BOTH', killReward: 100 },
  { id: 'defuse-kit', name: 'Defuse Kit', category: 'equipment', price: 400, side: 'CT' },

  // Grenades
  { id: 'decoy', name: 'Decoy', category: 'grenades', price: 50, side: 'BOTH', killReward: 300 },
  { id: 'flashbang', name: 'Flashbang', category: 'grenades', price: 200, side: 'BOTH', killReward: 300, maxQty: 2 },
  { id: 'smoke', name: 'Smoke Grenade', category: 'grenades', price: 300, side: 'BOTH', killReward: 300 },
  { id: 'he-grenade', name: 'HE Grenade', category: 'grenades', price: 300, side: 'BOTH', killReward: 300 },
  { id: 'molotov', name: 'Molotov', category: 'grenades', price: 400, side: 'T', killReward: 300 },
  { id: 'incendiary', name: 'Incendiary Grenade', category: 'grenades', price: 500, side: 'CT', killReward: 300 },
];

export const CS2_KILL_REWARD_CLASSES: Cs2KillRewardClass[] = [
  { id: 'standard', label: 'Pistols / Rifles / MGs / Grenades', examples: 'AK-47, M4, SSG 08, Deagle, HE', reward: 300 },
  { id: 'smg', label: 'SMGs (excl. P90)', examples: 'MAC-10, MP9, UMP-45, MP7, MP5-SD', reward: 600 },
  { id: 'p90', label: 'P90', examples: 'P90 SMG', reward: 300 },
  { id: 'shotgun', label: 'Shotguns (excl. XM1014)', examples: 'Nova, Sawed-Off, MAG-7', reward: 900 },
  { id: 'xm1014', label: 'XM1014', examples: 'XM1014 Auto-Shotgun', reward: 600 },
  { id: 'awp', label: 'AWP', examples: 'AWP Sniper', reward: 100 },
  { id: 'zeus', label: 'Zeus x27', examples: 'Zeus x27 Taser', reward: 100 },
  { id: 'knife', label: 'Knife', examples: 'Melee Knife Kill', reward: 1500 },
];

// === VERIFIED DATA §5 - ROUND ECONOMY (Premier/Competitive, MR12) ===
export const CS2_ECONOMY_RULES = {
  halfStartMoney: 800,
  moneyCap: 16000,
  overtimeStartMoney: 10000,
  initialLossCounter: 1,
  minLossCounter: 0,
  maxLossCounter: 4,
  winByEliminationIncome: 3250,
  winByObjectiveIncome: 3500,
  planterPersonalBonus: 300,
  tPlantedLossTeamBonus: 600, // Cut from $800 to $600 on 23 May 2024
  ctDefuserPersonalBonus: 300,
  ctTeamKillBonusPerElim: 50, // Since 15 Jul 2025
  mr12RoundsPerHalf: 12,
  mr12WinTarget: 13,
  overtimeRoundsPerHalf: 3,
} as const;

export const CS2_LOSS_BONUS_LADDER: ReadonlyArray<{ counter: number; payout: number; note: string }> = [
  { counter: 0, payout: 1400, note: 'Reached only after stepping down via a win' },
  { counter: 1, payout: 1900, note: 'Starting counter at Round 1 & Round 13 (Pistol round loss pays $1,900)' },
  { counter: 2, payout: 2400, note: 'After 2nd consecutive loss (or 1st loss after stepping down from 3)' },
  { counter: 3, payout: 2900, note: 'After 3rd consecutive loss' },
  { counter: 4, payout: 3400, note: 'Maximum loss bonus cap' },
];

export const CS2_BUY_THRESHOLDS = {
  T: {
    fullBuyCost: 4600,
    fullBuyBreakdown: 'AK-47 ($2,700) + Kevlar+Helmet ($1,000) + Smoke ($300) + Flash ($200) + Molotov ($400)',
    forceCost: 2450,
    forceBreakdown: 'Galil AR ($1,800) + Kevlar ($650)',
  },
  CT: {
    fullBuyCost: 5300,
    fullBuyBreakdown: 'M4A4/M4A1-S ($2,900) + Kevlar+Helmet ($1,000) + Kit ($400) + Smoke ($300) + Flash ($200) + Incendiary ($500)',
    forceCost: 2600,
    forceBreakdown: 'FAMAS ($1,950) + Kevlar ($650)',
  },
} as const;

export type Cs2BuyCall = 'Full buy' | 'Force' | 'Eco / save';

export function getCs2BuyCall(side: Cs2Side, money: number): {
  call: Cs2BuyCall;
  fullBuyCost: number;
  forceCost: number;
  shortfallToFull: number;
  guidanceLabel: string;
} {
  const cfg = CS2_BUY_THRESHOLDS[side];
  if (money >= cfg.fullBuyCost) {
    return {
      call: 'Full buy',
      fullBuyCost: cfg.fullBuyCost,
      forceCost: cfg.forceCost,
      shortfallToFull: 0,
      guidanceLabel: `Meets ${side} full-buy benchmark ($${cfg.fullBuyCost.toLocaleString()})`,
    };
  }
  if (money >= cfg.forceCost) {
    return {
      call: 'Force',
      fullBuyCost: cfg.fullBuyCost,
      forceCost: cfg.forceCost,
      shortfallToFull: cfg.fullBuyCost - money,
      guidanceLabel: `Above ${side} force reference ($${cfg.forceCost.toLocaleString()}), $${(cfg.fullBuyCost - money).toLocaleString()} short of full buy`,
    };
  }
  return {
    call: 'Eco / save',
    fullBuyCost: cfg.fullBuyCost,
    forceCost: cfg.forceCost,
    shortfallToFull: cfg.fullBuyCost - money,
    guidanceLabel: `Below ${side} force reference ($${cfg.forceCost.toLocaleString()}) — save for next round`,
  };
}

export type Cs2RoundOutcome = 'win-elim' | 'win-obj' | 'loss';

export interface Cs2RoundInput {
  side: Cs2Side;
  startingMoney: number;
  lossCounter: number; // 0..4
  purchasesCost: number;
  outcome: Cs2RoundOutcome;
  bombPlanted: boolean; // Relevant when side === 'T' (or win-obj on CT defusal implies bomb was planted)
  iPlanted: boolean; // T personal +$300
  iDefused: boolean; // CT personal +$300 on win-obj
  killsByClass: Record<string, number>;
  teamCtKills: number; // CT only: +$50 per T eliminated by any CT
  survivedTimeExpiredWithoutPlant: boolean; // T only on loss when bombPlanted === false -> $0 team income
}

export interface Cs2RoundIncomeBreakdown {
  baseRoundIncome: number;
  plantPersonalBonus: number;
  tPlantedLossTeamBonus: number;
  defusePersonalBonus: number;
  personalKillRewards: number;
  ctTeamKillBonus: number;
  totalIncome: number;
  newLossCounter: number;
  moneyAfterPurchases: number;
  rawMoneyAfterIncome: number;
  nextRoundMoney: number;
  wasCappedAt16k: boolean;
  nextBuyCall: Cs2BuyCall;
  notes: string[];
}

export function getLossBonusForCounter(counter: number): number {
  const clamped = Math.max(
    CS2_ECONOMY_RULES.minLossCounter,
    Math.min(CS2_ECONOMY_RULES.maxLossCounter, Math.round(counter))
  );
  const entry = CS2_LOSS_BONUS_LADDER.find((l) => l.counter === clamped);
  return entry ? entry.payout : 1900;
}

export function calculatePersonalKillRewards(killsByClass: Record<string, number>): number {
  let total = 0;
  for (const cls of CS2_KILL_REWARD_CLASSES) {
    const count = Math.max(0, Math.floor(killsByClass[cls.id] ?? 0));
    total += count * cls.reward;
  }
  return total;
}

export function simulateCs2Round(input: Cs2RoundInput): Cs2RoundIncomeBreakdown {
  const safeMoney = Math.max(0, Math.min(CS2_ECONOMY_RULES.moneyCap, Math.round(input.startingMoney)));
  const safeCost = Math.max(0, Math.round(input.purchasesCost));
  const moneyAfterPurchases = Math.max(0, safeMoney - safeCost);

  const currentCounter = Math.max(
    CS2_ECONOMY_RULES.minLossCounter,
    Math.min(CS2_ECONOMY_RULES.maxLossCounter, Math.round(input.lossCounter))
  );

  let baseRoundIncome = 0;
  let plantPersonalBonus = 0;
  let tPlantedLossTeamBonus = 0;
  let defusePersonalBonus = 0;
  let newLossCounter = currentCounter;
  const notes: string[] = [];

  if (input.outcome === 'win-elim') {
    baseRoundIncome = CS2_ECONOMY_RULES.winByEliminationIncome;
    newLossCounter = Math.max(CS2_ECONOMY_RULES.minLossCounter, currentCounter - 1);
    notes.push(`Win by elimination / CT time expiry: +$${baseRoundIncome.toLocaleString()}`);
    if (input.side === 'T' && input.bombPlanted && input.iPlanted) {
      plantPersonalBonus = CS2_ECONOMY_RULES.planterPersonalBonus;
      notes.push(`Planter bonus: +$${plantPersonalBonus}`);
    }
  } else if (input.outcome === 'win-obj') {
    baseRoundIncome = CS2_ECONOMY_RULES.winByObjectiveIncome;
    newLossCounter = Math.max(CS2_ECONOMY_RULES.minLossCounter, currentCounter - 1);
    if (input.side === 'T') {
      notes.push(`Win by bomb detonation: +$${baseRoundIncome.toLocaleString()} (replaces $600 loss-plant bonus)`);
      if (input.iPlanted) {
        plantPersonalBonus = CS2_ECONOMY_RULES.planterPersonalBonus;
        notes.push(`Planter personal bonus: +$${plantPersonalBonus}`);
      }
    } else {
      notes.push(`Win by bomb defusal: +$${baseRoundIncome.toLocaleString()}`);
      if (input.iDefused) {
        defusePersonalBonus = CS2_ECONOMY_RULES.ctDefuserPersonalBonus;
        notes.push(`Defuser personal bonus: +$${defusePersonalBonus}`);
      }
    }
  } else {
    // Round Loss
    newLossCounter = Math.min(CS2_ECONOMY_RULES.maxLossCounter, currentCounter + 1);

    if (input.side === 'T' && input.survivedTimeExpiredWithoutPlant && !input.bombPlanted) {
      baseRoundIncome = 0;
      notes.push('Survived T time-expired loss without planting: $0 team income');
    } else {
      baseRoundIncome = getLossBonusForCounter(currentCounter);
      notes.push(`Loss bonus (counter ${currentCounter} → ${newLossCounter}): +$${baseRoundIncome.toLocaleString()}`);
    }

    if (input.side === 'T' && input.bombPlanted) {
      tPlantedLossTeamBonus = CS2_ECONOMY_RULES.tPlantedLossTeamBonus;
      notes.push(`Bomb planted on loss team bonus: +$${tPlantedLossTeamBonus} (23 May 2024 rule)`);
      if (input.iPlanted) {
        plantPersonalBonus = CS2_ECONOMY_RULES.planterPersonalBonus;
        notes.push(`Planter personal bonus: +$${plantPersonalBonus}`);
      }
    }
  }

  const personalKillRewards = calculatePersonalKillRewards(input.killsByClass);
  if (personalKillRewards > 0) {
    notes.push(`Personal kill rewards: +$${personalKillRewards.toLocaleString()}`);
  }

  const ctTeamKillBonus =
    input.side === 'CT'
      ? Math.max(0, Math.min(5, Math.floor(input.teamCtKills))) *
        CS2_ECONOMY_RULES.ctTeamKillBonusPerElim
      : 0;
  if (ctTeamKillBonus > 0) {
    notes.push(`CT team kill bonus (${input.teamCtKills} × $50): +$${ctTeamKillBonus}`);
  }

  const totalIncome =
    baseRoundIncome +
    plantPersonalBonus +
    tPlantedLossTeamBonus +
    defusePersonalBonus +
    personalKillRewards +
    ctTeamKillBonus;

  const rawMoneyAfterIncome = moneyAfterPurchases + totalIncome;
  const nextRoundMoney = Math.min(CS2_ECONOMY_RULES.moneyCap, rawMoneyAfterIncome);
  const wasCappedAt16k = rawMoneyAfterIncome > CS2_ECONOMY_RULES.moneyCap;

  const { call: nextBuyCall } = getCs2BuyCall(input.side, nextRoundMoney);

  return {
    baseRoundIncome,
    plantPersonalBonus,
    tPlantedLossTeamBonus,
    defusePersonalBonus,
    personalKillRewards,
    ctTeamKillBonus,
    totalIncome,
    newLossCounter,
    moneyAfterPurchases,
    rawMoneyAfterIncome,
    nextRoundMoney,
    wasCappedAt16k,
    nextBuyCall,
    notes,
  };
}

export function getShopItemsForSide(side: Cs2Side): Cs2ShopItem[] {
  return CS2_SHOP_ITEMS.filter((item) => item.side === 'BOTH' || item.side === side);
}
