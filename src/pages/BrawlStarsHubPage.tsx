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
import { BrawlStarsIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface BrawlStarsHubPageProps {
  onNavigate: (path: string) => void;
}

export default function BrawlStarsHubPage({ onNavigate }: BrawlStarsHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const brawlStarsTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'brawl-stars');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return brawlStarsTools;
    return brawlStarsTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [brawlStarsTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Brawl Stars', path: '/games/brawl-stars' },
  ];

  const brawlStarsFaqs = [
    {
      question: 'What calculators and tools are planned for the Brawl Stars hub?',
      answer:
        'This hub at /games/brawl-stars hosts Brawl Stars competitive and progression utilities—including Power Level 1–11 upgrade calculators, trophy reset & Ranked tier planners, Starr Drop & Bling economy trackers, and brawler stat/matchup tools—all running 100% locally in your browser.',
    },
    {
      question: 'How do Power Levels scale Brawler HP and damage in Brawl Stars?',
      answer:
        'Each Power Level upgrade increases a Brawler’s base health and damage by +10% of their Power 1 base stats, meaning a Power 11 Brawler holds 2.0× (+100%) the HP and damage of a Power 1 Brawler before Gadgets, Star Powers, Gears, and Hypercharge.',
    },
    {
      question: 'How much does it cost to max a Brawler to Power Level 11?',
      answer:
        'Upgrading a Brawler from Power Level 1 to Power Level 11 takes Coins and Power Points per level step, plus optional Gold budgets for Gadgets, Gears, Star Powers, and Hypercharges.',
    },
    {
      question: 'Do Brawl Stars tools on GamingToolsHub require Supercell ID login?',
      answer:
        'No. Every calculator and planner here runs 100% client-side in your browser with zero Supercell ID login, player tag authorization, or third-party downloads.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Brawl Stars Calculators & Tools – Upgrade Costs, Ranked, Trophies & Builds Hub"
        description="Official GamingToolsHub Brawl Stars directory for Power Level 1–11 upgrade budgets, trophy reset & Ranked progression, Starr Drop math, and brawler calculators."
        canonicalPath="/games/brawl-stars"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        <HubCodesBanner hubPath="/games/brawl-stars" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <BrawlStarsIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Brawl Stars
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Brawl Stars hub for Power Level 1–11 coin &amp; Power Point planners, Ranked &amp;
                    Trophy progression math, Starr Drop economy odds, and brawler matchup tools.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {brawlStarsTools.length} {brawlStarsTools.length === 1 ? 'tool' : 'tools'}{' '}
                    registered · 100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Power Scaling
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    +10% / Lvl
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Level 1 to Level 11
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Max Power
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    2.0× Stats
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    HP &amp; Base Damage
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
          gameName="Brawl Stars"
          paragraphs={[
            'Brawl Stars rewards smart roster resource planning, Ranked draft knowledge, and precise +10% per-level stat math across every 3v3 competitive mode and Showdown lobby. Because upgrading any Brawler from Power Level 1 to Power Level 11 scales base HP and attack damage uniformly to 2.0×—while unlocking essential Gadgets, Gears, Star Powers, and game-changing Hypercharges—players constantly budget scarce Coins and Power Points to prioritize meta carry picks and versatile all-rounders instead of spreading hard-earned upgrades too thin across dozens of unlocked Brawlers. Careful progression planning saves thousands of Coins each season.',
            'In competitive Ranked drafting and high-trophy pushes, matchup knowledge decides matches well before the spawn countdown ends: teams check lane counters, compare reload speeds, movement speeds, super charge rates, and attack ranges side by side, and assemble balanced three-Brawler synergies for Gem Grab, Brawl Ball, Heist, Knockout, and Hot Zone. Grinders also calculate consecutive win-streak trophy bonuses, seasonal Trophy Box reset thresholds, and Bronze I to Gold III Mastery point targets, while careful spenders evaluate Coin-per-Gem efficiency across Hypercharge bundles, Brawl Pass tiers, and daily shop offers.',
          ]}
          guideItems={[
            {
              goal: 'Calculate exact Coins and Power Points needed to level Brawlers from Power 1 to 11:',
              toolName: 'Brawl Stars Upgrade Calculator',
              path: '/tools/brawl-stars-upgrade-calculator',
            },
            {
              goal: 'Find strong Ranked draft answers against enemy picks by mode and lane matchup:',
              toolName: 'Brawl Stars Brawler Counter Picker',
              path: '/tools/brawl-stars-brawler-counter-picker',
            },
            {
              goal: 'Prioritize which Brawlers to unlock Hypercharges for first with Gold and Gem budgets:',
              toolName: 'Brawl Stars Hypercharge Planner & Priority Guide',
              path: '/tools/brawl-stars-hypercharge-planner',
            },
            {
              goal: 'Map trophy gain schedules, seasonal reset impacts, and Rank 50 / Max Tier grinds:',
              toolName: 'Brawl Stars Trophy Planner & Rank Grind Calculator',
              path: '/tools/brawl-stars-trophy-planner',
            },
            {
              goal: 'Estimate total wins needed to push Mastery tracks from Bronze I up to Gold III:',
              toolName: 'Brawl Stars Mastery Calculator',
              path: '/tools/brawl-stars-mastery-calculator',
            },
            {
              goal: 'Compare Coin-per-Gem efficiency across Hypercharge bundles, Brawl Pass, and shop offers:',
              toolName: 'Brawl Stars Gem Calculator & Value Guide',
              path: '/tools/brawl-stars-gem-calculator',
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
              aria-label="Search Brawl Stars tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Brawl Stars tools (e.g. upgrade, trophy, ranked, damage)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{brawlStarsTools.length}</strong>{' '}
            {brawlStarsTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={brawlStarsTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Brawl Stars Calculators &amp; Tools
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
                {searchQuery.trim()
                  ? 'No Brawl Stars tools match your search.'
                  : 'Brawl Stars calculators and competitive utilities are being prepared for this hub.'}
              </p>
              {searchQuery.trim() ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--primary-light)] rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Clear Search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('/tools')}
                  className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--primary-light)] rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Browse All Gaming Tools
                </button>
              )}
            </div>
          )}
        </div>

        {/* Mechanics Overview */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--primary-light)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Brawl Stars Core Mechanics Reference
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Power Levels, Ranked Tiers &amp; Resource Economy Fundamentals
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Core progression formulas, stat scaling curves, and resource systems used across Brawl
              Stars Brawler upgrades and Ranked matchmaking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. Power 1 to 11 Scaling
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Linear +10% Stat Growth
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Every Power Level adds +10% of a Brawler’s Level 1 HP and attack damage, doubling
                base stats at Level 11 before Gears, Star Powers, and Hypercharges apply.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. Ranked &amp; Trophy Math
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Bronze to Masters &amp; Trophy Tiers
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Track Brawler Trophy ranks, seasonal trophy resets, and Ranked points across Bronze,
                Silver, Gold, Diamond, Mythic, Legendary, and Masters brackets.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. Coins, Power Points &amp; Starr Drops
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Upgrade &amp; Unlock Economy
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Budget Coins, Power Points, Credits, and Bling across Brawl Pass tracks and Starr
                Drop rarities (Rare through Legendary).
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
            {brawlStarsFaqs.map((faq, index) => {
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
            Explore More Competitive &amp; Mobile Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/rocket-league')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Rocket League Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                MMR Rank Calculator, Hitbox &amp; Car Comparison, Boost Pad Timer &amp; Camera Presets.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/apex-legends')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Apex Legends Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Ranked RP Calculator, TTK Math, Sensitivity Converter &amp; Superglide Trainer.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/dota-2')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Dota 2 Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                MMR Rank Calculator, Hero Counters, Roshan Timer &amp; Draft Simulator.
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
