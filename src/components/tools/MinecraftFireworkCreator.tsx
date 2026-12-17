/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Rocket,
  Sparkles,
  Terminal,
  Wand2,
} from 'lucide-react';
import { copyTextWithFallback } from './MinecraftBannerDesigner';

export type FireworkShapeId =
  | 'small_ball'
  | 'large_ball'
  | 'star'
  | 'burst'
  | 'creeper';

export interface MinecraftDye {
  id: string;
  name: string;
  hex: string;
  textDark?: boolean;
}

export const MINECRAFT_DYES: MinecraftDye[] = [
  { id: 'white', name: 'White Dye', hex: '#F9FFFE', textDark: true },
  { id: 'light_gray', name: 'Light Gray Dye', hex: '#9D9D97', textDark: true },
  { id: 'gray', name: 'Gray Dye', hex: '#474F52' },
  { id: 'black', name: 'Black Dye', hex: '#26262C' },
  { id: 'brown', name: 'Brown Dye', hex: '#835432' },
  { id: 'red', name: 'Red Dye', hex: '#B02E26' },
  { id: 'orange', name: 'Orange Dye', hex: '#F9801D', textDark: true },
  { id: 'yellow', name: 'Yellow Dye', hex: '#FED83D', textDark: true },
  { id: 'lime', name: 'Lime Dye', hex: '#80C71F', textDark: true },
  { id: 'green', name: 'Green Dye', hex: '#5E7C16' },
  { id: 'cyan', name: 'Cyan Dye', hex: '#169C9C' },
  { id: 'light_blue', name: 'Light Blue Dye', hex: '#3AB3DA', textDark: true },
  { id: 'blue', name: 'Blue Dye', hex: '#3C44AA' },
  { id: 'purple', name: 'Purple Dye', hex: '#8932B8' },
  { id: 'magenta', name: 'Magenta Dye', hex: '#C74EBD' },
  { id: 'pink', name: 'Pink Dye', hex: '#F38BAA', textDark: true },
];

// Official Minecraft Java DyeColor firework integer RGB values
const FIREWORK_JAVA_COLOR_INT: Record<string, number> = {
  white: 15790320,
  light_gray: 11250603,
  gray: 4408131,
  black: 1973019,
  brown: 5320730,
  red: 11743532,
  orange: 15435844,
  yellow: 14602026,
  lime: 4312372,
  green: 3887386,
  cyan: 2651799,
  light_blue: 6719955,
  blue: 2437522,
  purple: 8073150,
  magenta: 12801229,
  pink: 14188952,
};

const LEGACY_FIREWORK_TYPE_ID: Record<FireworkShapeId, number> = {
  small_ball: 0,
  large_ball: 1,
  star: 2,
  creeper: 3,
  burst: 4,
};

function exportCanvasToPng(
  canvas: HTMLCanvasElement | null,
  filename: string
): Promise<boolean> {
  return new Promise((resolve) => {
    if (!canvas) {
      resolve(false);
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve(true);
    }, 'image/png');
  });
}

export interface FireworkShapeOption {
  id: FireworkShapeId;
  label: string;
  itemName: string | null;
  note: string;
}

export const FIREWORK_SHAPES: FireworkShapeOption[] = [
  {
    id: 'small_ball',
    label: 'Small Ball',
    itemName: null,
    note: 'Default sphere (no modifier item)',
  },
  {
    id: 'large_ball',
    label: 'Large Ball',
    itemName: 'Fire Charge',
    note: 'Requires 1 Fire Charge',
  },
  {
    id: 'star',
    label: 'Star-Shaped',
    itemName: 'Gold Nugget',
    note: 'Requires 1 Gold Nugget',
  },
  {
    id: 'burst',
    label: 'Burst',
    itemName: 'Feather',
    note: 'Requires 1 Feather',
  },
  {
    id: 'creeper',
    label: 'Creeper Face',
    itemName: 'Mob Head',
    note: 'Requires 1 Mob Head (any type)',
  },
];

export interface FireworkRecipeInput {
  primaryDyeIds: string[];
  fadeDyeIds: string[];
  shape: FireworkShapeId;
  twinkle: boolean;
  trail: boolean;
  gunpowderCount: number; // 1..3
  starCount: number; // 0..7
}

export interface RecipeItemCount {
  item: string;
  count: number;
  category: 'base' | 'dye' | 'shape' | 'effect' | 'fade';
  colorHex?: string;
}

export interface FireworkRecipeResult {
  valid: boolean;
  error?: string;
  flightDuration: number;
  approxFuseNote: string;
  rocketsYield: number;
  starSlotsUsed: number;
  starExceeds3x3Grid: boolean;
  starSlotsRemaining: number;
  perStarIngredients: RecipeItemCount[];
  rocketAssemblyIngredients: RecipeItemCount[];
  totalIngredients: RecipeItemCount[];
  primaryDyes: MinecraftDye[];
  fadeDyes: MinecraftDye[];
  shapeInfo: FireworkShapeOption;
  maxSplashDamageNote: string;
}

