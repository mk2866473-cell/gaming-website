/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OsrsSkillMethodOption } from './osrsSkillMethodEngine';

export type OsrsConstructionPlankType = 'Plank' | 'Oak' | 'Teak' | 'Mahogany';

export const OSRS_CONSTRUCTION_PLANK_XP: Record<OsrsConstructionPlankType, number> = {
  Plank: 29,
  Oak: 60,
  Teak: 90,
  Mahogany: 140
};

export interface OsrsConstructionBuild extends OsrsSkillMethodOption {
  category: 'Standard POH Furniture';
  plankType: OsrsConstructionPlankType;
  plankCount: number;
  hasNails: boolean;
  minNailsPerBuild: number;
  requiresDs2: boolean;
  ds2ConstructionReq?: number;
  extraMaterialsNote?: string;
}

/**
 * Verified Standard POH Furniture Builds.
 * Note: Crude wooden chair uses verified 58 XP (not 57).
 * Nails can bend — minNailsPerBuild is "at least"; Wiki training totals assume ~2x nails.
 * Mounted mythical cape requires Dragon Slayer II completion (which requires 50 Construction).
 */
export const OSRS_CONSTRUCTION_BUILDS: ReadonlyArray<OsrsConstructionBuild> = [
  {
    id: 'crude_wooden_chair',
    name: 'Crude wooden chair',
    category: 'Standard POH Furniture',
    requiredLevel: 1,
    xpPerAction: 58,
    plankType: 'Plank',
    plankCount: 2,
    hasNails: true,
    minNailsPerBuild: 2,
    requiresDs2: false,
    materialsSummary: '2 Planks, at least 2 steel nails'
  },
  {
    id: 'wooden_bookcase',
    name: 'Wooden bookcase',
    category: 'Standard POH Furniture',
    requiredLevel: 4,
    xpPerAction: 115,
    plankType: 'Plank',
    plankCount: 4,
    hasNails: true,
    minNailsPerBuild: 4,
    requiresDs2: false,
    materialsSummary: '4 Planks, at least 4 steel nails'
  },
  {
    id: 'wooden_chair',
    name: 'Wooden chair',
    category: 'Standard POH Furniture',
    requiredLevel: 8,
    xpPerAction: 87,
    plankType: 'Plank',
    plankCount: 3,
    hasNails: true,
    minNailsPerBuild: 3,
    requiresDs2: false,
    materialsSummary: '3 Planks, 3 nails'
  },
  {
    id: 'wooden_larder',
    name: 'Wooden larder',
    category: 'Standard POH Furniture',
    requiredLevel: 9,
    xpPerAction: 228,
    plankType: 'Plank',
    plankCount: 8,
    hasNails: true,
    minNailsPerBuild: 8,
    requiresDs2: false,
    materialsSummary: '8 Planks, at least 8 steel nails'
  },
  {
    id: 'oak_chair',
    name: 'Oak chair',
    category: 'Standard POH Furniture',
    requiredLevel: 19,
    xpPerAction: 120,
    plankType: 'Oak',
    plankCount: 2,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '2 Oak planks'
  },
  {
    id: 'oak_dining_table',
    name: 'Oak dining table',
    category: 'Standard POH Furniture',
    requiredLevel: 22,
    xpPerAction: 240,
    plankType: 'Oak',
    plankCount: 4,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '4 Oak planks'
  },
  {
    id: 'oak_armchair',
    name: 'Oak armchair',
    category: 'Standard POH Furniture',
    requiredLevel: 26,
    xpPerAction: 180,
    plankType: 'Oak',
    plankCount: 3,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '3 Oak planks'
  },
  {
    id: 'oak_bookcase',
    name: 'Oak bookcase',
    category: 'Standard POH Furniture',
    requiredLevel: 29,
    xpPerAction: 180,
    plankType: 'Oak',
    plankCount: 3,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '3 Oak planks'
  },
  {
    id: 'carved_oak_table',
    name: 'Carved oak table',
    category: 'Standard POH Furniture',
    requiredLevel: 31,
    xpPerAction: 360,
    plankType: 'Oak',
    plankCount: 6,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '6 Oak planks'
  },
  {
    id: 'oak_larder',
    name: 'Oak larder',
    category: 'Standard POH Furniture',
    requiredLevel: 33,
    xpPerAction: 480,
    plankType: 'Oak',
    plankCount: 8,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '8 Oak planks'
  },
  {
    id: 'mahogany_bookcase',
    name: 'Mahogany bookcase',
    category: 'Standard POH Furniture',
    requiredLevel: 40,
    xpPerAction: 420,
    plankType: 'Mahogany',
    plankCount: 3,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '3 Mahogany planks'
  },
  {
    id: 'mounted_mythical_cape',
    name: 'Mounted mythical cape',
    category: 'Standard POH Furniture',
    requiredLevel: 47,
    xpPerAction: 370,
    plankType: 'Teak',
    plankCount: 3,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: true,
    ds2ConstructionReq: 50,
    extraMaterialsNote: '1 Mythical cape (returned on removal)',
    materialsSummary: '3 Teak planks + 1 Mythical cape (DS2 req)'
  },
  {
    id: 'mahogany_table',
    name: 'Mahogany table',
    category: 'Standard POH Furniture',
    requiredLevel: 52,
    xpPerAction: 840,
    plankType: 'Mahogany',
    plankCount: 6,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '6 Mahogany planks'
  },
  {
    id: 'teak_garden_bench',
    name: 'Teak garden bench',
    category: 'Standard POH Furniture',
    requiredLevel: 66,
    xpPerAction: 540,
    plankType: 'Teak',
    plankCount: 6,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '6 Teak planks'
  },
  {
    id: 'oak_dungeon_door',
    name: 'Oak dungeon door',
    category: 'Standard POH Furniture',
    requiredLevel: 74,
    xpPerAction: 600,
    plankType: 'Oak',
    plankCount: 10,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '10 Oak planks'
  },
  {
    id: 'gnome_bench',
    name: 'Gnome bench',
    category: 'Standard POH Furniture',
    requiredLevel: 77,
    xpPerAction: 840,
    plankType: 'Mahogany',
    plankCount: 6,
    hasNails: false,
    minNailsPerBuild: 0,
    requiresDs2: false,
    materialsSummary: '6 Mahogany planks'
  }
];

