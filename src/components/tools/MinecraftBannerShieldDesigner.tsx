/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Flag,
  Info,
  Package,
  Plus,
  RotateCcw,
  ScrollText,
  Shield,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  BANNER_COLORS,
  BANNER_PATTERNS,
  BannerLayer,
} from './MinecraftBannerDesigner';

const MAX_SURVIVAL_LAYERS = 6;

type PreviewTarget = 'banner' | 'shield';
type GiveSyntaxVersion = 'java-121' | 'java-1204';

const LEGACY_COLOR_INDEX: Record<string, number> = {
  white: 0,
  orange: 1,
  magenta: 2,
  light_blue: 3,
  yellow: 4,
  lime: 5,
  pink: 6,
  gray: 7,
  light_gray: 8,
  cyan: 9,
  purple: 10,
  blue: 11,
  brown: 12,
  green: 13,
  red: 14,
  black: 15,
};

const LEGACY_PATTERN_CODE: Record<string, string> = {
  stripe_bottom: 'bs',
  stripe_top: 'ts',
  stripe_left: 'ls',
  stripe_right: 'rs',
  stripe_center: 'cs',
  stripe_middle: 'ms',
  stripe_downright: 'drs',
  stripe_downleft: 'dls',
  small_stripes: 'ss',
  cross: 'cr',
  straight_cross: 'sc',
  diagonal_left: 'ld',
  diagonal_right: 'rd',
  diagonal_up_left: 'lud',
  diagonal_up_right: 'rud',
  half_vertical: 'vh',
  half_vertical_right: 'vhr',
  half_horizontal: 'hh',
  half_horizontal_bottom: 'hhb',
  square_bottom_left: 'bl',
  square_bottom_right: 'br',
  square_top_left: 'tl',
  square_top_right: 'tr',
  triangle_bottom: 'bt',
  triangle_top: 'tt',
  triangles_bottom: 'bts',
  triangles_top: 'tts',
  circle: 'mc',
  rhombus: 'mr',
  border: 'bo',
  gradient: 'gra',
  gradient_up: 'gru',
  curly_border: 'cbo',
  bricks: 'bri',
  flower: 'flo',
  creeper: 'cre',
  skull: 'sku',
  mojang: 'moj',
  globe: 'glb',
  piglin: 'pig',
  flow: 'flw',
  guster: 'gus',
};

const DESIGN_PRESETS: Array<{
  name: string;
  baseColorId: string;
  layers: Array<{ patternId: string; colorId: string }>;
}> = [
  {
    name: 'Emerald Creeper Crest (3L)',
    baseColorId: 'green',
    layers: [
      { patternId: 'gradient_up', colorId: 'black' },
      { patternId: 'creeper', colorId: 'lime' },
      { patternId: 'border', colorId: 'black' },
    ],
  },
  {
    name: 'Nether Skull Standard (4L)',
    baseColorId: 'black',
    layers: [
      { patternId: 'bricks', colorId: 'red' },
      { patternId: 'gradient', colorId: 'black' },
      { patternId: 'skull', colorId: 'white' },
      { patternId: 'curly_border', colorId: 'orange' },
    ],
  },
  {
    name: 'Trial Chamber Storm (3L)',
    baseColorId: 'cyan',
    layers: [
      { patternId: 'triangles_bottom', colorId: 'blue' },
      { patternId: 'flow', colorId: 'light_blue' },
      { patternId: 'border', colorId: 'white' },
    ],
  },
  {
    name: 'Royal Bastion Snout (4L)',
    baseColorId: 'red',
    layers: [
      { patternId: 'gradient_up', colorId: 'black' },
      { patternId: 'stripe_middle', colorId: 'yellow' },
      { patternId: 'piglin', colorId: 'black' },
      { patternId: 'border', colorId: 'yellow' },
    ],
  },
];

/**
 * Renders vector geometry for all 42 Minecraft patterns on an internal width=20 x height=H surface
 * (Banner H = 40, Shield cloth H = 32).
 */
