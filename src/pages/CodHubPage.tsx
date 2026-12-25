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
import { CodIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface CodHubPageProps {
  onNavigate: (path: string) => void;
}

export default function CodHubPage({ onNavigate }: CodHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const codTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'cod');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return codTools;
    return codTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [codTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Call of Duty', path: '/games/cod' },
  ];

  const codFaqs = [
    {
      question: 'Do BO7, MW4, and Warzone share the same mouse sensitivity?',
      answer:
        'Yes. Current Call of Duty titles including BO7, MW4, and Warzone share the exact 0.0066° per mouse count yaw multiplier, meaning the same sensitivity and DPI give the exact same cm/360 across all three.',
    },
    {
      question: 'How does the Call of Duty Sensitivity Converter preserve cm/360?',
      answer:
        'Using verified engine yaw constants (Call of Duty / Overwatch 2 = 0.0066°, CS2 / Apex Legends = 0.022°, Valorant = 0.07°), converted sensitivity scales as sens × (yaw_from ÷ yaw_to) × (DPI_from ÷ DPI_to), keeping cm/360 identical on both sides.',
    },
    {
      question: 'Can controller 0–20 stick sensitivity be converted to mouse sensitivity?',
      answer:
        "No. CoD's controller stick sensitivity uses a 0–20 scale that drives stick response curves rather than a linear yaw multiplier, so there is no honest numeric conversion to or from mouse sensitivity.",
    },
    {
      question: 'How do I rescale my Call of Duty sensitivity after changing mouse DPI?',
      answer:
        'Enable DPI Change Mode in the Sensitivity Converter, keep Call of Duty selected, enter your old DPI and new DPI (for example, 800 → 1600 DPI), and your in-game sensitivity rescales proportionally so cm/360 remains unchanged.',
    },
    {
      question: 'What utilities are planned in the Call of Duty tools directory?',
      answer:
        'The Call of Duty hub includes 15 free tools covering Sensitivity Conversion, eDPI, ADS Sensitivity, PSA Sensitivity Finder, FOV, TTK, XP & Prestige, Battle Pass, CoD Points, Zombies Upgrades & Essence, Random Loadouts, Win Rate & K/D, Name Generator, and Playstyle Quiz.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Call of Duty Calculators & Tools – 15 Free Tools | GamingToolsHub"
        description="Call of Duty hub covering BO7, MW4, and Warzone with the live Call of Duty Sensitivity Converter (0.0066° yaw) and 15 free tools for eDPI, FOV, TTK, Prestige, and Zombies."
        canonicalPath="/games/cod"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/cod" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
                  <CodIcon className="w-7 h-7 text-violet-400" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Call of Duty
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Convert mouse sensitivity across BO7, MW4, and Warzone with exact cm/360
                    preservation, rescale DPI cleanly, and explore 15 free tools built for
                    Call of Duty players.
                  </p>
                  <p className="text-xs font-mono text-violet-400 font-semibold tabular-nums">
                    15 free tools · 100% Client-Side Engine
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Mouse Yaw
                  </span>
                  <span className="text-xl font-bold text-violet-400 font-mono tabular-nums">
                    0.0066°
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    BO7 / MW4 / WZ
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Total Suite
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    15 Tools
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    15 free tools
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
          gameName="Call of Duty"
          paragraphs={[
            'Call of Duty titles—spanning Black Ops 7, Modern Warfare 4, Multiplayer, Zombies, and Warzone—share an underlying 0.0066° mouse yaw scale and fast-paced weapon TTK thresholds that reward dialing in settings before dropping into a lobby. Players switching from Valorant, CS2, or Apex Legends convert hipfire sensitivity to preserve identical cm/360 muscle memory, match relative ADS zoom scaling across optics using Monitor Distance Coefficient math, verify mouse eDPI, and run iterative PSA Sensitivity Finder brackets when changing mousepads or upgrading from 800 to 1600 DPI.',
            'In Multiplayer and Warzone gunfights, comparing raw damage per shot, fire rate, headshot multipliers, and up to three armor plates reveals real shots-to-kill and millisecond TTK differences across distance drop-offs, while FOV sliders alter perceived visual recoil and peripheral awareness. Outside combat, seasonal grinders track XP and Prestige leveling paces with Double XP tokens, Battle Pass token completion timelines, Win Rate and K/D targets, and the cheapest CoD Points (CP) bundle mixes for store blueprints. Zombies players also plan Pack-a-Punch weapon tiers, Perk-a-Cola cost scaling, and Aetherium Essence or Salvage budgets before pushing high-round extractions.',
          ]}
          guideItems={[
            {
              goal: 'Match your cm/360 mouse turn distance from Valorant, CS2, or Apex Legends:',
              toolName: 'Call of Duty Sensitivity Converter',
              path: '/tools/cod-sensitivity-converter',
            },
            {
              goal: 'Dial in scoped zoom sensitivity multipliers using Monitor Distance Coefficient:',
              toolName: 'Call of Duty ADS Sensitivity Calculator',
              path: '/tools/cod-ads-sensitivity-calculator',
            },
            {
              goal: 'Compare weapon shots-to-kill and millisecond TTK against Warzone armor plates:',
              toolName: 'Call of Duty TTK & Shots-to-Kill Calculator',
              path: '/tools/cod-ttk-calculator',
            },
            {
              goal: 'Plan Double XP usage and match volume to hit Prestige Master goals:',
              toolName: 'Call of Duty XP & Prestige Planner',
              path: '/tools/cod-xp-prestige-planner',
            },
            {
              goal: 'Total Pack-a-Punch, Perk-a-Cola, and Armor Wall costs for Zombies runs:',
              toolName: 'Call of Duty Zombies Upgrade Cost Planner',
              path: '/tools/cod-zombies-upgrade-planner',
            },
            {
              goal: 'Find the lowest-cost CoD Points (CP) bundle combination for shop skins:',
              toolName: 'Call of Duty Points (CP) Calculator',
              path: '/tools/cod-points-calculator',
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
              aria-label="Search Call of Duty tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CoD tools (e.g. sensitivity, eDPI, FOV, TTK, zombies)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500 transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{codTools.length}</strong>{' '}
            {codTools.length === 1 ? 'tool' : 'tools'} (15 free tools)
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={codTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Call of Duty Calculators &amp; Tools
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
                No Call of Duty tools match your search.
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
              <Lightbulb className="w-4 h-4" /> Verified Call of Duty Engine Specifications (§1)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Unified 0.0066° Yaw &amp; Cross-Title Aim Consistency
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Every Call of Duty calculator strictly uses verified game engine formulas with zero
              invented values or hidden server lookups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-violet-400">
                01. BO7 / MW4 / Warzone Shared Yaw
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                138,545.45 ÷ eDPI
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                All current Call of Duty releases share the 0.0066°/count yaw multiplier, keeping
                mouse cm/360 identical across Multiplayer and Warzone.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. Exact Cross-Game Scaling
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                DPI &amp; Engine Matched
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Convert cleanly between Call of Duty (0.0066°), CS2 / Apex Legends (0.022°),
                Valorant (0.07°), and Overwatch 2 (0.0066°).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-violet-400">
                03. Transparent Scope
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Honest Controller Explanation
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Controller 0–20 stick settings drive response curves rather than linear yaw, so we
                never invent fake mouse-to-stick conversion formulas.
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
            {codFaqs.map((faq, index) => {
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

        {/* Related Tactical & FPS Hubs */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Compass className="w-5 h-5 text-violet-400" />
            Explore More Tactical &amp; FPS Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              onClick={() => onNavigate('/games/valorant')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-rose-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-rose-400 transition-colors">
                  Valorant Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-rose-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                VP to USD Converter, Sensitivity Converter, Crosshair Builder &amp; 17 tools.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/pubg-mobile')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-violet-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-violet-400 transition-colors">
                  PUBG Mobile &amp; BGMI Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-violet-400 transition-colors" />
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
