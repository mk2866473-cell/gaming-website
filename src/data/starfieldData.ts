/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const CONTAINER_CAPACITIES = {
  small: 75,
  medium: 150,
  large: 300
} as const;

export const CONTAINER_MASS_CAPACITY = CONTAINER_CAPACITIES.large;

export const RAW_RESOURCE_MASS = {
  Aldumite: 1.9,
  Alkanes: 0.6,
  Aluminum: 0.5,
  Antimony: 0.8,
  Beryllium: 0.5,
  Biosuppressant: 0.5,
  Caesium: 0.8,
  Cobalt: 0.6,
  Copper: 0.6,
  Cosmetic: 0.5,
  Dysprosium: 1.4,
  Europium: 1.0,
  Fiber: 0.5,
  Gold: 0.8,
  Indicite: 2.3,
  'Ionic Liquids': 0.8,
  Iron: 0.6,
  Lithium: 0.5,
  Lubricant: 0.5,
  Membrane: 0.5,
  'Memory Substrate': 1.4,
  Neodymium: 0.8,
  Nickel: 0.6,
  Palladium: 0.7,
  Plutonium: 1.6,
  Polymer: 0.5,
  Rothicite: 2.2,
  Silver: 0.6,
  Solvent: 0.5,
  Tantalum: 0.9,
  Tasine: 1.2,
  Tetrafluorides: 0.7,
  Tungsten: 0.7,
  Uranium: 0.7,
  Vanadium: 0.7,
  Veryl: 0.9,
  Vytinium: 2.5,
  Ytterbium: 1.2
} as const;

export type RawResourceName = keyof typeof RAW_RESOURCE_MASS;

export type ComponentName =
  | 'Adaptive Frame'
  | 'Austenitic Manifold'
  | 'Comm Relay'
  | 'Isocentered Magnet'
  | 'Isotopic Coolant'
  | 'Mag Pressure Tank'
  | 'Monopropellant'
  | 'Polytextile'
  | 'Reactive Gauge'
  | 'Tau Grade Rheostat'
  | 'Zero Wire'
  | 'Drilling Rig'
  | 'Molecular Sieve'
  | 'Paramagnon Conductor'
  | 'Positron Battery'
  | 'Semimetal Wafer'
  | 'Supercooled Magnet'
  | 'Zero-G Gimbal'
  | 'Control Rod'
  | 'Microsecond Regulator'
  | 'Nuclear Fuel Rod'
  | 'Power Circuit'
  | 'Sterile Nanotubes'
  | 'Aldumite Drilling Rig'
  | 'Indicite Wafer'
  | 'Rothicite Magnet'
  | 'Substrate Molecule Sieve'
  | 'Tasine Superconductor'
  | 'Veryl-Treated Manifold'
  | 'Vytinium Fuel Rod';

export type IngredientName = RawResourceName | ComponentName;

export interface ManufacturedComponentRecipe {
  id: string;
  name: ComponentName;
  tier: 1 | 2 | 3 | 4;
  category: 'simple' | 'advanced' | 'industrial' | 'superior';
  mass: number;
  value: number;
  description: string;
  ingredients: ReadonlyArray<{ name: IngredientName; quantity: number }>;
}

export interface RawElement {
  id: RawResourceName;
  name: RawResourceName;
  symbol: string;
  type: 'solid' | 'liquid' | 'gas' | 'organic';
  mass: number;
}

