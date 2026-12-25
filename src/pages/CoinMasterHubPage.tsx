/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Search, ShieldCheck, Zap, Layers, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { COIN_MASTER_TOOLS } from '../data/coinMasterData';
import { CmIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface CoinMasterHubPageProps {
  onNavigate: (path: string) => void;
}

export default function CoinMasterHubPage({ onNavigate }: CoinMasterHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const filteredTools = useMemo(() => {
    return COIN_MASTER_TOOLS.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    });
  }, [searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Coin Master', path: '/games/coin-master' }
  ];

  const faqs = [
    {
      q: 'How are Coin Master village construction costs calculated?',
      a: 'Village upgrade costs follow exponential tier scaling with a base village cost curve multiplied by 5 buildings per village and 5 star upgrades per building, adjusting for 20% Village Master discount events.'
    },
    {
      q: 'Where do official Coin Master free spin links come from?',
      a: 'Moon Active posts official daily reward links directly across Coin Master social channels (Facebook, Instagram, and X), typically offering 25–50 spins and expiring within 48–72 hours. Our Free Spins Guide links directly to those official sources.'
    },
    {
      q: 'Which pet should be fed during high spin multiplier events?',
      a: 'Foxy is always prioritized during Raid events to guarantee digging up the 4th chest with up to 108% bonus coins. Tiger should be active during Attack Madness events for maximum shield-piercing payouts.'
    }
  ];

  return (
    <div className="space-y-8 font-sans text-[var(--text)]">
      <SEOHead
        title="Coin Master Tools Hub 2026 – Village Cost Calculator, Spins & Card Tracker"
        description="Suite of 5 verified Coin Master interactive tools: Village Cost Calculator, Verified Free Spin Links, Card Set Tracker, Event Timer Planner, and Companion Pet Timer."
        canonicalPath="/games/coin-master"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Dynamic Game Codes Banner */}
      <HubCodesBanner hubPath="/games/coin-master" onNavigate={onNavigate} />

      {/* Unified Hub Header */}
      <div className="space-y-4">
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 flex items-start gap-4">
          <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
            <CmIcon className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
              Coin Master Toolkit & Strategy Hub
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed">
              Maximize village construction efficiency, claim daily verified spin links, complete high-yield card sets, and optimize pet timers for legendary raids.
            </p>
            <div className="text-xs font-mono text-[var(--muted)] tabular-nums">
              {COIN_MASTER_TOOLS.length} tools
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Coin Master"
        paragraphs={[
          'Coin Master progression hinges on timing Village builds, Pet feeds, and stacked Coin savings around rotating multiplier events rather than spending coins immediately after every spin session. Because building costs scale exponentially across 5 buildings and 5 star tiers per village—while leaving unbuilt coins exposed risks massive Foxy-boosted Raids—savvy players hoard coins safely until a 20% Village Master discount drops, completing entire villages in one burst and banking daily Moon Active free spin links (worth 25 to 50 spins before 48-hour expiry) toward Attack Madness or Raid Madness milestones.',
          'Pet selection and card album chasing matter just as much at higher villages. Activating Foxy during high-bet Raid streaks unlocks the 4th dig spot for up to 108% bonus payout, whereas swapping to Tiger maximizes shield-piercing Attack loot and Rhino blocks incoming village hits. Meanwhile, checking Rare Gold and Viking chest card odds lets players target missing Boom Village or Candy Land album stickers during Set Blast and Golden Card Trade windows instead of burning billions of coins blindly.',
        ]}
        guideItems={[
          {
            goal: 'Calculate exact 5-building village completion costs with 20% Village Master discounts:',
            toolName: 'Village Cost Calculator',
            path: '/tools/cm-village-calculator',
          },
          {
            goal: 'Claim verified daily Moon Active social free spin links and track rewards before expiry:',
            toolName: 'Free Spin Links & Daily Rewards',
            path: '/tools/cm-free-spin-links',
          },
          {
            goal: 'Track missing album sets, rare Gold card drops, and optimal chest tiers:',
            toolName: 'Card Set Tracker & Missing Cards',
            path: '/tools/cm-card-tracker',
          },
          {
            goal: 'Synchronize Raid Madness, Attack Madness, Set Blast, and Village Master event schedules:',
            toolName: 'Event Timer & Strategy Planner',
            path: '/tools/cm-event-planner',
          },
          {
            goal: 'Manage 4-hour Foxy, Tiger, and Rhino feeding windows plus Pet XP food reserves:',
            toolName: 'Pet Food Timer & Cooldown Tracker',
            path: '/tools/cm-pet-timer',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={COIN_MASTER_TOOLS}
        onNavigate={onNavigate}
      />

      {/* Search & Tool Directory */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search Coin Master tools"
            placeholder="Search Coin Master village costs, card tracker, pet timer, spin links..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[rgba(12,18,46,0.8)] border border-[var(--border)] rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
          />
        </div>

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
      </div>

      {/* Verified Strategy FAQ */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
          <h2 className="text-lg font-bold text-white">Coin Master Tactical FAQs</h2>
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
