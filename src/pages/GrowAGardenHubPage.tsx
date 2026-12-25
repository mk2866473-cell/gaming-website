/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, Sprout, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { TOOLS } from '../data/gamesAndTools';
import HubCodesBanner from '../components/HubCodesBanner';

interface GrowAGardenHubPageProps {
  onNavigate: (path: string) => void;
}

export default function GrowAGardenHubPage({ onNavigate }: GrowAGardenHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const growTools = useMemo(() => {
    return TOOLS.filter(
      (t) => t.gameId === 'growagarden' || t.tags.includes('grow a garden')
    );
  }, []);

  const filteredTools = useMemo(() => {
    return growTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    });
  }, [growTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Grow a Garden', path: '/games/grow-a-garden' }
  ];

  const faqs = [
    {
      q: 'How is crop value calculated in Roblox Grow a Garden?',
      a: 'Value = round( BaseValue × max(Weight ÷ BaseWeight, 0.95)² × Variant × max(1, 1 + Σ(Env − 1)) × (1 + FriendBoost%) × Quantity ). Environmental mutations add inside the bracket, while weight scaling uses a quadratic ratio capped at minimum 0.95.'
    },
    {
      q: 'How does environmental mutation stacking work?',
      a: 'Each environmental mutation adds its multiplier minus 1 into the environmental bracket sum Σ(Env − 1). For example, Shocked (×100) contributes +99, and Celestial (×120) contributes +119, giving a bracket of 1 + 99 + 119 = ×219.'
    },
    {
      q: 'What is the Wet + Chilled fusion rule?',
      a: 'If a crop receives both Wet (×2) and Chilled (×2) environmental mutations, they fuse into Frozen (×10). Frozen is counted once with a ×10 multiplier (+9 in the bracket sum) and Wet/Chilled are ignored.'
    }
  ];

  return (
    <div className="space-y-8 font-sans text-[var(--text)]">
      <SEOHead
        title="Grow a Garden Calculators & Tools – Roblox Crop Value & Mutation Multipliers"
        description="Verified Roblox Grow a Garden calculators: Calculate exact crop Sheckle sell values, weight scaling factors, variant multipliers, environmental mutation brackets, and friend boost bonuses."
        canonicalPath="/games/grow-a-garden"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Dynamic Game Codes Banner */}
      <HubCodesBanner hubPath="/games/grow-a-garden" onNavigate={onNavigate} />

      {/* Breadcrumb & Hero Header */}
      <div>
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
              <Sprout className="w-7 h-7 text-[var(--primary-light)]" />
            </div>
            <div className="space-y-2 min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                Grow a Garden Calculators & Tools
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                Calculate crop values in Sheckles, weight scaling ratios, variant multipliers, environmental mutation stacking brackets, and friend boost bonuses.
              </p>
              <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                {growTools.length} tools
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Grow a Garden"
        paragraphs={[
          'Grow a Garden on Roblox revolves around multiplicative Sheckle crop valuation, rare environmental weather mutations, and high-stakes pet weight and WFL trade math. Because harvest sell prices scale quadratically with weight ratios (above a 0.95 minimum cap), multiply sharply by Silver, Gold (×20), or Rainbow (×50) variants, and stack inside the environmental mutation bracket sum 1 + Σ(Env − 1)—where Shocked (×100) and Celestial (×120) fuse alongside weather rules like Wet plus Chilled transforming into Frozen (×10)—smart farmers verify exact final multipliers before harvesting prized Candy Blossom or Moon Blossom fruits.',
          'Beyond lucrative crop harvests, active gardeners compare Egg Hatching drop odds for rare pets like Dragonfly, Red Fox, Queen Bee, or Raccoon, convert Pet Age to projected max Weight breakpoints to evaluate scaling pet passives, time seed and gear shop refreshes every five minutes via live stock timers, and run quick Win-Fair-Lose checks before accepting peer-to-peer item trades. Every Grow a Garden calculator here removes guesswork from mutation stacking, weather fusion multipliers, Friend Boost lobby bonuses, and fair Sheckle pet valuations.',
        ]}
        guideItems={[
          {
            goal: 'Compute exact Sheckle sell prices using weight ratios, Gold/Rainbow variants, and Friend Boosts:',
            toolName: 'Grow a Garden Crop Value Calculator',
            path: '/tools/grow-a-garden-crop-value-calculator',
          },
          {
            goal: 'Stack Shocked, Celestial, Frozen (Wet + Chilled), and multi-weather environmental multipliers:',
            toolName: 'Grow a Garden Mutation Calculator',
            path: '/tools/grow-a-garden-mutation-calculator',
          },
          {
            goal: 'Estimate Bug, Mythical, and Night Egg hatch odds plus expected pulls for rare pets:',
            toolName: 'Grow a Garden Egg Hatching Calculator',
            path: '/tools/grow-a-garden-egg-hatching-calculator',
          },
          {
            goal: 'Project pet weight growth from Level 1 to 100 and compare huge pet passive scaling:',
            toolName: 'Grow a Garden Pet Age ↔ Weight Calculator',
            path: '/tools/grow-a-garden-pet-age-weight-calculator',
          },
          {
            goal: 'Run fast Win-Fair-Lose (WFL) checks before trading high-value pets or mutated crops:',
            toolName: 'Grow a Garden Trade Calculator (WFL)',
            path: '/tools/grow-a-garden-trade-calculator',
          },
          {
            goal: 'Watch synchronized Seed Shop, Gear Shop, Egg, and Weather event restock countdowns:',
            toolName: 'Grow a Garden Stock Timer',
            path: '/tools/grow-a-garden-stock-timer',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={growTools}
        onNavigate={onNavigate}
      />

      {/* Search & Tool Directory */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search Grow a Garden tools"
            placeholder="Search Grow a Garden crop value calculator, mutation stacking..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-3 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
          />
        </div>

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 3 && <div className="col-span-full"><AdLayout.HubInFeed /></div>}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate('/tools/' + slug)}
                />
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-[var(--muted)] bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-xl">
            No Grow a Garden tools found matching your query.
          </div>
        )}
      </div>

      {/* Verified Strategy FAQ */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
          <h2 className="text-lg font-bold text-white">Grow a Garden Strategy & Formula FAQs</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border border-[var(--border)] rounded-xl overflow-hidden bg-[rgba(7,11,25,0.6)]">
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--text)] hover:text-white cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaqIndex === idx ? <ChevronUp className="w-4 h-4 text-[var(--primary-light)]" /> : <ChevronDown className="w-4 h-4 text-[var(--muted)]" />}
              </button>
              {openFaqIndex === idx && (
                <div className="px-4 pb-4 text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--border)] pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Hub Above Footer Banner Ad Slot */}
      <AdLayout.HubAboveFooter />
    </div>
  );
}
