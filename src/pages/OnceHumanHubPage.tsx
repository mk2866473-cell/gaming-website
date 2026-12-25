/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Coins, Search, ArrowRight, Star, ShieldCheck, Zap, 
  Layers, TrendingUp, Trophy, HelpCircle, ChevronDown, 
  ChevronUp, Lightbulb, Binary, Compass, Crosshair, Clock, Droplet, Sparkles
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { OnceHumanIcon } from '../components/GameIcons';

interface OnceHumanHubPageProps {
  onNavigate: (path: string) => void;
}

export default function OnceHumanHubPage({ onNavigate }: OnceHumanHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const onceHumanTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'oncehuman');
  }, []);

  const categories = [
    { id: 'all', name: `All Once Human Tools (${onceHumanTools.length || 8})` },
    { id: 'blueprints', name: 'Weapons & Blueprints (Star Upgrades, Calibrations)' },
    { id: 'territory', name: 'Territory & Automation (Acid Farm, Deviance 5★)' },
    { id: 'builds', name: 'Builds & Endgame (Cradle Overrides, Memetics, Bosses)' },
    { id: 'maps', name: 'Tactical Maps & Checklist (Mystical Crates, Anchors)' }
  ];

  const filteredTools = useMemo(() => {
    return onceHumanTools.filter(tool => {
      const matchQuery =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchCategory = true;
      if (selectedCategory === 'blueprints') {
        matchCategory = ['once-human-blueprint-calculator', 'once-human-weapon-calibration-tool'].includes(tool.id);
      } else if (selectedCategory === 'territory') {
        matchCategory = ['once-human-acid-farm-calculator', 'once-human-deviance-optimizer'].includes(tool.id);
      } else if (selectedCategory === 'builds') {
        matchCategory = ['once-human-cradle-override-planner', 'once-human-memetic-specialization-planner', 'once-human-boss-loot-calculator'].includes(tool.id);
      } else if (selectedCategory === 'maps') {
        matchCategory = ['once-human-mystical-crate-map'].includes(tool.id);
      }

      return matchQuery && matchCategory;
    });
  }, [onceHumanTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Once Human Hub', path: '/games/once-human' }
  ];

  const onceHumanFaqs = [
    {
      question: 'How much total Fragment XP is required to max a blueprint to 5-Star in Once Human?',
      answer: 'Upgrading a Legendary weapon blueprint from 1-Star to 5-Star requires exactly 29,600 total Fragment XP (1,600 XP for 2★, 4,000 XP for 3★, 8,000 XP for 4★, and 16,000 XP for 5★). Same-Name fragments award 2x double XP (160 XP per fragment).'
    },
    {
      question: 'What is the fastest way to farm Acid passively in Once Human?',
      answer: 'Build a territory base in a High-Pollution zone (such as Blackfell Oil Fields or 73 Source Extraction). Connect Water Pumps to pump Polluted Water, filter into Impure Acid via Osmosis Purifiers, and ferment into Pure Acid using Brewing Barrels with the Acid Brewery Master perk.'
    },
    {
      question: 'What are the best Memetic Specialization perks for making Energy Links?',
      answer: 'Combo Chipset (sells for 12,000 EL each to settlement vendors), Solar Drill (self-recharging infinite mining drill), and Sulfur Chemist (converts 5 Sulfur + 50 EL into 1 Pure Acid).'
    },
    {
      question: 'How do Prime War Silver Calamity Shields work?',
      answer: 'Prime War bosses spawn with an impenetrable Silver Calamity Shield that is immune to conventional firearms. Teams must deploy Gatling Turrets and fire Biomass Missiles or Red Plasma rounds to shatter the shield before small arms can deal damage.'
    },
    {
      question: 'Do Blueprint Star levels and Starchrom carry over after a season reset?',
      answer: 'Yes! All weapon/armor blueprints, blueprint star levels, Starchrom, and weapon mods are permanently preserved on your account across season wipes and scenario transfers.'
    }
  ];

  return (
    <>
      <SEOHead
        title="Once Human Calculators & Build Tools 2026 – Blueprints, Acid Farm & Cradle Guide"
        description="Comprehensive suite of 8 Once Human tools: Blueprint Star Upgrade Calculator, Tactical Mystical Crate Map, Base Acid Farm & Power Grid Calculator, Weapon Calibration Tool, Cradle Override Build Planner, Deviance Mood & Energy Optimizer, Memetic Specialization Planner, and Boss Loot Matrix."
        canonicalPath="/games/once-human"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <OnceHumanIcon className="w-7 h-7 text-[var(--primary-light)]" />
              </div>
              <div className="space-y-2 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Once Human Calculators & Survival Tools
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                  Complete verified suite of {onceHumanTools.length} professional Once Human tools: 1★ to 5★ Blueprint Star Upgrade & Fragment XP Calculator, Interactive Tactical Map & Mystical Crate Checklist, Base Power Grid & Automated Acid Farming Calculator, Weapon Calibration & Stat Modifier Tool, Season Cradle Override Build Planner, Deviance Mood & Energy Recovery Optimizer, Memetic Specialization & Re-roll Planner, and Monolith Boss & Prime War Loot Matrix.
                </p>
                <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {onceHumanTools.length} tools
                </p>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="flex flex-wrap gap-3 text-xs font-mono">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="w-2 h-2 rounded-full bg-[var(--primary-light)]" />
                <span className="text-[var(--text-soft)]">Max Blueprint XP:</span>
                <span className="text-[var(--primary-light)] font-bold">29,600 XP</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="w-2 h-2 rounded-full bg-[var(--primary-light)]" />
                <span className="text-[var(--text-soft)]">Same-Name Bonus:</span>
                <span className="text-[var(--primary-light)] font-bold">160 XP (2x)</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="w-2 h-2 rounded-full bg-[var(--primary-light)]" />
                <span className="text-[var(--text-soft)]">Active Cradle Nodes:</span>
                <span className="text-[var(--primary-light)] font-bold">8 Slots</span>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Once Human"
          paragraphs={[
            'Once Human challenges Metas across Nalcott Island to balance permanent Blueprint Star progression, automated Territory power grids, and seasonal Cradle Override combat synergies. Because upgrading a Legendary weapon blueprint from 1-Star to 5-Star requires exactly 29,600 Fragment XP across tiers (with Same-Name weapon fragments granting 160 XP at 2x conversion efficiency), players carefully budget scarce Starchrom and Wish Machine banner pulls across seasons knowing that unlocked Blueprint Stars, Starchrom reserves, and calibrated weapon Mods carry forward permanently across every scenario wipe and server transfer.',
            'Back at your Territory base, smart builders wire solar, hydraulic, or deviant generators to power automated Polluted Water pumps, Osmosis Purifiers, and Brewing Barrels for continuous Pure Acid production, while keeping combat and territory Deviants happy for fast Deviant Energy recovery. In challenging endgame raids and encounters, Metas align all eight active Cradle Override slots with calibrated Weapon Modifiers, target Memetic Specializations like Combo Chipset or Sulfur Chemist for steady Energy Links, clear Mystical Crate strongholds, and craft Biomass Missiles to shatter Prime War boss shields cleanly.',
          ]}
          guideItems={[
            {
              goal: 'Calculate exact Fragment XP, Same-Name 2x bonuses, and Starchrom needed for 5-Star Blueprints:',
              toolName: 'Blueprint Star Upgrade & Fragment XP Calculator',
              path: '/tools/once-human-blueprint-calculator',
            },
            {
              goal: 'Balance Territory generator wattage, Polluted Water pumps, and Purifiers for passive Pure Acid:',
              toolName: 'Base Power Grid & Acid Farming Calculator',
              path: '/tools/once-human-acid-farm-calculator',
            },
            {
              goal: 'Compare Rapid, Precision, Heavy, and Elemental Weapon Calibrations plus Secondary Attributes:',
              toolName: 'Weapon Calibration & Stat Modifier Tool',
              path: '/tools/once-human-weapon-calibration-tool',
            },
            {
              goal: 'Plan your 8 active Cradle Override slots to trigger Burn, Shrapnel, Power Surge, or Frost Vortex:',
              toolName: 'Cradle Override Build Planner',
              path: '/tools/once-human-cradle-override-planner',
            },
            {
              goal: 'Locate Mystical Crates and Gear Fragment chests across Nalcott Island settlement strongholds:',
              toolName: 'Interactive Tactical Map & Mystical Crate Checklist',
              path: '/tools/once-human-mystical-crate-map',
            },
            {
              goal: 'Evaluate Memetic Specialization perks, Deviant mood setups, and Prime War Boss loot drops:',
              toolName: 'Memetic Specialization & Re-roll Planner',
              path: '/tools/once-human-memetic-specialization-planner',
            },
          ]}
          onNavigate={onNavigate}
        />

        {/* Search & Category Filter Navigation */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[var(--muted)] pointer-events-none" />
              <input
                type="text"
                aria-label="Search Once Human tools"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools, mechanics, blueprints, or materials..."
                className="w-full pl-10 pr-4 py-2.5 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder-[var(--muted)] text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>

            <div className="text-xs text-[var(--muted)] font-mono self-end sm:self-center">
              Showing <span className="text-[var(--primary-light)] font-bold">{filteredTools.length}</span> of {onceHumanTools.length} Once Human tools
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 pt-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-[var(--primary)] text-white shadow-lg '
                    : 'bg-[rgba(12,18,46,0.8)] border border-[var(--border)] text-[var(--muted)] hover:text-white hover:border-[var(--primary)]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={onceHumanTools}
          onNavigate={onNavigate}
        />

        {/* Tools Grid */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 8 && <div className="col-span-full"><AdLayout.HubInFeed /></div>}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
                />
              </React.Fragment>
            ))}
          </div>

          {filteredTools.length === 0 && (
            <div className="text-center py-12 rounded-2xl bg-[rgba(12,18,46,0.4)] border border-[var(--border)] space-y-3">
              <div className="text-[var(--muted)] text-sm">No Once Human tools match your filter.</div>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="text-xs text-[var(--primary-light)] hover:text-[var(--primary-light)] font-semibold underline underline-offset-4"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Deep Dive & Mechanics Guide */}
        <div className="rounded-3xl bg-[rgba(12,18,46,0.8)] border border-[var(--border)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] text-[var(--primary-light)]">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Once Human Mechanics & Meta Guide (2026)
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Key progression mechanics, Starchrom priority, and territory automation best practices
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-4 rounded-2xl bg-[rgba(7,11,25,0.6)] border border-[var(--border)] space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--primary-light)] font-bold text-sm">
                <Coins className="w-4 h-4" />
                <span>Blueprint Star Upgrades</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                Upgrading blueprints from 1★ to 5★ requires 29,600 XP total. Prioritize using Same-Name fragments for their 2x double XP value (160 XP). Unlocked blueprints and stars never wipe during seasonal resets.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[rgba(7,11,25,0.6)] border border-[var(--border)] space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--primary-light)] font-bold text-sm">
                <Droplet className="w-4 h-4" />
                <span>Passive Acid Farming</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                Settle in High-Pollution areas (Blackfell border). Run 8–16 Water Pumps into Reverse Osmosis Purifiers (1 Polluted Water → 0.5 Impure Acid), and ferment into Pure Acid with Brewing Barrels. Sell surplus Acid on vending machines for millions of Energy Links.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[rgba(7,11,25,0.6)] border border-[var(--border)] space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--accent)] font-bold text-sm">
                <Zap className="w-4 h-4" />
                <span>Cradle Synergy & Prime Wars</span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                Match your 8 Cradle Overrides to your weapon Key Word (e.g., Transient Impact for Power Surge, Shrapnel Souvenir for AWM). For Prime Wars, bring Biomass Missiles to break the boss Silver Calamity Shield before firing conventional rounds.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Accordion Section */}
        <div className="rounded-3xl bg-[rgba(12,18,46,0.6)] border border-[var(--border)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] text-[var(--primary-light)]">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Frequently Asked Questions
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Verified answers to the most common Once Human questions
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {onceHumanFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-[var(--border)] bg-[rgba(7,11,25,0.4)] overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-[rgba(12,18,46,0.5)] transition-colors"
                  >
                    <span className="text-sm font-semibold text-white pr-4">
                      {faq.question}
                    </span>
                    <span className="p-1 rounded-lg bg-[var(--surface-raised)] text-[var(--muted)] shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-[var(--text-soft)] leading-relaxed border-t border-[var(--border)]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
