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
  Sparkles
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { OsrsIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface OsrsHubPageProps {
  onNavigate: (path: string) => void;
}

export default function OsrsHubPage({ onNavigate }: OsrsHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const osrsTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'osrs');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return osrsTools;
    return osrsTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [osrsTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Old School RuneScape Hub', path: '/games/osrs' }
  ];

  const osrsFaqs = [
    {
      question: 'Do all 23 Old School RuneScape skills use the same XP table?',
      answer:
        'Yes. Every one of the 23 skills in Old School RuneScape uses the exact same 1–99 cumulative XP table defined by XP(L) = floor(1/4 × Σ(n=1 to L−1) floor(n + 300 × 2^(n/7))), up to a maximum cap of 200,000,000 XP per skill.'
    },
    {
      question: 'Why is Level 92 considered halfway to Level 99 in OSRS?',
      answer:
        'Level 92 requires 6,517,253 cumulative XP, which is just over half of the 13,034,431 cumulative XP required for Level 99.'
    },
    {
      question: 'Why do I enter my own XP/hr and XP per action in the Skill XP Calculator?',
      answer:
        'Training method rates shift with gear, quests, diaries, and game updates. Letting you enter your own observed XP per action and XP per hour keeps action counts and hour estimates accurate for your exact setup.'
    },
    {
      question: 'What are the key level XP anchors in Old School RuneScape?',
      answer:
        'Verified cumulative milestones include Level 2 (83 XP), Level 10 (1,154 XP), Level 25 (7,842 XP), Level 30 (13,363 XP), Level 50 (101,333 XP), Level 70 (737,627 XP), Level 80 (1,986,068 XP), Level 92 (6,517,253 XP), and Level 99 (13,034,431 XP).'
    }
  ];

  return (
    <>
      <SEOHead
        title="Old School RuneScape Calculators & Tools – 22 Skilling, Combat & Drop Tools"
        description="Old School RuneScape calculator hub featuring 22 calculators: 23-skill XP planner, Herblore, Construction, Runecrafting, Wintertodt, Raid purples, Farming, Combat, Max Hits, DPS, Prayer, Slayer, GE tax, and Drop tools."
        canonicalPath="/games/osrs"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/osrs" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <OsrsIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Old School RuneScape Calculators &amp; Tools
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Calculate exact skill XP, Herblore potions, combat stats, max hits, DPS,
                    prayer bones, slayer points, and drop odds across the complete Old School
                    RuneScape tool directory.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {osrsTools.length} {osrsTools.length === 1 ? 'tool' : 'tools'} · 100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Level 92 (Half)
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    6,517,253
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">
                    Halfway to 99 XP
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Level 99 Mastery
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    13,034,431
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">
                    200M Skill Cap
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
          gameName="Old School RuneScape"
          paragraphs={[
            "Old School RuneScape runs on exact 0.6-second server game ticks, an exponential 1–99 skill XP curve (where Level 92's 6,517,253 XP marks the true halfway point to Level 99's 13,034,431 XP), and deterministic combat and drop probability math. Because training a skill to 99 or 200M XP can take tens or hundreds of hours, players plan action counts, resource batches, and hourly XP rates upfront across Herblore potions, Construction oak or mahogany builds, Runecrafting altars, Wintertodt firemaking crates, Prayer bone offerings, and timed Farming or Birdhouse runs.",
            "In PvM and bossing, gear upgrades turn on exact effective-level max-hit rolls and attack-tick DPS rather than raw Attack bonuses alone. Comparing two weapon setups across Melee, Ranged, and Magic against a boss's actual Defence and style resistances reveals true time-to-kill gains before buying expensive gear on the Grand Exchange—where every sale above 50 gp also incurs the 2% GE tax (capped at 5,000,000 gp). Players hunting Slayer points, Quest Cape skill prerequisites, Raids purple chances, or pet drops use binomial probability (1 − (1 − p)^N) to set realistic killcount expectations.",
          ]}
          guideItems={[
            {
              goal: 'Calculate exact actions and hours needed to reach Level 99 or target XP across 23 skills:',
              toolName: 'OSRS Skill XP Calculator',
              path: '/tools/osrs-skill-xp-calculator',
            },
            {
              goal: 'Model accurate Melee, Ranged, or Magic DPS and TTK against boss Defence stats:',
              toolName: 'OSRS DPS Calculator',
              path: '/tools/osrs-dps-calculator',
            },
            {
              goal: 'Compare two gear loadouts head-to-head for real DPS and kill-time upgrades:',
              toolName: 'OSRS DPS Comparison Tool',
              path: '/tools/osrs-dps-comparison',
            },
            {
              goal: 'Check cumulative drop odds and dry-streak probabilities for any boss rate:',
              toolName: 'OSRS Drop Rate Calculator',
              path: '/tools/osrs-drop-rate-calculator',
            },
            {
              goal: 'Audit all skill levels and prerequisite chains needed for any Quest Cape goal:',
              toolName: 'OSRS Quest Requirements Checker',
              path: '/tools/osrs-quest-requirements-checker',
            },
            {
              goal: 'Calculate net gold after the 2% Grand Exchange tax and 5M gp sale cap:',
              toolName: 'OSRS Grand Exchange Tax Calculator',
              path: '/tools/osrs-ge-tax-calculator',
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
              aria-label="Search Old School RuneScape tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search OSRS tools (e.g. herblore, skill xp, combat, prayer)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{osrsTools.length}</strong>{' '}
            {osrsTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={osrsTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic OSRS Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Old School RuneScape Tools &amp; Calculators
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
                No Old School RuneScape tools match your search.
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

        {/* OSRS Mechanics Overview */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--primary-light)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Old School RuneScape XP Curve Reference
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              How the 1–99 Exponential XP Table Works
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Every OSRS skill uses the same integer-floored summation formula established in 2001,
              scaling smoothly every 7 levels until reaching 13,034,431 XP at Level 99.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. All 23 Skills
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">Shared Cumulative Curve</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                From Attack, Strength, and Defence to Slayer, Farming, Construction, and Hunter, all
                23 skills share identical XP boundaries from Level 1 (0 XP) to Level 99 (13,034,431
                XP).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. Exact Summation
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">Doubles Every 7 Levels</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Because each step sums floor(n + 300 × 2^(n/7)) divided by 4, XP per level
                approximately doubles every 7 levels—making Level 92 (6,517,253 XP) the true
                halfway mark to 99.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. User-Entered Rates
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">Actions &amp; Hours Math</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Enter your own XP per action and XP/hr to compute exact remaining actions and hours
                without relying on outdated method presets.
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
            {osrsFaqs.map((faq, index) => {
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
            Explore More RPG &amp; Progression Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/pokemon')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Pokémon Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Experience Curves, Damage Rolls, EV Spreads &amp; Catch Probability.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/baldurs-gate-3')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Baldur&apos;s Gate 3 Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Point Buy, Dice Probability, Spell Slots &amp; Combat DPR.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/minecraft')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Minecraft Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                XP Level Curves, Nether Portals, Voxel Blueprints &amp; Enchanting.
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