const FLIGHT_NOTES: Record<number, string> = {
  1: 'Approx. 0.5–1.0s fuse (~12–22 blocks vertical height)',
  2: 'Approx. 1.1–1.6s fuse (~23–39 blocks vertical height)',
  3: 'Approx. 1.7–2.2s fuse (~40–60 blocks vertical height)',
};

export function calculateFireworkRecipe(
  input: FireworkRecipeInput
): FireworkRecipeResult {
  const {
    primaryDyeIds,
    fadeDyeIds,
    shape,
    twinkle,
    trail,
    gunpowderCount,
    starCount,
  } = input;

  const shapeInfo =
    FIREWORK_SHAPES.find((s) => s.id === shape) ?? FIREWORK_SHAPES[0];

  const primaryDyes = primaryDyeIds
    .map((id) => MINECRAFT_DYES.find((d) => d.id === id))
    .filter((d): d is MinecraftDye => Boolean(d));

  const fadeDyes = fadeDyeIds
    .map((id) => MINECRAFT_DYES.find((d) => d.id === id))
    .filter((d): d is MinecraftDye => Boolean(d));

  const clampedGunpowder = Math.min(3, Math.max(1, Math.round(gunpowderCount)));
  const clampedStars = Math.min(7, Math.max(0, Math.round(starCount)));

  const starSlotsUsed =
    1 +
    primaryDyes.length +
    (shapeInfo.itemName ? 1 : 0) +
    (twinkle ? 1 : 0) +
    (trail ? 1 : 0);

  const starExceeds3x3Grid = starSlotsUsed > 9;
  const starSlotsRemaining = Math.max(0, 9 - starSlotsUsed);

  let error: string | undefined;
  if (
    !Number.isFinite(gunpowderCount) ||
    gunpowderCount < 1 ||
    gunpowderCount > 3
  ) {
    error = 'Rocket gunpowder count must be between 1 and 3.';
  } else if (!Number.isFinite(starCount) || starCount < 0 || starCount > 7) {
    error = 'Number of Firework Stars in a rocket must be between 0 and 7.';
  } else if (primaryDyes.length < 1 || primaryDyes.length > 8) {
    error = 'Select between 1 and 8 primary dye colors for a Firework Star.';
  } else if (fadeDyes.length > 8) {
    error = 'Fade effects can use at most 8 dye colors.';
  }

  const perStarIngredients: RecipeItemCount[] = [];
  if (clampedStars >= 0) {
    perStarIngredients.push({
      item: 'Gunpowder (star base)',
      count: 1,
      category: 'base',
    });
    for (const dye of primaryDyes) {
      perStarIngredients.push({
        item: dye.name,
        count: 1,
        category: 'dye',
        colorHex: dye.hex,
      });
    }
    if (shapeInfo.itemName) {
      perStarIngredients.push({
        item: `${shapeInfo.itemName} (${shapeInfo.label})`,
        count: 1,
        category: 'shape',
      });
    }
    if (twinkle) {
      perStarIngredients.push({
        item: 'Glowstone Dust (Twinkle)',
        count: 1,
        category: 'effect',
      });
    }
    if (trail) {
      perStarIngredients.push({
        item: 'Diamond (Trail)',
        count: 1,
        category: 'effect',
      });
    }
    for (const fade of fadeDyes) {
      perStarIngredients.push({
        item: `${fade.name} (Fade step)`,
        count: 1,
        category: 'fade',
        colorHex: fade.hex,
      });
    }
  }

  const rocketAssemblyIngredients: RecipeItemCount[] = [
    { item: 'Paper', count: 1, category: 'base' },
    {
      item: 'Gunpowder (flight duration)',
      count: clampedGunpowder,
      category: 'base',
    },
  ];
  if (clampedStars > 0) {
    rocketAssemblyIngredients.push({
      item: 'Crafted Firework Star',
      count: clampedStars,
      category: 'base',
    });
  }

  // Combine total raw materials needed for 1 batch (yields 3 Firework Rockets)
  const totalsMap = new Map<string, RecipeItemCount>();
  const addTotal = (entry: RecipeItemCount) => {
    const existing = totalsMap.get(entry.item);
    if (existing) {
      existing.count += entry.count;
    } else {
      totalsMap.set(entry.item, { ...entry });
    }
  };

  addTotal({ item: 'Paper', count: 1, category: 'base' });
  addTotal({
    item: 'Gunpowder',
    count: clampedGunpowder + clampedStars,
    category: 'base',
  });

  if (clampedStars > 0) {
    for (const dye of primaryDyes) {
      addTotal({
        item: dye.name,
        count: clampedStars,
        category: 'dye',
        colorHex: dye.hex,
      });
    }
    if (shapeInfo.itemName) {
      addTotal({
        item: shapeInfo.itemName,
        count: clampedStars,
        category: 'shape',
      });
    }
    if (twinkle) {
      addTotal({
        item: 'Glowstone Dust',
        count: clampedStars,
        category: 'effect',
      });
    }
    if (trail) {
      addTotal({
        item: 'Diamond',
        count: clampedStars,
        category: 'effect',
      });
    }
    for (const fade of fadeDyes) {
      addTotal({
        item: `${fade.name} (Fade)`,
        count: clampedStars,
        category: 'fade',
        colorHex: fade.hex,
      });
    }
  }

  const totalIngredients = Array.from(totalsMap.values());

  const maxSplashDamageNote =
    clampedStars === 0
      ? '0 splash damage — safe for Elytra boosting'
      : `Up to ${5 + clampedStars * 2} max explosion damage at center when fired from a crossbow (${clampedStars} star${clampedStars > 1 ? 's' : ''})`;

  return {
    valid: !error,
    error,
    flightDuration: clampedGunpowder,
    approxFuseNote: FLIGHT_NOTES[clampedGunpowder] ?? FLIGHT_NOTES[1],
    rocketsYield: 3,
    starSlotsUsed,
    starExceeds3x3Grid,
    starSlotsRemaining,
    perStarIngredients,
    rocketAssemblyIngredients,
    totalIngredients,
    primaryDyes,
    fadeDyes,
    shapeInfo,
    maxSplashDamageNote,
  };
}

