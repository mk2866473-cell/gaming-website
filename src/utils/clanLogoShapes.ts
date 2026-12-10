/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const LOGO_EXPORT_SIZE = 1024;

export type LogoFrameId =
  | 'classic-shield'
  | 'winged-crest'
  | 'hex-badge'
  | 'diamond-crest'
  | 'circle-seal'
  | 'octagon-arena';

export type LogoIconId =
  | 'dragon'
  | 'wolf'
  | 'skull'
  | 'crown'
  | 'sword'
  | 'controller'
  | 'lightning'
  | 'star'
  | 'phoenix'
  | 'target';

export type LogoFontId =
  | 'arena-impact'
  | 'heavy-block'
  | 'tactical-sans'
  | 'cyber-mono'
  | 'champion-serif';

export type LogoBgMode = 'transparent' | 'solid' | 'gradient';

export interface ClanLogoState {
  frame: LogoFrameId;
  icon: LogoIconId;
  clanName: string;
  tagline: string;
  font: LogoFontId;
  primaryColor: string;
  secondaryColor: string;
  frameFillColor: string;
  iconColor: string;
  textColor: string;
  iconScalePct: number;
  bgMode: LogoBgMode;
  solidBgColor: string;
  gradientEndColor: string;
}

export const FRAME_OPTIONS: ReadonlyArray<{ id: LogoFrameId; label: string }> = [
  { id: 'classic-shield', label: 'Hero Shield' },
  { id: 'winged-crest', label: 'Winged Crest' },
  { id: 'hex-badge', label: 'Hexagon' },
  { id: 'diamond-crest', label: 'Diamond' },
  { id: 'circle-seal', label: 'Ring Seal' },
  { id: 'octagon-arena', label: 'Octagon' },
];

export const ICON_OPTIONS: ReadonlyArray<{ id: LogoIconId; label: string }> = [
  { id: 'dragon', label: 'Dragon' },
  { id: 'wolf', label: 'Wolf' },
  { id: 'skull', label: 'Skull' },
  { id: 'crown', label: 'Crown' },
  { id: 'sword', label: 'Swords' },
  { id: 'controller', label: 'Controller' },
  { id: 'lightning', label: 'Lightning' },
  { id: 'star', label: 'Star' },
  { id: 'phoenix', label: 'Phoenix' },
  { id: 'target', label: 'Reticle' },
];

export const FONT_OPTIONS: ReadonlyArray<{
  id: LogoFontId;
  label: string;
  family: string;
  weight: string;
}> = [
  {
    id: 'arena-impact',
    label: 'Arena Condensed',
    family: 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif',
    weight: '900',
  },
  {
    id: 'heavy-block',
    label: 'Heavy Esports',
    family: '"Arial Black", "Segoe UI Black", ui-sans-serif, system-ui, sans-serif',
    weight: '900',
  },
  {
    id: 'tactical-sans',
    label: 'Tactical Sans',
    family: '"Trebuchet MS", "Segoe UI", ui-sans-serif, system-ui, sans-serif',
    weight: '800',
  },
  {
    id: 'cyber-mono',
    label: 'Cyber Strike',
    family: '"Courier New", ui-monospace, SFMono-Regular, Menlo, monospace',
    weight: '900',
  },
  {
    id: 'champion-serif',
    label: 'Guild Crest Serif',
    family: 'Georgia, "Times New Roman", serif',
    weight: '900',
  },
];

