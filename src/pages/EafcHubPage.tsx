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
import { EafcIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface EafcHubPageProps {
  onNavigate: (path: string) => void;
}

export default function EafcHubPage({ onNavigate }: EafcHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const eafcTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'eafc');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return eafcTools;
    return eafcTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [eafcTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'EA FC', path: '/games/eafc' },
  ];

  const eafcFaqs = [
    {
      question: 'What is the maximum team chemistry in EA FC 27 Ultimate Team?',
      answer:
        'Maximum team chemistry is 33 across your 11 starting-XI slots (0–3 chemistry points per in-position player). Substitutes on the bench never affect chemistry.',
    },
    {
      question: 'Does 0 chemistry penalize my player stats in EA FC 27?',
      answer:
        'No. Chemistry only controls how much of a player’s Chemistry Style attribute boost is applied. At 0 chemistry, players still perform at their exact base stats with zero stat penalty.',
    },
    {
      question: 'How do ICON, Hero, and Hall of FUT cards affect squad chemistry?',
      answer:
        'All three automatically earn 3 chemistry points when in position (0 out of position). ICON cards have no club, add +1 to every league count across the squad, and +1 to their nation. Hero and Hall of FUT cards follow identical rules: normal club and nation counts, plus +1 to their own league count.',
    },
    {
      question: 'Do out-of-position players still count toward teammates?',
      answer:
        'Yes. An out-of-position starting-XI player gets 0 chemistry points personally, yet still counts normally toward teammates’ club, nation, and league totals.',
    },
    {
      question: 'What tools are included in the EA FC hub?',
      answer:
        'All 13 free tools in the EA FC hub are now live: EA FC 27 Chemistry Calculator, Chemistry Style Picker, SBC Squad Rating Calculator, FC Points Calculator, Season Pass Planner, Champions Planner, Skill Moves Finder, Player Comparison, Win Rate Calculator, Random Squad Builder, Evolution Tracker, Name Generator, and Playstyle Quiz.',
    },
  ];

  return (
    <>
      <SEOHead
        title="EA FC Calculators & Tools – 13 Free Tools | GamingToolsHub"
        description="EA FC hub featuring the live EA FC 27 Ultimate Team Chemistry Calculator (0–33, ICON, Hero & Hall of FUT rules verified Dec 2026) and 13 free tools."
        canonicalPath="/games/eafc"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/eafc" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
                  <EafcIcon className="w-7 h-7 text-violet-400" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    EA FC
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Plan 33/33 Ultimate Team squads with verified EA FC 27 chemistry thresholds,
                    test ICON, Hero, Hall of FUT, and manager links, and explore 13 free tools
                    built for EA Sports FC players.
                  </p>
                  <p className="text-xs font-mono text-violet-400 font-semibold tabular-nums">
                    13 free tools · EA FC 27 — verified Dec 2026
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Max Chemistry
                  </span>
                  <span className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
                    33 / 33
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    11 Starting XI
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Total Suite
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    13 Tools
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    13 free tools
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
          gameName="EA FC"
          paragraphs={[
            'EA Sports FC Ultimate Team blends squad-building puzzle math, SBC fodder optimization, and Weekend League win planning into every promo cycle. Because EA FC 27 enforces a strict 0–33 team chemistry cap across 11 starting-XI slots with zero stat penalties at 0 chemistry, club managers carefully balance club, nation, and league link thresholds alongside ICON, Hero, Hall of FUT, and manager nationality bonuses to unlock maximum Chemistry Style stat boosts without forcing low-rated starter cards onto the pitch.',
            'Whenever expensive Squad Building Challenges drop, players test the cheapest combinations of 83–90 OVR fodder cards to clear exact team rating requirements without overpaying coins on the transfer market. Across competitive gameplay, managers compare card PlayStyles+, weak-foot stars, and Hunter or Shadow stat boosts head-to-head, look up 1-to-5-star Skill Move controller inputs, track multi-step Evolution upgrade objectives and attribute caps, and calculate Champions Finals point targets alongside Division Rivals win rates. Store spenders and seasonal grinders also map weekly Season Pass XP milestones and compare FC Points pack costs across every store tier.',
          ]}
          guideItems={[
            {
              goal: 'Test starting-XI club, nation, league, ICON, Hero, and manager links up to 33/33:',
              toolName: 'EA FC Chemistry Calculator',
              path: '/tools/eafc-chemistry-calculator',
            },
            {
              goal: 'Find the optimal Chemistry Style boost for pace, shooting, defending, or dribbling:',
              toolName: 'EA FC Chemistry Style Picker',
              path: '/tools/eafc-chemistry-style-picker',
            },
            {
              goal: 'Solve the cheapest fodder OVR combinations to pass exact SBC squad rating checks:',
              toolName: 'EA FC SBC Squad Rating Calculator',
              path: '/tools/eafc-sbc-squad-rating-calculator',
            },
            {
              goal: 'Track Champions Finals wins, points rewards, and Division Rivals qualification pace:',
              toolName: 'EA FC Champions Planner',
              path: '/tools/eafc-champions-planner',
            },
            {
              goal: 'Compare two Ultimate Team cards side-by-side with Chemistry Style boosts applied:',
              toolName: 'EA FC Player Comparison',
              path: '/tools/eafc-player-comparison',
            },
            {
              goal: 'Plan Evolution upgrade chains, FC Points pack spend, and Season Pass XP targets:',
              toolName: 'EA FC Evolution Tracker',
              path: '/tools/eafc-evolution-tracker',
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
              aria-label="Search EA FC tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search EA FC tools (e.g. chemistry, SBC, points, champions)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500 transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{eafcTools.length}</strong>{' '}
            {eafcTools.length === 1 ? 'tool' : 'tools'} (13 free tools)
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={eafcTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              EA FC Calculators &amp; Tools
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
                No EA FC tools match your search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-violet-400 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Verified Mechanics Deep Dive */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> EA FC 27 — verified Dec 2026
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              0–33 Starting-XI Chemistry &amp; Threshold Rules
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Every EA FC calculator strictly follows verified EA FC 27 mechanics with zero
              invented values or speculative formulas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-violet-400">
                01. Club / Nation / League Thresholds
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                2/4/7 · 2/5/8 · 3/5/8
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Club grants +1/+2/+3 at 2/4/7 players; Nation grants +1/+2/+3 at 2/5/8; League
                grants +1/+2/+3 at 3/5/8. All three sum up to 3 points per slot.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-emerald-400">
                02. ICON, Hero &amp; Hall of FUT
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Full 3/3 In Position
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                ICONs have no club, add +1 to every league in the squad, and +1 to their nation.
                Hero and Hall of FUT cards count normally for club/nation and +1 to their league.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-violet-400">
                03. Zero Base-Stat Penalty
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Chemistry Style Scaling Only
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                0 chemistry means base stats with zero penalty — chemistry only governs Chemistry
                Style boosts, and only the 11 starting-XI slots plus Manager count.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-violet-400">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {eafcFaqs.map((faq, index) => {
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
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-violet-400 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-violet-400 shrink-0 ml-2" />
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

        {/* Related Popular Hubs */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Compass className="w-5 h-5 text-violet-400" />
            Explore More Gaming Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/cod')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-violet-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-violet-400 transition-colors">
                  Call of Duty Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-violet-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Sensitivity Converter, TTK, XP &amp; Prestige, Battle Pass &amp; 15 free tools.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/cs2')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-amber-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-amber-400 transition-colors">
                  Counter-Strike 2 Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-amber-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Crosshair Share Codes, Sensitivity Converter, eDPI &amp; 17 free CS2 tools.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/league-of-legends')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-violet-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-violet-400 transition-colors">
                  League of Legends Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-violet-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                RP to USD Converter, Cheapest Bundle Math &amp; 22 free LoL tools.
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
