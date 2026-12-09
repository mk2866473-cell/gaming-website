/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { GAMES, TOOLS } from '../src/data/gamesAndTools';

const PUBLIC_DIR = path.resolve('public');
const OG_DIR = path.join(PUBLIC_DIR, 'og');

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildOgSvg(options: {
  title?: string;
  toolCountText: string;
}): string {
  const isVariant = Boolean(options.title);
  const title = options.title ? escapeXml(options.title) : '';
  const line = escapeXml(options.toolCountText);

  // Dynamic font sizing for game names
  let titleFontSize = 64;
  if (title.length > 24) {
    titleFontSize = 44;
  } else if (title.length > 18) {
    titleFontSize = 52;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070b19" />
      <stop offset="50%" stop-color="#0c122e" />
      <stop offset="100%" stop-color="#060914" />
    </linearGradient>
    <radialGradient id="glow" cx="18%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#8B5CF6" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glow2" cx="85%" cy="30%" r="50%">
      <stop offset="0%" stop-color="#6366f1" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#6366f1" stop-opacity="0" />
    </radialGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#000000" flood-opacity="0.5" />
    </filter>
  </defs>

  <!-- Deep Dark Violet Canvas -->
  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#glow)" />
  <rect width="1200" height="630" fill="url(#glow2)" />
  <rect x="1" y="1" width="1198" height="628" fill="none" stroke="#1e2a52" stroke-width="2" rx="0" />

  <!-- Accent top line -->
  <rect x="0" y="0" width="1200" height="4" fill="#8B5CF6" />

  <!-- Logo Box with Shadow -->
  <g filter="url(#shadow)">
    <rect x="110" y="195" width="240" height="240" rx="44" fill="#0c122e" stroke="#2a3560" stroke-width="2" />
    <g transform="translate(158 243) scale(6)" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path stroke="#8B5CF6" d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" />
      <line stroke="#a78bfa" x1="6" x2="10" y1="11" y2="11" />
      <line stroke="#a78bfa" x1="8" x2="8" y1="9" y2="13" />
      <line stroke="#a78bfa" x1="15" x2="15.01" y1="12" y2="12" />
      <line stroke="#a78bfa" x1="18" x2="18.01" y1="10" y2="10" />
    </g>
  </g>

  <!-- Typography -->
  ${
    isVariant
      ? `
    <!-- Top Brand Lockup -->
    <text x="395" y="255" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="28" font-weight="700" letter-spacing="0.5">
      <tspan fill="#ffffff">GamingTools</tspan><tspan fill="#a78bfa">Hub</tspan>
    </text>

    <!-- Game Name -->
    <text x="395" y="345" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="${titleFontSize}" font-weight="800" fill="#ffffff" letter-spacing="-1">
      ${title}
    </text>

    <!-- Real Tool Count Line -->
    <text x="395" y="415" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="34" font-weight="600" fill="#c4b5fd" letter-spacing="-0.2">
      ${line}
    </text>
  `
      : `
    <!-- Branded Default Title -->
    <text x="395" y="310" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="76" font-weight="800" letter-spacing="-1.5">
      <tspan fill="#ffffff">GamingTools</tspan><tspan fill="#a78bfa">Hub</tspan>
    </text>

    <!-- Default 460 tools line -->
    <text x="398" y="380" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="36" font-weight="600" fill="#c4b5fd" letter-spacing="-0.5">
      ${line}
    </text>
  `
  }
</svg>`;
}

export async function generateAllOgImages(): Promise<string[]> {
  if (!fs.existsSync(OG_DIR)) {
    fs.mkdirSync(OG_DIR, { recursive: true });
  } else {
    for (const file of fs.readdirSync(OG_DIR)) {
      if (file.endsWith('.png')) {
        fs.unlinkSync(path.join(OG_DIR, file));
      }
    }
  }

  const generatedPaths: string[] = [];

  // 1. Generate ONE branded default share image (public/og-image.png and public/og-image.svg)
  const defaultSvg = buildOgSvg({
    toolCountText: `${TOOLS.length} free gaming tools`
  });
  const defaultSvgPath = path.join(PUBLIC_DIR, 'og-image.svg');
  const defaultPngPath = path.join(PUBLIC_DIR, 'og-image.png');

  fs.writeFileSync(defaultSvgPath, defaultSvg, 'utf-8');
  const defaultPngBuffer = await sharp(Buffer.from(defaultSvg))
    .resize(1200, 630)
    .png()
    .toBuffer();
  fs.writeFileSync(defaultPngPath, defaultPngBuffer);
  generatedPaths.push('/public/og-image.png');

  // 2. Generate per-game variants for all 39 games
  for (const game of GAMES) {
    const gameTools = TOOLS.filter(t => t.gameId === game.id);
    const count = gameTools.length;
    const gameSvg = buildOgSvg({
      title: game.name,
      toolCountText: `${count} free gaming tool${count === 1 ? '' : 's'}`
    });

    const pngBuffer = await sharp(Buffer.from(gameSvg))
      .resize(1200, 630)
      .png()
      .toBuffer();

    const slugPngPath = path.join(OG_DIR, `${game.slug}.png`);
    fs.writeFileSync(slugPngPath, pngBuffer);
    generatedPaths.push(`/public/og/${game.slug}.png`);
  }

  // 3. Generate variants for PC Tools (4 tools) and Device Testers (17 tools)
  const pcToolsCount = TOOLS.filter(t => t.gameId === 'pc-tools').length;
  const pcSvg = buildOgSvg({
    title: 'PC Tools',
    toolCountText: `${pcToolsCount} free gaming tool${pcToolsCount === 1 ? '' : 's'}`
  });
  const pcPngBuffer = await sharp(Buffer.from(pcSvg))
    .resize(1200, 630)
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(OG_DIR, 'pc-tools.png'), pcPngBuffer);
  generatedPaths.push('/public/og/pc-tools.png');

  const deviceTestersCount = TOOLS.filter(t => t.gameId === 'device-testers').length;
  const deviceSvg = buildOgSvg({
    title: 'Device Testers',
    toolCountText: `${deviceTestersCount} free gaming tool${deviceTestersCount === 1 ? '' : 's'}`
  });
  const devicePngBuffer = await sharp(Buffer.from(deviceSvg))
    .resize(1200, 630)
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(OG_DIR, 'device-testers.png'), devicePngBuffer);
  generatedPaths.push('/public/og/device-testers.png');

  return generatedPaths;
}

// Allow direct CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
  generateAllOgImages()
    .then((paths) => {
      console.log(`Successfully generated ${paths.length} Open Graph images (1200x630 PNG) in public/!`);
    })
    .catch((err) => {
      console.error('Error generating OG images:', err);
      process.exit(1);
    });
}