export const COLOR_THEMES: ReadonlyArray<{
  name: string;
  primaryColor: string;
  secondaryColor: string;
  frameFillColor: string;
  iconColor: string;
  textColor: string;
  solidBgColor: string;
  gradientEndColor: string;
}> = [
  {
    name: 'Cyber Violet',
    primaryColor: '#8b5cf6',
    secondaryColor: '#22d3ee',
    frameFillColor: '#0f172a',
    iconColor: '#f8fafc',
    textColor: '#ffffff',
    solidBgColor: '#090d16',
    gradientEndColor: '#1e1b4b',
  },
  {
    name: 'Crimson Fury',
    primaryColor: '#ef4444',
    secondaryColor: '#f59e0b',
    frameFillColor: '#140c10',
    iconColor: '#ffffff',
    textColor: '#fef2f2',
    solidBgColor: '#12080a',
    gradientEndColor: '#450a0a',
  },
  {
    name: 'Toxic Venom',
    primaryColor: '#22c55e',
    secondaryColor: '#a3e635',
    frameFillColor: '#0a1410',
    iconColor: '#ecfdf5',
    textColor: '#ffffff',
    solidBgColor: '#07110b',
    gradientEndColor: '#064e3b',
  },
  {
    name: 'Royal Gold',
    primaryColor: '#eab308',
    secondaryColor: '#38bdf8',
    frameFillColor: '#111827',
    iconColor: '#fef9c3',
    textColor: '#ffffff',
    solidBgColor: '#0b101d',
    gradientEndColor: '#1e293b',
  },
  {
    name: 'Frost Apex',
    primaryColor: '#06b6d4',
    secondaryColor: '#e2e8f0',
    frameFillColor: '#081b2e',
    iconColor: '#f0f9ff',
    textColor: '#ffffff',
    solidBgColor: '#061320',
    gradientEndColor: '#0c4a6e',
  },
  {
    name: 'Neon Synth',
    primaryColor: '#ec4899',
    secondaryColor: '#38bdf8',
    frameFillColor: '#160d24',
    iconColor: '#fdf2f8',
    textColor: '#ffffff',
    solidBgColor: '#120820',
    gradientEndColor: '#3b0764',
  },
];

