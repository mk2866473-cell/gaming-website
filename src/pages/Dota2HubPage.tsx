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
import { Dota2Icon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface Dota2HubPageProps {
  onNavigate: (path: string) => void;
}

export default function Dota2HubPage({ onNavigate }: Dota2HubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const dota2Tools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'dota2');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return dota2Tools;
    return dota2Tools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [dota2Tools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Dota 2', path: '/games/dota-2' },
  ];

  const dota2Faqs = [
    {
      question: 'What calculators and utilities are planned for the Dota 2 hub?',
      answer:
        'This hub at /games/dota-2 is built to host Dota 2 mechanics calculators—including hero armor & physical effective HP (EHP), magic resistance stacking, GPM/XPM economy & buyback cost math, Roshan/neutral respawn timers, and draft utilities—with every calculation executed locally in your browser.',
    },
    {
      question: 'How does Dota 2 armor damage reduction work mathematically?',
      answer:
        'Dota 2 calculates physical damage multiplier from armor using the standard formula: Multiplier = 1 - (0.06 × Armor) / (1 + 0.06 × |Armor|). Positive armor reduces incoming physical damage asymptotically while negative armor amplifies damage past 100%.',
    },
    {
      question: 'How is reliable vs unreliable gold treated on death and buyback?',
      answer:
        'Hero deaths deduct unreliable gold only (110 + NetWorth / 40 or patch-specific death cost formulas), leaving reliable gold from hero kills, Roshan, Tormentors, and Hand of Midas untouched. Buyback spends unreliable gold first before drawing from reliable gold.',
    },
    {
      question: 'Do any Dota 2 tools here require Steam login or server uploads?',
      answer:
        'No. All calculators and planners on GamingToolsHub run 100% client-side in your browser with zero account sign-in or server storage.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Dota 2 Calculators & Tools – Economy, Armor & Match Utilities Hub"
        description="Official GamingToolsHub Dota 2 directory for upcoming hero armor & EHP calculators, GPM/buyback economy planners, match timers, and ranked utilities."
        canonicalPath="/games/dota-2"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/dota-2" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <Dota2Icon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Dota 2
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Dota 2 hub covering armor and effective HP math, gold economy &amp; buyback
                    calculations, neutral &amp; Roshan timing references, and client-side match
                    utilities.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {dota2Tools.length} {dota2Tools.length === 1 ? 'tool' : 'tools'} registered ·
                    100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Armor Factor
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    0.06 / Pt
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    +6% EHP per Armor
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Base Magic Res
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    25%
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Multiplicative Stack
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
          gameName="Dota 2"
          paragraphs={[
            'Dota 2 rewards deep mechanical precision across draft matchups, armor-mitigated effective HP scaling, neutral camp timing windows, and gold-management decisions from minute zero into late-game high-ground sieges. Because physical damage mitigation follows the standard 0.06 armor factor while heroes begin with 25% base magic resistance that stacks multiplicatively, carries and offlaners constantly calculate whether extra armor, magic resistance, or raw health provides better survivability. Before the bounty runes spawn, captains also evaluate lane counter-picks, six-slot item progressions, and Primary Attribute growth curves.',
            "During active matches, supports and cores track overlapping map timers around Roshan's 8-to-11-minute respawn window, 5-minute Aegis expirations, Observer and Sentry ward durations, and minute-mark creep stacking and lane pull timings. Economically, separating reliable gold earned from hero kills or Roshan from unreliable gold spent on death protects critical late-game Buyback reserves—calculated directly from hero level and total net worth—while comeback gold formulas shift momentum after streak kills. Outside live queues, ranked grinders also calculate exact MMR needed for Medal promotions and practice creep-kill last-hit timings across opening waves.",
          ]}
          guideItems={[
            {
              goal: 'Check how many net wins you need for your next Ranked Medal or Immortal milestone:',
              toolName: 'Dota 2 MMR & Rank Calculator',
              path: '/tools/dota2-mmr-rank-calculator',
            },
            {
              goal: 'Find optimal lane and teamfight counter-picks against enemy drafts:',
              toolName: 'Dota 2 Hero Counter Picker',
              path: '/tools/dota2-hero-counter-picker',
            },
            {
              goal: 'Calculate physical armor EHP, magic resistance stacking, and spell burst damage:',
              toolName: 'Dota 2 Damage & Armor Calculator',
              path: '/tools/dota2-damage-calculator',
            },
            {
              goal: 'Compute exact late-game Buyback gold cost, cooldown, and reliable gold safety:',
              toolName: 'Dota 2 Buyback Cost & Cooldown Calculator',
              path: '/tools/dota2-buyback-calculator',
            },
            {
              goal: 'Track 5-minute Aegis expiry and Roshan minimum-to-maximum respawn windows live:',
              toolName: 'Dota 2 Roshan & Aegis Timer',
              path: '/tools/dota2-roshan-timer',
            },
            {
              goal: 'Plan six-slot Strength, Agility, Intelligence, or Universal hero item progressions:',
              toolName: 'Dota 2 Item Build Planner',
              path: '/tools/dota2-item-build-planner',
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
              aria-label="Search Dota 2 tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Dota 2 tools (e.g. armor, buyback, GPM, MMR)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{dota2Tools.length}</strong>{' '}
            {dota2Tools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={dota2Tools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Dota 2 Calculators &amp; Tools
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
                  ? 'No Dota 2 tools match your search.'
                  : 'Dota 2 calculators and match utilities are being prepared for this hub.'}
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
              <Lightbulb className="w-4 h-4" /> Dota 2 Core Mechanics Reference
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Armor EHP, Magic Resistance &amp; Gold Economy Fundamentals
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Core formulas used across Dota 2 theorycrafting for durability scaling, buyback
              thresholds, and objective timings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. Physical Armor Scaling
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                0.06 × Armor EHP Multiplier
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Damage Multiplier = 1 − (0.06 × Armor) ÷ (1 + 0.06 × |Armor|). Every 1 point of
                positive armor adds exactly +6% effective physical HP against right-clicks and
                physical spells.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. Multiplicative Magic Res
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Diminishing Stack Formula
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Multiple magic resistance sources stack multiplicatively: Total Res = 1 − Π(1 −
                Sourceᵢ), starting from heroes’ standard 25% base magic resistance plus Intelligence
                bonus.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. Buyback &amp; Respawn Math
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Net Worth Scaled Reserve
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Buyback cost scales with Net Worth (200 + NetWorth ÷ 13), prioritizes unreliable
                gold first, and enforces an 8-minute cooldown while carrying over +25s on the next
                death timer.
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
            {dota2Faqs.map((faq, index) => {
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
            Explore More Competitive &amp; MOBA Hubs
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
                NA RP Bundle Converter, LP Climb, Ability Haste &amp; Summoner’s Rift Timers.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/cs2')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Counter-Strike 2 Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Crosshair Code Builder, eDPI Converter, Premier Rating &amp; CS2 Economy Tools.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/valorant')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Valorant Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                VP Pack Optimizer, Night Market Calculator, Sensitivity &amp; RR Tools.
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
