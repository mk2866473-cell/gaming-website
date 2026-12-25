/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Zap, Search, Award, ShieldCheck, Layers, TrendingUp, 
  Trophy, HelpCircle, ChevronDown, ChevronUp, Lightbulb, 
  Binary, Compass, Crosshair, Sparkles, Target, Coins, 
  Users, ArrowRight, CheckCircle2, Shield
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { WuwaIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface WutheringWavesHubPageProps {
  onNavigate: (path: string) => void;
}

export default function WutheringWavesHubPage({ onNavigate }: WutheringWavesHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const wuwaTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'wuwa');
  }, []);

  const categories = [
    { id: 'all', name: `All Wuthering Waves Tools (${wuwaTools.length || 7})` },
    { id: 'calculators', name: 'Calculators (Damage Calculator)' },
    { id: 'echoes', name: 'Echoes & Sonata (Tuning Evaluator, Team Synergy)' },
    { id: 'gacha', name: 'Gacha & Convene (80 Pity Planner, S0-S6 Dupes)' },
    { id: 'progression', name: 'Progression & Economy (Ascension Mats, Shell Credits)' },
  ];

  const filteredTools = useMemo(() => {
    return wuwaTools.filter(tool => {
      const matchQuery =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchCategory = true;
      if (selectedCategory === 'calculators') {
        matchCategory = tool.categoryId === 'calculators';
      } else if (selectedCategory === 'echoes') {
        matchCategory = ['wuwa-echo-tuning-evaluator', 'wuwa-sonata-synergy-builder'].includes(tool.id);
      } else if (selectedCategory === 'gacha') {
        matchCategory = ['wuwa-pity-pull-planner', 'wuwa-resonance-chain-calculator', 'wuwa-convene-simulator'].includes(tool.id);
      } else if (selectedCategory === 'progression') {
        matchCategory = ['wuwa-ascension-material-calculator', 'wuwa-shell-credit-optimizer'].includes(tool.id);
      }

      return matchQuery && matchCategory;
    });
  }, [wuwaTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Wuthering Waves Hub', path: '/games/wuthering-waves' }
  ];

  const wuwaFaqs = [
    {
      question: 'What is the optimal 5-piece Echo Cost distribution in Wuthering Waves?',
      answer: 'The universal endgame standard is the 4-3-3-1-1 setup (totaling 12 Echo Cost). This provides one 4-Cost Overlord Echo (Crit Rate or Crit DMG main stat), two 3-Cost Elite Echoes (Elemental DMG Bonus main stats), and two 1-Cost Common Echoes (ATK% main stats), activating your 5-piece Sonata effect.'
    },
    {
      question: 'Is the Weapon Event Convene really 100% guaranteed in Wuthering Waves?',
      answer: 'Yes! Unlike other gacha games, Wuthering Waves has NO 50/50 mechanic on the weapon banner. When you reach 80 hard pity on the Weapon Event Convene, you are 100% guaranteed to receive the featured 5-star signature weapon.'
    },
    {
      question: 'How do Outro Deepen buffs interact with standard elemental damage bonuses?',
      answer: 'Outro Skill Deepen buffs (such as Mortefi\'s +38% Heavy Attack Deepen or Sanhua\'s +38% Basic Attack Deepen) are separate multiplicative damage layers. Unlike additive ATK% or Elemental DMG% bonuses, Deepen multiplies your final damage output directly, making it the most potent amplifier in the game.'
    },
    {
      question: 'Why do theorycrafters recommend the "Level 80 / Forte 8" stopping point?',
      answer: 'Ascending from Level 80 to 90 and leveling Forte skills from 8 to 10 consumes over 52% of an entire character\'s Shell Credit and Waveplate budget, but provides only an 8% to 11% DPS increase. Stopping sub-DPS and support resonators at 80/80 with Forte Lv8 saves over 2.6M credits and 1,800 Waveplates per character.'
    },
    {
      question: 'Can you purchase 5-Star duplicate sequence wavebands without pulling from the gacha?',
      answer: 'Yes. The Afterglow Coral shop allows players to purchase up to 2 duplicate Sequence Wavebands per featured banner for 270 Afterglow Corals each, allowing you to secure vital early spikes like Jinhsi S1 or Changli S2 using currency saved from duplicate 4-star and 5-star pulls.'
    }
  ];

  return (
    <>
      <SEOHead
        title="Wuthering Waves Calculators & Build Tools 2026 – Echo Tuning, Pity & Sonata Guide"
        description="Comprehensive suite of 6 Wuthering Waves tools: Echo Tuning Sub-Stat Evaluator with God-Roll scores, 80 Hard Pity & Astrite Farming Planner, Resonance Chain S0-S6 DPS multipliers, Resonator Ascension & Forte Material Calculator, Shell Credit Spend Optimizer, and Team Rotation & Sonata Effect Synergy Builder."
        canonicalPath="/games/wuthering-waves"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/wuthering-waves" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <WuwaIcon className="w-7 h-7 text-[var(--primary-light)]" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Wuthering Waves Calculators & Build Tools
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Master the SOL3 v2.0 meta. Evaluate 5-substat Echo rolls, plan Astrite for 100% guaranteed weapon pulls, calculate S0–S6 duplicate damage spikes, estimate Waveplate ascension timelines, and build optimal Concerto rotations.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {wuwaTools.length} tools
                  </p>
                </div>
              </div>

              {/* Quick Metrics Card */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Weapon Banner</span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono">100% Pity</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">Zero 50/50 Loss</span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Echo Setup</span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono">4-3-3-1-1</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">5-Pc Sonata</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Wuthering Waves"
          paragraphs={[
            'Wuthering Waves challenges Rovers to optimize fast Concerto team rotations, five-substat Echo tuning rolls, and tightly budgeted Astrite Convene pulls across Tower of Adversity and Whimpering Wastes resets. Because endgame builds standardize around a 12-Cost 4-3-3-1-1 Echo setup (pairing one 4-Cost Overlord Crit piece with two 3-Cost Elemental DMG Echoes and two 1-Cost ATK% pieces) to unlock full 5-piece Sonata Effects, players carefully score Crit Rate, Crit DMG, Energy Regen, and Skill Bonus substats before spending scarce Sealed Tubes and Advanced Tuners on uncertain Echoes.',
            'On the Convene side, Wuthering Waves stands out with a 100% guaranteed Weapon Event banner at 80 hard pity with zero 50/50 loss, plus up to two Afterglow Coral Sequence Waveband purchases (270 Corals each) in the exchange store. Players calculate exact Astrite incomes toward S0R1 or S2 DPS breakpoints, weigh Outro Deepen multiplicative buffs across three-character teams, and stop support Resonators at Level 80 with Forte Level 8 to conserve millions of Shell Credits and thousands of daily Waveplates for main carries across patches.',
          ]}
          guideItems={[
            {
              goal: 'Score Echo substat rolls and track God-Roll Crit Value efficiency before tuning:',
              toolName: 'Echo Tuning Sub-Stat Evaluator',
              path: '/tools/wuwa-echo-tuning-evaluator',
            },
            {
              goal: 'Plan Astrite savings, 80-pull weapon guarantees, and featured Resonator Convene pity:',
              toolName: 'Pity Pull & Astrite Farming Planner',
              path: '/tools/wuwa-pity-pull-planner',
            },
            {
              goal: 'Calculate S0 through S6 Sequence Waveband damage spikes and Afterglow Coral value:',
              toolName: 'Resonance Chain (Dupe) Damage Multiplier',
              path: '/tools/wuwa-resonance-chain-calculator',
            },
            {
              goal: 'Compare full Resonator skill, Liberation, and Outro Deepen damage across team rotations:',
              toolName: 'Wuthering Waves Damage Calculator',
              path: '/tools/wuwa-damage-calculator',
            },
            {
              goal: 'Budget Shell Credits, Forgery Domains, and Waveplates up to Level 80 or Level 90:',
              toolName: 'Character Ascension Material Calculator',
              path: '/tools/wuwa-ascension-material-calculator',
            },
            {
              goal: 'Build three-Resonator Concerto rotations and activate synergistic 5-piece Sonata Effects:',
              toolName: 'Team Rotation & Sonata Effect Synergy Builder',
              path: '/tools/wuwa-sonata-synergy-builder',
            },
          ]}
          onNavigate={onNavigate}
        />

        {/* Search & Category Filter Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
              <input
                type="text"
                aria-label="Search Wuthering Waves tools"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Wuthering Waves tools (e.g. echo, pity, jinhsi, changli, credits)..."
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
              />
            </div>

            <div className="text-xs text-[var(--muted)] flex items-center gap-1.5 self-center sm:self-auto">
              <span>Showing <strong>{filteredTools.length}</strong> of <strong>{wuwaTools.length}</strong> tools</span>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedCategory === category.id
                    ? 'bg-[var(--accent)] text-white font-bold border-[var(--accent)] shadow-md '
                    : 'bg-[rgba(12,18,46,0.8)] text-[var(--muted)] border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--text)]'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={wuwaTools}
          onNavigate={onNavigate}
        />

        {/* Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-stretch gap-3">
            <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--accent)]" />
              Available Wuthering Waves Calculators & Guides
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
            <div className="bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-2xl p-12 text-center space-y-3">
              <Zap className="w-10 h-10 text-[rgba(34,211,238,0.4)] mx-auto" />
              <p className="text-base text-[var(--text-soft)] font-semibold">No Wuthering Waves tools match your search.</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] rounded-xl text-xs font-bold transition-colors"
              >
                Clear Search & Filters
              </button>
            </div>
          )}
        </div>

        {/* Comprehensive Guide & Mechanics Deep-Dive */}
        <div className="bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Wuthering Waves Mechanics & Theorycrafting
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Endgame Mastery Guide: Echoes, Concerto & Energy Economy
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Essential mechanical principles to dominate Tower of Adversity (Hazard Zone) and maximize your account progression efficiency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            {/* Guide Card 1 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)] font-black">
                1
              </div>
              <h3 className="font-bold text-white text-base">The 4-3-3-1-1 Echo Structure</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Echo costs total 12 maximum capacity. Run one 4-Cost Overlord (Crit Rate or Crit DMG), two 3-Cost Elites (matching Elemental DMG Bonus), and two 1-Cost Commons (ATK%). Never break your 5-piece Sonata effect!
              </p>
            </div>

            {/* Guide Card 2 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                2
              </div>
              <h3 className="font-bold text-white text-base">Multiplicative Outro Deepen</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Unlike additive ATK% and Elemental DMG%, Outro Deepen buffs (e.g. Mortefi +38% Heavy Deepen, Sanhua +38% Basic Deepen) form a distinct multiplicative damage layer that multiplies your entire hypercarry burst.
              </p>
            </div>

            {/* Guide Card 3 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                3
              </div>
              <h3 className="font-bold text-white text-base">The 100% Guaranteed Weapon Banner</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Wuthering Waves has eliminated the 50/50 on the Weapon Event Convene. Pulling signature 5-star weapons at 80 pity is completely risk-free and often provides higher account value than chasing duplicate sequence copies.
              </p>
            </div>

            {/* Guide Card 4 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                4
              </div>
              <h3 className="font-bold text-white text-base">The Level 80 / Forte 8 Stopping Rule</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Pushing from 80 to 90 and upgrading Forte skills from 8 to 10 eats over 52% of your Shell Credits and Waveplates for a mere 8–11% DPS increase. Park sub-DPS and support resonators at 80 to fund two full teams!
              </p>
            </div>

            {/* Guide Card 5 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                5
              </div>
              <h3 className="font-bold text-white text-base">Afterglow Coral Shop Strategy</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Save 270 Afterglow Corals from lost 50/50s and 4-star duplicate pulls to purchase up to 2 featured sequence wavebands in the shop, securing vital early spikes like Jinhsi S1 or Changli S2 without spending Astrite.
              </p>
            </div>

            {/* Guide Card 6 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                6
              </div>
              <h3 className="font-bold text-white text-base">Tuning Refund Recycling Strategy</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Tune an Echo only to +5 or +10 first. If neither of the initial two rolls yields Crit Rate or Crit DMG, stop and recycle the piece into the next candidate to recoup 70% of invested Echo XP and save hundreds of Tuners!
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-[var(--accent)]">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-white">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {wuwaFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--accent)] shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--muted)] shrink-0 ml-2" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="p-4 pt-0 text-xs sm:text-sm text-[var(--muted)] leading-relaxed border-t border-[var(--border)]">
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
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-[var(--accent)]" />
            Explore More Action & Gacha Game Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div 
              onClick={() => onNavigate('/games/the-first-descendant')}
              className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] hover:border-[rgba(34,211,238,0.5)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm group-hover:text-[var(--accent)] transition-colors">The First Descendant Hub</span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">Weapon Module DPS, Reactor Rolls, Void Shards & Boss loot.</p>
            </div>

            <div 
              onClick={() => onNavigate('/games/once-human')}
              className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] hover:border-[rgba(139,92,246,0.5)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm group-hover:text-[var(--primary-light)] transition-colors">Once Human Hub</span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">Blueprint Stars, Acid Farm, Cradle Planner & Tactical Map.</p>
            </div>

            <div 
              onClick={() => onNavigate('/games/genshin')}
              className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] hover:border-[rgba(139,92,246,0.5)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm group-hover:text-[var(--primary-light)] transition-colors">Genshin Impact Hub</span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">Wish Pity, Resin Timers, Artifact CV & Ascension Planners.</p>
            </div>
          </div>
        </div>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