export const RAW_RESOURCE_METADATA: Record<RawResourceName, { symbol: string; type: 'solid' | 'liquid' | 'gas' | 'organic' }> = {
  Aldumite: { symbol: 'Ad', type: 'solid' },
  Alkanes: { symbol: 'HnC', type: 'gas' },
  Aluminum: { symbol: 'Al', type: 'solid' },
  Antimony: { symbol: 'Sb', type: 'solid' },
  Beryllium: { symbol: 'Be', type: 'solid' },
  Biosuppressant: { symbol: 'Bio', type: 'organic' },
  Caesium: { symbol: 'Cs', type: 'liquid' },
  Cobalt: { symbol: 'Co', type: 'solid' },
  Copper: { symbol: 'Cu', type: 'solid' },
  Cosmetic: { symbol: 'Cos', type: 'organic' },
  Dysprosium: { symbol: 'Dy', type: 'solid' },
  Europium: { symbol: 'Eu', type: 'solid' },
  Fiber: { symbol: 'Fib', type: 'organic' },
  Gold: { symbol: 'Au', type: 'solid' },
  Indicite: { symbol: 'Ie', type: 'solid' },
  'Ionic Liquids': { symbol: 'IL', type: 'liquid' },
  Iron: { symbol: 'Fe', type: 'solid' },
  Lithium: { symbol: 'Li', type: 'solid' },
  Lubricant: { symbol: 'Lub', type: 'organic' },
  Membrane: { symbol: 'Mem', type: 'organic' },
  'Memory Substrate': { symbol: 'MemS', type: 'organic' },
  Neodymium: { symbol: 'Nd', type: 'solid' },
  Nickel: { symbol: 'Ni', type: 'solid' },
  Palladium: { symbol: 'Pd', type: 'solid' },
  Plutonium: { symbol: 'Pu', type: 'solid' },
  Polymer: { symbol: 'Pol', type: 'organic' },
  Rothicite: { symbol: 'Rc', type: 'solid' },
  Silver: { symbol: 'Ag', type: 'solid' },
  Solvent: { symbol: 'Sol', type: 'organic' },
  Tantalum: { symbol: 'Ta', type: 'solid' },
  Tasine: { symbol: 'Tsn', type: 'liquid' },
  Tetrafluorides: { symbol: 'xF4', type: 'liquid' },
  Tungsten: { symbol: 'W', type: 'solid' },
  Uranium: { symbol: 'U', type: 'solid' },
  Vanadium: { symbol: 'V', type: 'solid' },
  Veryl: { symbol: 'Vr', type: 'solid' },
  Vytinium: { symbol: 'Vy', type: 'solid' },
  Ytterbium: { symbol: 'Yb', type: 'solid' }
};

export const RAW_ELEMENTS: Record<string, RawElement> = (Object.keys(RAW_RESOURCE_MASS) as RawResourceName[]).reduce(
  (acc, name) => {
    const meta = RAW_RESOURCE_METADATA[name];
    acc[name] = {
      id: name,
      name,
      symbol: meta.symbol,
      type: meta.type,
      mass: RAW_RESOURCE_MASS[name]
    };
    return acc;
  },
  {} as Record<string, RawElement>
);