// Creeper face 8x8 bitmap for the Creeper Firework Star shape
const CREEPER_MASK: Array<[number, number]> = (() => {
  const pts: Array<[number, number]> = [];
  // Left eye (x: -3..-1.5, y: -3..-1.5)
  for (let x = -3; x <= -1.2; x += 0.6) {
    for (let y = -3; y <= -1.2; y += 0.6) {
      pts.push([x, y]);
    }
  }
  // Right eye (x: 1.2..3, y: -3..-1.2)
  for (let x = 1.2; x <= 3; x += 0.6) {
    for (let y = -3; y <= -1.2; y += 0.6) {
      pts.push([x, y]);
    }
  }
  // Nose/mouth center (x: -1..1, y: -0.6..1.4)
  for (let x = -1; x <= 1; x += 0.55) {
    for (let y = -0.6; y <= 1.2; y += 0.55) {
      pts.push([x, y]);
    }
  }
  // Left & right mustache columns (x: -2..-1 and 1..2, y: 0.4..2.8)
  for (let y = 0.4; y <= 2.8; y += 0.55) {
    pts.push([-2, y], [-1.4, y], [1.4, y], [2, y]);
  }
  return pts;
})();

interface BurstParticle {
  vx: number;
  vy: number;
  color: string;
  fadeColor?: string;
  size: number;
  phase: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  if (Number.isNaN(n)) return [255, 255, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}

function createBurstParticles(
  shape: FireworkShapeId,
  colors: string[],
  fadeColors: string[]
): BurstParticle[] {
  const palette = colors.length > 0 ? colors : ['#FED83D'];
  const particles: BurstParticle[] = [];

  const pickColor = (i: number) => palette[i % palette.length];
  const pickFade = (i: number) =>
    fadeColors.length > 0 ? fadeColors[i % fadeColors.length] : undefined;

  if (shape === 'creeper') {
    CREEPER_MASK.forEach(([mx, my], idx) => {
      const jitterX = (((idx * 37) % 11) - 5) * 0.03;
      const jitterY = (((idx * 53) % 11) - 5) * 0.03;
      particles.push({
        vx: (mx / 3.4 + jitterX) * 1.1,
        vy: (my / 3.4 + jitterY) * 1.1,
        color: pickColor(idx),
        fadeColor: pickFade(idx),
        size: 3.1,
        phase: (idx * 0.7) % (Math.PI * 2),
      });
    });
    return particles;
  }

  if (shape === 'star') {
    const spikes = 5;
    const total = 85;
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2;
      // Modulate radius for 5-pointed star outline + fill rings
      const starWave = Math.cos(angle * spikes - Math.PI / 2);
      const rFactor = 0.55 + 0.45 * ((starWave + 1) / 2);
      const ringScale = i % 3 === 0 ? 0.65 : 1.0;
      particles.push({
        vx: Math.cos(angle) * rFactor * ringScale * 1.08,
        vy: Math.sin(angle) * rFactor * ringScale * 1.08,
        color: pickColor(i),
        fadeColor: pickFade(i),
        size: i % 3 === 0 ? 2.2 : 2.9,
        phase: (i * 0.5) % (Math.PI * 2),
      });
    }
    return particles;
  }

  if (shape === 'burst') {
    const total = 70;
    for (let i = 0; i < total; i++) {
      const frac = i / total;
      // Upward cone spray (-145 deg to -35 deg)
      const angle = -Math.PI * 0.82 + frac * Math.PI * 0.64;
      const speed = 0.45 + ((i * 19) % 10) * 0.075;
      particles.push({
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 0.12,
        color: pickColor(i),
        fadeColor: pickFade(i),
        size: 2.6,
        phase: (i * 0.6) % (Math.PI * 2),
      });
    }
    return particles;
  }

