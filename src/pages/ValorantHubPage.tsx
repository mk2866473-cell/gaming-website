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
import { ValorantIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface ValorantHubPageProps {
  onNavigate: (path: string) => void;
}

export default function ValorantHubPage({ onNavigate }: ValorantHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const valorantTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'valorant');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return valorantTools;
    return valorantTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [valorantTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Valorant', path: '/games/valorant' },
  ];

  const valorantFaqs = [
    {
      question: 'Which VP pack prices does the Valorant VP to USD Converter use?',
      answer:
        'It uses the six verified US VP packs (reference prices, checked 1 Dec 2026): $4.99 (475 VP), $9.99 (1,000 VP), $19.99 (2,050 VP), $34.99 (3,650 VP), $49.99 (5,350 VP), and $99.99 (11,000 VP), alongside a round EUR mirror (€5, €10, €20, €35, €50, €100).',
    },
    {
      question: 'Why does combining smaller VP packs sometimes beat buying one larger pack?',
      answer:
        'Pack boundaries create exact zero-leftover or lower-spend wins: for instance, 1,775 VP costs $19.96 via 4 × 475 VP (beating one $19.99 pack), 2,475 VP hits 0 leftover via 1,000 + 1,000 + 475 for $24.97, and 10,000 VP hits 0 leftover via 5,350 + 3,650 + 1,000 for $94.97 (beating the $99.99 pack by $5.02).',
    },
    {
      question: 'How does the Night Market offer calculator work?',
      answer:
        'Enter up to 6 personal Night Market offers with store VP price and 10–49% discount. Discounted VP is rounded to the nearest whole VP (e.g., 1,775 VP at 30% off = 1,243 VP; 875 VP at 10% off = 788 VP, saving 619 VP combined), and you can price your Night Market total directly in the VP pack solver.',
    },
    {
      question: 'Why are regional stores outside US USD and EUR excluded?',
      answer:
        'Riot revises regional VP pricing independently across local markets (such as Japan’s 9 Dec 2026 adjustment), so the converter strictly covers the verified US USD pack ladder (checked 1 Dec 2026) and its EUR mirror.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Valorant Calculators & Tools – VP to USD Converter & 17-Tool Hub"
        description="Valorant hub featuring the live VP to USD & EUR Converter + Night Market Calculator (§1 packs checked 1 Dec 2026) plus all 17 registered Valorant tools."
        canonicalPath="/games/valorant"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/valorant" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <ValorantIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Valorant
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Optimize Valorant Points (VP) pack combinations in US USD or EUR, price up to
                    six Night Market offers, and browse all 17 registered Valorant calculators,
                    timers, and planners.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {valorantTools.length} {valorantTools.length === 1 ? 'tool' : 'tools'}{' '}
                    registered · 100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    VP Packs
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    6 Tiers
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    $4.99–$99.99 / €5–€100
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Top Rate
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    110.0 VP/$
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    11,000 VP Pack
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
          gameName="Valorant"
          paragraphs={[
            "Valorant rewards tactical precision in three interlocking areas: mouse-to-screen consistency, round-by-round credit economy, and weapon damage breakpoints against armor tiers. Aim-conscious players moving from CS2, Apex Legends, or Overwatch 2 convert sensitivity using Valorant's exact 0.07° yaw constant so 360-degree turn distances stay identical, while benchmarking pro-range eDPI and tuning custom crosshair import codes across Primary, ADS, and Sniper profiles before queuing into ranked lobbies.",
            'During a 24-round competitive match, teams constantly calculate full-buy, force-buy, and eco-round credit floors (1,900–3,400 loss streaks), track 7-to-9-point Agent Ultimate economies, and judge live 45-second Spike plant timers against 7-second full defuses or 3.5-second half-defuse checkpoints. Weapon duels also hinge on exact shield absorption math across Light Armor, Heavy Armor, and Regen Shield rules at close, medium, and long range. Outside live queues, players map Ranked Rating (RR) climbs toward Radiant, calculate 5,000-AP Account Level milestones for Level 20 Competitive eligibility, budget Kingdom Credits and Radianite Points, and solve the cheapest US USD or EUR Valorant Points (VP) pack combinations—especially when discounting up to six personal Night Market skin offers.',
          ]}
          guideItems={[
            {
              goal: 'Price skin bundles and Night Market discounts in USD or EUR with minimal leftover VP:',
              toolName: 'Valorant VP to USD Converter',
              path: '/tools/valorant-vp-to-usd-converter',
            },
            {
              goal: 'Convert sensitivity cleanly between Valorant, CS2, Overwatch 2, and Apex:',
              toolName: 'Valorant Sensitivity Converter',
              path: '/tools/valorant-sensitivity-converter',
            },
            {
              goal: 'Design custom reticles on a live canvas and export official P/A/S import codes:',
              toolName: 'Valorant Crosshair Builder & Code Generator',
              path: '/tools/valorant-crosshair-builder',
            },
            {
              goal: 'Simulate 5-player team credits, loss bonuses, and full-buy thresholds:',
              toolName: 'Valorant Economy & Buy Planner',
              path: '/tools/valorant-economy-planner',
            },
            {
              goal: 'Check weapon shots-to-kill and damage absorption across Light, Heavy, and Regen shields:',
              toolName: 'Valorant Damage & Shield Calculator',
              path: '/tools/valorant-damage-calculator',
            },
            {
              goal: 'Project Ranked Rating (RR) gains and matches needed for your next rank tier:',
              toolName: 'Valorant RR Calculator',
              path: '/tools/valorant-rr-calculator',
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
              aria-label="Search Valorant tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Valorant tools (e.g. VP, Night Market, sensitivity, RR)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{valorantTools.length}</strong>{' '}
            {valorantTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={valorantTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Valorant Calculators &amp; Tools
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
                No Valorant tools match your search.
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
              <Lightbulb className="w-4 h-4" /> Valorant VP &amp; Night Market Reference (§1 &amp; §16)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              VP Pack Tiers, Exact Cheapest-Pack Solver &amp; Night Market Rules
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Reference prices, checked 1 Dec 2026 (US USD packs and round € EUR mirror for the same
              VP tiers; excludes other regions).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. Six Verified VP Packs
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                475 VP Up to 11,000 VP
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                US USD &amp; EUR mirror tiers: $4.99 / €5 (475 VP), $9.99 / €10 (1,000 VP), $19.99 /
                €20 (2,050 VP), $34.99 / €35 (3,650 VP), $49.99 / €50 (5,350 VP), and $99.99 / €100
                (11,000 VP).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. Exact Pack Optimization
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Min Spend · Least Leftover VP
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Solves integer pack mixes rather than dividing by an average rate: 1,775 VP resolves
                to 4 × 475 ($19.96, beating $19.99), 2,475 VP hits 0 leftover ($24.97), and 10,000 VP
                costs $94.97 (beating $99.99).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. Night Market Rules (§16)
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                6 Personal Offers · 10–49% Off
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Runs once per Act (~every 2 months) for ~2 weeks with ≥ 2 Premium-or-melee offers
                guaranteed (patch 2.02+), covering Select/Deluxe/Premium gun skins + melee ≤ 3,550 VP
                from collections ≥ 2 Acts old (max 2 per weapon).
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
            {valorantFaqs.map((faq, index) => {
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
            Explore More Competitive &amp; Tactical Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/league-of-legends')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  League of Legends Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                NA RP Bundle Converter, LP Climb, Ability Haste &amp; Season 16 Rift Timers.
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
                Diamond Pack Optimizer, 0–200 Sensitivity Tuner &amp; Damage TTK Calculators.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/pubg-mobile')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  PUBG Mobile &amp; BGMI Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                5-Group Sensitivity Generator, UC Pack Optimizer &amp; Ballistic Calculators.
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