export const STARFIELD_COMPONENTS: readonly ManufacturedComponentRecipe[] = [
  // TIER 1 (11)
  {
    id: 'adaptive_frame',
    name: 'Adaptive Frame',
    tier: 1,
    category: 'simple',
    mass: 1.0,
    value: 20,
    description: 'Basic structural frame used in outpost buildings, extractors, and storage containers.',
    ingredients: [
      { name: 'Aluminum', quantity: 1 },
      { name: 'Iron', quantity: 1 }
    ]
  },
  {
    id: 'austenitic_manifold',
    name: 'Austenitic Manifold',
    tier: 1,
    category: 'simple',
    mass: 2.0,
    value: 28,
    description: 'Corrosion-resistant alloy manifold used in advanced outpost fabrication and reactors.',
    ingredients: [
      { name: 'Iron', quantity: 2 },
      { name: 'Nickel', quantity: 2 },
      { name: 'Reactive Gauge', quantity: 1 }
    ]
  },
  {
    id: 'comm_relay',
    name: 'Comm Relay',
    tier: 1,
    category: 'simple',
    mass: 1.5,
    value: 30,
    description: 'Sub-space communication module required for cargo links and mission boards.',
    ingredients: [
      { name: 'Isocentered Magnet', quantity: 1 },
      { name: 'Tau Grade Rheostat', quantity: 1 }
    ]
  },
  {
    id: 'isocentered_magnet',
    name: 'Isocentered Magnet',
    tier: 1,
    category: 'simple',
    mass: 1.0,
    value: 24,
    description: 'Magnetic core component used in generators, relays, and superconducting assemblies.',
    ingredients: [
      { name: 'Nickel', quantity: 1 },
      { name: 'Cobalt', quantity: 1 }
    ]
  },
  {
    id: 'isotopic_coolant',
    name: 'Isotopic Coolant',
    tier: 1,
    category: 'simple',
    mass: 1.0,
    value: 26,
    description: 'Thermal transfer coolant used in reactors, cryogenic magnets, and control rods.',
    ingredients: [
      { name: 'Tetrafluorides', quantity: 1 },
      { name: 'Ionic Liquids', quantity: 1 }
    ]
  },
  {
    id: 'mag_pressure_tank',
    name: 'Mag Pressure Tank',
    tier: 1,
    category: 'simple',
    mass: 1.5,
    value: 28,
    description: 'Reinforced pressure vessel for propellants and molecular sieves.',
    ingredients: [
      { name: 'Aluminum', quantity: 2 },
      { name: 'Nickel', quantity: 1 }
    ]
  },
  {
    id: 'monopropellant',
    name: 'Monopropellant',
    tier: 1,
    category: 'simple',
    mass: 2.0,
    value: 38,
    description: 'Stabilized thruster fuel container used in industrial outpost systems.',
    ingredients: [
      { name: 'Alkanes', quantity: 2 },
      { name: 'Mag Pressure Tank', quantity: 1 },
      { name: 'Reactive Gauge', quantity: 1 }
    ]
  },
  {
    id: 'polytextile',
    name: 'Polytextile',
    tier: 1,
    category: 'simple',
    mass: 1.0,
    value: 24,
    description: 'Synthetic woven composite used in outpost interiors and filtration media.',
    ingredients: [
      { name: 'Fiber', quantity: 2 },
      { name: 'Cosmetic', quantity: 1 }
    ]
  },
  {
    id: 'reactive_gauge',
    name: 'Reactive Gauge',
    tier: 1,
    category: 'simple',
    mass: 1.0,
    value: 26,
    description: 'Precision pressure sensor used in extractors, manifolds, and drilling rigs.',
    ingredients: [
      { name: 'Aluminum', quantity: 2 },
      { name: 'Copper', quantity: 1 }
    ]
  },
  {
    id: 'tau_grade_rheostat',
    name: 'Tau Grade Rheostat',
    tier: 1,
    category: 'simple',
    mass: 1.0,
    value: 24,
    description: 'Electrical resistance regulator used in power systems and relays.',
    ingredients: [
      { name: 'Copper', quantity: 1 },
      { name: 'Beryllium', quantity: 1 }
    ]
  },
  {
    id: 'zero_wire',
    name: 'Zero Wire',
    tier: 1,
    category: 'simple',
    mass: 0.8,
    value: 26,
    description: 'Low-impedance wiring used in research electronics and wafer fabrication.',
    ingredients: [
      { name: 'Copper', quantity: 1 },
      { name: 'Silver', quantity: 1 }
    ]
  },

  // TIER 2 (7)
  {
    id: 'drilling_rig',
    name: 'Drilling Rig',
    tier: 2,
    category: 'advanced',
    mass: 3.5,
    value: 60,
    description: 'Heavy tungsten boring assembly required for commercial and industrial extractors.',
    ingredients: [
      { name: 'Tungsten', quantity: 3 },
      { name: 'Lubricant', quantity: 2 },
      { name: 'Reactive Gauge', quantity: 1 }
    ]
  },
  {
    id: 'molecular_sieve',
    name: 'Molecular Sieve',
    tier: 2,
    category: 'advanced',
    mass: 3.0,
    value: 64,
    description: 'Membrane filtration module used in sterile nanotubes and chemical separation.',
    ingredients: [
      { name: 'Ionic Liquids', quantity: 2 },
      { name: 'Mag Pressure Tank', quantity: 1 },
      { name: 'Membrane', quantity: 2 }
    ]
  },
  {
    id: 'paramagnon_conductor',
    name: 'Paramagnon Conductor',
    tier: 2,
    category: 'advanced',
    mass: 2.5,
    value: 74,
    description: 'High-efficiency magnetic conductor used in power circuits and Tasine superconductors.',
    ingredients: [
      { name: 'Neodymium', quantity: 1 },
      { name: 'Gold', quantity: 1 },
      { name: 'Zero Wire', quantity: 3 }
    ]
  },
  {
    id: 'positron_battery',
    name: 'Positron Battery',
    tier: 2,
    category: 'advanced',
    mass: 2.8,
    value: 68,
    description: 'High-density antimatter energy cell used in power circuits and outpost turrets.',
    ingredients: [
      { name: 'Vanadium', quantity: 2 },
      { name: 'Antimony', quantity: 2 },
      { name: 'Tau Grade Rheostat', quantity: 1 }
    ]
  },
  {
    id: 'semimetal_wafer',
    name: 'Semimetal Wafer',
    tier: 2,
    category: 'advanced',
    mass: 2.0,
    value: 72,
    description: 'Semiconductor wafer used in nuclear fuel rods, Indicite wafers, and Rothicite magnets.',
    ingredients: [
      { name: 'Gold', quantity: 2 },
      { name: 'Antimony', quantity: 2 },
      { name: 'Zero Wire', quantity: 1 }
    ]
  },
  {
    id: 'supercooled_magnet',
    name: 'Supercooled Magnet',
    tier: 2,
    category: 'advanced',
    mass: 3.5,
    value: 78,
    description: 'Cryogenic electromagnet used in microsecond regulators and Rothicite magnets.',
    ingredients: [
      { name: 'Neodymium', quantity: 3 },
      { name: 'Isocentered Magnet', quantity: 1 },
      { name: 'Isotopic Coolant', quantity: 1 }
    ]
  },
  {
    id: 'zero_g_gimbal',
    name: 'Zero-G Gimbal',
    tier: 2,
    category: 'advanced',
    mass: 3.0,
    value: 68,
    description: 'Stabilized gyroscopic mount for heavy outpost machinery.',
    ingredients: [
      { name: 'Tantalum', quantity: 2 },
      { name: 'Isocentered Magnet', quantity: 1 },
      { name: 'Lubricant', quantity: 2 }
    ]
  },

  // TIER 3 (5)
  {
    id: 'control_rod',
    name: 'Control Rod',
    tier: 3,
    category: 'industrial',
    mass: 4.5,
    value: 112,
    description: 'Neutron-absorbing core assembly required for high-output outpost reactors.',
    ingredients: [
      { name: 'Dysprosium', quantity: 3 },
      { name: 'Austenitic Manifold', quantity: 1 },
      { name: 'Isotopic Coolant', quantity: 1 }
    ]
  },
  {
    id: 'microsecond_regulator',
    name: 'Microsecond Regulator',
    tier: 3,
    category: 'industrial',
    mass: 4.0,
    value: 130,
    description: 'Ultra-fast timing controller required for Aldumite drilling rigs.',
    ingredients: [
      { name: 'Lithium', quantity: 2 },
      { name: 'Europium', quantity: 4 },
      { name: 'Supercooled Magnet', quantity: 1 },
      { name: 'Tau Grade Rheostat', quantity: 1 }
    ]
  },
  {
    id: 'nuclear_fuel_rod',
    name: 'Nuclear Fuel Rod',
    tier: 3,
    category: 'industrial',
    mass: 4.0,
    value: 116,
    description: 'Enriched uranium fuel rod used in outpost reactors and Vytinium fuel rods.',
    ingredients: [
      { name: 'Uranium', quantity: 3 },
      { name: 'Semimetal Wafer', quantity: 1 },
      { name: 'Solvent', quantity: 2 }
    ]
  },
  {
    id: 'power_circuit',
    name: 'Power Circuit',
    tier: 3,
    category: 'industrial',
    mass: 4.2,
    value: 140,
    description: 'Heavy-duty power distribution board for advanced outpost infrastructure.',
    ingredients: [
      { name: 'Palladium', quantity: 4 },
      { name: 'Polymer', quantity: 2 },
      { name: 'Positron Battery', quantity: 1 },
      { name: 'Paramagnon Conductor', quantity: 1 }
    ]
  },
  {
    id: 'sterile_nanotubes',
    name: 'Sterile Nanotubes',
    tier: 3,
    category: 'industrial',
    mass: 2.5,
    value: 108,
    description: 'Purified carbon-vanadium nanotube array used in Substrate Molecule Sieves.',
    ingredients: [
      { name: 'Vanadium', quantity: 2 },
      { name: 'Molecular Sieve', quantity: 1 },
      { name: 'Solvent', quantity: 2 }
    ]
  },

  // TIER 4 (7)
  {
    id: 'aldumite_drilling_rig',
    name: 'Aldumite Drilling Rig',
    tier: 4,
    category: 'superior',
    mass: 7.5,
    value: 260,
    description: 'Top-tier exotic bore rig for late-game multiplex manufacturing.',
    ingredients: [
      { name: 'Aldumite', quantity: 4 },
      { name: 'Caesium', quantity: 2 },
      { name: 'Drilling Rig', quantity: 1 },
      { name: 'Microsecond Regulator', quantity: 1 }
    ]
  },
  {
    id: 'indicite_wafer',
    name: 'Indicite Wafer',
    tier: 4,
    category: 'superior',
    mass: 6.0,
    value: 240,
    description: 'Unique exotic semiconductor required for Vytinium Fuel Rods.',
    ingredients: [
      { name: 'Indicite', quantity: 4 },
      { name: 'Caesium', quantity: 2 },
      { name: 'Semimetal Wafer', quantity: 1 },
      { name: 'Solvent', quantity: 2 }
    ]
  },
  {
    id: 'rothicite_magnet',
    name: 'Rothicite Magnet',
    tier: 4,
    category: 'superior',
    mass: 6.5,
    value: 250,
    description: 'Unique Rothicite magnetic core manufactured via multiplex fabricator.',
    ingredients: [
      { name: 'Rothicite', quantity: 4 },
      { name: 'Lithium', quantity: 2 },
      { name: 'Semimetal Wafer', quantity: 1 },
      { name: 'Supercooled Magnet', quantity: 1 }
    ]
  },
  {
    id: 'substrate_molecule_sieve',
    name: 'Substrate Molecule Sieve',
    tier: 4,
    category: 'superior',
    mass: 5.5,
    value: 255,
    description: 'Bio-engineered molecular separator built from sterile nanotubes and memory substrate.',
    ingredients: [
      { name: 'Biosuppressant', quantity: 2 },
      { name: 'Memory Substrate', quantity: 3 },
      { name: 'Molecular Sieve', quantity: 1 },
      { name: 'Sterile Nanotubes', quantity: 2 }
    ]
  },
  {
    id: 'tasine_superconductor',
    name: 'Tasine Superconductor',
    tier: 4,
    category: 'superior',
    mass: 5.5,
    value: 245,
    description: 'Exotic liquid-stabilized superconductor assembly.',
    ingredients: [
      { name: 'Tasine', quantity: 4 },
      { name: 'Polymer', quantity: 2 },
      { name: 'Palladium', quantity: 2 },
      { name: 'Paramagnon Conductor', quantity: 1 }
    ]
  },
  {
    id: 'veryl_treated_manifold',
    name: 'Veryl-Treated Manifold',
    tier: 4,
    category: 'superior',
    mass: 6.0,
    value: 235,
    description: 'High-pressure Veryl-reinforced industrial manifold.',
    ingredients: [
      { name: 'Veryl', quantity: 4 },
      { name: 'Ytterbium', quantity: 2 },
      { name: 'Austenitic Manifold', quantity: 1 },
      { name: 'Lubricant', quantity: 2 }
    ]
  },
  {
    id: 'vytinium_fuel_rod',
    name: 'Vytinium Fuel Rod',
    tier: 4,
    category: 'superior',
    mass: 9.0,
    value: 340,
    description: 'Highest-tier manufactured item in Starfield for XP farming and outpost power.',
    ingredients: [
      { name: 'Vytinium', quantity: 4 },
      { name: 'Plutonium', quantity: 2 },
      { name: 'Indicite Wafer', quantity: 1 },
      { name: 'Nuclear Fuel Rod', quantity: 1 }
    ]
  }
];