function renderSurfacePattern(
  patternId: string,
  fill: string,
  h: number,
  gradKey: string
): React.ReactNode {
  const s = h / 40;
  const y = (v: number) => Number((v * s).toFixed(2));

  switch (patternId) {
    case 'stripe_bottom':
      return <rect x="0" y={y(30)} width="20" height={y(10)} fill={fill} />;
    case 'stripe_top':
      return <rect x="0" y="0" width="20" height={y(10)} fill={fill} />;
    case 'stripe_left':
      return <rect x="0" y="0" width="6.5" height={h} fill={fill} />;
    case 'stripe_right':
      return <rect x="13.5" y="0" width="6.5" height={h} fill={fill} />;
    case 'stripe_center':
      return <rect x="6.75" y="0" width="6.5" height={h} fill={fill} />;
    case 'stripe_middle':
      return <rect x="0" y={y(16)} width="20" height={y(8)} fill={fill} />;
    case 'stripe_downright':
      return <polygon points={`0,0 5,0 20,${y(35)} 20,${h} 15,${h} 0,${y(5)}`} fill={fill} />;
    case 'stripe_downleft':
      return <polygon points={`15,0 20,0 20,${y(5)} 5,${h} 0,${h} 0,${y(35)}`} fill={fill} />;
    case 'small_stripes':
      return (
        <g fill={fill}>
          <rect x="0" y="0" width="3" height={h} />
          <rect x="5.6" y="0" width="3" height={h} />
          <rect x="11.4" y="0" width="3" height={h} />
          <rect x="17" y="0" width="3" height={h} />
        </g>
      );
    case 'cross':
      return (
        <g fill={fill}>
          <polygon points={`0,0 4.5,0 20,${y(35.5)} 20,${h} 15.5,${h} 0,${y(4.5)}`} />
          <polygon points={`15.5,0 20,0 20,${y(4.5)} 4.5,${h} 0,${h} 0,${y(35.5)}`} />
        </g>
      );
    case 'straight_cross':
      return (
        <g fill={fill}>
          <rect x="7" y="0" width="6" height={h} />
          <rect x="0" y={y(17)} width="20" height={y(6)} />
        </g>
      );
    case 'diagonal_left':
      return <polygon points={`0,0 20,0 0,${h}`} fill={fill} />;
    case 'diagonal_right':
      return <polygon points={`0,0 20,0 20,${h}`} fill={fill} />;
    case 'diagonal_up_left':
      return <polygon points={`0,0 0,${h} 20,${h}`} fill={fill} />;
    case 'diagonal_up_right':
      return <polygon points={`20,0 20,${h} 0,${h}`} fill={fill} />;
    case 'half_vertical':
      return <rect x="0" y="0" width="10" height={h} fill={fill} />;
    case 'half_vertical_right':
      return <rect x="10" y="0" width="10" height={h} fill={fill} />;
    case 'half_horizontal':
      return <rect x="0" y="0" width="20" height={y(20)} fill={fill} />;
    case 'half_horizontal_bottom':
      return <rect x="0" y={y(20)} width="20" height={y(20)} fill={fill} />;
    case 'square_bottom_left':
      return <rect x="0" y={y(30)} width="10" height={y(10)} fill={fill} />;
    case 'square_bottom_right':
      return <rect x="10" y={y(30)} width="10" height={y(10)} fill={fill} />;
    case 'square_top_left':
      return <rect x="0" y="0" width="10" height={y(10)} fill={fill} />;
    case 'square_top_right':
      return <rect x="10" y="0" width="10" height={y(10)} fill={fill} />;
    case 'triangle_bottom':
      return <polygon points={`0,${h} 10,${y(26)} 20,${h}`} fill={fill} />;
    case 'triangle_top':
      return <polygon points={`0,0 20,0 10,${y(14)}`} fill={fill} />;
    case 'triangles_bottom':
      return (
        <polygon
          points={`0,${h} 2.5,${y(35)} 5,${h} 7.5,${y(35)} 10,${h} 12.5,${y(35)} 15,${h} 17.5,${y(35)} 20,${h}`}
          fill={fill}
        />
      );
    case 'triangles_top':
      return (
        <polygon
          points={`0,0 2.5,${y(5)} 5,0 7.5,${y(5)} 10,0 12.5,${y(5)} 15,0 17.5,${y(5)} 20,0`}
          fill={fill}
        />
      );
    case 'circle':
      return <ellipse cx="10" cy={y(20)} rx="5.5" ry={5.5 * s} fill={fill} />;
    case 'rhombus':
      return <polygon points={`10,${y(10)} 17,${y(20)} 10,${y(30)} 3,${y(20)}`} fill={fill} />;
    case 'border':
      return (
        <path
          d={`M0,0 H20 V${h} H0 Z M2.8,${y(2.8)} V${y(37.2)} H17.2 V${y(2.8)} Z`}
          fillRule="evenodd"
          fill={fill}
        />
      );
    case 'gradient':
      return (
        <>
          <defs>
            <linearGradient id={`gd-${gradKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={fill} stopOpacity="1" />
              <stop offset="85%" stopColor={fill} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="20" height={h} fill={`url(#gd-${gradKey})`} />
        </>
      );
    case 'gradient_up':
      return (
        <>
          <defs>
            <linearGradient id={`gu-${gradKey}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={fill} stopOpacity="1" />
              <stop offset="85%" stopColor={fill} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="20" height={h} fill={`url(#gu-${gradKey})`} />
        </>
      );
    case 'curly_border':
      return (
        <path
          d={`M0,0 H20 V${h} H0 Z M2.5,${y(2.5)} L5,${y(5)} L7.5,${y(2.5)} L10,${y(5)} L12.5,${y(2.5)} L15,${y(5)} L17.5,${y(2.5)} L17.5,${y(5)} L15,${y(7.5)} L17.5,${y(10)} L15,${y(12.5)} L17.5,${y(15)} L15,${y(17.5)} L17.5,${y(20)} L15,${y(22.5)} L17.5,${y(25)} L15,${y(27.5)} L17.5,${y(30)} L15,${y(32.5)} L17.5,${y(35)} L17.5,${y(37.5)} L15,${y(35)} L12.5,${y(37.5)} L10,${y(35)} L7.5,${y(37.5)} L5,${y(35)} L2.5,${y(37.5)} L2.5,${y(35)} L5,${y(32.5)} L2.5,${y(30)} L5,${y(27.5)} L2.5,${y(25)} L5,${y(22.5)} L2.5,${y(20)} L5,${y(17.5)} L2.5,${y(15)} L5,${y(12.5)} L2.5,${y(10)} L5,${y(7.5)} L2.5,${y(5)} Z`}
          fillRule="evenodd"
          fill={fill}
        />
      );
    case 'bricks':
      return (
        <g fill={fill}>
          {[0, 8, 16, 24, 32].map((yy) => (
            <React.Fragment key={`a-${yy}`}>
              <rect x="0" y={y(yy)} width="9" height={y(3.2)} />
              <rect x="10.5" y={y(yy)} width="9.5" height={y(3.2)} />
            </React.Fragment>
          ))}
          {[4, 12, 20, 28, 36].map((yy) => (
            <React.Fragment key={`b-${yy}`}>
              <rect x="0" y={y(yy)} width="4" height={y(3.2)} />
              <rect x="5.5" y={y(yy)} width="9" height={y(3.2)} />
              <rect x="16" y={y(yy)} width="4" height={y(3.2)} />
            </React.Fragment>
          ))}
        </g>
      );
    case 'flower':
      return (
        <g fill={fill}>
          <rect x="8.5" y={y(13)} width="3" height={y(3)} />
          <rect x="8.5" y={y(24)} width="3" height={y(3)} />
          <rect x="3" y={y(18.5)} width="3" height={y(3)} />
          <rect x="14" y={y(18.5)} width="3" height={y(3)} />
          <rect x="5" y={y(15)} width="3" height={y(3)} />
          <rect x="12" y={y(15)} width="3" height={y(3)} />
          <rect x="5" y={y(22)} width="3" height={y(3)} />
          <rect x="12" y={y(22)} width="3" height={y(3)} />
          <rect x="8.5" y={y(18.5)} width="3" height={y(3)} opacity="0.45" />
        </g>
      );
    case 'creeper':
      return (
        <g fill={fill}>
          <rect x="4" y={y(13)} width="4" height={y(4)} />
          <rect x="12" y={y(13)} width="4" height={y(4)} />
          <rect x="8" y={y(17)} width="4" height={y(3)} />
          <rect x="6" y={y(19)} width="8" height={y(4)} />
          <rect x="6" y={y(23)} width="2.5" height={y(3.5)} />
          <rect x="11.5" y={y(23)} width="2.5" height={y(3.5)} />
        </g>
      );
    case 'skull':
      return (
        <g fill={fill}>
          <rect x="5" y={y(11)} width="10" height={y(8)} rx="1" />
          <rect x="6.5" y={y(19)} width="7" height={y(3)} />
          <path d={`M4,${y(25)} L7,${y(23)} L10,${y(25.5)} L13,${y(23)} L16,${y(25)} L13,${y(27.5)} L16,${y(30)} L13.5,${y(31.5)} L10,${y(28.5)} L6.5,${y(31.5)} L4,${y(30)} L7,${y(27.5)} Z`} />
        </g>
      );
    case 'mojang':
      return (
        <path
          d={`M5,${y(14)} C3,${y(14)} 2.5,${y(16.5)} 4.2,${y(17.8)} L6.2,${y(19.4)} C5.2,${y(21.5)} 6.8,${y(24.5)} 10,${y(24.5)} C13.2,${y(24.5)} 14.8,${y(21.5)} 13.8,${y(19.4)} L15.8,${y(17.8)} C17.5,${y(16.5)} 17,${y(14)} 15,${y(14)} C13.5,${y(14)} 12.6,${y(15.5)} 12.2,${y(16.8)} C11.5,${y(16.3)} 10.8,${y(16)} 10,${y(16)} C9.2,${y(16)} 8.5,${y(16.3)} 7.8,${y(16.8)} C7.4,${y(15.5)} 6.5,${y(14)} 5,${y(14)} Z M8,${y(20.2)} A2,${2 * s} 0 1,1 12,${y(20.2)} A2,${2 * s} 0 1,1 8,${y(20.2)} Z`}
          fillRule="evenodd"
          fill={fill}
        />
      );
    case 'globe':
      return (
        <path
          d={`M10,${y(12)} A8,${8 * s} 0 1,0 10,${y(28)} A8,${8 * s} 0 1,0 10,${y(12)} Z M6,${y(15)} H9 V${y(18)} H6 Z M11,${y(16)} H15 V${y(20)} H11 Z M7,${y(21)} H11 V${y(25)} H7 Z`}
          fillRule="evenodd"
          fill={fill}
        />
      );
    case 'piglin':
      return (
        <path
          d={`M4,${y(15)} H16 V${y(25)} H4 Z M6,${y(18)} V${y(22)} H8.2 V${y(18)} Z M11.8,${y(18)} V${y(22)} H14 V${y(18)} Z`}
          fillRule="evenodd"
          fill={fill}
        />
      );
    case 'flow':
      return (
        <g fill={fill}>
          <path d={`M2,${y(5)} H11 V${y(8)} H5 V${y(14)} H2 Z`} />
          <path d={`M18,${y(5)} H12 V${y(8)} H15 V${y(17)} H18 Z`} />
          <path d={`M6,${y(15)} H14 V${y(25)} H6 Z M9,${y(18)} V${y(22)} H11 V${y(18)} Z`} fillRule="evenodd" />
          <path d={`M2,${y(35)} H8 V${y(32)} H5 V${y(23)} H2 Z`} />
          <path d={`M18,${y(35)} H9 V${y(32)} H15 V${y(26)} H18 Z`} />
        </g>
      );
    case 'guster':
      return (
        <g fill={fill}>
          <rect x="4" y={y(13)} width="4.5" height={y(3)} />
          <rect x="11.5" y={y(13)} width="4.5" height={y(3)} />
          <rect x="3" y={y(19)} width="14" height={y(2.5)} />
          <rect x="5" y={y(23.5)} width="10" height={y(2.5)} />
          <rect x="7.5" y={y(28)} width="5" height={y(2.5)} />
        </g>
      );
    default:
      return null;
  }
}

export default function MinecraftBannerShieldDesigner() {
  const reactUid = useId().replace(/:/g, '');
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget>('banner');
  const [giveVersion, setGiveVersion] = useState<GiveSyntaxVersion>('java-121');

  const [baseColorId, setBaseColorId] = useState<string>('green');
  const [layers, setLayers] = useState<BannerLayer[]>([
    { uid: 1, patternId: 'gradient_up', colorId: 'black' },
    { uid: 2, patternId: 'creeper', colorId: 'lime' },
    { uid: 3, patternId: 'border', colorId: 'black' },
  ]);
  const [nextUid, setNextUid] = useState<number>(4);

  const [selectedPatternId, setSelectedPatternId] = useState<string>('stripe_bottom');
  const [selectedLayerColorId, setSelectedLayerColorId] = useState<string>('white');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const previewSvgRef = useRef<SVGSVGElement | null>(null);

  const baseColor = useMemo(
    () => BANNER_COLORS.find((c) => c.id === baseColorId) ?? BANNER_COLORS[0],
    [baseColorId]
  );

  const selectedPatternDef = useMemo(
    () => BANNER_PATTERNS.find((p) => p.id === selectedPatternId) ?? BANNER_PATTERNS[0],
    [selectedPatternId]
  );

  // Enforce max 6 survival layers
  const handleAddLayer = () => {
    if (layers.length >= MAX_SURVIVAL_LAYERS) return;
    setLayers((prev) => [
      ...prev,
      { uid: nextUid, patternId: selectedPatternId, colorId: selectedLayerColorId },
    ]);
    setNextUid((n) => n + 1);
  };

  const handleRemoveLayer = (uid: number) => {
    setLayers((prev) => prev.filter((l) => l.uid !== uid));
  };

  const handleMoveLayer = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= layers.length) return;
    setLayers((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const handleUpdateLayer = (uid: number, patch: Partial<BannerLayer>) => {
    setLayers((prev) => prev.map((l) => (l.uid === uid ? { ...l, ...patch } : l)));
  };

  const handleLoadPreset = (preset: (typeof DESIGN_PRESETS)[number]) => {
    setBaseColorId(preset.baseColorId);
    setLayers(
      preset.layers.slice(0, MAX_SURVIVAL_LAYERS).map((l, i) => ({
        uid: nextUid + i,
        patternId: l.patternId,
        colorId: l.colorId,
      }))
    );
    setNextUid((n) => n + MAX_SURVIVAL_LAYERS + 1);
    setStatusMessage(`Loaded preset: ${preset.name}`);
  };

  const handleReset = () => {
    setBaseColorId('white');
    setLayers([]);
    setStatusMessage('Cleared all pattern layers.');
  };

  // Generate Java 1.20.5+ and Java <= 1.20.4 /give commands for both Banner & Shield
  const { bannerCommand, shieldCommand } = useMemo(() => {
    if (giveVersion === 'java-121') {
      const patternComponents = layers
        .map((l) => `{pattern:"minecraft:${l.patternId}",color:"${l.colorId}"}`)
        .join(',');

      const bannerCmd =
        layers.length > 0
          ? `/give @p minecraft:${baseColorId}_banner[minecraft:banner_patterns=[${patternComponents}]] 1`
          : `/give @p minecraft:${baseColorId}_banner 1`;

      const shieldCmd =
        layers.length > 0
          ? `/give @p minecraft:shield[minecraft:base_color="${baseColorId}",minecraft:banner_patterns=[${patternComponents}]] 1`
          : `/give @p minecraft:shield[minecraft:base_color="${baseColorId}"] 1`;

      return { bannerCommand: bannerCmd, shieldCommand: shieldCmd };
    }

    // Legacy Java <= 1.20.4 BlockEntityTag NBT syntax
    const baseNum = LEGACY_COLOR_INDEX[baseColorId] ?? 0;
    const legacyPatterns = layers
      .map((l) => {
        const code = LEGACY_PATTERN_CODE[l.patternId] ?? l.patternId;
        const cNum = LEGACY_COLOR_INDEX[l.colorId] ?? 0;
        return `{Pattern:"${code}",Color:${cNum}}`;
      })
      .join(',');

    const bannerCmd =
      layers.length > 0
        ? `/give @p minecraft:${baseColorId}_banner{BlockEntityTag:{Patterns:[${legacyPatterns}]}} 1`
        : `/give @p minecraft:${baseColorId}_banner 1`;

    const shieldCmd =
      layers.length > 0
        ? `/give @p minecraft:shield{BlockEntityTag:{Base:${baseNum},Patterns:[${legacyPatterns}]}} 1`
        : `/give @p minecraft:shield{BlockEntityTag:{Base:${baseNum}}} 1`;

    return { bannerCommand: bannerCmd, shieldCommand: shieldCmd };
  }, [baseColorId, giveVersion, layers]);

  const dyeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const l of layers) {
      counts[l.colorId] = (counts[l.colorId] ?? 0) + 1;
    }
    return counts;
  }, [layers]);

  const requiredPatternItems = useMemo(() => {
    const seen = new Set<string>();
    const items: (typeof BANNER_PATTERNS)[number][] = [];
    for (const l of layers) {
      const def = BANNER_PATTERNS.find((p) => p.id === l.patternId);
      if (def?.requiresItem && !seen.has(def.id)) {
        seen.add(def.id);
        items.push(def);
      }
    }
    return items;
  }, [layers]);

  const copyCommand = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      setStatusMessage('Clipboard permission unavailable — copy directly from the command box.');
    }
  };

  // Serialize live SVG preview cleanly to a crisp high-res PNG download
  const handleDownloadPng = () => {
    const svgEl = previewSvgRef.current;
    if (!svgEl) return;

    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const outW = previewTarget === 'banner' ? 400 : 440;
    const outH = previewTarget === 'banner' ? 680 : 620;
    clone.setAttribute('width', String(outW));
    clone.setAttribute('height', String(outH));

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clone);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0c0c19';
        ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(img, 0, 0, outW, outH);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = `minecraft-${previewTarget}-${baseColorId}-${layers.length}layers.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(pngUrl);
          setStatusMessage(`Downloaded minecraft-${previewTarget}-${baseColorId}-${layers.length}layers.png.`);
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Presets + Survival Limit Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Presets:
            </span>
            {DESIGN_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => handleLoadPreset(p)}
                className="rounded-lg border border-white/10 bg-[#0c0c19] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-400/50 hover:text-white transition cursor-pointer"
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
              Layers: {layers.length} / {MAX_SURVIVAL_LAYERS} (Survival Max)
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Banner / Shield Preview + PNG Download (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#141426] p-5 space-y-4">
          {/* Banner vs Shield Preview Switch */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-white/10 bg-[#0c0c19] p-1">
              <button
                type="button"
                onClick={() => setPreviewTarget('banner')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  previewTarget === 'banner'
                    ? 'bg-violet-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                Banner View
              </button>
              <button
                type="button"
                onClick={() => setPreviewTarget('shield')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  previewTarget === 'shield'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Shield View
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:from-violet-500 hover:to-indigo-500 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>
          </div>

          {/* Live Vector Preview Container */}
          <div className="flex items-center justify-center rounded-xl border border-white/10 bg-[#090913] py-6 px-4">
            {previewTarget === 'banner' ? (
              <svg
                ref={previewSvgRef}
                viewBox="0 0 28 50"
                className="w-44 sm:w-52 h-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.6)]"
                aria-label="Minecraft Banner Live Preview"
              >
                {/* Wood pole & crossbar */}
                <rect x="13" y="42" width="2" height="7" fill="#5c3d22" />
                <rect x="3" y="2" width="22" height="2.2" rx="0.6" fill="#7c5230" />
                <rect x="3" y="4.2" width="22" height="0.8" fill="#462d17" />

                <defs>
                  <clipPath id={`banner-clip-${reactUid}`}>
                    <rect x="4" y="5" width="20" height="40" rx="0.5" />
                  </clipPath>
                </defs>

                <g clipPath={`url(#banner-clip-${reactUid})`}>
                  <g transform="translate(4, 5)">
                    <rect x="0" y="0" width="20" height="40" fill={baseColor.hex} />
                    {layers.map((layer, idx) => {
                      const col = BANNER_COLORS.find((c) => c.id === layer.colorId);
                      return (
                        <React.Fragment key={layer.uid}>
                          {renderSurfacePattern(layer.patternId, col?.hex ?? '#fff', 40, `b-${reactUid}-${idx}-${layer.uid}`)}
                        </React.Fragment>
                      );
                    })}
                    {/* Subtle cloth shading */}
                    <rect x="0" y="0" width="1.2" height="40" fill="rgba(255,255,255,0.08)" />
                    <rect x="18.8" y="0" width="1.2" height="40" fill="rgba(0,0,0,0.14)" />
                  </g>
                </g>
              </svg>
            ) : (
              <svg
                ref={previewSvgRef}
                viewBox="0 0 28 38"
                className="w-48 sm:w-56 h-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.6)]"
                aria-label="Minecraft Shield Live Preview"
              >
                {/* Wooden & Iron Shield Frame */}
                <rect x="1" y="1" width="26" height="36" rx="1.6" fill="#7c532c" stroke="#3f2712" strokeWidth="0.9" />
                <rect x="2.2" y="2.2" width="23.6" height="33.6" rx="0.8" fill="none" stroke="#9ca3af" strokeWidth="0.8" />
                <rect x="2" y="2" width="1.6" height="1.6" fill="#cbd5e1" />
                <rect x="24.4" y="2" width="1.6" height="1.6" fill="#cbd5e1" />
                <rect x="2" y="34.4" width="1.6" height="1.6" fill="#cbd5e1" />
                <rect x="24.4" y="34.4" width="1.6" height="1.6" fill="#cbd5e1" />

                <defs>
                  <clipPath id={`shield-clip-${reactUid}`}>
                    <rect x="4" y="3" width="20" height="32" rx="0.4" />
                  </clipPath>
                </defs>

                <g clipPath={`url(#shield-clip-${reactUid})`}>
                  <g transform="translate(4, 3)">
                    <rect x="0" y="0" width="20" height="32" fill={baseColor.hex} />
                    {layers.map((layer, idx) => {
                      const col = BANNER_COLORS.find((c) => c.id === layer.colorId);
                      return (
                        <React.Fragment key={layer.uid}>
                          {renderSurfacePattern(layer.patternId, col?.hex ?? '#fff', 32, `s-${reactUid}-${idx}-${layer.uid}`)}
                        </React.Fragment>
                      );
                    })}
                    {/* Center Shield Boss / Iron Bevel Highlight */}
                    <rect x="0" y="0" width="1" height="32" fill="rgba(255,255,255,0.1)" />
                    <rect x="19" y="0" width="1" height="32" fill="rgba(0,0,0,0.18)" />
                  </g>
                </g>
              </svg>
            )}
          </div>

          <p className="text-[11px] text-slate-400 text-center">
            Showing <strong className="text-white">{previewTarget === 'banner' ? 'Standing Banner' : 'Patterned Shield'}</strong> · Base: <strong className="text-violet-300">{baseColor.name}</strong> · {layers.length}/6 layers
          </p>

          {statusMessage && (
            <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
              {statusMessage}
            </div>
          )}
        </div>

        {/* Right: Base Dye + Add Layer + Active Layer Stack (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Base Banner Color Picker */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">1. Base Banner Colour (16 Dyes)</h2>
              <span className="text-xs font-mono text-violet-300">{baseColor.name} Banner</span>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {BANNER_COLORS.map((c) => {
                const active = c.id === baseColorId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    title={c.name}
                    aria-label={`Base banner colour ${c.name}`}
                    onClick={() => setBaseColorId(c.id)}
                    style={{ backgroundColor: c.hex }}
                    className={`h-7 rounded-md border-2 transition cursor-pointer ${
                      active ? 'border-white ring-2 ring-violet-400 scale-105' : 'border-white/20 hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Add Pattern Layer */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">2. Add Pattern Layer (Up to 6 in Survival)</h2>
              <span className="text-[11px] text-slate-400">{BANNER_PATTERNS.length} standard patterns</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="mc-bs-pattern" className="block text-xs text-slate-300 mb-1">
                  Pattern ({selectedPatternDef.requiresItem ? 'Special Pattern Item' : 'Dye-Only Loom'})
                </label>
                <select
                  id="mc-bs-pattern"
                  value={selectedPatternId}
                  onChange={(e) => setSelectedPatternId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0c0c19] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
                >
                  <optgroup label="Standard Loom Patterns (32 · Dye Only)">
                    {BANNER_PATTERNS.filter((p) => !p.requiresItem).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Special Pattern Item Patterns (10)">
                    {BANNER_PATTERNS.filter((p) => p.requiresItem).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Layer Dye Colour</label>
                <div className="grid grid-cols-8 gap-1">
                  {BANNER_COLORS.map((c) => {
                    const active = c.id === selectedLayerColorId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        title={c.name}
                        aria-label={`Layer dye ${c.name}`}
                        onClick={() => setSelectedLayerColorId(c.id)}
                        style={{ backgroundColor: c.hex }}
                        className={`h-6 rounded border transition cursor-pointer ${
                          active ? 'border-white ring-2 ring-emerald-400 scale-105' : 'border-white/20'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddLayer}
              disabled={layers.length >= MAX_SURVIVAL_LAYERS}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {layers.length >= MAX_SURVIVAL_LAYERS
                ? 'Survival Loom Limit Reached (6 / 6 Layers)'
                : `Add Layer ${layers.length + 1}: ${selectedPatternDef.name}`}
            </button>
          </div>

          {/* Active Layers Reorderable Stack */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <h2 className="text-sm font-bold text-white">3. Active Layers (Bottom → Top Order)</h2>

            {layers.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#0c0c19] p-4 text-center text-xs text-slate-400">
                No pattern layers applied yet — plain {baseColor.name} {previewTarget === 'banner' ? 'Banner' : 'Shield'}.
              </p>
            ) : (
              <div className="space-y-2">
                {layers.map((layer, idx) => {
                  const pat = BANNER_PATTERNS.find((p) => p.id === layer.patternId);
                  const col = BANNER_COLORS.find((c) => c.id === layer.colorId);
                  return (
                    <div
                      key={layer.uid}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 rounded-xl border border-white/10 bg-[#0c0c19] p-2.5"
                    >
                      <span className="w-6 text-center font-mono text-xs font-bold text-violet-300">
                        #{idx + 1}
                      </span>
                      <span
                        className="w-4 h-4 rounded border border-white/25 shrink-0"
                        style={{ backgroundColor: col?.hex }}
                      />
                      <div className="flex-1 min-w-[160px] grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          aria-label={`Layer ${idx + 1} pattern`}
                          value={layer.patternId}
                          onChange={(e) => handleUpdateLayer(layer.uid, { patternId: e.target.value })}
                          className="rounded-lg border border-white/10 bg-[#141426] px-2 py-1.5 text-xs text-white"
                        >
                          {BANNER_PATTERNS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label={`Layer ${idx + 1} colour`}
                          value={layer.colorId}
                          onChange={(e) => handleUpdateLayer(layer.uid, { colorId: e.target.value })}
                          className="rounded-lg border border-white/10 bg-[#141426] px-2 py-1.5 text-xs text-white"
                        >
                          {BANNER_COLORS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} Dye
                            </option>
                          ))}
                        </select>
                      </div>
                      {pat?.requiresItem && (
                        <span className="rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-mono text-amber-300">
                          Item
                        </span>
                      )}
                      <div className="flex items-center gap-1 ml-auto">
                        <button
                          type="button"
                          onClick={() => handleMoveLayer(idx, -1)}
                          disabled={idx === 0}
                          className="rounded border border-white/10 bg-[#141426] p-1 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                          title="Move earlier"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveLayer(idx, 1)}
                          disabled={idx === layers.length - 1}
                          className="rounded border border-white/10 bg-[#141426] p-1 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                          title="Move later"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveLayer(layer.uid)}
                          className="rounded border border-white/10 bg-[#141426] p-1 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                          title="Remove layer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* /give Commands Panel (Java 1.20.5+ Components & Legacy <=1.20.4 NBT) */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">Copyable /give Commands (Banner &amp; Shield)</h2>
          </div>

          <div className="inline-flex rounded-xl border border-white/10 bg-[#0c0c19] p-1">
            <button
              type="button"
              onClick={() => setGiveVersion('java-121')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                giveVersion === 'java-121' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Java 1.20.5+ / 1.21+
            </button>
            <button
              type="button"
              onClick={() => setGiveVersion('java-1204')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                giveVersion === 'java-1204' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Java 1.14–1.20.4
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Banner Command */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-violet-300">Banner /give Command</span>
              <button
                type="button"
                onClick={() => copyCommand('banner', bannerCommand)}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                {copiedKey === 'banner' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'banner' ? 'Copied' : 'Copy Banner'}
              </button>
            </div>
            <pre className="rounded-xl border border-white/10 bg-[#090913] p-3 font-mono text-[11px] text-cyan-300 overflow-x-auto whitespace-pre-wrap break-all">
              {bannerCommand}
            </pre>
          </div>

          {/* Shield Command */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-300">Shield /give Command</span>
              <button
                type="button"
                onClick={() => copyCommand('shield', shieldCommand)}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                {copiedKey === 'shield' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'shield' ? 'Copied' : 'Copy Shield'}
              </button>
            </div>
            <pre className="rounded-xl border border-white/10 bg-[#090913] p-3 font-mono text-[11px] text-emerald-300 overflow-x-auto whitespace-pre-wrap break-all">
              {shieldCommand}
            </pre>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
          <span>
            Java 1.20.5+ uses item data components (<code className="text-slate-200">[minecraft:banner_patterns=[...]]</code>), while Java 1.14–1.20.4 uses <code className="text-slate-200">BlockEntityTag</code> NBT. Bedrock Edition&apos;s <code className="text-slate-200">/give</code> command cannot attach banner pattern NBT directly—craft the banner on a Loom in survival or clone it with structure blocks.
          </span>
        </p>
      </div>

      {/* Survival Loom Recipe Steps & Shopping List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#141426] p-5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <ScrollText className="w-4 h-4 text-emerald-400" />
            Step-by-Step Survival Loom Crafting Guide
          </h2>

          <ol className="space-y-2.5 text-xs">
            <li className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#090913] p-3">
              <span className="w-6 h-6 rounded-full bg-violet-500/20 border border-violet-500/40 text-violet-300 font-mono font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <div>
                <div className="font-bold text-white">Craft Base {baseColor.name} Banner</div>
                <p className="text-slate-400 mt-0.5">
                  Crafting Table: <strong className="text-slate-200">6× {baseColor.name} Wool</strong> (top 2 rows) +{' '}
                  <strong className="text-slate-200">1× Stick</strong> (bottom center).
                </p>
              </div>
            </li>

            {layers.map((layer, idx) => {
              const pat = BANNER_PATTERNS.find((p) => p.id === layer.patternId);
              const col = BANNER_COLORS.find((c) => c.id === layer.colorId);
              return (
                <li
                  key={layer.uid}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#090913] p-3"
                >
                  <span className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono font-bold flex items-center justify-center shrink-0">
                    {idx + 2}
                  </span>
                  <div className="space-y-1 flex-1">
                    <div className="font-bold text-white">
                      Loom Layer {idx + 1}: <span className="text-emerald-300">{pat?.name}</span>{' '}
                      <span className="font-mono text-slate-500">({pat?.id})</span>
                    </div>
                    <p className="text-slate-300">
                      Insert <strong className="text-white">{idx === 0 ? `${baseColor.name} Banner` : `Banner from Step ${idx + 1}`}</strong> +{' '}
                      <strong className="text-cyan-300">1× {col?.name} Dye</strong>
                      {pat?.requiresItem ? (
                        <>
                          {' '}
                          + <strong className="text-amber-300">{pat.patternItemLabel}</strong> (reusable in Java)
                        </>
                      ) : (
                        <> (select pattern directly inside Loom UI)</>
                      )}
                    </p>
                    {pat?.requiresItem && (
                      <p className="text-[11px] text-amber-200/90">
                        Pattern Source: {pat.obtainInfo}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}

            <li className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono font-bold flex items-center justify-center shrink-0">
                {layers.length + 2}
              </span>
              <div>
                <div className="font-bold text-white">Optional: Transfer Design onto a Shield</div>
                <p className="text-slate-300 mt-0.5">
                  Craft an unpatterned Shield (<strong className="text-white">6× Planks + 1× Iron Ingot</strong>), then place{' '}
                  <strong className="text-white">1× Plain Shield + 1× Finished Banner</strong> anywhere in a Crafting Grid. The banner is consumed while shield durability &amp; enchantments stay intact.
                </p>
              </div>
            </li>
          </ol>
        </div>

        {/* Materials Summary */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#141426] p-5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <Package className="w-4 h-4 text-violet-400" />
            Required Materials
          </h2>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between rounded-lg border border-white/10 bg-[#090913] px-3 py-2">
              <span className="text-slate-300">{baseColor.name} Wool</span>
              <span className="font-mono font-bold text-white">6</span>
            </div>
            <div className="flex justify-between rounded-lg border border-white/10 bg-[#090913] px-3 py-2">
              <span className="text-slate-300">Stick</span>
              <span className="font-mono font-bold text-white">1</span>
            </div>
            {Object.entries(dyeCounts).map(([cid, count]) => {
              const col = BANNER_COLORS.find((c) => c.id === cid);
              return (
                <div
                  key={cid}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-[#090913] px-3 py-2"
                >
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="w-3 h-3 rounded border border-white/25" style={{ backgroundColor: col?.hex }} />
                    {col?.name} Dye
                  </span>
                  <span className="font-mono font-bold text-cyan-300">{count}</span>
                </div>
              );
            })}
            <div className="flex justify-between rounded-lg border border-white/10 bg-[#090913] px-3 py-2 text-slate-400">
              <span>If crafting Shield too</span>
              <span className="font-mono">+6 Planks, +1 Iron</span>
            </div>
          </div>

          {requiredPatternItems.length > 0 && (
            <div className="border-t border-white/10 pt-3 space-y-2">
              <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Pattern Items Required
              </h3>
              <ul className="space-y-1.5 text-[11px] text-slate-300">
                {requiredPatternItems.map((pat) => (
                  <li key={pat.id} className="rounded-lg border border-white/10 bg-[#090913] p-2">
                    <div className="font-semibold text-white">{pat.patternItemLabel}</div>
                    <div className="text-slate-400">{pat.obtainInfo}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