export interface OsrsMahoganyHomesTier extends OsrsSkillMethodOption {
  category: 'Mahogany Homes (Average XP per Contract)';
  tierName: 'Beginner' | 'Novice' | 'Adept' | 'Expert';
  plankLabel: string;
  avgPlanksPerContract: number;
  avgSteelBarsPerContract: number;
}

/**
 * Verified Mahogany Homes contract AVERAGES (explicitly averages, not fixed XP).
 * Note: Fixed completion bonus numbers (500/1250/2250/2750) are unverified and omitted.
 */
export const OSRS_MAHOGANY_HOMES_TIERS: ReadonlyArray<OsrsMahoganyHomesTier> = [
  {
    id: 'mh_beginner',
    name: 'Beginner Contract (Avg)',
    tierName: 'Beginner',
    category: 'Mahogany Homes (Average XP per Contract)',
    requiredLevel: 1,
    xpPerAction: 865.01,
    plankLabel: 'Plank',
    avgPlanksPerContract: 9.7,
    avgSteelBarsPerContract: 0.5,
    materialsSummary: 'Avg ~9.7 Planks + 0.5 Steel bars / contract'
  },
  {
    id: 'mh_novice',
    name: 'Novice Contract (Avg)',
    tierName: 'Novice',
    category: 'Mahogany Homes (Average XP per Contract)',
    requiredLevel: 20,
    xpPerAction: 1887.44,
    plankLabel: 'Oak plank',
    avgPlanksPerContract: 9.84,
    avgSteelBarsPerContract: 0.5,
    materialsSummary: 'Avg ~9.84 Oak planks + 0.5 Steel bars / contract'
  },
  {
    id: 'mh_adept',
    name: 'Adept Contract (Avg)',
    tierName: 'Adept',
    category: 'Mahogany Homes (Average XP per Contract)',
    requiredLevel: 50,
    xpPerAction: 3275.58,
    plankLabel: 'Teak plank',
    avgPlanksPerContract: 11.5,
    avgSteelBarsPerContract: 0.5,
    materialsSummary: 'Avg ~11.5 Teak planks + 0.5 Steel bars / contract'
  },
  {
    id: 'mh_expert',
    name: 'Expert Contract (Avg)',
    tierName: 'Expert',
    category: 'Mahogany Homes (Average XP per Contract)',
    requiredLevel: 70,
    xpPerAction: 4373.37,
    plankLabel: 'Mahogany plank',
    avgPlanksPerContract: 12.71,
    avgSteelBarsPerContract: 0.5,
    materialsSummary: 'Avg ~12.71 Mahogany planks + 0.5 Steel bars / contract'
  }
];
