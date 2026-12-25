/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { LolIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface LolHubPageProps {
  onNavigate: (path: string) => void;
}

export default function LolHubPage({ onNavigate }: LolHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const lolTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'league-of-legends');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return lolTools;
    return lolTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [lolTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'League of Legends', path: '/games/league-of-legends' },
  ];

  const lolFaqs = [
    {
      question: 'Which NA RP bundle prices does the League of Legends RP Converter use?',
      answer:
        'It uses the six verified NA bundles (reference prices, set 19 Aug 2022, unchanged through 2026): $4.99 for 575 RP, $10.99 for 1,380 RP, $21.99 for 2,800 RP, $34.99 for 4,500 RP, $49.99 for 6,500 RP, and $99.99 for 13,500 RP. EUR prices use the same numbers in €.',
    },
    {
      question: 'Why does the bundle solver tie-break on least leftover RP?',
      answer:
        'When two bundle combinations cost the same total USD and both cover your RP goal, picking the option with the least leftover RP prevents stranding extra RP on your account. For example, a 1,350 RP Epic skin needs 1 × 1,380 RP ($10.99, 30 RP leftover) and a 1,820 RP Legendary skin needs 575 + 1,380 = 1,955 RP ($15.98, 135 RP leftover).',
    },
    {
      question: 'How much RP do Ultimate skins cost, and why is Gun Goddess Miss Fortune 2,775 RP?',
      answer:
        'Standard Ultimate skins cost 3,250 RP, while Gun Goddess Miss Fortune is the official 2,775 RP exception. Both presets are available with one click alongside Chroma (290), Timeworn (520), Budget (750), Standard (975), Epic (1,350), and Legendary (1,820) tiers.',
    },
    {
      question: 'Do Riot’s 2024 regional RP price updates affect NA bundles?',
      answer:
        'No. Riot’s 2024 regional pricing adjustments did not change NA bundle prices, so the August 2022 NA tier table remains accurate through 2026.',
    },
  ];

  return (
    <>
      <SEOHead
        title="League of Legends Calculators & Tools – RP to USD Converter & 22-Tool Hub"
        description="League of Legends hub featuring the live NA RP to USD Converter & Cheapest Bundle Calculator (§1 reference prices set 19 Aug 2022) plus all 22 registered Summoner's Rift tools."
        canonicalPath="/games/league-of-legends"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/league-of-legends" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <LolIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    League of Legends
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Optimize NA Riot Points (RP) bundle combinations for any skin tier or custom
                    USD budget, and explore all 22 registered League of Legends calculators, timers,
                    and planners.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {lolTools.length} {lolTools.length === 1 ? 'tool' : 'tools'} registered · 100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    NA Bundles
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    6 Tiers
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">
                    $4.99–$99.99
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Max Efficiency
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    135 RP/$
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">
                    13,500 RP Pack
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="League of Legends"
          paragraphs={[
            "League of Legends combines strict item-stat math, jungle tempo timers, and ranked ladder progression across every Summoner's Rift match. In-game, players constantly weigh armor and magic penetration orders, negative resistance breakpoints, and Ability Haste diminishing-returns curves (cooldown = base × 100 / (100 + AH)), alongside movement speed soft caps above 415 and 490 MS. Outside fights, winning lane and securing neutral objectives depends on tracking Baron Nashor, Dragon, Rift Herald, and camp respawn windows, timing enemy Flash or Teleport cooldowns down to the second with Cosmic Insight and Ionian Boots offsets, and measuring CS gold efficiency against minion wave spawn totals.",
            'Between matches, players plan ranked climbs and account economy just as carefully. Whether you are mapping LP gains and losses across Iron through Challenger, checking Master-tier decay buffers, timing rolling 24-hour dodge penalties, or calculating Blue Essence shard disenchant values and Battle Pass milestones, clean numbers eliminate guesswork. Before spending money on skins, checking the six NA Riot Points (RP) bundle tiers also ensures you pay the lowest USD cost with minimal leftover RP.',
          ]}
          guideItems={[
            {
              goal: 'Find the cheapest NA RP bundle combination for a skin or custom budget:',
              toolName: 'League of Legends RP to USD Converter',
              path: '/tools/lol-rp-to-usd-converter',
            },
            {
              goal: 'Project LP gains, rank promotions, and games needed across tiers:',
              toolName: 'League of Legends LP Calculator',
              path: '/tools/lol-lp-calculator',
            },
            {
              goal: 'Calculate post-mitigation burst damage, penetration order, and effective HP:',
              toolName: 'League of Legends Damage & Effective HP Calculator',
              path: '/tools/lol-damage-calculator',
            },
            {
              goal: 'Convert Ability Haste stacks into real spell cooldowns and DPS uptime:',
              toolName: 'League of Legends Ability Haste Calculator',
              path: '/tools/lol-ability-haste-calculator',
            },
            {
              goal: 'Track five enemy Flash, Teleport, and Ignite timers with Cosmic Insight offsets:',
              toolName: 'League of Legends Summoner Spell Timer',
              path: '/tools/lol-summoner-spell-timer',
            },
            {
              goal: 'Plan champion shard disenchants and Blue Essence needed for unlocks:',
              toolName: 'League of Legends Blue Essence Planner',
              path: '/tools/lol-blue-essence-planner',
            },
          ]}
          onNavigate={onNavigate}
        />

        {/* Search & Dynamic Count */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
            <input
              type="text"
              aria-label="Search League of Legends tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search LoL tools (e.g. RP, LP, mastery, haste, damage)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{lolTools.length}</strong>{' '}
            {lolTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={lolTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              League of Legends Calculators &amp; Tools
            </h2>
          </div>

          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools.map((tool, idx) => (
                <React.Fragment key={tool.id}>
                  {idx === 4 && (
                    <div className="col-span-full">
                      <AdLayout.HubInFeed />
                    </div>
                  )}
                  <ToolCard
                    tool={tool}
                    onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
                  />
                </React.Fragment>
              ))}
            </div>
          ) : (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-10 text-center space-y-3">
              <p className="text-base text-[var(--text-soft)] font-semibold">
                No League of Legends tools match your search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--primary-light)] rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Mechanics Overview */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--primary-light)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> League of Legends RP Bundle System (§1)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              NA RP Tiers, Minimum-Cost Solver &amp; Skin Pricing Reference
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Reference prices, set 19 Aug 2022, unchanged through 2026 (Riot’s 2024 regional update
              did not touch NA; EUR uses the same numbers in €).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. Six Verified NA Tiers
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                575 RP Up to 13,500 RP
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Covers $4.99 (575 RP · 115 RP/$), $10.99 (1,380 RP · 126 RP/$), $21.99 (2,800 RP ·
                127 RP/$), $34.99 (4,500 RP · 129 RP/$), $49.99 (6,500 RP · 130 RP/$), and $99.99
                (13,500 RP · 135 RP/$).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. Exact Bundle Optimization
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Min Spend · Least Leftover RP
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Instead of dividing by a flat RP/dollar rate, the solver finds the lowest cash
                combination reaching your goal—for instance, 1,820 RP Legendary resolves to 575 +
                1,380 = 1,955 RP ($15.98, 135 RP leftover).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. Skin &amp; Champion Tiers
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                290–3,250 RP Skins &amp; BE Tiers
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Includes Chroma (290), Timeworn (520), Budget (750), Standard (975), Epic (1,350),
                Legendary (1,820), Gun Goddess Miss Fortune (2,775), and Ultimate (3,250) skins plus
                260–975 RP champion tiers.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-[var(--primary-light)]">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {lolFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-[var(--primary-light)] transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--primary-light)] shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--muted)] shrink-0 ml-2" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="p-4 pt-2 text-xs sm:text-sm text-[var(--muted)] leading-relaxed border-t border-[var(--border)]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Related Game Hubs */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Compass className="w-5 h-5 text-[var(--primary-light)]" />
            Explore More Strategy &amp; Competitive Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/osrs')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Old School RuneScape Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                23-Skill XP Calculators, DPS Comparisons, Prayer &amp; Drop Simulators.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/free-fire')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Free Fire &amp; Free Fire MAX Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Diamond Pack Optimizer, OB44 Sensitivity Generator &amp; Damage TTK Suite.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/roblox')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Roblox Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Robux to USD Converters, 30% Marketplace Tax &amp; DevEx Calculators.
              </p>
            </div>
          </div>
        </div>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