function traceFramePath(ctx: CanvasRenderingContext2D, frame: LogoFrameId, cx: number, cy: number, r: number) {
  ctx.beginPath();
  switch (frame) {
    case 'classic-shield': {
      ctx.moveTo(cx, cy - r * 0.96);
      ctx.lineTo(cx + r * 0.84, cy - r * 0.72);
      ctx.quadraticCurveTo(cx + r * 0.86, cy + r * 0.28, cx, cy + r * 0.98);
      ctx.quadraticCurveTo(cx - r * 0.86, cy + r * 0.28, cx - r * 0.84, cy - r * 0.72);
      ctx.closePath();
      break;
    }
    case 'winged-crest': {
      ctx.moveTo(cx, cy - r * 0.95);
      ctx.lineTo(cx + r * 0.42, cy - r * 0.82);
      ctx.lineTo(cx + r * 0.95, cy - r * 0.66);
      ctx.lineTo(cx + r * 0.78, cy - r * 0.16);
      ctx.lineTo(cx + r * 0.86, cy - r * 0.04);
      ctx.quadraticCurveTo(cx + r * 0.66, cy + r * 0.56, cx, cy + r * 0.98);
      ctx.quadraticCurveTo(cx - r * 0.66, cy + r * 0.56, cx - r * 0.86, cy - r * 0.04);
      ctx.lineTo(cx - r * 0.78, cy - r * 0.16);
      ctx.lineTo(cx - r * 0.95, cy - r * 0.66);
      ctx.lineTo(cx - r * 0.42, cy - r * 0.82);
      ctx.closePath();
      break;
    }
    case 'hex-badge': {
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 2;
        const px = cx + Math.cos(angle) * r * 0.96;
        const py = cy + Math.sin(angle) * r * 0.96;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'diamond-crest': {
      ctx.moveTo(cx, cy - r * 0.98);
      ctx.lineTo(cx + r * 0.92, cy - r * 0.06);
      ctx.lineTo(cx, cy + r * 0.98);
      ctx.lineTo(cx - r * 0.92, cy - r * 0.06);
      ctx.closePath();
      break;
    }
    case 'circle-seal': {
      ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
      break;
    }
    case 'octagon-arena': {
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI / 4) * i + Math.PI / 8;
        const px = cx + Math.cos(angle) * r * 0.96;
        const py = cy + Math.sin(angle) * r * 0.96;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
  }
}

/**
 * Renders one of 10 vector-style esports mascots/icons centered at (0, 0) in a normalized [-100..100] space.
 */
function drawMascotIcon(
  ctx: CanvasRenderingContext2D,
  icon: LogoIconId,
  cx: number,
  cy: number,
  scale: number,
  iconColor: string,
  accentColor: string,
  cutoutColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (icon) {
    case 'crown': {
      ctx.fillStyle = iconColor;
      ctx.beginPath();
      ctx.moveTo(-78, 46);
      ctx.lineTo(-92, -38);
      ctx.lineTo(-42, 6);
      ctx.lineTo(0, -68);
      ctx.lineTo(42, 6);
      ctx.lineTo(92, -38);
      ctx.lineTo(78, 46);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      // Base crown band
      ctx.fillStyle = accentColor;
      ctx.fillRect(-76, 54, 152, 20);

      // Crown point jewels
      ctx.fillStyle = accentColor;
      [
        [0, -68, 9],
        [-92, -38, 7],
        [92, -38, 7],
      ].forEach(([jx, jy, jr]) => {
        ctx.beginPath();
        ctx.arc(jx, jy, jr, 0, Math.PI * 2);
        ctx.fill();
      });

      // Center diamond gem
      ctx.fillStyle = cutoutColor;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(14, 24);
      ctx.lineTo(0, 40);
      ctx.lineTo(-14, 24);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'lightning': {
      ctx.fillStyle = iconColor;
      ctx.beginPath();
      ctx.moveTo(16, -96);
      ctx.lineTo(-64, 12);
      ctx.lineTo(-10, 12);
      ctx.lineTo(-34, 96);
      ctx.lineTo(66, -16);
      ctx.lineTo(8, -16);
      ctx.closePath();
      ctx.fill();

      ctx.lineWidth = 7;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      // Inner bolt highlight facet
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(12, -74);
      ctx.lineTo(-36, -4);
      ctx.lineTo(-4, -4);
      ctx.lineTo(-12, 46);
      ctx.lineTo(36, -8);
      ctx.lineTo(2, -8);
      ctx.closePath();
      ctx.globalAlpha = 0.35;
      ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }

    case 'star': {
      ctx.fillStyle = iconColor;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 94 : 40;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      // Inner crisp star facet
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 44 : 18;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'skull': {
      // Cranium
      ctx.fillStyle = iconColor;
      ctx.beginPath();
      ctx.moveTo(-66, 8);
      ctx.bezierCurveTo(-78, -56, -44, -92, 0, -92);
      ctx.bezierCurveTo(44, -92, 78, -56, 66, 8);
      ctx.lineTo(48, 30);
      ctx.lineTo(44, 76);
      ctx.lineTo(26, 84);
      ctx.lineTo(-26, 84);
      ctx.lineTo(-44, 76);
      ctx.lineTo(-48, 30);
      ctx.closePath();
      ctx.fill();

      ctx.lineWidth = 6;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      // Fierce angular eye sockets
      ctx.fillStyle = cutoutColor;
      ctx.beginPath();
      ctx.moveTo(-50, -14);
      ctx.lineTo(-16, -2);
      ctx.lineTo(-26, 20);
      ctx.lineTo(-48, 12);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(50, -14);
      ctx.lineTo(16, -2);
      ctx.lineTo(26, 20);
      ctx.lineTo(48, 12);
      ctx.closePath();
      ctx.fill();

      // Glowing pupils
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(-34, 4, 6, 0, Math.PI * 2);
      ctx.arc(34, 4, 6, 0, Math.PI * 2);
      ctx.fill();

      // Nasal cavity
      ctx.fillStyle = cutoutColor;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(12, 36);
      ctx.lineTo(-12, 36);
      ctx.closePath();
      ctx.fill();

      // Teeth vertical cuts
      ctx.strokeStyle = cutoutColor;
      ctx.lineWidth = 6;
      [-18, 0, 18].forEach((tx) => {
        ctx.beginPath();
        ctx.moveTo(tx, 54);
        ctx.lineTo(tx, 84);
        ctx.stroke();
      });
      break;
    }

    case 'wolf': {
      // Sharp geometric esports wolf head
      ctx.fillStyle = iconColor;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(-34, -92);
      ctx.lineTo(-56, -34);
      ctx.lineTo(-88, -14);
      ctx.lineTo(-62, 22);
      ctx.lineTo(-80, 42);
      ctx.lineTo(-34, 62);
      ctx.lineTo(0, 92);
      ctx.lineTo(34, 62);
      ctx.lineTo(80, 42);
      ctx.lineTo(62, 22);
      ctx.lineTo(88, -14);
      ctx.lineTo(56, -34);
      ctx.lineTo(34, -92);
      ctx.closePath();
      ctx.fill();

      ctx.lineWidth = 6;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      // Inner cheek & ear accent stripes
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(-34, -74);
      ctx.lineTo(-44, -40);
      ctx.lineTo(-22, -46);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(34, -74);
      ctx.lineTo(44, -40);
      ctx.lineTo(22, -46);
      ctx.closePath();
      ctx.fill();

      // Fierce eyes
      ctx.fillStyle = cutoutColor;
      ctx.beginPath();
      ctx.moveTo(-48, -12);
      ctx.lineTo(-14, 2);
      ctx.lineTo(-28, 16);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(48, -12);
      ctx.lineTo(14, 2);
      ctx.lineTo(28, 16);
      ctx.closePath();
      ctx.fill();

      // Glowing eye glints
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(-28, 2, 5, 0, Math.PI * 2);
      ctx.arc(28, 2, 5, 0, Math.PI * 2);
      ctx.fill();

      // Snout nose triangle
      ctx.fillStyle = cutoutColor;
      ctx.beginPath();
      ctx.moveTo(-14, 44);
      ctx.lineTo(14, 44);
      ctx.lineTo(0, 62);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'dragon': {
      // Swept dragon head + horns + crest
      ctx.fillStyle = iconColor;
      ctx.beginPath();
      ctx.moveTo(-22, -94);
      ctx.lineTo(-6, -54);
      ctx.lineTo(28, -90);
      ctx.lineTo(16, -42);
      ctx.lineTo(74, -48);
      ctx.lineTo(38, -10);
      ctx.lineTo(86, 12);
      ctx.lineTo(34, 34);
      ctx.lineTo(54, 78);
      ctx.lineTo(-14, 88);
      ctx.lineTo(-74, 44);
      ctx.lineTo(-56, 6);
      ctx.lineTo(-86, -24);
      ctx.lineTo(-34, -36);
      ctx.closePath();
      ctx.fill();

      ctx.lineWidth = 6;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      // Fierce jaw cutout
      ctx.fillStyle = cutoutColor;
      ctx.beginPath();
      ctx.moveTo(-4, 20);
      ctx.lineTo(54, 14);
      ctx.lineTo(20, 44);
      ctx.closePath();
      ctx.fill();

      // Dragon glowing eye
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(-28, -14);
      ctx.lineTo(8, -2);
      ctx.lineTo(-12, 10);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'sword': {
      // Crossed twin greatswords
      const drawBlade = (flip: number) => {
        ctx.save();
        ctx.scale(flip, 1);
        ctx.rotate(-Math.PI / 4);

        // Blade
        ctx.fillStyle = iconColor;
        ctx.beginPath();
        ctx.moveTo(0, -102);
        ctx.lineTo(14, -76);
        ctx.lineTo(12, 34);
        ctx.lineTo(-12, 34);
        ctx.lineTo(-14, -76);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = accentColor;
        ctx.stroke();

        // Fuller line
        ctx.strokeStyle = cutoutColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -74);
        ctx.lineTo(0, 26);
        ctx.stroke();

        // Crossguard
        ctx.fillStyle = accentColor;
        ctx.fillRect(-34, 32, 68, 14);

        // Grip + pommel
        ctx.fillStyle = iconColor;
        ctx.fillRect(-8, 46, 16, 36);
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(0, 90, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      };
      drawBlade(1);
      drawBlade(-1);
      break;
    }

    case 'controller': {
      // Bold esports gamepad body
      ctx.fillStyle = iconColor;
      ctx.beginPath();
      ctx.moveTo(-46, -42);
      ctx.lineTo(46, -42);
      ctx.quadraticCurveTo(88, -42, 92, 16);
      ctx.quadraticCurveTo(96, 66, 62, 68);
      ctx.quadraticCurveTo(44, 68, 30, 32);
      ctx.lineTo(-30, 32);
      ctx.quadraticCurveTo(-44, 68, -62, 68);
      ctx.quadraticCurveTo(-96, 66, -92, 16);
      ctx.quadraticCurveTo(-88, -42, -46, -42);
      ctx.closePath();
      ctx.fill();

      ctx.lineWidth = 6;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      // D-pad cutout left
      ctx.fillStyle = cutoutColor;
      ctx.fillRect(-62, -12, 32, 12);
      ctx.fillRect(-52, -22, 12, 32);

      // Action buttons right
      ctx.fillStyle = accentColor;
      [
        [46, -20],
        [46, 6],
        [33, -7],
        [59, -7],
      ].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
      });

      // Center guide pill
      ctx.fillStyle = cutoutColor;
      ctx.fillRect(-10, -14, 20, 8);
      break;
    }

    case 'phoenix': {
      // Swept symmetrical wings + central head crest
      ctx.fillStyle = iconColor;
      ctx.beginPath();
      // Left wing outer sweep
      ctx.moveTo(0, -86);
      ctx.lineTo(-18, -50);
      ctx.lineTo(-94, -74);
      ctx.lineTo(-68, -32);
      ctx.lineTo(-96, -24);
      ctx.lineTo(-56, 8);
      ctx.lineTo(-82, 20);
      ctx.lineTo(-24, 42);
      ctx.lineTo(0, 92);
      // Right wing mirror
      ctx.lineTo(24, 42);
      ctx.lineTo(82, 20);
      ctx.lineTo(56, 8);
      ctx.lineTo(96, -24);
      ctx.lineTo(68, -32);
      ctx.lineTo(94, -74);
      ctx.lineTo(18, -50);
      ctx.closePath();
      ctx.fill();

      ctx.lineWidth = 6;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      // Inner chest flame accent
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(18, 8);
      ctx.lineTo(0, 56);
      ctx.lineTo(-18, 8);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'target': {
      // Outer reticle ring
      ctx.strokeStyle = iconColor;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();

      // 4 Crosshair ticks
      ctx.strokeStyle = iconColor;
      ctx.lineWidth = 12;
      [
        [0, -94, 0, -52],
        [0, 52, 0, 94],
        [-94, 0, -52, 0],
        [52, 0, 94, 0],
      ].forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      // Glowing center dot
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

function fitTextFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  family: string,
  weight: string,
  maxWidth: number,
  initialSize: number,
  minSize: number
): number {
  let size = initialSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

/**
 * Draws the complete layered Clan/Guild Logo onto any target canvas size (e.g., 1024×1024 export
 * or interactive preview).
 */
export function renderClanLogoToCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  state: ClanLogoState,
  options?: {
    showTransparencyGrid?: boolean;
    overrideBgMode?: LogoBgMode;
  }
): void {
  const bgMode = options?.overrideBgMode ?? state.bgMode;
  const showChecker = options?.showTransparencyGrid ?? false;

  ctx.clearRect(0, 0, size, size);

  // 1. Background layer
  if (bgMode === 'solid') {
    ctx.fillStyle = state.solidBgColor;
    ctx.fillRect(0, 0, size, size);
  } else if (bgMode === 'gradient') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, state.solidBgColor);
    grad.addColorStop(1, state.gradientEndColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else if (showChecker) {
    const cell = Math.max(16, Math.round(size / 24));
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const dark = ((x / cell + y / cell) & 1) === 0;
        ctx.fillStyle = dark ? '#0e1525' : '#172136';
        ctx.fillRect(x, y, cell, cell);
      }
    }
  }

  const cx = size / 2;
  const cy = size * 0.485;
  const shieldR = size * 0.41;

  // 2. Outer Glow / Drop Shadow & Shield Base Fill
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = size * 0.035;
  ctx.shadowOffsetY = size * 0.015;
  traceFramePath(ctx, state.frame, cx, cy, shieldR);
  ctx.fillStyle = state.frameFillColor;
  ctx.fill();
  ctx.restore();

  // Outer Primary Rim Border
  ctx.save();
  traceFramePath(ctx, state.frame, cx, cy, shieldR);
  ctx.lineWidth = size * 0.028;
  ctx.strokeStyle = state.primaryColor;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Inner Secondary Trim Line
  traceFramePath(ctx, state.frame, cx, cy, shieldR * 0.89);
  ctx.lineWidth = size * 0.008;
  ctx.strokeStyle = state.secondaryColor;
  ctx.stroke();
  ctx.restore();

  // Subtle top sheen diagonal clipped inside frame
  ctx.save();
  traceFramePath(ctx, state.frame, cx, cy, shieldR * 0.88);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.72, 0);
  ctx.lineTo(0, size * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Vector Mascot / Icon (positioned cleanly above banner)
  const hasClanText = state.clanName.trim().length > 0;
  const iconY = hasClanText ? size * 0.365 : cy;
  const iconScale = (size / 1024) * 1.68 * (state.iconScalePct / 100);
  drawMascotIcon(
    ctx,
    state.icon,
    cx,
    iconY,
    iconScale,
    state.iconColor,
    state.secondaryColor,
    state.frameFillColor
  );

  // 4. Clan / Guild Name Ribbon & Bold Typography + Optional Tagline
  const cleanName = state.clanName.trim().toUpperCase();
  const cleanTag = state.tagline.trim().toUpperCase();
  const fontSpec = FONT_OPTIONS.find((f) => f.id === state.font) ?? FONT_OPTIONS[0];

  if (cleanName.length > 0) {
    const bannerW = size * 0.82;
    const bannerH = size * 0.165;
    const bannerX = cx - bannerW / 2;
    const bannerY = size * 0.62;

    // Angled esports ribbon plate behind text
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = size * 0.025;
    ctx.shadowOffsetY = size * 0.01;
    const skew = size * 0.032;
    ctx.beginPath();
    ctx.moveTo(bannerX + skew, bannerY);
    ctx.lineTo(bannerX + bannerW, bannerY);
    ctx.lineTo(bannerX + bannerW - skew, bannerY + bannerH);
    ctx.lineTo(bannerX, bannerY + bannerH);
    ctx.closePath();
    ctx.fillStyle = state.frameFillColor;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bannerX + skew, bannerY);
    ctx.lineTo(bannerX + bannerW, bannerY);
    ctx.lineTo(bannerX + bannerW - skew, bannerY + bannerH);
    ctx.lineTo(bannerX, bannerY + bannerH);
    ctx.closePath();
    ctx.lineWidth = size * 0.012;
    ctx.strokeStyle = state.primaryColor;
    ctx.stroke();

    // Inner ribbon accent line along bottom edge
    ctx.strokeStyle = state.secondaryColor;
    ctx.lineWidth = size * 0.004;
    ctx.beginPath();
    ctx.moveTo(bannerX + skew * 0.4, bannerY + bannerH - size * 0.012);
    ctx.lineTo(bannerX + bannerW - skew * 1.1, bannerY + bannerH - size * 0.012);
    ctx.stroke();

    // Fit Clan Name crisply inside ribbon
    const fontSize = fitTextFontSize(
      ctx,
      cleanName,
      fontSpec.family,
      fontSpec.weight,
      bannerW * 0.84,
      Math.round(size * 0.105),
      Math.round(size * 0.036)
    );
    ctx.font = `${fontSpec.weight} ${fontSize}px ${fontSpec.family}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textY = bannerY + bannerH * 0.49;
    // Heavy dark outline so text stays crisp at small profile-pic sizes
    ctx.lineWidth = Math.max(4, fontSize * 0.14);
    ctx.strokeStyle = '#020617';
    ctx.lineJoin = 'round';
    ctx.strokeText(cleanName, cx, textY);

    ctx.fillStyle = state.textColor;
    ctx.fillText(cleanName, cx, textY);
    ctx.restore();
  }

  if (cleanTag.length > 0) {
    const tagY = size * 0.845;
    const tagSize = fitTextFontSize(
      ctx,
      cleanTag,
      fontSpec.family,
      '700',
      size * 0.62,
      Math.round(size * 0.034),
      Math.round(size * 0.018)
    );
    ctx.save();
    ctx.font = `700 ${tagSize}px ${fontSpec.family}`;
    const tagMetrics = ctx.measureText(cleanTag);
    const pillW = tagMetrics.width + size * 0.075;
    const pillH = tagSize + size * 0.026;

    ctx.fillStyle = state.primaryColor;
    ctx.beginPath();
    ctx.roundRect(cx - pillW / 2, tagY - pillH / 2, pillW, pillH, size * 0.014);
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanTag, cx, tagY + size * 0.002);
    ctx.restore();
  }
}

/**
 * Generates an offscreen canvas at exact export size (default 1024×1024 ≥ 1000×1000).
 */
export function buildClanLogoExportCanvas(
  state: ClanLogoState,
  overrideBgMode?: LogoBgMode,
  size: number = LOGO_EXPORT_SIZE
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const ctx = out.getContext('2d');
  if (ctx) {
    renderClanLogoToCanvas(ctx, size, state, {
      showTransparencyGrid: false,
      overrideBgMode,
    });
  }
  return out;
}

/**
 * Draws a crisp thumbnail preview of a single crest frame shape onto a small square canvas.
 */
export function renderFramePreview(
  ctx: CanvasRenderingContext2D,
  size: number,
  frame: LogoFrameId,
  primaryColor: string,
  secondaryColor: string,
  frameFillColor: string
): void {
  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size * 0.5;
  const r = size * 0.4;

  ctx.save();
  traceFramePath(ctx, frame, cx, cy, r);
  ctx.fillStyle = frameFillColor;
  ctx.fill();
  ctx.lineWidth = Math.max(2, size * 0.055);
  ctx.strokeStyle = primaryColor;
  ctx.lineJoin = 'round';
  ctx.stroke();

  traceFramePath(ctx, frame, cx, cy, r * 0.84);
  ctx.lineWidth = Math.max(1, size * 0.02);
  ctx.strokeStyle = secondaryColor;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a crisp thumbnail preview of a single vector mascot icon onto a small square canvas.
 */
export function renderIconPreview(
  ctx: CanvasRenderingContext2D,
  size: number,
  icon: LogoIconId,
  iconColor: string,
  accentColor: string,
  cutoutColor: string
): void {
  ctx.clearRect(0, 0, size, size);
  const scale = size / 250;
  drawMascotIcon(ctx, icon, size / 2, size / 2, scale, iconColor, accentColor, cutoutColor);
}