export const MANUFACTURED_ITEMS: Record<string, ManufacturedComponentRecipe> = STARFIELD_COMPONENTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, ManufacturedComponentRecipe>
);

const RECIPE_MAP: Readonly<Record<ComponentName, ManufacturedComponentRecipe>> = STARFIELD_COMPONENTS.reduce(
  (acc, recipe) => {
    acc[recipe.name] = recipe;
    return acc;
  },
  {} as Record<ComponentName, ManufacturedComponentRecipe>
);

function isComponentName(name: IngredientName): name is ComponentName {
  return Object.prototype.hasOwnProperty.call(RECIPE_MAP, name);
}

export interface RawResourceRollupRow {
  name: RawResourceName;
  quantity: number;
  unitMass: number;
  totalMass: number;
  containers: number;
}

export interface IntermediateComponentRow {
  name: ComponentName;
  tier: 1 | 2 | 3 | 4;
  quantity: number;
}

export interface StarfieldManufacturingRollup {
  rawResources: RawResourceRollupRow[];
  intermediateComponents: IntermediateComponentRow[];
  totalRawUnits: number;
  grandTotalMass: number;
  grandTotalContainers: number;
  totalRequestedComponents: number;
}

function cleanMass(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function calculateStarfieldManufacturingChain(
  quantities: Partial<Record<ComponentName, number>>,
  containerCapacity: number = CONTAINER_MASS_CAPACITY
): StarfieldManufacturingRollup {
  const rawCounts: Partial<Record<RawResourceName, number>> = {};
  const intermediateCounts: Partial<Record<ComponentName, number>> = {};
  let totalRequestedComponents = 0;

  const expand = (componentName: ComponentName, qty: number, isRootRequest: boolean) => {
    if (qty <= 0) return;
    if (!isRootRequest) {
      intermediateCounts[componentName] = (intermediateCounts[componentName] ?? 0) + qty;
    }
    const recipe = RECIPE_MAP[componentName];
    for (const ing of recipe.ingredients) {
      const needed = ing.quantity * qty;
      if (isComponentName(ing.name)) {
        expand(ing.name, needed, false);
      } else {
        rawCounts[ing.name] = (rawCounts[ing.name] ?? 0) + needed;
      }
    }
  };

  for (const comp of STARFIELD_COMPONENTS) {
    const rawQty = quantities[comp.name] ?? 0;
    const qty = Math.max(0, Math.round(Number.isFinite(rawQty) ? rawQty : 0));
    if (qty > 0) {
      totalRequestedComponents += qty;
      expand(comp.name, qty, true);
    }
  }

  let totalRawUnits = 0;
  let grandTotalMass = 0;
  let grandTotalContainers = 0;

  const rawResources: RawResourceRollupRow[] = (Object.keys(rawCounts) as RawResourceName[])
    .map((name) => {
      const quantity = rawCounts[name] ?? 0;
      const unitMass = RAW_RESOURCE_MASS[name];
      const totalMass = cleanMass(quantity * unitMass);
      const containers = Math.ceil(totalMass / containerCapacity);
      totalRawUnits += quantity;
      grandTotalMass = cleanMass(grandTotalMass + totalMass);
      grandTotalContainers += containers;
      return {
        name,
        quantity,
        unitMass,
        totalMass,
        containers
      };
    })
    .sort((a, b) => b.totalMass - a.totalMass || a.name.localeCompare(b.name));

  const intermediateComponents: IntermediateComponentRow[] = (
    Object.keys(intermediateCounts) as ComponentName[]
  )
    .map((name) => ({
      name,
      tier: RECIPE_MAP[name].tier,
      quantity: intermediateCounts[name] ?? 0
    }))
    .sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));

  return {
    rawResources,
    intermediateComponents,
    totalRawUnits,
    grandTotalMass,
    grandTotalContainers,
    totalRequestedComponents
  };
}

