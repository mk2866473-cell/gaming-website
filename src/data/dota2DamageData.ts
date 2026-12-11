/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DamageModifierItem {
  id: string;
  name: string;
  cost: number;
  side: 'attacker' | 'defender';
  type: 'physical' | 'magic';
  armorDelta?: number; // positive adds armor to defender, negative reduces defender armor
  flatPhysBlock?: number; // e.g. Vanguard 50, Crimson Guard 75
  magicResPct?: number; // defensive magic resistance source (multiplicative)
  magicAmpPct?: number; // offensive magic damage amplification (e.g. Ethereal +40%, Shiva +15%)
  spellAmpPct?: number; // attacker spell amp (e.g. Kaya +8%)
  bonusRawDamage?: number; // attacker physical damage (e.g. Desolator +50)
  magicBarrier?: number; // e.g. Pipe 450
  note: string;
}

export const DOTA2_DAMAGE_MODIFIERS: DamageModifierItem[] = [
  // Defender Physical Items
  {
    id: 'def-blade-mail',
    name: 'Blade Mail',
    cost: 2100,
    side: 'defender',
    type: 'physical',
    armorDelta: 7,
    note: '+7 Armor (returns 85% active damage)',
  },
  {
    id: 'def-lotus-orb',
    name: 'Lotus Orb',
    cost: 3850,
    side: 'defender',
    type: 'physical',
    armorDelta: 10,
    note: '+10 Armor & spell reflect',
  },
  {
    id: 'def-assault-cuirass',
    name: 'Assault Cuirass',
    cost: 5125,
    side: 'defender',
    type: 'physical',
    armorDelta: 15,
    note: '+10 item + 5 Aura (+15 Armor total)',
  },
  {
    id: 'def-shivas-guard',
    name: "Shiva's Guard",
    cost: 5175,
    side: 'defender',
    type: 'physical',
    armorDelta: 15,
    note: '+15 Armor against physical attacks',
  },
  {
    id: 'def-crimson-guard',
    name: 'Crimson Guard',
    cost: 3725,
    side: 'defender',
    type: 'physical',
    armorDelta: 8,
    flatPhysBlock: 75,
    note: '+8 Armor & 75 flat physical attack block (Guard)',
  },

  // Attacker Physical Armor Shred Items
  {
    id: 'atk-orb-corrosion',
    name: 'Orb of Corrosion',
    cost: 875,
    side: 'attacker',
    type: 'physical',
    armorDelta: -3,
    note: '-3 Target Armor debuff on hit',
  },
  {
    id: 'atk-desolator',
    name: 'Desolator',
    cost: 3500,
    side: 'attacker',
    type: 'physical',
    armorDelta: -6,
    bonusRawDamage: 50,
    note: '+50 Attack Damage & -6 Target Armor corruption',
  },
  {
    id: 'atk-assault-cuirass',
    name: 'Assault Cuirass (Enemy Aura)',
    cost: 5125,
    side: 'attacker',
    type: 'physical',
    armorDelta: -5,
    note: '-5 Armor aura to nearby enemies',
  },

  // Defender Magic Resistance Items
  {
    id: 'def-cloak',
    name: 'Cloak',
    cost: 800,
    side: 'defender',
    type: 'magic',
    magicResPct: 20,
    note: '+20% Magic Resistance (multiplicative)',
  },
  {
    id: 'def-glimmer-cape',
    name: 'Glimmer Cape',
    cost: 2150,
    side: 'defender',
    type: 'magic',
    magicResPct: 25,
    magicBarrier: 300,
    note: '+25% Magic Resistance & 300 Magic Barrier active',
  },
  {
    id: 'def-eternal-shroud',
    name: 'Eternal Shroud',
    cost: 3600,
    side: 'defender',
    type: 'magic',
    magicResPct: 25,
    note: '+25% Magic Resistance (+up to 24% passive stacks)',
  },
  {
    id: 'def-pipe',
    name: 'Pipe of Insight',
    cost: 3725,
    side: 'defender',
    type: 'magic',
    magicResPct: 25,
    magicBarrier: 450,
    note: '+25% Magic Res & 450 Magic Damage Barrier',
  },
  {
    id: 'def-bkb',
    name: 'Black King Bar (Active)',
    cost: 4050,
    side: 'defender',
    type: 'magic',
    magicResPct: 60,
    note: '+60% Magic Resistance while Avatar is active',
  },

  // Attacker Magic Amplification Items
  {
    id: 'atk-kaya',
    name: 'Kaya / Kaya & Sange',
    cost: 2100,
    side: 'attacker',
    type: 'magic',
    spellAmpPct: 8,
    note: '+8% Spell Amplification on outgoing spells',
  },
  {
    id: 'atk-shivas-amp',
    name: "Shiva's Guard (Enemy Blast)",
    cost: 5175,
    side: 'attacker',
    type: 'magic',
    magicAmpPct: 15,
    note: '+15% incoming Spell Damage amplification on debuffed targets',
  },
  {
    id: 'atk-ethereal',
    name: 'Ethereal Blade (Ether Blast)',
    cost: 5375,
    side: 'attacker',
    type: 'magic',
    magicAmpPct: 40,
    note: '-40% Magic Resistance (+40% magic damage amplification)',
  },
];