  // small_ball or large_ball
  const count = shape === 'large_ball' ? 115 : 58;
  const maxSpeed = shape === 'large_ball' ? 1.15 : 0.78;
  for (let i = 0; i < count; i++) {
    const goldenAngle = i * 2.3999632;
    const radiusNorm = Math.sqrt((i + 0.5) / count);
    const speed = (0.3 + 0.7 * radiusNorm) * maxSpeed;
    particles.push({
      vx: Math.cos(goldenAngle) * speed,
      vy: Math.sin(goldenAngle) * speed,
      color: pickColor(i),
      fadeColor: pickFade(i),
      size: shape === 'large_ball' ? 3.1 : 2.5,
      phase: (i * 0.45) % (Math.PI * 2),
    });
  }
  return particles;
}

export default function MinecraftFireworkCreator() {
  const [primaryDyeIds, setPrimaryDyeIds] = useState<string[]>([
    'red',
    'yellow',
  ]);
  const [fadeDyeIds, setFadeDyeIds] = useState<string[]>([]);
  const [shape, setShape] = useState<FireworkShapeId>('large_ball');
  const [twinkle, setTwinkle] = useState<boolean>(true);
  const [trail, setTrail] = useState<boolean>(false);
  const [gunpowderCount, setGunpowderCount] = useState<number>(2);
  const [starCount, setStarCount] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [replaySeed, setReplaySeed] = useState<number>(0);
  const [giveVersion, setGiveVersion] = useState<'java-121' | 'java-1204'>('java-121');
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);
  const [downloadedPng, setDownloadedPng] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(
    () =>
      calculateFireworkRecipe({
        primaryDyeIds,
        fadeDyeIds,
        shape,
        twinkle,
        trail,
        gunpowderCount,
        starCount,
      }),
    [
      primaryDyeIds,
      fadeDyeIds,
      shape,
      twinkle,
      trail,
      gunpowderCount,
      starCount,
    ]
  );

  const togglePrimaryDye = (id: string) => {
    setPrimaryDyeIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev; // Keep at least 1 primary dye
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 8) return prev;
      return [...prev, id];
    });
  };

  const toggleFadeDye = (id: string) => {
    setFadeDyeIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 8) return prev;
      return [...prev, id];
    });
  };

  const handleReset = () => {
    setPrimaryDyeIds(['red', 'yellow']);
    setFadeDyeIds([]);
    setShape('large_ball');
    setTwinkle(true);
    setTrail(false);
    setGunpowderCount(2);
    setStarCount(1);
    setIsPlaying(true);
    setReplaySeed((s) => s + 1);
  };

  const giveCommand = useMemo(() => {
    const flight = Math.min(3, Math.max(1, Math.round(gunpowderCount)));
    const stars = Math.min(7, Math.max(0, Math.round(starCount)));
    const primaryInts = primaryDyeIds
      .map((id) => FIREWORK_JAVA_COLOR_INT[id])
      .filter((v): v is number => typeof v === 'number');
    const safeColors = primaryInts.length > 0 ? primaryInts : [FIREWORK_JAVA_COLOR_INT.white];
    const fadeInts = fadeDyeIds
      .map((id) => FIREWORK_JAVA_COLOR_INT[id])
      .filter((v): v is number => typeof v === 'number');

    if (giveVersion === 'java-121') {
      if (stars === 0) {
        return `/give @p minecraft:firework_rocket[minecraft:fireworks={flight_duration:${flight}}] 1`;
      }
      const parts: string[] = [
        `shape:"${shape}"`,
        `colors:[I;${safeColors.join(',')}]`,
      ];
      if (fadeInts.length > 0) {
        parts.push(`fade_colors:[I;${fadeInts.join(',')}]`);
      }
      if (trail) {
        parts.push('has_trail:true');
      }
      if (twinkle) {
        parts.push('has_twinkle:true');
      }
      const singleExplosion = `{${parts.join(',')}}`;
      const explosions = Array.from({ length: stars }, () => singleExplosion).join(',');
      return `/give @p minecraft:firework_rocket[minecraft:fireworks={flight_duration:${flight},explosions:[${explosions}]}] 1`;
    }

    // Legacy Java 1.14–1.20.4 NBT format
    if (stars === 0) {
      return `/give @p minecraft:firework_rocket{Fireworks:{Flight:${flight}}} 1`;
    }
    const legacyParts: string[] = [
      `Type:${LEGACY_FIREWORK_TYPE_ID[shape] ?? 0}`,
    ];
    if (twinkle) {
      legacyParts.push('Flicker:1b');
    }
    if (trail) {
      legacyParts.push('Trail:1b');
    }
    legacyParts.push(`Colors:[I;${safeColors.join(',')}]`);
    if (fadeInts.length > 0) {
      legacyParts.push(`FadeColors:[I;${fadeInts.join(',')}]`);
    }
    const legacySingle = `{${legacyParts.join(',')}}`;
    const legacyExplosions = Array.from({ length: stars }, () => legacySingle).join(',');
    return `/give @p minecraft:firework_rocket{Fireworks:{Flight:${flight},Explosions:[${legacyExplosions}]}} 1`;
  }, [fadeDyeIds, giveVersion, gunpowderCount, primaryDyeIds, shape, starCount, trail, twinkle]);

  const handleCopyCommand = async () => {
    const ok = await copyTextWithFallback(giveCommand);
    if (ok) {
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    }
  };

  const handleDownloadPng = async () => {
    const filename = `minecraft-firework-${shape}-flight${gunpowderCount}.png`;
    const ok = await exportCanvasToPng(canvasRef.current, filename);
    if (ok) {
      setDownloadedPng(true);
      setTimeout(() => setDownloadedPng(false), 1800);
    }
  };

  // Animated HTML5 Canvas Preview
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const primaryColors = result.primaryDyes.map((d) => d.hex);
    const fadeColors = result.fadeDyes.map((d) => d.hex);
    const particles = createBurstParticles(shape, primaryColors, fadeColors);

    let animId = 0;
    const startTime = performance.now();
    // Loop duration: ascent phase + burst phase
    const ascentDuration = 450 + gunpowderCount * 180;
    const burstDuration = 1900;
    const cycleDuration = ascentDuration + burstDuration;

    const drawFrame = (now: number) => {
      const elapsed = isPlaying
        ? (now - startTime) % cycleDuration
        : ascentDuration + burstDuration * 0.42;

      // Night sky backdrop
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#070b18');
      skyGrad.addColorStop(1, '#10182f');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle horizon stars
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let s = 0; s < 18; s++) {
        const sx = ((s * 97 + 23) % (width - 20)) + 10;
        const sy = ((s * 59 + 11) % (height - 70)) + 10;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      // Burst center scales subtly higher with flight duration 1..3
      const burstCenterX = width / 2;
      const burstCenterY =
        shape === 'burst'
          ? height * (0.64 - gunpowderCount * 0.04)
          : height * (0.56 - gunpowderCount * 0.07);

      if (elapsed < ascentDuration) {
        // Rocket launch trail
        const p = elapsed / ascentDuration;
        const currentY = height - 18 - (height - 18 - burstCenterY) * p;

        ctx.strokeStyle = 'rgba(255, 220, 140, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(burstCenterX, Math.min(height - 10, currentY + 34));
        ctx.lineTo(burstCenterX, currentY);
        ctx.stroke();

        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath();
        ctx.arc(burstCenterX, currentY, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (starCount === 0) {
        // Blank Elytra rocket (smoke puff only, no star burst)
        const bt = (elapsed - ascentDuration) / burstDuration;
        const alpha = Math.max(0, 1 - bt * 1.4);
        ctx.fillStyle = `rgba(203, 213, 225, ${alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(burstCenterX, burstCenterY, 8 + bt * 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(226, 232, 240, ${Math.max(0.55, alpha)})`;
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          `Blank Rocket (Flight ${gunpowderCount}) — No Explosion`,
          burstCenterX,
          burstCenterY + 46
        );
      } else {
        const bt = (elapsed - ascentDuration) / burstDuration;
        const radiusScale = Math.min(width, height) * 0.36;
        const gravity = shape === 'creeper' ? 14 : 26;
        const visibleStars = Math.min(7, Math.max(1, starCount));

        // Central flash right on detonation
        if (bt < 0.14) {
          const flashAlpha = (1 - bt / 0.14) * 0.7;
          ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
          ctx.beginPath();
          ctx.arc(burstCenterX, burstCenterY, 22 * (1 - bt * 3), 0, Math.PI * 2);
          ctx.fill();
        }

        // Render 1 primary burst + subtle staggered echo offsets if multiple stars are loaded
        const starOffsets: Array<[number, number, number]> = [[0, 0, 0]];
        for (let s = 1; s < visibleStars; s++) {
          const angle = (s / (visibleStars - 1)) * Math.PI * 2;
          starOffsets.push([
            Math.cos(angle) * 26,
            Math.sin(angle) * 16,
            s * 0.045,
          ]);
        }

        for (let sIdx = 0; sIdx < starOffsets.length; sIdx++) {
          const [ox, oy, delay] = starOffsets[sIdx];
          const localBt = Math.max(0, bt - delay);
          if (localBt <= 0 && sIdx > 0) continue;
          const ease = 1 - Math.pow(1 - localBt, 2.3);
          const baseAlpha = Math.max(0, 1 - Math.pow(localBt, 1.9)) * (sIdx === 0 ? 1 : 0.65);

          for (let i = 0; i < particles.length; i++) {
            const pt = particles[i];
            const px = burstCenterX + ox + pt.vx * radiusScale * ease;
            const py =
              burstCenterY + oy + pt.vy * radiusScale * ease + gravity * localBt * localBt;

            const activeColor =
              pt.fadeColor && localBt > 0.35
                ? lerpColor(pt.color, pt.fadeColor, (localBt - 0.35) / 0.65)
                : pt.color;

            let twinkleFactor = 1;
            if (twinkle && localBt > 0.25) {
              twinkleFactor =
                0.35 + 0.65 * Math.abs(Math.sin(localBt * 24 + pt.phase));
            }

            const finalAlpha = Math.max(0, Math.min(1, baseAlpha * twinkleFactor));

            if (trail && localBt > 0.04) {
              const prevBt = Math.max(0, localBt - 0.1);
              const prevEase = 1 - Math.pow(1 - prevBt, 2.3);
              const prevX = burstCenterX + ox + pt.vx * radiusScale * prevEase;
              const prevY =
                burstCenterY +
                oy +
                pt.vy * radiusScale * prevEase +
                gravity * prevBt * prevBt;

              ctx.save();
              ctx.globalAlpha = finalAlpha * 0.45;
              ctx.strokeStyle = activeColor;
              ctx.lineWidth = Math.max(1.2, pt.size * 0.65);
              ctx.beginPath();
              ctx.moveTo(prevX, prevY);
              ctx.lineTo(px, py);
              ctx.stroke();
              ctx.restore();
            }

            ctx.save();
            ctx.globalAlpha = finalAlpha;
            ctx.fillStyle = activeColor;
            ctx.beginPath();
            ctx.arc(
              px,
              py,
              pt.size * (twinkle && localBt > 0.3 ? 0.8 + 0.45 * twinkleFactor : 1),
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // Compact on-canvas HUD readout
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(10, 10, 225, 22);
      ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
      ctx.font = '11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        starCount === 0
          ? `Flight ${gunpowderCount} | Blank Rocket`
          : `Flight ${gunpowderCount} | ${result.shapeInfo.label} | ${starCount}★`,
        18,
        25
      );

      if (isPlaying) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());
    return () => {
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [
    result.primaryDyes,
    result.fadeDyes,
    shape,
    twinkle,
    trail,
    gunpowderCount,
    starCount,
    result.shapeInfo.label,
    isPlaying,
    replaySeed,
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Recipe Configurator */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Firework Star &amp; Rocket Crafter
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Standard Minecraft crafting rules: 1–8 dyes, optional shape &amp;
                effects, plus 1–3 gunpowder flight duration.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-amber-400/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* 16 Minecraft Dye Picker (Primary Colors) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Primary Dye Colors (1–8)
              </span>
              <span className="text-xs font-mono text-amber-300 font-semibold">
                {primaryDyeIds.length} / 8 selected
              </span>
            </div>

            <div
              className="grid grid-cols-4 sm:grid-cols-8 gap-2"
              role="group"
              aria-label="Primary firework dye colors"
            >
              {MINECRAFT_DYES.map((dye) => {
                const selected = primaryDyeIds.includes(dye.id);
                const disabled = !selected && primaryDyeIds.length >= 8;
                return (
                  <button
                    key={dye.id}
                    type="button"
                    onClick={() => togglePrimaryDye(dye.id)}
                    disabled={disabled}
                    title={dye.name}
                    aria-label={dye.name}
                    aria-pressed={selected}
                    className={`relative rounded-xl border p-1.5 flex flex-col items-center justify-center min-h-[48px] transition-all ${
                      selected
                        ? 'border-white ring-2 ring-amber-400 bg-[var(--bg)]'
                        : 'border-[var(--border)] bg-[var(--bg)] hover:border-white/40'
                    } ${disabled ? 'opacity-45 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className="w-6 h-6 rounded-md border border-black/30 flex items-center justify-center shadow-inner"
                      style={{ backgroundColor: dye.hex }}
                    >
                      {selected && (
                        <Check
                          className={`w-3.5 h-3.5 ${
                            dye.textDark ? 'text-slate-900' : 'text-white'
                          }`}
                        />
                      )}
                    </span>
                    <span className="text-[10px] text-[var(--muted)] mt-1 truncate w-full text-center">
                      {dye.name.replace(' Dye', '')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shape Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Explosion Shape (Optional Item)
            </span>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2"
              role="group"
              aria-label="Firework star shape"
            >
              {FIREWORK_SHAPES.map((opt) => {
                const active = shape === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShape(opt.id)}
                    className={`rounded-xl border p-2.5 text-left transition-all min-h-[54px] ${
                      active
                        ? 'border-amber-400 bg-amber-500/15 text-amber-100 ring-1 ring-amber-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="text-[10px] font-mono text-amber-300">
                        {opt.itemName ?? 'Default'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5">
                      {opt.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Effect Toggles */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Special Effects (Optional)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTwinkle((t) => !t)}
                aria-pressed={twinkle}
                className={`rounded-xl border p-3 text-left transition-all min-h-[56px] flex items-center justify-between gap-2 ${
                  twinkle
                    ? 'border-amber-400 bg-amber-500/15 text-amber-100 ring-1 ring-amber-400'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                }`}
              >
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    Twinkle
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5">
                    +1 Glowstone Dust
                  </div>
                </div>
                <span className="text-[11px] font-mono font-semibold">
                  {twinkle ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTrail((t) => !t)}
                aria-pressed={trail}
                className={`rounded-xl border p-3 text-left transition-all min-h-[56px] flex items-center justify-between gap-2 ${
                  trail
                    ? 'border-sky-400 bg-sky-500/15 text-sky-100 ring-1 ring-sky-400'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-sky-400/40'
                }`}
              >
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5 text-sky-300" />
                    Trail
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5">
                    +1 Diamond
                  </div>
                </div>
                <span className="text-[11px] font-mono font-semibold">
                  {trail ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>

          {/* Optional Fade-to Color Picker */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text)]">
                Fade-To Dyes (Optional 2nd Craft Step)
              </span>
              <span className="text-[11px] font-mono text-[var(--muted)]">
                {fadeDyeIds.length === 0
                  ? 'None'
                  : `${fadeDyeIds.length} / 8 fade dyes`}
              </span>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Fade dye colors">
              {MINECRAFT_DYES.map((dye) => {
                const selected = fadeDyeIds.includes(dye.id);
                const disabled = !selected && fadeDyeIds.length >= 8;
                return (
                  <button
                    key={dye.id}
                    type="button"
                    onClick={() => toggleFadeDye(dye.id)}
                    disabled={disabled}
                    title={`Fade to ${dye.name}`}
                    aria-label={`Fade to ${dye.name}`}
                    aria-pressed={selected}
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${
                      selected
                        ? 'border-white ring-2 ring-sky-400 scale-105'
                        : 'border-black/40 opacity-80 hover:opacity-100'
                    } ${disabled ? 'opacity-30 cursor-not-allowed' : ''}`}
                    style={{ backgroundColor: dye.hex }}
                  >
                    {selected && (
                      <Check
                        className={`w-3.5 h-3.5 ${
                          dye.textDark ? 'text-slate-900' : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gunpowder Count & Number of Stars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Rocket Gunpowder
                </span>
                <span className="text-xs font-mono text-amber-300 font-semibold">
                  Duration {result.flightDuration}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Gunpowder count">
                {[1, 2, 3].map((gp) => (
                  <button
                    key={gp}
                    type="button"
                    onClick={() => setGunpowderCount(gp)}
                    className={`rounded-lg border py-2 text-xs font-bold font-mono min-h-[44px] transition-all ${
                      gunpowderCount === gp
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    {gp} GP
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="mc-firework-stars"
                  className="text-xs font-semibold text-[var(--text)]"
                >
                  Stars per Rocket (0–7)
                </label>
                <span className="text-xs font-mono text-amber-300 font-semibold">
                  {starCount} {starCount === 1 ? 'star' : 'stars'}
                </span>
              </div>
              <input
                id="mc-firework-stars"
                type="range"
                min={0}
                max={7}
                step={1}
                value={starCount}
                onChange={(e) => setStarCount(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer min-h-[32px]"
              />
              <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
                <span>0 (Blank)</span>
                <span>3</span>
                <span>7 (Max)</span>
              </div>
            </div>
          </div>

          {/* Example Recipe Presets */}
          <div className="space-y-1.5 pt-0.5">
            <span className="block text-[11px] text-[var(--muted)]">
              Example Recipes
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPrimaryDyeIds(['red']);
                  setFadeDyeIds([]);
                  setShape('star');
                  setTwinkle(false);
                  setTrail(true);
                  setGunpowderCount(2);
                  setStarCount(1);
                  setIsPlaying(true);
                  setReplaySeed((s) => s + 1);
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] text-[var(--text-soft)] hover:border-amber-400/50 min-h-[36px]"
              >
                Red Star + Trail (Flight 2)
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryDyeIds(['lime', 'green']);
                  setFadeDyeIds(['yellow']);
                  setShape('creeper');
                  setTwinkle(true);
                  setTrail(false);
                  setGunpowderCount(3);
                  setStarCount(3);
                  setIsPlaying(true);
                  setReplaySeed((s) => s + 1);
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] text-[var(--text-soft)] hover:border-amber-400/50 min-h-[36px]"
              >
                Creeper Twinkle (Flight 3)
              </button>
              <button
                type="button"
                onClick={() => {
                  setStarCount(0);
                  setGunpowderCount(1);
                  setIsPlaying(true);
                  setReplaySeed((s) => s + 1);
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] text-[var(--text-soft)] hover:border-amber-400/50 min-h-[36px]"
              >
                Elytra Blank (Flight 1)
              </button>
            </div>
          </div>
        </section>

        {/* Right: Live Burst Canvas & Crafting Recipe */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          {/* Canvas Preview */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Rocket className="w-5 h-5 text-amber-400" />
                Firework Burst Preview
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(true);
                    setReplaySeed((s) => s + 1);
                  }}
                  aria-label="Launch firework burst preview"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 min-h-[40px]"
                >
                  <Flame className="w-3.5 h-3.5" />
                  Launch
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] min-h-[40px]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      Play
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-[var(--border)] bg-[#070b18]">
              <canvas
                ref={canvasRef}
                width={520}
                height={270}
                aria-label="Animated preview of the selected Minecraft firework burst"
                className="w-full h-auto block"
              />
            </div>

            {/* Export Actions: Copy /give command + Download PNG */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyCommand}
                className="py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedCmd ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy /give command
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="py-2.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-100 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {downloadedPng ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">PNG Saved!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    Download PNG
                  </>
                )}
              </button>
            </div>

            {/* Java /give Command Box */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-amber-400" />
                  Java /give Command
                </span>
                <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setGiveVersion('java-121')}
                    className={`px-2 py-0.5 rounded font-semibold transition cursor-pointer ${
                      giveVersion === 'java-121'
                        ? 'bg-emerald-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    1.20.5+ / 1.21
                  </button>
                  <button
                    type="button"
                    onClick={() => setGiveVersion('java-1204')}
                    className={`px-2 py-0.5 rounded font-semibold transition cursor-pointer ${
                      giveVersion === 'java-1204'
                        ? 'bg-emerald-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    1.14–1.20.4
                  </button>
                </div>
              </div>
              <pre className="text-[11px] font-mono text-emerald-300 bg-zinc-900/70 border border-zinc-800/80 rounded-lg p-2 overflow-x-auto whitespace-pre-wrap break-all select-all">
                {giveCommand}
              </pre>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3">
                <div className="text-[11px] text-amber-200/80">
                  Flight Duration
                </div>
                <div
                  data-testid="mc-firework-duration"
                  className="text-lg font-bold font-mono text-amber-200 mt-0.5"
                >
                  Duration {result.flightDuration} ({gunpowderCount} Gunpowder)
                </div>
                <div className="text-[11px] text-amber-100/75 mt-0.5">
                  {result.approxFuseNote}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">
                  Craft Output &amp; Damage
                </div>
                <div className="text-lg font-bold font-mono text-[var(--text)] mt-0.5">
                  3 Firework Rockets
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">
                  {result.maxSplashDamageNote}
                </div>
              </div>
            </div>
          </div>

          {result.starExceeds3x3Grid && starCount > 0 && (
            <div
              role="alert"
              className="rounded-xl border border-amber-500/45 bg-amber-500/10 p-3.5 text-xs text-amber-100 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                Your selected Firework Star uses{' '}
                <strong>{result.starSlotsUsed}</strong> crafting slots, which
                exceeds a 3&times;3 Crafting Table&apos;s 9-slot limit (remove{' '}
                {result.starSlotsUsed - 9} dye{result.starSlotsUsed - 9 > 1 ? 's' : ''} or
                modifier to craft in survival).
              </span>
            </div>
          )}

          {/* Exact Crafting Recipe Lists */}
          <div className="space-y-3">
            {starCount > 0 && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Step 1: Craft Firework Star ({starCount} needed)
                  </h3>
                  <span className="text-[11px] font-mono text-[var(--muted)]">
                    {result.starSlotsUsed}/9 base grid slots
                  </span>
                </div>
                <ul
                  data-testid="mc-firework-star-recipe"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs"
                >
                  {result.perStarIngredients.map((entry) => (
                    <li
                      key={entry.item}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"
                    >
                      <span className="flex items-center gap-2 text-[var(--text-soft)] truncate">
                        {entry.colorHex && (
                          <span
                            className="w-3 h-3 rounded-sm border border-black/30 shrink-0"
                            style={{ backgroundColor: entry.colorHex }}
                          />
                        )}
                        <span className="truncate">{entry.item}</span>
                      </span>
                      <span className="font-mono font-semibold text-[var(--text)] shrink-0">
                        &times;{entry.count}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-[var(--text)]">
                  {starCount > 0 ? 'Step 2: ' : ''}Craft 3 Firework Rockets
                </h3>
                <span className="text-[11px] font-mono text-amber-300">
                  1 craft = 3 rockets
                </span>
              </div>
              <ul
                data-testid="mc-firework-rocket-recipe"
                className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs"
              >
                {result.rocketAssemblyIngredients.map((entry) => (
                  <li
                    key={entry.item}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"
                  >
                    <span className="text-[var(--text-soft)] truncate">
                      {entry.item}
                    </span>
                    <span className="font-mono font-semibold text-[var(--text)] shrink-0">
                      &times;{entry.count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Total Raw Materials Summary */}
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-emerald-100">
                  Total Raw Materials (Yields 3 Rockets)
                </h3>
                <span className="text-[11px] font-mono text-emerald-300">
                  {starCount === 0
                    ? 'Blank Flight Rocket'
                    : `${starCount} Star${starCount > 1 ? 's' : ''} + Flight ${result.flightDuration}`}
                </span>
              </div>
              <ul
                data-testid="mc-firework-totals"
                className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs"
              >
                {result.totalIngredients.map((entry) => (
                  <li
                    key={entry.item}
                    className="flex items-center justify-between gap-2 rounded-lg border border-emerald-400/25 bg-[var(--bg)] px-2.5 py-1.5"
                  >
                    <span className="flex items-center gap-2 text-[var(--text-soft)] truncate">
                      {entry.colorHex && (
                        <span
                          className="w-3 h-3 rounded-sm border border-black/30 shrink-0"
                          style={{ backgroundColor: entry.colorHex }}
                        />
                      )}
                      <span className="truncate">{entry.item}</span>
                    </span>
                    <span className="font-mono font-bold text-emerald-300 shrink-0">
                      &times;{entry.count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
