/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Search, HelpCircle, ChevronDown, ChevronUp, Lightbulb,
  Compass, Sparkles, ArrowRight
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { HsrIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface HsrHubPageProps {
  onNavigate: (path: string) => void;
}

export default function HsrHubPage({ onNavigate }: HsrHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const hsrTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'hsr');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return hsrTools;
    return hsrTools.filter(tool => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some(t => t.toLowerCase().includes(query))
      );
    });
  }, [hsrTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Honkai: Star Rail Hub', path: '/games/honkai-star-rail' }
  ];

  const hsrFaqs = [
    {
      question: 'How do Honkai: Star Rail Event Warp pity and guarantee counters work?',
      answer: 'Character Event Warp and Light Cone Event Warp track independent pity and guarantee counters. Character Event Warp has a 0.6% base 5-star rate, soft pity starting at warp 74 (+6% per warp), hard pity at 90, and a 50/50 split on the first 5-star (worst-case 180 warps for featured). Light Cone Event Warp uses a 0.8% base 5-star rate, soft pity at warp 66 (+7% per warp), hard pity at 80, and a 75/25 split (worst-case 160 warps).'
    },
    {
      question: 'How much Stellar Jade does one Honkai: Star Rail warp cost?',
      answer: 'Every Star Rail Special Pass warp costs 160 Stellar Jade, so a 10-warp batch costs 1,600 Stellar Jade. Reaching full hard pity takes 14,400 Jade on Character Event Warp (90 warps) or 12,800 Jade on Light Cone Event Warp (80 warps).'
    },
    {
      question: 'Does pity carry over between Event Warp banners?',
      answer: 'Yes. Unused pity and any active Featured guarantee on a Character Event Warp carry forward to the next Character Event Warp banner, and Light Cone Event Warp carries forward across Light Cone Event banners.'
    },
    {
      question: 'How does the 4-star 10-warp guarantee interact with 5-star pulls?',
      answer: 'At least one 4-star or higher item is guaranteed within every 10 warps. Character Event Warp has a 5.1% 4-star base rate and 5-star drops take priority if both trigger on the tenth warp, pushing the guaranteed 4-star to the next pull.'
    }
  ];

  return (
    <>
      <SEOHead
        title="Honkai: Star Rail Calculators & Simulators – Warp Pity & Jade Planners"
        description="Interactive Honkai: Star Rail tools and simulators built with exact Warp pity curves, 50/50 and 75/25 guarantee rules, and Stellar Jade tracking."
        canonicalPath="/games/honkai-star-rail"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/honkai-star-rail" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <HsrIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Honkai: Star Rail Tools &amp; Simulators
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Plan your Trailblaze pulls with accurate Honkai: Star Rail Warp mechanics. Test Character Event (50/50, 90 hard pity) and Light Cone Event (75/25, 80 hard pity) drop odds and track Stellar Jade budgets directly in your browser.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {hsrTools.length} {hsrTools.length === 1 ? 'tool' : 'tools'} · 100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Character Pity</span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">90 Hard</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">Soft 74 · 50/50</span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Light Cone Pity</span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">80 Hard</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">Soft 66 · 75/25</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Honkai: Star Rail"
          paragraphs={[
            'Honkai: Star Rail blends turn-based Action Value speed tuning, critical-hit damage scaling, and tightly budgeted Stellar Jade Warp planning across Memory of Chaos, Pure Fiction, and Apocalyptic Shadow cycles. Because every Star Rail Special Pass costs 160 Stellar Jade, Trailblazers track separate pity counters across Character Event Warps (0.6% base rate, soft pity at warp 74, hard pity at 90 with a 50/50 split) and Light Cone Event Warps (0.8% base, soft pity at 66, hard pity at 80 with 75/25 featured odds) to secure must-have E0S1 carries.',
            'Once new characters join your roster, endgame optimization shifts rapidly toward Action Value (AV) turn order and Relic substat efficiency. Players tune Speed boots and Harmony buffs to cross key 134, 143, or 160 Speed breakpoints—squeezing extra turns inside zero-cycle or low-cycle clears—while scoring Head, Hands, Body, Feet, Planar Sphere, and Link Rope pieces by weighted Crit Rate, Crit DMG, ATK%, or Break Effect rolls and comparing Light Cone, Trace, and team buff damage multipliers before entering Forgotten Hall endgame stages each patch.',
          ]}
          guideItems={[
            {
              goal: 'Check exact probability of pulling a featured 5-star character or Light Cone with saved warps:',
              toolName: 'Honkai: Star Rail Pity & Warp Calculator',
              path: '/tools/honkai-star-rail-pity-calculator',
            },
            {
              goal: 'Test real 50/50 and 75/25 banner outcomes risk-free with interactive 10-pull simulations:',
              toolName: 'Honkai: Star Rail Warp Simulator',
              path: '/tools/honkai-star-rail-warp-simulator',
            },
            {
              goal: 'Project total Stellar Jade income from dailies, Express Pass, Nameless Honor, and endgame modes:',
              toolName: 'Honkai: Star Rail Stellar Jade Planner',
              path: '/tools/honkai-star-rail-stellar-jade-planner',
            },
            {
              goal: 'Calculate Action Value turn order and hit 134 or 160 Speed cycle breakpoints:',
              toolName: 'Honkai: Star Rail Speed & Action Value Calculator',
              path: '/tools/honkai-star-rail-speed-calculator',
            },
            {
              goal: 'Evaluate Relic and Planar Ornament substat roll quality across DPS and support builds:',
              toolName: 'Honkai: Star Rail Relic Scorer',
              path: '/tools/honkai-star-rail-relic-scorer',
            },
            {
              goal: 'Compare skill, Ultimate, Follow-Up, and Break damage totals across team compositions:',
              toolName: 'Honkai: Star Rail Damage Calculator',
              path: '/tools/honkai-star-rail-damage-calculator',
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
              aria-label="Search Honkai: Star Rail tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Honkai: Star Rail tools (e.g. warp, pity, jade)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{hsrTools.length}</strong>{' '}
            {hsrTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={hsrTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Honkai: Star Rail Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Available Honkai: Star Rail Tools
            </h2>
          </div>

          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools.map((tool, idx) => (
                <React.Fragment key={tool.id}>
                  {idx === 4 && <div className="col-span-full"><AdLayout.HubInFeed /></div>}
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
                No Honkai: Star Rail tools match your search.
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

        {/* Warp Mechanics Overview */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--primary-light)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Honkai: Star Rail Warp &amp; Resource Math
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Understanding Event Warp Curves &amp; Jade Budgeting
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Every Star Rail Special Pass translates to 160 Stellar Jade, while soft pity dramatically lowers average pull counts below hard pity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">01. Character Event Warp</div>
              <h3 className="font-bold text-[var(--text)] text-base">0.6% Base · Soft Pity 74 · 50/50</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Starts at 0.6% on warps 1–73, rises to ~6.6% at warp 74 and climbs +6% per warp until hard pity 90. Losing the 50/50 guarantees the featured character within 180 warps total.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">02. Light Cone Event Warp</div>
              <h3 className="font-bold text-[var(--text)] text-base">0.8% Base · Soft Pity 66 · 75/25</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Starts higher at 0.8% base, enters soft pity earlier at warp 66 (+7% per warp), and guarantees a 5-star by warp 80 with 75/25 featured odds (worst-case 160 warps).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">03. 4-Star &amp; Jade Economy</div>
              <h3 className="font-bold text-[var(--text)] text-base">160 Jade/Warp · 10-Warp 4★ Floor</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Every 10 warps guarantees at least one 4-star item (5.1% base on Character Event). Budgeting 1,600 Stellar Jade per 10-pull lets you plan full character and Light Cone targets.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-[var(--primary-light)]">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {hsrFaqs.map((faq, index) => {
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
            Explore Related Gacha &amp; RPG Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/genshin')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Genshin Impact Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Wish Simulator, 90 Hard Pity, Resin Cap &amp; Artifact CV Tools.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/wuthering-waves')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Wuthering Waves Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                80 Hard Pity Planner, Damage Calculator &amp; Echo Tuning Evaluator.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/zenless-zone-zero')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Zenless Zone Zero Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Polychrome Pity Planner, Agent Damage &amp; Drive Disc Optimizer.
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
