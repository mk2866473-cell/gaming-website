/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CodFovAspectPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  aspect: number;
  description: string;
}

export const COD_FOV_ASPECT_PRESETS: ReadonlyArray<CodFovAspectPreset> = [
  {
    id: '4:3',
    label: '4:3',
    width: 4,
    height: 3,
    aspect: 4 / 3,
    description: 'Classic legacy / stretched aspect ratio',
  },
  {
    id: '16:10',
    label: '16:10',
    width: 16,
    height: 10,
    aspect: 16 / 10,
    description: 'Productivity & competitive stretched format',
  },
  {
    id: '16:9',
    label: '16:9',
    width: 16,
    height: 9,
    aspect: 16 / 9,
    description: 'Call of Duty native reference aspect ratio',
  },
  {
    id: '21:9',
    label: '21:9',
    width: 21,
    height: 9,
    aspect: 21 / 9,
    description: 'Ultrawide monitor standard',
  },
  {
    id: '32:9',
    label: '32:9',
    width: 32,
    height: 9,
    aspect: 32 / 9,
    description: 'Super-ultrawide dual-QHD standard',
  },
];

export const COD_FOV_SLIDER_MIN = 60;
export const COD_FOV_SLIDER_MAX = 120;
export const COD_FOV_SLIDER_DEFAULT = 80;

export const CS2_DEFAULT_VERTICAL_FOV = 73.74; // CS2 locks 90° hFOV at 4:3 -> 2*atan(tan(45°)/(4/3)) = 73.739795°

// === VERIFIED DATA §2 - FOV MODEL ===
// Vertical FOV = 2 × atan( tan(slider ÷ 2) ÷ (16/9) )
// True horizontal FOV = 2 × atan( tan(vertical ÷ 2) × aspect ), aspect = width ÷ height
export function calculateCodVerticalFovRad(sliderDeg: number): number {
  const halfSliderRad = (sliderDeg * Math.PI) / 360;
  return 2 * Math.atan(Math.tan(halfSliderRad) / (16 / 9));
}

export function calculateCodVerticalFovDeg(sliderDeg: number): number {
  return (calculateCodVerticalFovRad(sliderDeg) * 180) / Math.PI;
}

export function calculateCodTrueHorizontalFovDeg(sliderDeg: number, aspect: number): number {
  const vFovRad = calculateCodVerticalFovRad(sliderDeg);
  const trueHRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
  return (trueHRad * 180) / Math.PI;
}

export interface CodFovMetrics {
  sliderValue: number;
  aspectWidth: number;
  aspectHeight: number;
  aspectRatio: number;
  aspectLabel: string;
  verticalFovDeg: number;
  verticalFovFormatted: string;
  trueHorizontalFovDeg: number;
  trueHorizontalFovFormatted: string;
  reference169HorizontalFovDeg: number;
  horizontalDeltaFrom169Deg: number;
}

export function calculateCodFovMetrics(
  sliderValue: number,
  aspectWidth: number,
  aspectHeight: number
): CodFovMetrics {
  const clampedSlider = Math.max(COD_FOV_SLIDER_MIN, Math.min(COD_FOV_SLIDER_MAX, sliderValue));
  const safeW = Math.max(1, aspectWidth);
  const safeH = Math.max(1, aspectHeight);
  const aspect = safeW / safeH;

  const verticalFovDeg = calculateCodVerticalFovDeg(clampedSlider);
  const trueHorizontalFovDeg = calculateCodTrueHorizontalFovDeg(clampedSlider, aspect);
  const reference169HorizontalFovDeg = clampedSlider;
  const horizontalDeltaFrom169Deg = trueHorizontalFovDeg - reference169HorizontalFovDeg;

  let aspectLabel = `${safeW}:${safeH}`;
  const matchedPreset = COD_FOV_ASPECT_PRESETS.find(
    (p) => Math.abs(p.aspect - aspect) < 0.005
  );
  if (matchedPreset) {
    aspectLabel = matchedPreset.label;
  }

  return {
    sliderValue: clampedSlider,
    aspectWidth: safeW,
    aspectHeight: safeH,
    aspectRatio: aspect,
    aspectLabel,
    verticalFovDeg,
    verticalFovFormatted: verticalFovDeg.toFixed(2),
    trueHorizontalFovDeg,
    trueHorizontalFovFormatted: trueHorizontalFovDeg.toFixed(2),
    reference169HorizontalFovDeg,
    horizontalDeltaFrom169Deg,
  };
}

export interface CodFovReferenceRow {
  slider: number;
  verticalFovFormatted: string;
  h43Formatted: string;
  h1610Formatted: string;
  h169Formatted: string;
  h219Formatted: string;
  h329Formatted: string;
}

