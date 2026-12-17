/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Phase-3 homepage (concept design approved by Mehran 2026-11-28).
 * Drafted by Gemini (2026-11-28), checked + fixed by Muse:
 * - popular-tools cards render the simple concept header (no nested ToolCard)
 * - hero art-frame uses min-h on small screens (no clipped overlap card)
 * - BrandLogo without Tailwind "!" override classes
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, Check, Copy, Clock, Cpu, Mouse, Palette } from 'lucide-react';
import { TOOLS, GAMES, ToolItem, getGamePath } from '../data/gamesAndTools';
import SEOHead from '../components/SEOHead';
import { getGameIcon } from '../components/GameIcons';
import { CreatorToolIcon, isCreatorTool } from '../components/CreatorToolIcon';
import AdLayout from '../components/ads/AdLayout';
import BrandLogo from '../components/BrandLogo';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenSearch?: () => void;
}

interface FeaturedTileSpec {
  id: string;
  gameId: string;
  iconLookupId: string;
  name: string;
  tagline: string;
  path: string;
  gridClass: string;
  bgStyle: React.CSSProperties;
  isMinecraft?: boolean;
  customBadge?: string;
}

interface PopularToolPreviewSpec {
  toolId: string;
  fallbackTitle: string;
  gameLabel: string;
  previewKey: string;
  previewValue: string;
  accentViolet?: boolean;
  hotBadge?: { label: string; style: React.CSSProperties };
}

const PIXEL_CIRCLE_11X11: ReadonlyArray<'empty' | 'on' | 'core'> = [
  'empty', 'empty', 'empty', 'on', 'on', 'on', 'on', 'on', 'empty', 'empty', 'empty',
  'empty', 'empty', 'on', 'on', 'core', 'core', 'core', 'on', 'on', 'empty', 'empty',
  'empty', 'on', 'on', 'core', 'core', 'core', 'core', 'core', 'on', 'on', 'empty',
  'on', 'on', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'on', 'on',
  'on', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'on',
  'on', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'on',
  'on', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'on',
  'on', 'on', 'core', 'core', 'core', 'core', 'core', 'core', 'core', 'on', 'on',
  'empty', 'on', 'on', 'core', 'core', 'core', 'core', 'core', 'on', 'on', 'empty',
  'empty', 'empty', 'on', 'on', 'core', 'core', 'core', 'on', 'on', 'empty', 'empty',
  'empty', 'empty', 'empty', 'on', 'on', 'on', 'on', 'on', 'empty', 'empty', 'empty',
];

