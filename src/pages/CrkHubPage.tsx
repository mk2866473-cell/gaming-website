/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Users,
  Shield,
  Layers,
  Calculator,
  Clock,
  HelpCircle,
  BookOpen,
  Check,
  Share2,
  ChevronDown,
  ChevronUp,
  Search,
  Award,
  Info
} from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { TOOLS } from '../data/gamesAndTools';
import { CrkIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface CrkHubPageProps {
  onNavigate: (path: string) => void;
}

export default function CrkHubPage({ onNavigate }: CrkHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Filter tools for Cookie Run: Kingdom
  const crkTools = useMemo(() => {
    return TOOLS.filter(
      (t) => t.gameId === 'crk' || t.tags.includes('cookie run kingdom') || t.tags.includes('crk')
    );
  }, []);

  const filteredTools = useMemo(() => {
    return crkTools.filter((tool) => {
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' || tool.categoryId === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [crkTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Cookie Run: Kingdom', path: '/games/cookie-run-kingdom' }
  ];

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const faqs = [
    {
      question: 'What is the current Meta Arena Team composition in CRK?',
      answer: 'Top Arena comps feature Beast & Ancient tier cookies like Mystic Flour, Golden Cheese, and Frost Queen paired with fast-start tanks (Financier, Elder Faerie) and burst DPS (Crème Brûlée). Equip the Squishy Jelly Watch for CD reduction.'
    },
    {
      question: 'How do Topping Set Bonuses work in Cookie Run: Kingdom?',
      answer: 'Equipping 5 of the same topping grants a 5-set bonus (+5% Cooldown for Swift Chocolate, +5% DMG Resist for Solid Almond, +5% ATK for Searing Raspberry). Target at least 24.1% total CD for 3-second skill start in Arena.'
    },
    {
      question: 'How many EXP Jellies are required to upgrade a Cookie from Level 1 to 80?',
      answer: 'Upgrading a Cookie from Level 1 to Level 80 requires approximately 12.8 million total EXP, which translates to roughly 20,000 Level 4 EXP Jellies.'
    },
    {
      question: 'What is the hard pity threshold on Gacha Banners?',
      answer: 'Featured Epic banners and Ancient/Beast Nether-Gacha banners have a 250 pull hard pity guarantee. 250 pulls require 75,000 Crystals (or equivalent Special Cookie Cutters).'
    }
  ];

  return (
    <div className="space-y-8 font-sans text-[var(--text)]">
      <SEOHead
        title="Cookie Run: Kingdom Tools Hub 2026 – Team Builder, Topping Optimizer & Upgrade Planner"
        description="Suite of 6 Cookie Run: Kingdom interactive tools: Team Builder with meta comps, Topping Optimizer with CD thresholds, Production Chain Planner, Cookie & Skill Upgrade Calculator, Gacha Pity Planner, and Event Timers."
        canonicalPath="/games/cookie-run-kingdom"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Dynamic Game Codes Banner */}
      <HubCodesBanner hubPath="/games/cookie-run-kingdom" onNavigate={onNavigate} />

      {/* Unified Hub Header */}
      <div className="space-y-4">
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <CrkIcon className="w-7 h-7" />
              </div>
              <div className="space-y-2 max-w-2xl">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Cookie Run: Kingdom Toolkit & Strategy Hub
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed">
                  Master your Kingdom economy, simulate Arena comp synergies, optimize topping sub-stats for fast skill starts, and calculate gacha pity.
                </p>
                <div className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {crkTools.length} tools
                </div>
              </div>
            </div>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 self-start md:self-center px-4 py-2.5 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text)] font-medium text-xs transition-colors border border-[var(--border)] shrink-0"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[var(--primary-light)]" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Link Copied!' : 'Share Hub'}</span>
            </button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--border)]">
            <div className="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Supported Cookies</div>
              <div className="text-lg font-bold text-[var(--primary-light)]">100+ Cookies</div>
            </div>
            <div className="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Max Cookie Level</div>
              <div className="text-lg font-bold text-[var(--primary-light)]">Level 80</div>
            </div>
            <div className="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Gacha Hard Pity</div>
              <div className="text-lg font-bold text-[var(--primary-light)]">250 Pulls</div>
            </div>
            <div className="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Accuracy & Patch</div>
              <div className="text-lg font-bold text-[var(--primary-light)]">v5.2 Updated</div>
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Cookie Run: Kingdom"
        paragraphs={[
          'Cookie Run: Kingdom combines five-cookie Kingdom Arena synergy tuning with deep Beascuit and Topping substat math alongside multi-stage kingdom production chains. Reaching key 2-second or 3-second Arena opening skill cycles around Mystic Flour, Golden Cheese, Elder Faerie, or Crème Brûlée requires hitting strict Swift Chocolate Cooldown thresholds (such as 24.1% Cooldown paired with the Squishy Jelly Watch treasure) or stacking Solid Almond Damage Resist and Searing Raspberry ATK substats so Beast, Ancient, and Super Epic cookies survive early enemy burst damage volleys cleanly.',
          'Outside Arena climbs and Guild Boss battles against Red Velvet Dragon, Living Abyss, or Avatar of Destiny, kingdom builders calculate roughly 12.8 million EXP (around 20,000 Level 4 Star Jellies) to push a main carry from Level 1 to Level 80, balance Sugar Quarry, Smithy, and Bakery production chains for Bear Jelly Train and Tree of Wishes orders, and budget 75,000 Crystals for 250-pull Nether-Gacha or Featured banner hard pity guarantees. These six Cookie Run: Kingdom calculators streamline every Arena team comp, topping substat roll, and production bottleneck.',
        ]}
        guideItems={[
          {
            goal: 'Build 5-Cookie Arena, Alliance, and Guild Boss teams around Treasure and role synergies:',
            toolName: 'Cookie Run: Kingdom Team Builder & Meta Comp Simulator',
            path: '/tools/crk-team-builder',
          },
          {
            goal: 'Hit 24.1% Cooldown starts, Damage Resist benchmarks, and optimal 5-piece Topping set bonuses:',
            toolName: 'Cookie Run: Kingdom Topping Set & Sub-stat Optimizer',
            path: '/tools/crk-topping-optimizer',
          },
          {
            goal: 'Balance Smithy, Bakery, and Workshop material timers for Bear Jelly Train and Wish orders:',
            toolName: 'Cookie Run: Kingdom Production Chain & Trade Planner',
            path: '/tools/crk-production-chain-planner',
          },
          {
            goal: 'Calculate Star Jellies, Skill Powders, and Magic Candy materials up to Level 80:',
            toolName: 'Cookie Run: Kingdom Cookie EXP & Skill Upgrade Planner',
            path: '/tools/crk-upgrade-planner',
          },
          {
            goal: 'Budget Crystals and Special Cookie Cutters toward 250-pull Featured and Nether-Gacha pity:',
            toolName: 'Cookie Run: Kingdom Gacha Pity & Gem Budget Planner',
            path: '/tools/crk-pity-planner',
          },
          {
            goal: 'Track Kingdom Arena tally resets, Guild Battle cycles, and Town Square event schedules:',
            toolName: 'Cookie Run: Kingdom Guild Battle & Event Reset Timers',
            path: '/tools/crk-event-timers',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Filter and Search Bar */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search Cookie Run Kingdom tools"
              placeholder="Search CRK tools (e.g. Team Builder, Toppings, EXP, Pity)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[var(--primary)] text-white font-bold'
                  : 'bg-[var(--bg)] text-[var(--muted)] hover:text-white border border-[var(--border)]'
              }`}
            >
              All Tools ({crkTools.length})
            </button>
            <button
              onClick={() => setSelectedCategory('generators')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'generators'
                  ? 'bg-[var(--primary)] text-white font-bold'
                  : 'bg-[var(--bg)] text-[var(--muted)] hover:text-white border border-[var(--border)]'
              }`}
            >
              Comps & Generators
            </button>
            <button
              onClick={() => setSelectedCategory('calculators')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'calculators'
                  ? 'bg-[var(--primary)] text-white font-bold'
                  : 'bg-[var(--bg)] text-[var(--muted)] hover:text-white border border-[var(--border)]'
              }`}
            >
              Calculators
            </button>
            <button
              onClick={() => setSelectedCategory('planners')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'planners'
                  ? 'bg-[var(--primary)] text-white font-bold'
                  : 'bg-[var(--bg)] text-[var(--muted)] hover:text-white border border-[var(--border)]'
              }`}
            >
              Economy Planners
            </button>
          </div>
        </div>
      </div>

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={crkTools}
        onNavigate={onNavigate}
      />

      {/* Tools Grid */}
      <div>
        <div className="flex items-stretch gap-3 mb-4">
          <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            Cookie Run: Kingdom Tools ({filteredTools.length})
          </h2>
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
          <div className="text-center py-12 bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-2xl">
            <Info className="w-8 h-8 text-[var(--muted)] mx-auto mb-3" />
            <p className="text-[var(--muted)] text-sm">No Cookie Run: Kingdom tools match your filter.</p>
          </div>
        )}
      </div>

      {/* Mechanics Breakdown Guide */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--primary-light)]" />
          Cookie Run: Kingdom Mechanics & Strategy Breakdown
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[var(--text-soft)] leading-relaxed">
          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[var(--primary-light)]" />
              1. Team Positioning & Role Locks
            </h3>
            <p>
              Cookies are split into 3 positions: Front (Charge/Defense), Middle (Magic/Ranged/Ambush/Bomber), and Rear (Healing/Support). Front tanks draw aggro while Rear healers maintain party shields.
            </p>
          </div>

          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[var(--primary-light)]" />
              2. Topping Sub-stats & Start Breakpoints
            </h3>
            <p>
              Arena battles require high Cooldown reduction (e.g., 24.1% CD on 15s base skills) to trigger skill casts at 3 seconds into the match before enemy burst damage land.
            </p>
          </div>

          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[var(--primary-light)]" />
              3. Kingdom Crafting & Tree of Wishes
            </h3>
            <p>
              Manage resource chains (Woodshop, Bakery, Jam House). Crafting higher tier items yields huge Gold profits on Tree of Wishes Burning Times.
            </p>
          </div>

          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-[var(--primary-light)]" />
              4. Gacha Hard Pity & Mileage Returns
            </h3>
            <p>
              Banners guarantee featured target cookies at 250 pulls (75,000 Crystals). Each pull rewards 20 Mileage Points for Treasure Tickets or Soulstones.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                className="w-full text-left p-4 text-xs sm:text-sm font-bold text-white flex items-center justify-between gap-4"
              >
                <span>{faq.question}</span>
                {openFaqIndex === idx ? (
                  <ChevronUp className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--muted)] shrink-0" />
                )}
              </button>
              {openFaqIndex === idx && (
                <div className="px-4 pb-4 pt-1 text-xs text-[var(--text-soft)] border-t border-[var(--border)] leading-relaxed">
                  {faq.answer}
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