// Verified Table §2 Reference:
// slider 80 -> vertical 50.53°, H on 21:9 95.52°
// slider 90 -> vertical 58.72°, H on 4:3 73.74°
// slider 100 -> vertical 67.67°, H on 21:9 114.82°
// slider 103 -> vertical 70.53°, H on 21:9 117.56°, H on 32:9 136.62°
// slider 110 -> vertical 77.55°
// slider 120 -> vertical 88.51°, H on 21:9 132.51°, H on 32:9 147.80°
export const COD_FOV_REFERENCE_SLIDERS = [80, 90, 100, 103, 110, 120] as const;

export function buildCodFovReferenceTable(): CodFovReferenceRow[] {
  return COD_FOV_REFERENCE_SLIDERS.map((slider) => {
    const vDeg = calculateCodVerticalFovDeg(slider);
    return {
      slider,
      verticalFovFormatted: vDeg.toFixed(2),
      h43Formatted: calculateCodTrueHorizontalFovDeg(slider, 4 / 3).toFixed(2),
      h1610Formatted: calculateCodTrueHorizontalFovDeg(slider, 16 / 10).toFixed(2),
      h169Formatted: Number(slider).toFixed(2),
      h219Formatted: calculateCodTrueHorizontalFovDeg(slider, 21 / 9).toFixed(2),
      h329Formatted: calculateCodTrueHorizontalFovDeg(slider, 32 / 9).toFixed(2),
    };
  });
}

export interface CodMatchViewResult {
  targetVerticalDeg: number;
  exactSlider: number;
  exactSliderFormatted: string;
  nearestSettableSlider: number;
  canMatchExactly: boolean;
  outOfRangeReason: 'above-120' | 'below-60' | null;
  statusMessage: string;
}

// Cross-game matching through vertical FOV:
// matching CoD slider = 2 × atan( tan(vertical ÷ 2) × (16/9) ), clamped to 60–120
export function calculateMatchingCodSliderFromVertical(
  targetVerticalDeg: number
): CodMatchViewResult {
  const safeV = Math.max(1, Math.min(179, targetVerticalDeg));
  const vRad = (safeV * Math.PI) / 180;
  const sliderRad = 2 * Math.atan(Math.tan(vRad / 2) * (16 / 9));
  const exactSlider = (sliderRad * 180) / Math.PI;

  const isBelowMin = exactSlider < COD_FOV_SLIDER_MIN;
  const isAboveMax = exactSlider > COD_FOV_SLIDER_MAX;
  const canMatchExactly = !isBelowMin && !isAboveMax;

  let outOfRangeReason: 'above-120' | 'below-60' | null = null;
  let statusMessage = '';

  if (isAboveMax) {
    outOfRangeReason = 'above-120';
    statusMessage = `Cannot be matched exactly in Call of Duty (would need a slider of ${exactSlider.toFixed(
      2
    )}, which is above the maximum slider limit of ${COD_FOV_SLIDER_MAX}).`;
  } else if (isBelowMin) {
    outOfRangeReason = 'below-60';
    statusMessage = `Cannot be matched exactly in Call of Duty (would need a slider of ${exactSlider.toFixed(
      2
    )}, which is below the minimum slider limit of ${COD_FOV_SLIDER_MIN}).`;
  } else {
    statusMessage = `Produces CoD slider ${exactSlider.toFixed(2)} (nearest in-game integer: ${Math.round(
      exactSlider
    )}).`;
  }

  const nearestSettableSlider = Math.max(
    COD_FOV_SLIDER_MIN,
    Math.min(COD_FOV_SLIDER_MAX, Math.round(exactSlider))
  );

  return {
    targetVerticalDeg: safeV,
    exactSlider,
    exactSliderFormatted: exactSlider.toFixed(2),
    nearestSettableSlider,
    canMatchExactly,
    outOfRangeReason,
    statusMessage,
  };
}

export const COD_ADS_FOV_EXPLANATION = {
  title: 'Call of Duty ADS Field of View: Affected vs. Independent',
  independent:
    'Independent: Aiming down sights zooms to the weapon optic\'s intended magnification value regardless of your FOV slider setting. This applies to iron sights and low-magnification optics, while high-magnification sniper scopes retain their designed magnification.',
  affected:
    'Affected: The Aim Down Sights view scales dynamically with your custom FOV slider setting. Choosing Affected prevents violent zoom jumps and visual recoil kicks when aiming with iron sights or reflex optics at higher FOVs (e.g. 100–120).',
  disclaimer:
    'Activision publishes no numeric ADS FOV formulas or weapon-optic FOV lookup tables. Per verified guidelines, no unverified ADS FOV numbers are computed.',
};