export default function HomePage({ onNavigate, onOpenSearch }: HomePageProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const handleSearchTrigger = (e?: React.SyntheticEvent) => {
    if (e) e.preventDefault();
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      onNavigate('/tools');
    }
  };

  const handleCopyCode = async (e: React.MouseEvent, code: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 1800);
    } catch {
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 1800);
    }
  };

  const totalToolsCount = TOOLS.length;
  const totalGamesCount = GAMES.length;
  const codeToolsCount = useMemo(
    () =>
      TOOLS.filter(
        (t) =>
          t.categoryId === 'codes' ||
          t.id.includes('code') ||
          t.slug.includes('code')
      ).length,
    []
  );

  // Robux reference math: Store $0.0125/R$, DevEx $0.0038/R$
  const sampleRobux = 10000;
  const storeUsd = (sampleRobux * 0.0125).toFixed(2);
  const devExUsd = (sampleRobux * 0.0038).toFixed(2);

  const gameTiles = useMemo<
    Array<FeaturedTileSpec & { count: number }>
  >(() => {
    const specs: FeaturedTileSpec[] = [
      {
        id: 'minecraft',
        gameId: 'minecraft',
        iconLookupId: 'minecraft',
        name: 'Minecraft',
        tagline: 'Circle & sphere generators, XP, nether portal math',
        path: getGamePath('minecraft'),
        gridClass: 'lg:col-span-7 min-h-[248px]',
        bgStyle: {
          background: 'linear-gradient(150deg, #14532d 0%, #166534 42%, #0a2e1c 100%)',
        },
        isMinecraft: true,
      },
      {
        id: 'gta6',
        gameId: 'gta6',
        iconLookupId: 'gta6',
        name: 'GTA 6',
        tagline: 'The Cheat Code Finder — every verified phone cheat',
        path: getGamePath('gta6'),
        gridClass: 'lg:col-span-5 min-h-[248px]',
        bgStyle: {
          background: 'linear-gradient(155deg, #f59e0b 0%, #ec4899 46%, #6d28d9 100%)',
        },
        customBadge: 'CHEAT FINDER + CODES',
      },
      {
        id: 'roblox',
        gameId: 'roblox',
        iconLookupId: 'roblox',
        name: 'Roblox',
        tagline: 'Robux tax, DevEx cashouts & Blox Fruits trade values',
        path: getGamePath('roblox'),
        gridClass: 'lg:col-span-4 min-h-[216px]',
        bgStyle: {
          background: 'linear-gradient(150deg, #881337 0%, #be123c 48%, #2b0a18 105%)',
        },
      },
      {
        id: 'fortnite',
        gameId: 'fortnite',
        iconLookupId: 'fortnite',
        name: 'Fortnite',
        tagline: 'XP pacing, sensitivity converters & V-Bucks math',
        path: getGamePath('fortnite'),
        gridClass: 'lg:col-span-4 min-h-[216px]',
        bgStyle: {
          background: 'linear-gradient(150deg, #4c1d95 0%, #2563eb 60%, #0b1030 110%)',
        },
      },
      {
        id: 'pokemongo',
        gameId: 'pokemongo',
        iconLookupId: 'pokemongo',
        name: 'Pokémon GO',
        tagline: 'IV & CP calculators, PvP ranks and raid damage',
        path: getGamePath('pokemongo'),
        gridClass: 'lg:col-span-4 min-h-[216px]',
        bgStyle: {
          background: 'linear-gradient(150deg, #b91c1c 0%, #7f1d1d 45%, #101736 105%)',
        },
      },
      {
        id: 'palworld',
        gameId: 'palworld',
        iconLookupId: 'palworld',
        name: 'Palworld',
        tagline: 'Breeding combos, passive stacking & base planners',
        path: getGamePath('palworld'),
        gridClass: 'lg:col-span-5 min-h-[216px]',
        bgStyle: {
          background: 'linear-gradient(150deg, #0f766e 0%, #15803d 55%, #082f2a 105%)',
        },
      },
      {
        id: 'genshin',
        gameId: 'genshin',
        iconLookupId: 'genshin',
        name: 'Genshin Impact',
        tagline: 'Wish pity, resin timers & artifact crit value',
        path: getGamePath('genshin'),
        gridClass: 'lg:col-span-4 min-h-[216px]',
        bgStyle: {
          background: 'linear-gradient(150deg, #3730a3 0%, #7c3aed 52%, #131038 105%)',
        },
      },
      {
        id: 'gtaonline',
        gameId: 'gtaonline',
        iconLookupId: 'gtaonline',
        name: 'GTA Online',
        tagline: 'Nightclub, Acid Lab & Cayo Perico profit calculators',
        path: getGamePath('gtaonline'),
        gridClass: 'lg:col-span-3 min-h-[216px]',
        bgStyle: {
          background: 'linear-gradient(150deg, #166534 0%, #14532d 40%, #3f6212 78%, #0a1f14 105%)',
        },
      },
    ];

    return specs.map((spec) => {
      const count = TOOLS.filter(
        (t) => t.gameId === spec.gameId || t.gameId === spec.iconLookupId
      ).length;
      return { ...spec, count };
    });
  }, []);

  const popularToolSpecs = useMemo<
    Array<{ spec: PopularToolPreviewSpec; tool?: ToolItem }>
  >(() => {
    const list: PopularToolPreviewSpec[] = [
      {
        toolId: 'blox-fruits-trading-calculator',
        fallbackTitle: 'Blox Fruits Trading Calculator',
        gameLabel: 'Blox Fruits',
        previewKey: 'Your offer vs theirs',
        previewValue: 'Verdict: FAIR ✓',
        accentViolet: true,
      },
      {
        toolId: 'minecraft-circle-generator',
        fallbackTitle: 'Minecraft Circle Generator',
        gameLabel: 'Minecraft',
        previewKey: 'Diameter 15',
        previewValue: '176 blocks',
      },
      {
        toolId: 'gta-6-cheat-code-finder',
        fallbackTitle: 'GTA 6 Cheat Code Finder',
        gameLabel: 'GTA 6',
        previewKey: 'Cheat database',
        previewValue: '19 verified / 61',
        accentViolet: true,
        hotBadge: {
          label: 'NEW GAME',
          style: { background: 'linear-gradient(135deg, #ec4899, #8B5CF6)' },
        },
      },
      {
        toolId: 'fortnite-xp-season-grind-calculator',
        fallbackTitle: 'Fortnite XP & Season Grind Calculator',
        gameLabel: 'Fortnite',
        previewKey: 'Level 142 → 200',
        previewValue: '4.64M XP',
      },
      {
        toolId: 'pokemon-go-iv-calculator',
        fallbackTitle: 'Pokémon GO IV Calculator',
        gameLabel: 'Pokémon GO',
        previewKey: '15 / 15 / 14',
        previewValue: '98% IV',
        accentViolet: true,
      },
      {
        toolId: 'genshin-impact-wish-pity-calculator',
        fallbackTitle: 'Genshin Impact Wish & Pity Calculator',
        gameLabel: 'Genshin Impact',
        previewKey: 'Current pity',
        previewValue: '74 / 90',
      },
      {
        toolId: 'palworld-breeding-calculator',
        fallbackTitle: 'Palworld Breeding Calculator',
        gameLabel: 'Palworld',
        previewKey: 'Shortest chain',
        previewValue: '3 steps',
        accentViolet: true,
      },
    ];

    return list.map((spec) => {
      const found = TOOLS.find(
        (t) =>
          t.id === spec.toolId ||
          t.slug === spec.toolId ||
          t.name.toLowerCase() === spec.fallbackTitle.toLowerCase()
      );
      return { spec, tool: found };
    });
  }, []);

  const robuxFeatureTool = useMemo(
    () =>
      TOOLS.find(
        (t) =>
          t.id === 'robux-to-usd-calculator' ||
          t.slug === 'robux-to-usd-calculator'
      ),
    []
  );

  const popularChips = [
    { label: 'Robux to USD', path: '/tools/robux-to-usd-calculator' },
    { label: 'GTA 6 Cheat Finder', path: '/games/gta-6' },
    { label: 'Blox Fruits Trading', path: '/tools/blox-fruits-trading-calculator' },
    { label: 'Minecraft Circle Generator', path: '/tools/minecraft-circle-generator' },
  ];

  const bloxFruitsCodes = ['EASTEREXP', 'THEGREATACE', 'BIGNEWS'];

  return (
    <>
      <SEOHead
        title="GamingToolsHub — Every Gaming Calculator. One Hub."
        description="Free gaming calculators, converters, generators, cheat finders, and verified codes for your favorite games. Runs fast in your browser with zero sign-up."
        canonicalPath="/"
      />

      <div className="bg-[var(--bg)] text-[var(--text)]">
        {/* 1. HERO — COLLAGE LAYOUT */}
        <header className="gth-hero relative pt-12 sm:pt-16 pb-16 sm:pb-20 overflow-hidden">
          <div className="gth-hero-grid" aria-hidden="true" />

          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-start">
            {/* Left Column */}
            <div className="lg:col-span-6 lg:pt-8">
              <h1
                data-enter
                className="font-[var(--font-display)] text-5xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.02] text-[var(--text)]"
              >
                Every gaming
                <br />
                calculator.
                <br />
                <span className="text-[var(--primary-light)]">One hub.</span>
              </h1>

              <p
                data-enter="2"
                className="font-[var(--font-display)] text-lg sm:text-xl font-semibold text-[var(--text)] mt-5"
              >
                Free Gaming Calculators &amp; Tools
              </p>

              <p
                data-enter="2"
                className="mt-3 text-[var(--text-soft)] text-sm sm:text-base leading-relaxed max-w-[46ch]"
              >
                Robux conversions, trade values, cheat finders, IV checks, and grind planners — every number you need mid-game, worked out instantly in your browser.
              </p>

              {/* Search Bar calling onOpenSearch */}
              <div
                data-enter="3"
                role="button"
                tabIndex={0}
                onClick={handleSearchTrigger}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleSearchTrigger(e);
                }}
                className="mt-7 flex items-center gap-3 bg-gradient-to-b from-[var(--navy-800)] to-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-2 pl-4 shadow-[0_22px_50px_rgba(0,0,0,0.45)] cursor-pointer transition-colors"
                aria-label="Search gaming calculators and tools"
              >
                <Search className="w-5 h-5 text-[var(--primary-light)] shrink-0" />
                <span className="flex-1 text-sm sm:text-[15px] text-[var(--muted)] truncate text-left">
                  Try <strong className="text-[var(--text-soft)] font-semibold">&ldquo;Robux to USD&rdquo;</strong> or{' '}
                  <strong className="text-[var(--text-soft)] font-semibold">&ldquo;IV Calculator&rdquo;</strong>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSearchTrigger(e);
                  }}
                  className="btn-primary text-xs sm:text-sm font-bold rounded-xl px-4 py-2.5 shrink-0 cursor-pointer"
                >
                  Search tools
                </button>
              </div>

              {/* Popular Chips */}
              <div
                data-enter="3"
                className="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-[var(--muted)]"
              >
                <span>Popular right now:</span>
                {popularChips.map((chip) => (
                  <a
                    key={chip.label}
                    href={chip.path}
                    onClick={(e) => handleLinkClick(e, chip.path)}
                    className="bg-[rgba(12,18,46,0.85)] border border-[var(--border)] hover:border-[var(--primary)] hover:text-white rounded-full px-3.5 py-1.5 font-semibold text-[var(--text-soft)] transition-all hover:-translate-y-0.5 no-underline"
                  >
                    {chip.label}
                  </a>
                ))}
              </div>

              {/* Single Quiet Data-Derived Fact Line */}
              <p
                data-enter="4"
                className="mt-7 pt-5 border-t border-[rgba(35,42,82,0.85)] text-xs sm:text-sm text-[var(--muted)] tabular-nums"
              >
                <strong className="font-[var(--font-display)] text-white text-base font-bold">
                  500+
                </strong>{' '}
                tools{' '}
                <span className="text-[var(--primary)] mx-1.5">·</span>{' '}
                <strong className="font-[var(--font-display)] text-white text-base font-bold">
                  {totalGamesCount}
                </strong>{' '}
                games
                {codeToolsCount > 0 && (
                  <>
                    {' '}
                    <span className="text-[var(--primary)] mx-1.5">·</span>{' '}
                    <strong className="font-[var(--font-display)] text-white text-base font-bold">
                      {codeToolsCount}
                    </strong>{' '}
                    code tools
                  </>
                )}{' '}
                <span className="text-[var(--primary)] mx-1.5">·</span> free, no sign-up
              </p>
            </div>

            {/* Right Column: Lit Art-Frame Panel with Robux Card + Overlapping Pokémon GO IV Card */}
            <div
              data-enter="2"
              className="lg:col-span-6 relative min-h-[640px] lg:h-[716px] rounded-[26px] overflow-hidden border border-[rgba(139,92,246,0.35)] gth-art-frame p-4 sm:p-0"
            >
              <div className="gth-art-light-primary" aria-hidden="true" />
              <div className="gth-art-light-secondary" aria-hidden="true" />

              {/* Main Robux to USD Calculator Visual */}
              <div className="relative lg:absolute lg:top-16 lg:left-12 w-full lg:w-[500px] max-w-full rounded-[22px] bg-gradient-to-b from-[#141d45] to-[#0c122e] border border-[rgba(139,92,246,0.5)] p-5 sm:p-6 shadow-[0_40px_100px_rgba(0,0,0,0.62),0_0_70px_rgba(139,92,246,0.18)]">
                <div className="flex items-center gap-3.5 mb-5">
                  <span
                    className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 text-white"
                    style={{ background: 'linear-gradient(135deg, #f43f5e, #be123c)' }}
                  >
                    {getGameIcon('roblox', 'w-5 h-5')}
                  </span>
                  <div>
                    <div className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[var(--accent)]">
                      Roblox
                    </div>
                    <h2 className="text-lg font-bold text-white tracking-tight">
                      Robux to USD Calculator
                    </h2>
                  </div>
                  <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-bold text-[#4ade80]">
                    <i className="w-[7px] h-[7px] rounded-full bg-[#4ade80] shadow-[0_0_10px_#4ade80]" />
                    LIVE RATES
                  </span>
                </div>

                <div className="mb-3.5">
                  <label className="block text-xs font-bold tracking-[0.09em] uppercase text-[var(--muted)] mb-2">
                    Robux amount
                  </label>
                  <div className="bg-[#0a0f28] border border-[var(--border)] rounded-[13px] px-4 py-3.5 text-lg sm:text-[19px] font-bold text-white flex items-center justify-between tabular-nums">
                    <span>{sampleRobux.toLocaleString()}</span>
                    <span className="text-[13px] font-semibold text-[var(--muted)]">R$</span>
                  </div>
                </div>

                <div className="flex bg-[#0a0f28] border border-[var(--border)] rounded-xl p-1 my-3.5 text-xs sm:text-[13.5px] font-bold">
                  <div className="flex-1 text-center py-2 rounded-[9px] bg-gradient-to-br from-[var(--primary)] to-[#7c3aed] text-white shadow-[0_4px_14px_rgba(124,58,237,0.4)]">
                    Store Price ($0.0125/R$)
                  </div>
                  <div className="flex-1 text-center py-2 rounded-[9px] text-[var(--muted)]">
                    DevEx ($0.0038/R$)
                  </div>
                </div>

                <div className="flex items-end justify-between gap-3 rounded-[15px] p-4 mb-4 border border-[rgba(139,92,246,0.35)] bg-gradient-to-r from-[rgba(139,92,246,0.16)] to-[rgba(34,211,238,0.09)]">
                  <div>
                    <div className="text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--primary-light)]">
                      You pay / earn
                    </div>
                    <div className="font-[var(--font-display)] text-3xl sm:text-[37px] font-bold text-white leading-[1.05] tabular-nums">
                      ${storeUsd}
                    </div>
                  </div>
                  <span className="text-xs sm:text-[13px] font-bold text-[var(--accent)] bg-[rgba(34,211,238,0.1)] border border-[rgba(34,211,238,0.3)] px-3 py-1.5 rounded-full tabular-nums">
                    DevEx → ${devExUsd}
                  </span>
                </div>

                <div className="flex justify-end">
                  <a
                    href="/tools/robux-to-usd-calculator"
                    onClick={(e) => handleLinkClick(e, '/tools/robux-to-usd-calculator')}
                    className="btn-primary w-full sm:w-[60%] justify-center py-3.5 text-sm font-bold rounded-full no-underline"
                  >
                    <span>Calculate Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Single Overlapping Small Card: Pokémon GO IV Calculator (15/15/14 -> 98% IV) */}
              <div className="mt-4 lg:mt-0 relative lg:absolute lg:left-6 lg:top-[446px] w-full lg:w-[308px] z-10 rounded-[22px] bg-gradient-to-b from-[#141d45] to-[#0c122e] border border-[rgba(34,211,238,0.4)] p-5 shadow-[0_34px_80px_rgba(0,0,0,0.55)]">
                <div className="flex items-center gap-3 mb-3.5">
                  <span
                    className="w-10 h-10 rounded-[13px] flex items-center justify-center shrink-0 text-white"
                    style={{ background: 'linear-gradient(135deg, #ef4444, #b91c1c)' }}
                  >
                    {getGameIcon('pokemongo', 'w-5 h-5')}
                  </span>
                  <div>
                    <div className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[var(--accent)]">
                      Pokémon GO
                    </div>
                    <h3 className="text-base font-bold text-white">IV Calculator</h3>
                  </div>
                </div>

                <div className="grid gap-2.5">
                  <div className="flex items-center gap-2.5 text-xs font-bold">
                    <span className="w-16 text-[var(--muted)] tracking-[0.06em]">ATTACK</span>
                    <span className="flex-1 h-2 rounded-full bg-[#0a0f28] border border-[var(--border)] overflow-hidden">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: '100%',
                          background: 'linear-gradient(92deg, var(--primary), var(--accent))',
                        }}
                      />
                    </span>
                    <span className="font-mono text-white tabular-nums">15</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs font-bold">
                    <span className="w-16 text-[var(--muted)] tracking-[0.06em]">DEFENSE</span>
                    <span className="flex-1 h-2 rounded-full bg-[#0a0f28] border border-[var(--border)] overflow-hidden">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: '100%',
                          background: 'linear-gradient(92deg, var(--primary), var(--accent))',
                        }}
                      />
                    </span>
                    <span className="font-mono text-white tabular-nums">15</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs font-bold">
                    <span className="w-16 text-[var(--muted)] tracking-[0.06em]">HP</span>
                    <span className="flex-1 h-2 rounded-full bg-[#0a0f28] border border-[var(--border)] overflow-hidden">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: '93%',
                          background: 'linear-gradient(92deg, var(--primary), var(--accent))',
                        }}
                      />
                    </span>
                    <span className="font-mono text-white tabular-nums">14</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-[13px] px-3.5 py-3 border border-[rgba(34,211,238,0.35)] bg-gradient-to-r from-[rgba(34,211,238,0.14)] to-[rgba(139,92,246,0.12)]">
                  <div>
                    <div className="font-[var(--font-display)] text-xl font-bold text-white leading-none">
                      98% IV
                    </div>
                    <div className="text-[11px] font-semibold text-[var(--text-soft)] mt-1">
                      Near-perfect appraisal
                    </div>
                  </div>
                  <span className="font-[var(--font-display)] font-bold text-sm text-[var(--accent)] tabular-nums">
                    44/45
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Home Top Ad Slot */}
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <AdLayout.HomeTop />
        </div>

        {/* 2. GAMES SECTION — MIXED GRID SPANS */}
        <section className="py-20 sm:py-24">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="font-[var(--font-display)] text-3xl sm:text-[44px] font-bold tracking-[-0.025em] leading-[1.08] text-[var(--text)]">
                  Pick your game.
                  <br />
                  We did the math.
                </h2>
              </div>
              <p className="text-[var(--muted)] text-sm sm:text-[15.5px] max-w-[360px] leading-relaxed">
                Every hub is packed with calculators, converters, and planners built for that game&apos;s exact mechanics.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-[18px]">
              {gameTiles.map((tile) => (
                <a
                  key={tile.id}
                  href={tile.path}
                  onClick={(e) => handleLinkClick(e, tile.path)}
                  style={tile.bgStyle}
                  className={`gth-game-tile group relative rounded-[20px] p-6 border border-[var(--border)] hover:border-white/40 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden no-underline ${tile.gridClass}`}
                >
                  <div className="relative z-10 flex flex-col h-full">
                    <span className="w-[50px] h-[50px] rounded-[15px] bg-white/15 border border-white/25 flex items-center justify-center text-white mb-auto shrink-0">
                      {getGameIcon(tile.iconLookupId, 'w-6 h-6')}
                    </span>

                    <h3 className="font-[var(--font-display)] text-[22px] font-bold text-white tracking-[-0.01em] mt-5 drop-shadow">
                      {tile.name}
                    </h3>

                    <p className="text-[13px] text-white/80 font-medium mt-1 leading-snug">
                      {tile.tagline}
                    </p>

                    {tile.isMinecraft && (
                      <div
                        aria-hidden="true"
                        className="gth-pixmap mt-5"
                      >
                        {PIXEL_CIRCLE_11X11.map((cell, idx) => (
                          <i
                            key={idx}
                            className={
                              cell === 'core'
                                ? 'core'
                                : cell === 'on'
                                ? 'on'
                                : undefined
                            }
                          />
                        ))}
                      </div>
                    )}

                    <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-extrabold tracking-[0.05em] text-white bg-black/30 border border-white/20 px-3.5 py-1.5 rounded-full w-max tabular-nums">
                      {tile.customBadge ? (
                        <>
                          {tile.customBadge}
                          <span>({tile.count})</span>
                        </>
                      ) : (
                        <>{tile.count} TOOLS</>
                      )}
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </a>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-[var(--border)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <h3 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[var(--text)]">
                  All {totalGamesCount} Game Hubs
                </h3>
                <a
                  href="/games"
                  onClick={(e) => handleLinkClick(e, '/games')}
                  className="text-xs font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1 no-underline"
                >
                  <span>Browse Full Games Directory</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {GAMES.map((g) => {
                  const count = TOOLS.filter((t) => t.gameId === g.id).length;
                  const path = getGamePath(g.id);
                  return (
                    <a
                      key={g.id}
                      href={path}
                      onClick={(e) => handleLinkClick(e, path)}
                      className="group flex items-center gap-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] px-3 py-2.5 transition-all no-underline min-w-0"
                    >
                      <span className="w-7 h-7 rounded-lg bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center shrink-0">
                        {getGameIcon(g.id, 'w-4 h-4')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold text-[var(--text)] group-hover:text-[var(--accent)] truncate transition-colors">
                          {g.name}
                        </span>
                        <span className="block text-[10px] font-mono text-[var(--muted)] tabular-nums">
                          {count} {count === 1 ? 'tool' : 'tools'}
                        </span>
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 2.5. PC & DEVICE TOOLS HUBS */}
        <section className="pt-2 pb-16 sm:pb-20">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <h2 className="font-[var(--font-display)] text-3xl sm:text-[40px] font-bold tracking-[-0.025em] leading-[1.08] text-[var(--text)]">
                PC, Device &amp; Creator Tools
              </h2>
              <p className="text-[var(--muted)] text-sm sm:text-[15.5px] max-w-[380px] leading-relaxed">
                System compatibility, drive storage, peripheral hardware diagnostics, and browser-based creative makers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-[18px]">
              <a
                href="/pc-tools"
                onClick={(e) => handleLinkClick(e, '/pc-tools')}
                className="gth-game-tile group relative rounded-[20px] p-6 sm:p-7 border border-[var(--border)] hover:border-white/40 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden no-underline min-h-[224px] bg-gradient-to-br from-[#0e7490] via-[#155e75] to-[#082f49]"
              >
                <div className="relative z-10 flex flex-col h-full">
                  <span className="w-[50px] h-[50px] rounded-[15px] bg-white/15 border border-white/25 flex items-center justify-center text-white mb-auto shrink-0">
                    <Cpu className="w-6 h-6" />
                  </span>

                  <h3 className="font-[var(--font-display)] text-[22px] font-bold text-white tracking-[-0.01em] mt-5 drop-shadow">
                    PC Tools
                  </h3>

                  <p className="text-[13px] text-white/80 font-medium mt-1 leading-snug">
                    4 free tools
                  </p>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-extrabold tracking-[0.05em] text-white bg-black/30 border border-white/20 px-3.5 py-1.5 rounded-full w-max uppercase">
                    <span>Open PC Tools</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </a>

              <a
                href="/device-testers"
                onClick={(e) => handleLinkClick(e, '/device-testers')}
                className="gth-game-tile group relative rounded-[20px] p-6 sm:p-7 border border-[var(--border)] hover:border-white/40 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden no-underline min-h-[224px] bg-gradient-to-br from-[#047857] via-[#065f46] to-[#052e22]"
              >
                <div className="relative z-10 flex flex-col h-full">
                  <span className="w-[50px] h-[50px] rounded-[15px] bg-white/15 border border-white/25 flex items-center justify-center text-white mb-auto shrink-0">
                    <Mouse className="w-6 h-6" />
                  </span>

                  <h3 className="font-[var(--font-display)] text-[22px] font-bold text-white tracking-[-0.01em] mt-5 drop-shadow">
                    Device Testers
                  </h3>

                  <p className="text-[13px] text-white/80 font-medium mt-1 leading-snug">
                    17 free tools
                  </p>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-extrabold tracking-[0.05em] text-white bg-black/30 border border-white/20 px-3.5 py-1.5 rounded-full w-max uppercase">
                    <span>Open Device Testers</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </a>

              <a
                href="/creator-tools"
                onClick={(e) => handleLinkClick(e, '/creator-tools')}
                className="gth-game-tile group relative rounded-[20px] p-6 sm:p-7 border border-[var(--border)] hover:border-white/40 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden no-underline min-h-[224px] bg-gradient-to-br from-[#5b21b6] via-[#4c1d95] to-[#1e1b4b]"
              >
                <div className="relative z-10 flex flex-col h-full">
                  <span className="w-[50px] h-[50px] rounded-[15px] bg-white/15 border border-white/25 flex items-center justify-center text-white mb-auto shrink-0">
                    <Palette className="w-6 h-6" />
                  </span>

                  <h3 className="font-[var(--font-display)] text-[22px] font-bold text-white tracking-[-0.01em] mt-5 drop-shadow">
                    Creator Tools
                  </h3>

                  <p className="text-[13px] text-white/80 font-medium mt-1 leading-snug">
                    {TOOLS.filter((t) => t.gameId === 'creator-tools' || t.creatorHub === true).length} free tools
                  </p>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-extrabold tracking-[0.05em] text-white bg-black/30 border border-white/20 px-3.5 py-1.5 rounded-full w-max uppercase">
                    <span>Open Creator Tools</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* 3. POPULAR TOOLS THIS WEEK */}
        <section className="py-12 sm:py-16">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <h2 className="font-[var(--font-display)] text-3xl sm:text-[44px] font-bold tracking-[-0.025em] leading-[1.08] text-[var(--text)]">
                Popular tools this week
              </h2>
              <a
                href="/tools"
                onClick={(e) => handleLinkClick(e, '/tools')}
                className="text-sm font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1.5 no-underline"
              >
                <span>View all 500+ tools</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[18px]">
              {/* Wide Feature Card (#1): Robux to USD Converter UI */}
              <div className="lg:col-span-2 relative rounded-[20px] p-6 border border-[var(--border)] bg-gradient-to-br from-[#171f49] to-[#0c122e] overflow-hidden">
                <span
                  className="absolute top-5 right-5 text-[10.5px] font-extrabold tracking-[0.1em] text-white px-2.5 py-1 rounded-full"
                  style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
                >
                  #1 USED
                </span>

                <div className="flex items-center gap-3.5 mb-3.5">
                  <span
                    className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 text-white"
                    style={{ background: 'linear-gradient(135deg, #f43f5e, #be123c)' }}
                  >
                    {getGameIcon('roblox', 'w-5 h-5')}
                  </span>
                  <div>
                    <div className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[var(--accent)]">
                      Roblox
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      {robuxFeatureTool?.name ?? 'Robux to USD Calculator'}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-[var(--muted)] leading-relaxed max-w-2xl">
                  Convert Robux at the real store price ($0.0125/R$) and DevEx cashout rate ($0.0038/R$) — ready to calculate in your browser.
                </p>

                <div className="mt-4 bg-[#0a0f28] border border-[var(--border)] rounded-[15px] p-4">
                  <div className="text-xs font-bold tracking-[0.09em] uppercase text-[var(--muted)] mb-2">
                    Robux amount
                  </div>
                  <div className="bg-[#070b19] border border-[var(--border)] rounded-xl px-4 py-3 text-[17px] font-bold text-white flex items-center justify-between tabular-nums">
                    <span>{sampleRobux.toLocaleString()}</span>
                    <span className="text-[13px] font-semibold text-[var(--muted)]">R$</span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-end justify-between gap-3 rounded-[14px] p-4 border border-[rgba(139,92,246,0.35)] bg-gradient-to-r from-[rgba(139,92,246,0.16)] to-[rgba(34,211,238,0.09)]">
                    <div>
                      <div className="text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--primary-light)]">
                        Store price
                      </div>
                      <div className="font-[var(--font-display)] text-3xl font-bold text-white leading-none mt-1 tabular-nums">
                        ${storeUsd}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs sm:text-[13px] font-bold text-[var(--accent)] bg-[rgba(34,211,238,0.1)] border border-[rgba(34,211,238,0.3)] px-3 py-1.5 rounded-full tabular-nums">
                        DevEx → ${devExUsd}
                      </span>
                      <a
                        href="/tools/robux-to-usd-calculator"
                        onClick={(e) => handleLinkClick(e, '/tools/robux-to-usd-calculator')}
                        className="btn-primary text-xs font-bold px-4 py-2 rounded-full no-underline"
                      >
                        Open Tool
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Remaining 7 Popular Tools with Preview Row (simple concept header — no nested card) */}
              {popularToolSpecs.map(({ spec, tool }) => {
                const targetPath = tool ? `/tools/${tool.slug}` : '/tools';
                return (
                  <div key={spec.toolId} className="relative flex flex-col">
                    {spec.hotBadge && (
                      <span
                        style={spec.hotBadge.style}
                        className="z-20 absolute top-4 right-4 text-[10.5px] font-extrabold tracking-[0.1em] text-white px-2.5 py-1 rounded-full pointer-events-none"
                      >
                        {spec.hotBadge.label}
                      </span>
                    )}

                    <div className="flex-1 flex flex-col rounded-[20px] bg-gradient-to-b from-[var(--surface-raised)] to-[var(--surface)] border border-[var(--border)] hover:border-[rgba(139,92,246,0.55)] p-5 transition-all duration-200 hover:-translate-y-0.5">
                      <a
                        href={targetPath}
                        onClick={(e) => handleLinkClick(e, targetPath)}
                        className="block mb-3 no-underline"
                      >
                        <div className="flex items-center gap-3 mb-2.5">
                          <span className="w-10 h-10 rounded-[12px] bg-[rgba(139,92,246,0.14)] border border-[rgba(139,92,246,0.3)] flex items-center justify-center text-[var(--primary-light)] shrink-0">
                            {tool && isCreatorTool(tool) ? (
                              <CreatorToolIcon iconName={tool.icon} className="w-5 h-5" />
                            ) : (
                              getGameIcon(tool?.gameId ?? '', 'w-5 h-5')
                            )}
                          </span>
                          <div className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[var(--accent)]">
                            {spec.gameLabel}
                          </div>
                        </div>
                        <h3 className="text-lg font-bold text-white">
                          {tool?.name ?? spec.fallbackTitle}
                        </h3>
                        {tool?.shortDescription && (
                          <p className="text-sm text-[var(--muted)] leading-relaxed mt-1.5">
                            {tool.shortDescription}
                          </p>
                        )}
                      </a>

                      <a
                        href={targetPath}
                        onClick={(e) => handleLinkClick(e, targetPath)}
                        className="mt-auto flex items-center justify-between gap-2 bg-[#0a0f28] border border-[var(--border)] hover:border-[var(--primary)] rounded-xl px-3.5 py-2.5 text-[13px] no-underline transition-colors"
                      >
                        <span className="text-[var(--muted)] font-semibold">
                          {spec.previewKey}
                        </span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            spec.accentViolet
                              ? 'text-[var(--primary-light)]'
                              : 'text-[var(--accent)]'
                          }`}
                        >
                          {spec.previewValue}
                        </span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. CODES BAND */}
        <section className="py-12 sm:py-16">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div
              className="relative overflow-hidden rounded-[26px] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-10 border border-[rgba(139,92,246,0.4)]"
              style={{
                background: 'linear-gradient(115deg, #2a1656 0%, #1b1040 42%, #082f3d 100%)',
              }}
            >
              <div className="relative z-10 max-w-lg">
                <h2 className="font-[var(--font-display)] text-3xl sm:text-[34px] font-bold tracking-[-0.02em] leading-[1.12] text-white">
                  Working codes,
                  <br />
                  checked &amp; dated.
                </h2>
                <p className="mt-3 text-sm sm:text-[15px] text-[#cfd4f5] leading-relaxed">
                  Verified active redeem codes, free rewards, and expiration notes cross-checked across trackers and stamped with their last-checked date.
                </p>
                <a
                  href="/codes"
                  onClick={(e) => handleLinkClick(e, '/codes')}
                  className="btn-primary mt-6 inline-flex items-center gap-2 text-sm font-bold rounded-full px-6 py-3 no-underline"
                >
                  <span>Browse All Codes</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div className="relative z-10 grid gap-3 w-full lg:w-auto">
                {bloxFruitsCodes.map((code) => {
                  const isCopied = copiedCode === code;
                  return (
                    <div
                      key={code}
                      className="flex items-center justify-between gap-4 bg-[rgba(7,11,25,0.55)] border border-white/20 rounded-[13px] px-4 py-3"
                    >
                      <span className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-[var(--accent)] w-24">
                        Blox Fruits
                      </span>
                      <span className="font-mono font-bold text-sm sm:text-[15px] tracking-[0.04em] text-white">
                        {code}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleCopyCode(e, code)}
                        className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#0b0f22] bg-[var(--accent)] hover:opacity-90 rounded-[7px] px-2.5 py-1 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>COPIED</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>COPY</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}

                <a
                  href="/games/gta-6"
                  onClick={(e) => handleLinkClick(e, '/games/gta-6')}
                  className="flex items-center justify-between gap-4 bg-[rgba(7,11,25,0.55)] border border-white/20 hover:border-white/40 rounded-[13px] px-4 py-3 no-underline transition-colors"
                >
                  <span className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-[var(--accent)] w-24">
                    GTA 6
                  </span>
                  <span className="font-mono font-bold text-sm sm:text-[15px] tracking-[0.04em] text-white">
                    CHEATS PAGE →
                  </span>
                  <span className="text-[11px] font-extrabold text-[#0b0f22] bg-[var(--primary-light)] rounded-[7px] px-2.5 py-1">
                    OPEN
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 4.5 GAME RESET COUNTDOWN TIMERS */}
        <section className="py-4 sm:py-6">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="rounded-[24px] p-7 sm:p-10 bg-[var(--surface)] border border-[var(--border)] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent)] font-semibold">
                  <Clock className="w-4 h-4" />
                  <span>Live Daily &amp; Weekly Schedules</span>
                </div>
                <h2 className="font-[var(--font-display)] text-2xl sm:text-[30px] font-bold tracking-[-0.02em] leading-[1.15] text-[var(--text)]">
                  Game Reset Countdown Timers
                </h2>
                <p className="text-sm sm:text-[15px] text-[var(--text-soft)] leading-relaxed">
                  Live ticking countdowns to the next daily and weekly resets for Genshin Impact, Wuthering Waves, Zenless Zone Zero, Fortnite Item Shop, and GTA Online — automatically converted to your local timezone.
                </p>
                <a
                  href="/reset-timers"
                  onClick={(e) => handleLinkClick(e, '/reset-timers')}
                  className="btn-primary mt-2 inline-flex items-center gap-2 text-sm font-bold rounded-full px-6 py-3 no-underline"
                >
                  <span>Open Reset Timers</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto lg:min-w-[380px]">
                <a
                  href="/reset-timers"
                  onClick={(e) => handleLinkClick(e, '/reset-timers')}
                  className="bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--primary)] rounded-xl p-4 no-underline transition-colors"
                >
                  <div className="text-[11px] font-mono uppercase text-[var(--accent)] font-semibold">HoYoverse &amp; WuWa</div>
                  <div className="text-sm font-bold text-[var(--text)] mt-1">NA / EU / Asia Servers</div>
                  <div className="text-xs text-[var(--muted)] mt-1">04:00 Server Time Daily &amp; Mon</div>
                </a>
                <a
                  href="/reset-timers"
                  onClick={(e) => handleLinkClick(e, '/reset-timers')}
                  className="bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--primary)] rounded-xl p-4 no-underline transition-colors"
                >
                  <div className="text-[11px] font-mono uppercase text-[var(--primary-light)] font-semibold">Fortnite &amp; GTA Online</div>
                  <div className="text-sm font-bold text-[var(--text)] mt-1">Global UTC Schedules</div>
                  <div className="text-xs text-[var(--muted)] mt-1">00:00 / 06:00 / Thu 10:00 UTC</div>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 5. CLOSING CTA */}
        <section className="relative py-24 sm:py-28 text-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[640px] h-[480px] rounded-full blur-[50px]"
            style={{
              background: 'radial-gradient(circle, rgba(124, 58, 237, 0.22), transparent 65%)',
            }}
          />

          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 relative z-10">
            <div className="flex justify-center mb-7">
              <BrandLogo size="lg" />
            </div>

            <h2 className="font-[var(--font-display)] text-4xl sm:text-5xl md:text-[58px] font-bold tracking-[-0.03em] leading-[1.05] text-[var(--text)]">
              Your next grind,{' '}
              <span className="text-[var(--primary-light)]">calculated.</span>
            </h2>

            <p className="mt-4 mb-8 text-sm sm:text-[17px] text-[var(--text-soft)] max-w-[52ch] mx-auto leading-relaxed">
              Open a calculator and get the number. 500+ tools across {totalGamesCount} games — free in your browser, no account, no download.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="/tools"
                onClick={(e) => handleLinkClick(e, '/tools')}
                className="btn-primary text-sm sm:text-[15.5px] font-bold rounded-full px-7 py-3.5 no-underline"
              >
                Explore All Tools
              </a>
              <a
                href="/games"
                onClick={(e) => handleLinkClick(e, '/games')}
                className="inline-flex items-center justify-center font-bold text-sm sm:text-[15.5px] rounded-full px-7 py-3.5 bg-[rgba(17,25,54,0.6)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text)] transition-all hover:-translate-y-0.5 no-underline"
              >
                Browse Games
              </a>
            </div>
          </div>
        </section>

        {/* 6. HOMEPAGE BOTTOM BANNER AD */}
        <section aria-label="Advertisement" className="max-w-4xl mx-auto px-5 sm:px-8 pt-2 pb-10">
          <AdLayout.HomeAboveFooter />
        </section>
      </div>
    </>
  );
}
