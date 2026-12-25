/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { TOOLS } from '../data/gamesAndTools';
import { getGameIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface GtaOnlineHubPageProps {
  onNavigate: (path: string) => void;
}

export default function GtaOnlineHubPage({ onNavigate }: GtaOnlineHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const gtaTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'gtaonline');
  }, []);

  const filteredTools = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return gtaTools;
    return gtaTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [gtaTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'GTA Online', path: '/games/gta-online' }
  ];

  const faqs = [
    {
      q: 'How is Tony\'s cut calculated on Nightclub Warehouse sales in GTA Online?',
      a: 'Tony takes 10% of the gross Nightclub Warehouse sale value, capped at $100,000 maximum. Any gross sale above $1,000,000 pays exactly $100,000 to Tony.'
    },
    {
      q: 'What are the top 5 Nightclub technicians to assign with the Equipment Upgrade?',
      a: 'Assigning technicians to South American Imports (MC Cocaine Lockup), Pharmaceutical Research (MC Meth Lab), Cash Creation (MC Counterfeit Cash Factory), Cargo and Shipments (CEO Special Cargo / Hangar), and Sporting Goods (Bunker) yields $50,496 of stock per active hour.'
    },
    {
      q: 'How much does a full 160-unit Acid Lab batch earn with the Equipment Upgrade and named product?',
      a: 'With the $250,000 Equipment Upgrade and named product ($2,199/unit), 160 units sell for $351,840 gross. Buying 160 supply units at $600 each ($96,000) yields $255,840 net profit over 240 minutes ($63,960/hour).'
    }
  ];

  return (
    <div className="space-y-8 font-sans text-[var(--text)]">
      <SEOHead
        title="GTA Online Calculators & Tools – Nightclub, Acid Lab, Bunker, MC, Cargo & Heists"
        description="Verified Title Update 1.73 GTA Online calculators and utilities: Nightclub Warehouse, Acid Lab, Cayo Perico, Heist Splits, Business ROI, Cooldown Planner, Bunker, MC Businesses, Special Cargo, Hangar Air Freight, and Vehicle Cargo."
        canonicalPath="/games/gta-online"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Dynamic Game Codes Banner */}
      <HubCodesBanner hubPath="/games/gta-online" onNavigate={onNavigate} />

      {/* Breadcrumb & Hero Header */}
      <div>
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
              {getGameIcon('gtaonline', 'w-7 h-7')}
            </div>
            <div className="space-y-2 min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                GTA Online Calculators &amp; Tools
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                Calculate Nightclub Warehouse, Acid Lab, Cayo Perico, Heist splits, Business ROI, Cooldowns, Bunker, MC Businesses, Special Cargo, Hangar Air Freight, and Vehicle Cargo payouts using standard Title Update 1.73 base values.
              </p>
              <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                {gtaTools.length} tools · Title Update 1.73
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="GTA Online"
        paragraphs={[
          "GTA Online's criminal enterprise economy rewards comparing net hourly profit, supply fees, cooldown timers, and business payback periods rather than chasing flashy gross payouts. Under Title Update 1.73 base rates, players choosing where to invest first weigh passive earners like the Nightclub Warehouse—assigning the optimal five technicians while factoring Tony Prince's 10% cut (capped at $100,000)—against active solo staples like the Acid Lab's $351,840 named-product batch ($255,840 net after bought supplies), Bunker stock runs, and Motorcycle Club lockups.",
          'For active cargo and heist grinding, exact timing and storage brackets decide real GTA$ per hour. Players running CEO Special Cargo track exact 1-to-111 crate sale tiers and warehouse raids, Hangar smugglers stack matching Air Freight cargo bonuses up to 50 crates, and Import/Export drivers keep Top Range Vehicle Cargo high-end sources flowing smoothly. When launching the Cayo Perico Heist or four-player finales, organizers calculate Primary Target plus secondary loot values, Pavel or Lester cuts, solo versus duo cooldown timers (144 minutes vs. 48 minutes), and crew percentage splits before hitting ready.',
        ]}
        guideItems={[
          {
            goal: "Calculate hourly passive accruals, best 5 technicians, and net profit after Tony's cut:",
            toolName: 'GTA Online Nightclub Profit Calculator',
            path: '/tools/gta-online-nightclub-profit-calculator',
          },
          {
            goal: 'Model 160-unit Acid Lab profit with the Equipment Upgrade and named product bonus:',
            toolName: 'GTA Online Acid Lab Profit Calculator',
            path: '/tools/gta-online-acid-lab-profit-calculator',
          },
          {
            goal: 'Estimate Cayo Perico solo or squad payouts after fencing fees and Hard Mode:',
            toolName: 'GTA Online Cayo Perico Payout Calculator',
            path: '/tools/gta-online-cayo-perico-payout-calculator',
          },
          {
            goal: 'Compare startup costs, payback hours, and ROI across GTA Online businesses:',
            toolName: 'GTA Online Business ROI / Payback Calculator',
            path: '/tools/gta-online-business-roi-calculator',
          },
          {
            goal: 'Sync Cayo Perico (144m vs 48m), Nightclub, and heist cooldown schedules:',
            toolName: 'GTA Online Cooldown Planner',
            path: '/tools/gta-online-cooldown-planner',
          },
          {
            goal: 'Split finale percentages fairly across 2 to 4 crew members with exact net payouts:',
            toolName: 'GTA Online Heist Split Calculator',
            path: '/tools/gta-online-heist-split-calculator',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={gtaTools}
        onNavigate={onNavigate}
      />

      {/* Search & Tool Directory */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search GTA Online tools"
            placeholder="Search GTA Online tools (Nightclub, Bunker, MC, Special Cargo, Hangar, Vehicle Cargo, Cayo Perico...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-3 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
          />
        </div>

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 3 && (
                  <div className="col-span-full">
                    <AdLayout.HubInFeed />
                  </div>
                )}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate('/tools/' + slug)}
                />
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-[var(--muted)] bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-xl">
            No GTA Online tools found matching your query.
          </div>
        )}
      </div>

      {/* Verified Strategy FAQ */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
          <h2 className="text-lg font-bold text-white">GTA Online Business FAQs (Title Update 1.73)</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border border-[var(--border)] rounded-xl overflow-hidden bg-[rgba(7,11,25,0.6)]">
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--text)] hover:text-white cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaqIndex === idx ? (
                  <ChevronUp className="w-4 h-4 text-[var(--primary-light)]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--muted)]" />
                )}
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
