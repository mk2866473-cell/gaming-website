/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Box, Search, Sliders, ArrowRight, Star, ShieldCheck, Zap, 
  CircleDot, DoorOpen, Compass, Wrench, Layers, Flame, Sword, 
  SlidersHorizontal, Check
} from 'lucide-react';
import { TOOLS, ToolItem } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';

import { getGameIcon } from '../components/GameIcons';
import AdLayout from '../components/ads/AdLayout';

interface MinecraftHubPageProps {
  onNavigate: (path: string) => void;
}

export default function MinecraftHubPage({ onNavigate }: MinecraftHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');

  const minecraftTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'minecraft');
  }, []);

  const categories = [
    { id: 'all', name: `All Minecraft Tools (${minecraftTools.length})` },
    { id: 'generators', name: 'Building & Geometry (Circle, Sphere, Dome, Oval)' },
    { id: 'converters', name: 'Portals & Coordinates (Nether 8:1, Distance)' },
    { id: 'calculators', name: 'Mechanics & Combat (XP, Anvil, Damage, Redstone)' },
    { id: 'trackers', name: 'Storage & Efficiency (Beacon, Fuel, Stacks)' }
  ];

  const filteredTools = useMemo(() => {
    return minecraftTools.filter(tool => {
      const matchQuery =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCategory = selectedSubCategory === 'all' || tool.categoryId === selectedSubCategory;
      return matchQuery && matchCategory;
    });
  }, [minecraftTools, searchQuery, selectedSubCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Minecraft Tools', path: '/games/minecraft' }
  ];

  return (
    <>
      <SEOHead
        title="Minecraft Calculators & Blueprint Generators – GamingToolsHub"
        description="Comprehensive suite of 15+ Minecraft calculators: 3D Sphere & Dome generator, Circle blueprints, Nether portal linker, Distance time calculator, XP planner, Anvil penalty optimizer, Beacon & Redstone tick math."
        canonicalPath="/games/minecraft"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop currentPath="/games/minecraft" />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                {getGameIcon('minecraft', 'w-7 h-7')}
              </div>
              <div className="space-y-2 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Minecraft Calculators & Blueprint Generators
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                  Precision voxel modeling tools, verified game mathematics, and efficiency calculators for survival builders, technical redstone engineers, and PvP fighters.
                </p>
                <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {minecraftTools.length} tools
                </p>
              </div>
            </div>

            {/* Quick Search */}
            <div className="max-w-lg">
              <div className="flex items-center gap-2 px-3.5 py-2.5 bg-[var(--bg)] border border-[var(--border)] rounded-[12px] focus-within:border-[var(--primary)] transition-colors">
                <Search className="w-4 h-4 text-[var(--primary-light)] flex-shrink-0" />
                <input
                  type="text"
                  aria-label="Search Minecraft tools"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search circle, nether, sphere, damage, fuel..."
                  className="w-full bg-transparent text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-[var(--text-soft)] hover:text-[var(--text)]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Minecraft"
          paragraphs={[
            'Minecraft runs on discrete integer coordinates, strict 20-tick-per-second game loops, and deterministic formulas that reward planning before placing a single block or spending experience levels. In both survival and technical play, a minor calculation error—misaligning a Nether hub by ten blocks, triggering the Anvil "Too Expensive!" 39-level cap, or building a megabase dome one block off-center—wastes hours of mining, crafting, and villager trading.',
            'Most Minecraft players rely on these utilities for four recurring bottlenecks: plotting curved voxel geometry (circles, spheres, domes, ovals, banners, and pixel or map art) onto a square block grid; linking Overworld and Nether portals across X, Y, and Z using the exact 8:1 horizontal scale; balancing enchanting probabilities, anvil work-penalty ordering, and armor toughness damage reduction across Java and Bedrock parity; and sizing base infrastructure such as full-pyramid beacons, furnace fuel batches, slime chunks, and redstone repeater delays. Whether you are curing librarians for emerald discounts, checking Stronghold triangulation lines, or calculating Elytra firework rocket flight range, checking the math upfront keeps every build exact.',
          ]}
          guideItems={[
            {
              goal: 'Plan curved towers, wizard roofs, or circular megabases on a voxel grid:',
              toolName: 'Minecraft Circle Generator',
              path: '/tools/minecraft-circle-generator',
            },
            {
              goal: 'Link Overworld and Nether portals accurately across X, Y, and Z coordinates:',
              toolName: 'Minecraft 3D Nether Portal Linker',
              path: '/tools/minecraft-3d-portal-linker',
            },
            {
              goal: 'Order enchanted books so gear avoids the 39-level Anvil cap:',
              toolName: 'Minecraft Anvil Cost Calculator',
              path: '/tools/minecraft-anvil-cost-calculator',
            },
            {
              goal: 'Count iron, gold, diamond, or emerald blocks for multi-beacon pyramids:',
              toolName: 'Minecraft Beacon Pyramid Planner',
              path: '/tools/minecraft-pyramid-beacon-planner',
            },
            {
              goal: 'Check exact XP points needed from level 0 to 30 or Mending repair costs:',
              toolName: 'Minecraft XP & Leveling Calculator',
              path: '/tools/minecraft-xp-calculator',
            },
            {
              goal: 'Convert redstone ticks, game ticks, and seconds for doors and sorters:',
              toolName: 'Minecraft Redstone Tick & Clock Calculator',
              path: '/tools/minecraft-redstone-tick-calculator',
            },
          ]}
          onNavigate={onNavigate}
        />

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedSubCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedSubCategory === cat.id
                  ? 'bg-[rgba(139,92,246,0.2)] text-[var(--primary-light)] border border-[rgba(139,92,246,0.6)] shadow-lg font-bold'
                  : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:border-[var(--primary)] hover:text-white'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={minecraftTools}
          onNavigate={onNavigate}
        />

        {/* Minecraft Tools Grid */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-stretch gap-3">
              <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
              <h2 className="text-xl font-bold text-white">
                Available Minecraft Utilities ({filteredTools.length})
              </h2>
            </div>
            <span className="text-xs font-mono text-[var(--muted)]">
              100% Client-Side Engine
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 9 && <AdLayout.HubInFeed />}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
                />
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Java vs Bedrock Mechanics Highlight Section */}
        <section className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
            <ShieldCheck className="w-5 h-5 text-[var(--primary-light)]" />
            <h3 className="text-lg font-bold text-white">
              Java vs. Bedrock Edition Mechanics Handled
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
            <div className="bg-[var(--bg)] border border-[var(--border)] p-4 rounded-xl space-y-2">
              <span className="font-bold text-[var(--primary-light)] text-sm block">Java Edition Standards</span>
              <p className="text-[var(--muted)]">
                • <strong>Combat:</strong> Attack weapon recharge cooldowns, axe shield disabling (5s), and 1.5× jump critical damage multiplier.
              </p>
              <p className="text-[var(--muted)]">
                • <strong>Redstone:</strong> Quasi-connectivity, 1-tick piston block spitting, and deterministic sub-tick execution.
              </p>
              <p className="text-[var(--muted)]">
                • <strong>Nether Roof:</strong> Build limit extends to Y=256 above the bedrock ceiling (Y=128).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] p-4 rounded-xl space-y-2">
              <span className="font-bold text-[var(--accent)] text-sm block">Bedrock Edition Standards</span>
              <p className="text-[var(--muted)]">
                • <strong>Combat:</strong> Spam clicking supported without cooldown delay; Sharpness enchantment adds +1.25 damage/lvl.
              </p>
              <p className="text-[var(--muted)]">
                • <strong>Redstone:</strong> Soft-inversion, non-deterministic random tick order for simultaneous components, pistons push tile entities.
              </p>
              <p className="text-[var(--muted)]">
                • <strong>Nether Roof:</strong> Hard build limit at Y=128; portals must link below bedrock.
              </p>
            </div>
          </div>
        </section>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
