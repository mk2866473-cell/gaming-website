/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Sparkles, Search, Sliders, ArrowRight, Star, ShieldCheck, Zap, 
  Coins, Layers, TrendingUp, Trophy, Diamond, HelpCircle, ChevronDown, 
  ChevronUp, Lightbulb, Binary, Compass, ArrowRightLeft, ShieldAlert
} from 'lucide-react';
import { TOOLS, ToolItem } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import { getGameIcon } from '../components/GameIcons';

interface Ps99HubPageProps {
  onNavigate: (path: string) => void;
}

export default function Ps99HubPage({ onNavigate }: Ps99HubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const ps99Tools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'ps99');
  }, []);

  const categories = [
    { id: 'all', name: 'All PS99 Tools (9)' },
    { id: 'trading', name: 'Trading & Values (WFL, RAP Alerts)' },
    { id: 'farming', name: 'Farming & Economy (Daycare, Diamonds, Golden/Rainbow Crafting)' },
    { id: 'progression', name: 'Progression & Clan (Mastery, Egg Hatching, Clan Battle)' }
  ];

  const filteredTools = useMemo(() => {
    return ps99Tools.filter(tool => {
      const matchQuery =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchCategory = true;
      if (selectedCategory === 'trading') {
        matchCategory = ['ps99-trade-calculator', 'ps99-rap-tracker'].includes(tool.id);
      } else if (selectedCategory === 'farming') {
        matchCategory = ['ps99-exclusive-daycare-calculator', 'ps99-diamond-grind-optimizer', 'ps99-enchant-builder', 'ps99-golden-rainbow-calculator'].includes(tool.id);
      } else if (selectedCategory === 'progression') {
        matchCategory = ['ps99-egg-hatching-calculator', 'ps99-mastery-calculator', 'ps99-clan-battle-calculator'].includes(tool.id);
      }

      return matchQuery && matchCategory;
    });
  }, [ps99Tools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Pet Simulator 99 Hub', path: '/games/ps99' }
  ];

  const ps99Faqs = [
    {
      question: 'What does WFL stand for in Pet Simulator 99?',
      answer: 'WFL stands for Win, Fair, or Lose. It is the community trading standard used to evaluate whether an exchange favors the player (+10% or more value = WIN), is balanced within market variance (±10% = FAIR), or results in a deficit (≤ -10% = LOSE).'
    },
    {
      question: 'Why is True Market Value different from booth RAP in PS99?',
      answer: 'RAP (Recent Average Price) can be artificially manipulated by bad actors who sell obscure items to alt accounts at astronomical prices in trading booths. True Market Value reflects genuine trading floor liquidity, actual buyer demand, and verified community values.'
    },
    {
      question: 'How do Golden, Rainbow, and Shiny variants affect pet values?',
      answer: 'Golden variants typically multiply base value by 1.25× (+25%), Rainbow variants multiply by 1.75× (+75%), Shiny variants multiply by 1.60× (+60%), and ultra-rare Shiny Rainbow variants yield a massive 2.80× (+180%) multiplier.'
    },
    {
      question: 'What is the baseline trading currency in Pet Simulator 99?',
      answer: 'Diamonds (Gems) are the primary currency, while the Huge Happy Rock and Huge Hell Rock serve as the baseline unit of account for trading high-tier Huges, Titanics, and top enchants.'
    },
    {
      question: 'Which enchants are essential for passive diamond farming?',
      answer: 'Chest Mimic combined with Super Magnet and Diamond Gift Hunter provides the highest sustainable diamond and gift bag farming rate in the final zone.'
    }
  ];

  const relatedRobloxTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'roblox' || t.tags.includes('roblox')).slice(0, 3);
  }, []);

  return (
    <>
      <SEOHead
        title="Pet Simulator 99 Calculators & Tools – WFL, RAP Tracker & Values 2026"
        description="Comprehensive suite of 9 Pet Simulator 99 calculators: WFL Trade Calculator, Golden & Rainbow Upgrade Calculator, Exclusive Daycare Earnings, Enchant Builder & Diminishing Returns, Egg Hatching Odds, Mastery Planner, RAP Price Alerts, Clan Battles, and Diamond Grind Optimizer."
        canonicalPath="/games/ps99"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop currentPath="/games/ps99" />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                {getGameIcon('ps99', 'w-7 h-7')}
              </div>
              <div className="space-y-2 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Pet Simulator 99 Calculators & Utilities
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                  Complete suite of 8 professional Pet Simulator 99 tools: WFL trade evaluator, exclusive daycare passive diamonds, enchant diminishing returns, egg hatching odds, mastery progression, live RAP scam radar, clan battle point goals, and diamond farming optimizer.
                </p>
                <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {ps99Tools.length} tools
                </p>
              </div>
            </div>

            {/* Quick Search */}
            <div className="max-w-lg">
              <div className="flex items-center gap-2 px-3.5 py-2.5 bg-[var(--bg)] border border-[var(--border)] rounded-[12px] focus-within:border-[var(--primary)] transition-colors">
                <Search className="w-4 h-4 text-[var(--primary-light)] flex-shrink-0" />
                <input
                  type="text"
                  aria-label="Search Pet Simulator 99 tools"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search WFL, daycare, enchants, egg odds, mastery, RAP, clan..."
                  className="w-full bg-transparent text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-[var(--text-soft)] hover:text-[var(--text)]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Pet Simulator 99"
          paragraphs={[
            'Pet Simulator 99 (PS99) centers on Trading Plaza valuation discipline, AFK diamond farming efficiency, and variant value multiplier math across Huge, Titanic, and Exclusive pets. Because malicious booth sellers routinely inflate Recent Average Price (RAP) via staged alt-account transactions, smart traders cross-verify Win/Fair/Lose (WFL) deal spreads using real market liquidity and community demand ratings rather than raw RAP alone. Crafters and collectors also calculate Golden (1.25×), Rainbow (1.75×), Shiny (1.60×), and Shiny Rainbow (2.80×) value multipliers when fusing stacks or pricing rare Huges.',
            'In the highest grinding areas, AFK farmers balance Enchant loadouts carefully because equipping multiple copies of identical books triggers sharp diminishing returns—weighing Chest Mimic, Super Magnet, Diamond Gift Hunter, Lucky Eggs, and Treasure Hunter slots to maximize hourly Gems and item drops. Players also forecast passive Diamond income from Exclusive Daycare slots, compute Mastery XP costs to unlock Level 99 Breakables or Pets perks, estimate Clan Battle point contributions, and calculate true odds of hatching Huge or Shiny pets across large egg batches with active Luck boosts.',
          ]}
          guideItems={[
            {
              goal: 'Verify Win/Fair/Lose trade margins before accepting Huge, Titanic, or Enchant swaps:',
              toolName: 'PS99 Trade Value & WFL Calculator',
              path: '/tools/ps99-trade-calculator',
            },
            {
              goal: 'Compare Golden, Rainbow, Shiny, and Shiny Rainbow crafting costs against market value:',
              toolName: 'Pet Simulator 99 Golden & Rainbow Upgrade Calculator',
              path: '/tools/ps99-golden-rainbow-calculator',
            },
            {
              goal: 'Optimize your Enchant loadout slots while accounting for diminishing stacking returns:',
              toolName: 'Enchant Builder & Diminishing Returns Tool',
              path: '/tools/ps99-enchant-builder',
            },
            {
              goal: 'Calculate hourly and daily passive Diamond payouts from your Exclusive Daycare pets:',
              toolName: 'Exclusive Daycare Earnings Calculator',
              path: '/tools/ps99-exclusive-daycare-calculator',
            },
            {
              goal: 'Estimate Huge and Shiny egg hatching probabilities across egg counts and Luck boosts:',
              toolName: 'Egg Hatching Odds & Shiny Probability Calculator',
              path: '/tools/ps99-egg-hatching-calculator',
            },
            {
              goal: 'Plan Potion, Fruit, and Enchant combinations to maximize AFK Diamond farming rates:',
              toolName: 'Diamond/Gem Grind Optimizer',
              path: '/tools/ps99-diamond-grind-optimizer',
            },
          ]}
          onNavigate={onNavigate}
        />

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[rgba(139,92,246,0.2)] text-[var(--primary-light)] border border-[rgba(139,92,246,0.6)] shadow-lg font-bold'
                  : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:border-[var(--primary)] hover:text-white'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={ps99Tools}
          onNavigate={onNavigate}
        />

        {/* Pet Simulator 99 Tools Grid */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-stretch gap-3">
              <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
                <span>Available Pet Simulator 99 Tools ({filteredTools.length})</span>
              </h2>
            </div>
            <span className="text-xs font-mono text-[var(--muted)]">
              100% Client-Side Engine
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 7 && <AdLayout.HubInFeed />}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
                />
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Key Mechanics & Trading Highlights Section */}
        <section className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
            <ShieldCheck className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Pet Simulator 99 Market & Farming Rules
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[var(--text-soft)]">
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--primary-light)] font-bold text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>RAP Scam Defense</span>
              </div>
              <p className="text-[var(--muted)] leading-relaxed">
                Recent Average Price (RAP) can be artificially inflated when scammers buy their own items in booths for billions. Always cross-reference demand ratings (1-10) before trading high-RAP exclusives.
              </p>
            </div>

            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--primary-light)] font-bold text-sm">
                <Star className="w-4 h-4" />
                <span>Variant Multipliers</span>
              </div>
              <p className="text-[var(--muted)] leading-relaxed">
                Golden adds +25% (1.25x), Rainbow adds +75% (1.75x), Shiny adds +60% (1.6x), and Shiny Rainbow adds a massive +180% (2.8x) value and breakable damage bonus.
              </p>
            </div>

            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--primary-light)] font-bold text-sm">
                <Coins className="w-4 h-4" />
                <span>Passive Daycare Revenue</span>
              </div>
              <p className="text-[var(--muted)] leading-relaxed">
                Exclusive Daycare slots hold Huge and Titanic pets safely without loss risk, providing predictable daily diamond yields that pay off slot unlock costs within ~12 days.
              </p>
            </div>
          </div>
        </section>



        {/* Frequently Asked Questions */}
        <section className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Frequently Asked Questions ({ps99Faqs.length})
              </h2>
            </div>
            <span className="text-[11px] font-mono text-[var(--primary-light)] bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.2)] px-2 py-0.5 rounded">
              Updated 2026
            </span>
          </div>

          <div className="space-y-3">
            {ps99Faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-semibold text-[var(--text)] hover:text-white"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-[var(--primary-light)]" /> : <ChevronDown className="w-4 h-4 text-[var(--muted)]" />}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-[var(--muted)] leading-relaxed border-t border-[var(--border)]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />

        {/* Related Roblox Tools */}
        {relatedRobloxTools.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-[var(--border)]">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-[var(--primary-light)]" />
              Related Roblox Economy & Trading Utilities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedRobloxTools.map(relTool => (
                <ToolCard
                  key={relTool.id}
                  tool={relTool}
                  onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
