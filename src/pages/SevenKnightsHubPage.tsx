/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, ShieldCheck, Swords, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { TOOLS } from '../data/gamesAndTools';
import { SkIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface SevenKnightsHubPageProps {
  onNavigate: (path: string) => void;
}

export default function SevenKnightsHubPage({ onNavigate }: SevenKnightsHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const skTools = useMemo(() => {
    return TOOLS.filter(
      (t) => t.gameId === 'sk' || t.tags.includes('seven knights rebirth')
    );
  }, []);

  const filteredTools = useMemo(() => {
    return skTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    });
  }, [skTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Seven Knights Re:BIRTH', path: '/games/seven-knights-rebirth' }
  ];

  const faqs = [
    {
      q: 'How does the Seven Knights Re:BIRTH damage formula work?',
      a: 'Damage is calculated from Total Attack multiplied by Skill Damage %, modified by Critical Damage and Damage Amplification buffs, and divided by the target Armor rating reduction formula with defense penetration accounted for.'
    },
    {
      q: 'How does the 5v5 team builder position formation buffs?',
      a: 'Formations like Back 1 / Front 4 (Sniper Formation) provide +100% Backline Attack power, while Balance 2 / 3 divides offensive and defensive mitigation across DPS carries and frontline guardians like Rudy.'
    },
    {
      q: 'What is the hard pity threshold on Seven Knights Re:BIRTH banners?',
      a: 'Standard rate-up banners feature an 80-summon guarantee where players obtain the featured hero guaranteed if not pulled naturally through the 0.8% base rate.'
    }
  ];

  return (
    <div className="space-y-8 font-sans text-[var(--text)]">
      <SEOHead
        title="Seven Knights Re:BIRTH Tools Hub 2026 – Damage Calc, Team Builder & Gacha Planner"
        description="Suite of 6 Seven Knights Re:BIRTH interactive tactical tools: Damage Calculator, Gear Sell/Keep Valuator, 5v5 Team Builder, Ruby Income Planner, Shop Bundle Optimizer, and Gacha Pity Simulator."
        canonicalPath="/games/seven-knights-rebirth"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Dynamic Game Codes Banner */}
      <HubCodesBanner hubPath="/games/seven-knights-rebirth" onNavigate={onNavigate} />

      {/* Unified Hub Header */}
      <div className="space-y-4">
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 flex items-start gap-4">
          <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
            <SkIcon className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
              Seven Knights Re:BIRTH Tactical Suite
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed">
              Optimize skill damage, draft top-tier 5v5 arena formations, evaluate mythical gear rolls, manage ruby pity budgets, and analyze shop bundle value.
            </p>
            <div className="text-xs font-mono text-[var(--muted)] tabular-nums">
              {skTools.length} tools
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Seven Knights Re:BIRTH"
        paragraphs={[
          'Seven Knights Re:BIRTH tests strategists across tactical 5v5 Arena formation bonuses, raid boss damage optimization, and disciplined Ruby summon budgeting. Because choosing a Back 1 / Front 4 Sniper Formation (+100% Backline Attack) versus a Balanced 2 / 3 defensive setup directly changes both survivability around frontline guardians like Rudy and burst damage windows for backline DPS carries, commanders verify Total Attack, Skill Damage %, Critical Damage, and defense-shredding armor penetration math before committing enhancement stones or skill powerups ahead of competitive Guild Raid and Arena PvP climbs.',
          'Gear valuation and Ruby economy planning carry just as much weight for steady long-term account progress. Veterans evaluate mythical weapon and armor substat rolls—deciding rapidly whether to upgrade, salvage, or sell new drops—while calculating daily Ruby farming income from Adventure fodder leveling, Infinite Tower floor clears, and mission rewards against Shop bundle efficiency and the 80-summon featured banner pity guarantee (0.8% base pull rate). Together, these six Seven Knights Re:BIRTH calculators keep gear inventory lean, Ruby spending optimal, and Arena squads battle-ready.',
        ]}
        guideItems={[
          {
            goal: 'Model Total Attack, Crit Damage, Skill %, and defense penetration against raid bosses:',
            toolName: 'Seven Knights Re:BIRTH Damage Output Calculator',
            path: '/tools/sk-damage-calc',
          },
          {
            goal: 'Score equipment substats and set bonuses to decide whether drops are keepers or fodder:',
            toolName: 'Seven Knights Re:BIRTH Gear Sell/Keep Valuation Tool',
            path: '/tools/sk-gear-manager',
          },
          {
            goal: 'Configure Back 1 / Front 4 Sniper or Balanced 2 / 3 formations and 5v5 Arena synergies:',
            toolName: 'Seven Knights Re:BIRTH 5v5 Team Builder',
            path: '/tools/sk-team-builder',
          },
          {
            goal: 'Track daily fodder Ruby farming income and balance shop spending against summon savings:',
            toolName: 'Seven Knights Re:BIRTH Ruby Efficiency Calculator',
            path: '/tools/sk-ruby-calc',
          },
          {
            goal: 'Compare Ruby packs, starter bundles, and growth chests by true value efficiency:',
            toolName: 'Seven Knights Re:BIRTH Shop Value Optimizer',
            path: '/tools/sk-shop-optimizer',
          },
          {
            goal: 'Plan Ruby summon budgets and pull probabilities up to the 80-summon banner guarantee:',
            toolName: 'Seven Knights Re:BIRTH Gacha Summon Planner',
            path: '/tools/sk-gacha-planner',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={skTools}
        onNavigate={onNavigate}
      />

      {/* Search & Tool Directory */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search Seven Knights Re:BIRTH tools"
            placeholder="Search Seven Knights damage calculator, team builder, gear manager, ruby planner..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[rgba(12,18,46,0.8)] border border-[var(--border)] rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
          />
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
          <div className="text-center py-12 text-[var(--muted)] bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-xl">
            No Seven Knights tools found matching your query.
          </div>
        )}
      </div>

      {/* Verified Strategy FAQ */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
          <h2 className="text-lg font-bold text-white">Seven Knights Re:BIRTH Strategy FAQs</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border border-[var(--border)] rounded-xl overflow-hidden bg-[rgba(7,11,25,0.6)]">
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--text)] hover:text-white cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaqIndex === idx ? <ChevronUp className="w-4 h-4 text-[var(--primary-light)]" /> : <ChevronDown className="w-4 h-4 text-[var(--muted)]" />}
              </button>
              {openFaqIndex === idx && (
                <div className="px-4 pb-4 text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--border)] pt-3">
                  {faq.a}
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
