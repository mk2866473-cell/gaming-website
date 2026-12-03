/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GunLabLevelStep {
  level: number;
  perk: string;
  stepMaterials: number;
  stepPaints: number;
  cumulativeMaterials: number;
  cumulativePaints: number;
}

export const PUBG_GUN_LAB_STANDARD_TRACK: ReadonlyArray<GunLabLevelStep> = [
  {
    level: 1,
    perk: 'Basic Appearance',
    stepMaterials: 0,
    stepPaints: 0,
    cumulativeMaterials: 0,
    cumulativePaints: 0,
  },
  {
    level: 2,
    perk: 'Kill Effect',
    stepMaterials: 2,
    stepPaints: 25,
    cumulativeMaterials: 2,
    cumulativePaints: 25,
  },
  {
    level: 3,
    perk: 'Advanced Form',
    stepMaterials: 3,
    stepPaints: 40,
    cumulativeMaterials: 5,
    cumulativePaints: 65,
  },
  {
    level: 4,
    perk: 'Elimination Broadcast (Kill Message)',
    stepMaterials: 4,
    stepPaints: 55,
    cumulativeMaterials: 9,
    cumulativePaints: 120,
  },
  {
    level: 5,
    perk: 'On-Hit Effect',
    stepMaterials: 5,
    stepPaints: 70,
    cumulativeMaterials: 14,
    cumulativePaints: 190,
  },
  {
    level: 6,
    perk: 'Final Form',
    stepMaterials: 6,
    stepPaints: 80,
    cumulativeMaterials: 20,
    cumulativePaints: 270,
  },
  {
    level: 7,
    perk: 'Loot Crate',
    stepMaterials: 7,
    stepPaints: 100,
    cumulativeMaterials: 27,
    cumulativePaints: 370,
  },
];

export const PUBG_GUN_LAB_NOTES = {
  verifiedScope:
    'This table applies to the verified 7-level standard upgradable weapon track (M416 Glacier canonical example; the same step pattern is published for The Fool and other standard 7-level Lab weapons). Other weapon classes or special skins may use different step tables — only this 7-level track is verified.',
  resourceSources:
    'Materials come from lucky spins, crates, and Royale Pass. Paints come from the Royale Pass, events, and dismantling duplicate items.',
  rngUcDisclaimer:
    'There is no fixed UC price per material because spin outcomes are random. Published estimates for spinning to 27 materials range roughly from ~45,000 to ~100,000 UC across sources due to RNG.',
} as const;

export interface GunLabStepRowResult extends GunLabLevelStep {
  status: 'unlocked' | 'planned' | 'beyond';
  rangeMaterialsFromCurrent: number;
  rangePaintsFromCurrent: number;
  remainingMaterialsAfterOwned: number;
  remainingPaintsAfterOwned: number;
}

export interface GunLabCalculationResult {
  currentLevel: number;
  targetLevel: number;
  ownedMaterials: number;
  ownedPaints: number;
  rawStepMaterialsNeeded: number;
  rawStepPaintsNeeded: number;
  targetCumulativeMaterials: number;
  targetCumulativePaints: number;
  currentCumulativeMaterials: number;
  currentCumulativePaints: number;
  netMaterialsNeeded: number;
  netPaintsNeeded: number;
  surplusMaterials: number;
  surplusPaints: number;
  ucPerMaterialEstimate: number | null;
  estimatedUcForNetMaterials: number | null;
  estimatedUcForFullRangeMaterials: number | null;
  rows: GunLabStepRowResult[];
}

export function calculateGunLabUpgrade(params: {
  currentLevel: number;
  targetLevel: number;
  ownedMaterials: number;
  ownedPaints: number;
  ucPerMaterialEstimate?: number | null;
}): GunLabCalculationResult {
  const clampedCurrent = Math.max(1, Math.min(7, Math.round(params.currentLevel)));
  const clampedTarget = Math.max(
    clampedCurrent,
    Math.min(7, Math.round(params.targetLevel))
  );
  const ownedMaterials = Math.max(0, Math.round(params.ownedMaterials || 0));
  const ownedPaints = Math.max(0, Math.round(params.ownedPaints || 0));

  const currentRow =
    PUBG_GUN_LAB_STANDARD_TRACK.find((r) => r.level === clampedCurrent) ??
    PUBG_GUN_LAB_STANDARD_TRACK[0];
  const targetRow =
    PUBG_GUN_LAB_STANDARD_TRACK.find((r) => r.level === clampedTarget) ??
    PUBG_GUN_LAB_STANDARD_TRACK[PUBG_GUN_LAB_STANDARD_TRACK.length - 1];

  const rawStepMaterialsNeeded = Math.max(
    0,
    targetRow.cumulativeMaterials - currentRow.cumulativeMaterials
  );
  const rawStepPaintsNeeded = Math.max(
    0,
    targetRow.cumulativePaints - currentRow.cumulativePaints
  );

  const netMaterialsNeeded = Math.max(0, rawStepMaterialsNeeded - ownedMaterials);
  const netPaintsNeeded = Math.max(0, rawStepPaintsNeeded - ownedPaints);

  const surplusMaterials = Math.max(0, ownedMaterials - rawStepMaterialsNeeded);
  const surplusPaints = Math.max(0, ownedPaints - rawStepPaintsNeeded);

  const validEstimate =
    params.ucPerMaterialEstimate !== undefined &&
    params.ucPerMaterialEstimate !== null &&
    Number.isFinite(params.ucPerMaterialEstimate) &&
    params.ucPerMaterialEstimate > 0
      ? params.ucPerMaterialEstimate
      : null;

  const estimatedUcForNetMaterials =
    validEstimate !== null ? Math.round(netMaterialsNeeded * validEstimate) : null;
  const estimatedUcForFullRangeMaterials =
    validEstimate !== null
      ? Math.round(rawStepMaterialsNeeded * validEstimate)
      : null;

  const rows: GunLabStepRowResult[] = PUBG_GUN_LAB_STANDARD_TRACK.map((step) => {
    const status: GunLabStepRowResult['status'] =
      step.level <= clampedCurrent
        ? 'unlocked'
        : step.level <= clampedTarget
          ? 'planned'
          : 'beyond';

    const rangeMaterialsFromCurrent = Math.max(
      0,
      step.cumulativeMaterials - currentRow.cumulativeMaterials
    );
    const rangePaintsFromCurrent = Math.max(
      0,
      step.cumulativePaints - currentRow.cumulativePaints
    );

    return {
      ...step,
      status,
      rangeMaterialsFromCurrent,
      rangePaintsFromCurrent,
      remainingMaterialsAfterOwned: Math.max(
        0,
        rangeMaterialsFromCurrent - ownedMaterials
      ),
      remainingPaintsAfterOwned: Math.max(
        0,
        rangePaintsFromCurrent - ownedPaints
      ),
    };
  });

  return {
    currentLevel: clampedCurrent,
    targetLevel: clampedTarget,
    ownedMaterials,
    ownedPaints,
    rawStepMaterialsNeeded,
    rawStepPaintsNeeded,
    targetCumulativeMaterials: targetRow.cumulativeMaterials,
    targetCumulativePaints: targetRow.cumulativePaints,
    currentCumulativeMaterials: currentRow.cumulativeMaterials,
    currentCumulativePaints: currentRow.cumulativePaints,
    netMaterialsNeeded,
    netPaintsNeeded,
    surplusMaterials,
    surplusPaints,
    ucPerMaterialEstimate: validEstimate,
    estimatedUcForNetMaterials,
    estimatedUcForFullRangeMaterials,
    rows,
  };
}