export interface DamageComparisonResult {
  // Physical without items
  baseArmor: number;
  basePhysMultiplier: number;
  basePhysReductionPct: number;
  basePhysDamageDealt: number;
  basePhysEhp: number;
  basePhysHitsToKill: number;

  // Physical with items
  modifiedArmor: number;
  modifiedRawPhys: number;
  modifiedPhysMultiplier: number;
  modifiedPhysReductionPct: number;
  modifiedPhysDamageDealt: number;
  modifiedPhysEhp: number;
  modifiedPhysHitsToKill: number;
  flatPhysBlocked: number;

  // Magic without items
  baseMagicResPct: number;
  baseMagicMultiplier: number;
  baseMagicDamageDealt: number;
  baseMagicEhp: number;
  baseMagicCastsToKill: number;

  // Magic with items
  modifiedMagicResPct: number;
  modifiedRawMagic: number;
  modifiedMagicMultiplier: number;
  modifiedMagicDamageDealt: number;
  modifiedMagicEhp: number;
  modifiedMagicCastsToKill: number;
  magicBarrierTotal: number;
}

export function getArmorMultiplier(armor: number): number {
  return 1 - (0.06 * armor) / (1 + 0.06 * Math.abs(armor));
}

export function calculateDota2Damage(params: {
  rawPhysicalDamage: number;
  rawMagicDamage: number;
  targetHp: number;
  targetBaseArmor: number;
  targetBaseMagicResPct: number;
  activeModifierIds: string[];
}): DamageComparisonResult {
  const {
    rawPhysicalDamage,
    rawMagicDamage,
    targetHp,
    targetBaseArmor,
    targetBaseMagicResPct,
    activeModifierIds,
  } = params;

  const activeItems = DOTA2_DAMAGE_MODIFIERS.filter((m) => activeModifierIds.includes(m.id));

  // --- PHYSICAL BASE (WITHOUT ITEMS) ---
  const basePhysMultiplier = getArmorMultiplier(targetBaseArmor);
  const basePhysReductionPct = Number(((1 - basePhysMultiplier) * 100).toFixed(1));
  const basePhysDamageDealt = Number((rawPhysicalDamage * basePhysMultiplier).toFixed(1));
  const basePhysEhp = Math.round(targetHp / Math.max(0.05, basePhysMultiplier));
  const basePhysHitsToKill =
    basePhysDamageDealt > 0 ? Math.ceil(targetHp / basePhysDamageDealt) : Infinity;

  // --- PHYSICAL WITH ITEMS ---
  let armorDeltaSum = 0;
  let bonusPhysDmg = 0;
  let flatPhysBlocked = 0;

  for (const item of activeItems) {
    if (item.armorDelta) armorDeltaSum += item.armorDelta;
    if (item.bonusRawDamage) bonusPhysDmg += item.bonusRawDamage;
    if (item.flatPhysBlock) flatPhysBlocked += item.flatPhysBlock;
  }

  const modifiedArmor = Number((targetBaseArmor + armorDeltaSum).toFixed(1));
  const modifiedRawPhys = rawPhysicalDamage + bonusPhysDmg;
  const modifiedPhysMultiplier = getArmorMultiplier(modifiedArmor);
  const modifiedPhysReductionPct = Number(((1 - modifiedPhysMultiplier) * 100).toFixed(1));
  const postBlockRaw = Math.max(0, modifiedRawPhys - flatPhysBlocked);
  const modifiedPhysDamageDealt = Number((postBlockRaw * modifiedPhysMultiplier).toFixed(1));
  const modifiedPhysEhp = Math.round(targetHp / Math.max(0.05, modifiedPhysMultiplier));
  const modifiedPhysHitsToKill =
    modifiedPhysDamageDealt > 0 ? Math.ceil(targetHp / modifiedPhysDamageDealt) : Infinity;

  // --- MAGIC BASE (WITHOUT ITEMS) ---
  const baseMagicResFrac = Math.min(0.95, Math.max(-1, targetBaseMagicResPct / 100));
  const baseMagicMultiplier = 1 - baseMagicResFrac;
  const baseMagicDamageDealt = Number((rawMagicDamage * baseMagicMultiplier).toFixed(1));
  const baseMagicEhp = Math.round(targetHp / Math.max(0.05, baseMagicMultiplier));
  const baseMagicCastsToKill =
    baseMagicDamageDealt > 0 ? Math.ceil(targetHp / baseMagicDamageDealt) : Infinity;

  // --- MAGIC WITH ITEMS ---
  // Multiplicative resistance stacking: KeepFactor = (1 - BaseRes) * Π(1 - ItemRes_i)
  let magicKeepFactor = 1 - baseMagicResFrac;
  let spellAmpSum = 0;
  let incomingMagicAmpProduct = 1;
  let magicBarrierTotal = 0;

  for (const item of activeItems) {
    if (item.magicResPct) {
      magicKeepFactor *= 1 - item.magicResPct / 100;
    }
    if (item.spellAmpPct) {
      spellAmpSum += item.spellAmpPct / 100;
    }
    if (item.magicAmpPct) {
      incomingMagicAmpProduct *= 1 + item.magicAmpPct / 100;
    }
    if (item.magicBarrier) {
      magicBarrierTotal += item.magicBarrier;
    }
  }

  const modifiedRawMagic = Math.round(rawMagicDamage * (1 + spellAmpSum));
  const effectiveMagicResFrac = 1 - magicKeepFactor;
  const modifiedMagicResPct = Number((effectiveMagicResFrac * 100).toFixed(1));
  const modifiedMagicMultiplier = magicKeepFactor * incomingMagicAmpProduct;
  const grossMagicDealt = modifiedRawMagic * modifiedMagicMultiplier;
  const modifiedMagicDamageDealt = Number(Math.max(0, grossMagicDealt - magicBarrierTotal).toFixed(1));
  const modifiedMagicEhp = Math.round(
    (targetHp + magicBarrierTotal) / Math.max(0.05, modifiedMagicMultiplier)
  );
  const modifiedMagicCastsToKill =
    modifiedMagicDamageDealt > 0
      ? Math.ceil((targetHp + magicBarrierTotal) / Math.max(1, grossMagicDealt))
      : Infinity;

  return {
    baseArmor: targetBaseArmor,
    basePhysMultiplier: Number(basePhysMultiplier.toFixed(3)),
    basePhysReductionPct,
    basePhysDamageDealt,
    basePhysEhp,
    basePhysHitsToKill,
    modifiedArmor,
    modifiedRawPhys,
    modifiedPhysMultiplier: Number(modifiedPhysMultiplier.toFixed(3)),
    modifiedPhysReductionPct,
    modifiedPhysDamageDealt,
    modifiedPhysEhp,
    modifiedPhysHitsToKill,
    flatPhysBlocked,
    baseMagicResPct: targetBaseMagicResPct,
    baseMagicMultiplier: Number(baseMagicMultiplier.toFixed(3)),
    baseMagicDamageDealt,
    baseMagicEhp,
    baseMagicCastsToKill,
    modifiedMagicResPct,
    modifiedRawMagic,
    modifiedMagicMultiplier: Number(modifiedMagicMultiplier.toFixed(3)),
    modifiedMagicDamageDealt,
    modifiedMagicEhp,
    modifiedMagicCastsToKill,
    magicBarrierTotal,
  };
}