export interface ExtractorTier {
  id: string;
  name: string;
  baseRatePerMin: number;
  powerRequired: number;
}

export const EXTRACTOR_TIERS: ExtractorTier[] = [
  { id: 'standard', name: 'Extractor - Standard', baseRatePerMin: 1.0, powerRequired: 5 },
  { id: 'commercial', name: 'Extractor - Commercial', baseRatePerMin: 2.0, powerRequired: 10 },
  { id: 'industrial', name: 'Extractor - Industrial', baseRatePerMin: 3.5, powerRequired: 20 }
];

export interface RecipeBreakdown {
  targetItem: ManufacturedComponentRecipe;
  targetQuantity: number;
  rawElementTotals: Record<string, number>;
  rawTotalMass: number;
  intermediateComponents: Array<{ itemId: string; name: string; quantity: number }>;
  totalMass: number;
  totalValue: number;
  extractionMinutes: number;
  containersNeeded: number;
}

export function calculateOutpostProduction(
  targetItemId: string,
  targetQuantity: number,
  extractorTierId: string,
  outpostPerkBonus: number = 0,
  containerCapacity: number = CONTAINER_CAPACITIES.large
): RecipeBreakdown | null {
  const targetItem = MANUFACTURED_ITEMS[targetItemId];
  if (!targetItem) return null;

  const rollup = calculateStarfieldManufacturingChain(
    { [targetItem.name]: targetQuantity },
    containerCapacity
  );

  const rawElementTotals: Record<string, number> = {};
  rollup.rawResources.forEach(r => {
    rawElementTotals[r.name] = r.quantity;
  });

  const intermediateComponents = rollup.intermediateComponents.map(c => ({
    itemId: RECIPE_MAP[c.name]?.id || c.name,
    name: c.name,
    quantity: c.quantity
  }));

  const extTier = EXTRACTOR_TIERS.find(t => t.id === extractorTierId) || EXTRACTOR_TIERS[0];
  const effectiveRatePerMin = extTier.baseRatePerMin * (1 + outpostPerkBonus);

  let maxRawQty = 0;
  rollup.rawResources.forEach(r => {
    if (r.quantity > maxRawQty) maxRawQty = r.quantity;
  });

  const extractionMinutes = Math.ceil(maxRawQty / Math.max(0.1, effectiveRatePerMin));

  return {
    targetItem,
    targetQuantity,
    rawElementTotals,
    rawTotalMass: rollup.grandTotalMass,
    intermediateComponents,
    totalMass: cleanMass(targetItem.mass * targetQuantity),
    totalValue: targetItem.value * targetQuantity,
    extractionMinutes,
    containersNeeded: rollup.grandTotalContainers
  };
}

export const STARFIELD_FAQS = [
  {
    question: 'How do Outpost Fabricators work in Starfield?',
    answer: 'Simple, Compound, and Multiplex Fabricators pull required elements or intermediate components from linked Storage Containers or Cargo Links and craft manufactured components automatically.'
  },
  {
    question: 'What sizes of Storage Containers exist in Starfield?',
    answer: 'Solid, Liquid, Gas, and Warehouse Storage Containers hold 75 Mass (Small), 150 Mass (Medium), or 300 Mass (Large, unlocked via Outpost Engineering).'
  },
  {
    question: 'How do I increase raw element extraction rates?',
    answer: 'Upgrade from Standard Extractors to Commercial or Industrial Extractors, and invest points in the Outpost Management skill.'
  }
];
