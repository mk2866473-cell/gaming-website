/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Flame, Search, Award, ShieldCheck, Layers, TrendingUp, 
  Trophy, HelpCircle, ChevronDown, ChevronUp, Lightbulb, 
  Binary, Compass, Crosshair, Sparkles, Target, Coins, 
  Users, ArrowRight, Gauge, Coffee, Scale, Zap
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { ZzzIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface ZenlessZoneZeroHubPageProps {
  onNavigate: (path: string) => void;
}

export default function ZenlessZoneZeroHubPage({ onNavigate }: ZenlessZoneZeroHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const zzzTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'zzz');
  }, []);

  const categories = [
    { id: 'all', name: `All ZZZ Tools (${zzzTools.length || 7})` },
    { id: 'discs', name: 'Drive Discs & Weapons (Discs, W-Engines)' },
    { id: 'gacha', name: 'Gacha & Bangboos (Polychrome, Bangboo Synergy)' },
    { id: 'combat', name: 'Combat & Progression (Agent Damage, Daze Multiplier, Battery Planner)' },
  ];

  const filteredTools = useMemo(() => {
    return zzzTools.filter(tool => {
      const matchQuery =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchCategory = true;
      if (selectedCategory === 'discs') {
        matchCategory = ['zzz-drive-disc-optimizer', 'zzz-w-engine-comparison-tool'].includes(tool.id);
      } else if (selectedCategory === 'gacha') {
        matchCategory = ['zzz-polychrome-pity-calculator', 'zzz-bangboo-synergy-selector', 'zzz-signal-search-simulator'].includes(tool.id);
      } else if (selectedCategory === 'combat') {
        matchCategory = ['zzz-agent-damage-calculator', 'zzz-daze-stun-calculator', 'zzz-inter-knot-battery-planner'].includes(tool.id);
      }

      return matchQuery && matchCategory;
    });
  }, [zzzTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Zenless Zone Zero Hub', path: '/games/zenless-zone-zero' }
  ];

  const zzzFaqs = [
    {
      question: 'How does the Disorder reaction work in Zenless Zone Zero?',
      answer: 'Disorder triggers when an enemy already afflicted with an Anomaly (such as Burn or Shock) is hit by a different attribute Anomaly (such as Assault or Corruption). Disorder immediately consumes all remaining ticks of the initial DoT effect and detonates them in a single massive burst multiplied by your triggering agent\'s Anomaly Proficiency.'
    },
    {
      question: 'Do Bangboos require Polychromes to summon in ZZZ?',
      answer: 'No! The Bangboo Channel exclusively requires Boopons, which cannot be purchased with real money or Polychromes. Boopons are awarded 100% free through events, Hollow Zero bounties, and progression, and you can guarantee any chosen S-Rank Bangboo at 80 pity with zero 50/50 risk.'
    },
    {
      question: 'What is the soft pity threshold for S-Rank Agents in Zenless Zone Zero?',
      answer: 'Hard pity is 90 pulls, but soft pity begins around pull 75. Between pulls 75 and 89, the base 0.6% S-Rank drop rate increases dramatically, meaning most players pull their S-Rank agent around 77–82 pulls.'
    },
    {
      question: 'How high can Stun Agents increase an enemy\'s damage vulnerability?',
      answer: 'Base Stun Multiplier across all enemies is 150% (enemies take 1.5x damage when stunned). Von Lycaon increases this to 185% (+35%), while Qingyi can stack Subjugation up to 20 times to increase the Stun Multiplier to an incredible 230% (+80%), giving your hypercarry massive burst damage.'
    },
    {
      question: 'Is it better to pull a Signature S-Rank W-Engine or use an A-Rank at R5?',
      answer: 'Craftable A-Rank W-Engines at Modification Rank 5 (such as Starlight Engine R5 or Weeping Gemini R5) deliver within 15% to 20% of R1 Signature S-Ranks. For F2P and low-spender players, saving Polychromes for new characters is widely recommended over chasing weapon banners.'
    }
  ];

  return (
    <>
      <SEOHead
        title="Zenless Zone Zero Calculators & Build Tools 2026 – Drive Discs, Pity & Daze Guide"
        description="Comprehensive suite of 6 Zenless Zone Zero tools: Drive Disc Set & Anomaly Build Optimizer, Polychrome & Master Tape Banner Pity Calculator, Daze & Stun Multiplier Calculator, Bangboo Synergy Selector, Inter-Knot Battery Planner, and W-Engine Side-by-Side Comparison Tool."
        canonicalPath="/games/zenless-zone-zero"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/zenless-zone-zero" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <ZzzIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Zenless Zone Zero Calculators & Build Tools
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Dominate Hollow Zero and Shiyu Defense. Optimize 4-Piece + 2-Piece Drive Discs, calculate Anomaly Proficiency & Disorder bursts, simulate 90-pull Agent pity, maximize Daze multipliers up to 230%, select synergistic Bangboos, and compare W-Engines.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {zzzTools.length} tools
                  </p>
                </div>
              </div>

              {/* Quick Metrics Card */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Agent Pity</span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono">90 Hard</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">Soft at ~75 pulls</span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Max Stun Multi</span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono">230%</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">Qingyi Subjugation</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Zenless Zone Zero"
          paragraphs={[
            'Zenless Zone Zero revolves around fast-swap Stun burst windows, Anomaly Disorder reaction math, 4-Piece + 2-Piece Drive Disc optimization, and careful Polychrome Signal Search planning for Shiyu Defense and Deadly Assault. During Signal Searches, Proxies track independent 90-pull S-Rank Agent banners (50/50 soft pity ramping around pull 75), 80-pull W-Engine Channels (75/25 featured odds), and strictly free Boopon-only Bangboo Channels that guarantee any chosen S-Rank Bangboo at 80 pulls with zero 50/50 loss risk—preserving valuable Polychromes for must-pull limited S-Rank Agents.',
            'In endgame combat, squad builders weigh Stun Agents like Qingyi or Von Lycaon—who amplify enemy Stun Damage Multipliers from the base 150% up to 185% or 230%—against Anomaly Disorder comps that detonate lingering Burn, Shock, Assault, or Corruption ticks using high Anomaly Proficiency. Players also compare craftable R5 A-Rank W-Engines against Signature S-Rank weapons, tune Drive Disc Partition IV through VI main stats, pair faction-synergistic Bangboos, and budget daily 240 Battery Charge plus coffee refreshes to climb Inter-Knot levels and clear Hollow Zero farm runs quickly every single week.',
          ]}
          guideItems={[
            {
              goal: 'Optimize 4-Piece and 2-Piece Drive Disc sets alongside Crit or Anomaly Proficiency targets:',
              toolName: 'Drive Disc Set & Anomaly Build Optimizer',
              path: '/tools/zzz-drive-disc-optimizer',
            },
            {
              goal: 'Calculate exact Polychromes and Encrypted Master Tapes needed for S-Rank Agent or W-Engine pity:',
              toolName: 'Polychrome & Master Tape Banner Pity Calculator',
              path: '/tools/zzz-polychrome-pity-calculator',
            },
            {
              goal: 'Compute enemy Daze buildup speed and burst damage gains from 150% to 230% Stun Multipliers:',
              toolName: 'Daze & Stun Multiplier Calculator',
              path: '/tools/zzz-daze-stun-calculator',
            },
            {
              goal: 'Compare Signature S-Rank W-Engines side-by-side against craftable R5 A-Rank alternatives:',
              toolName: 'W-Engine Side-by-Side Comparison Tool',
              path: '/tools/zzz-w-engine-comparison-tool',
            },
            {
              goal: "Match S-Rank and A-Rank Bangboos to your team's active Faction and Attribute requirements:",
              toolName: 'Bangboo Synergy Selector',
              path: '/tools/zzz-bangboo-synergy-selector',
            },
            {
              goal: 'Estimate full Agent skill, Chain Attack, and Disorder burst damage or plan Battery Charge XP:',
              toolName: 'ZZZ Agent Damage Calculator',
              path: '/tools/zzz-agent-damage-calculator',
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
                aria-label="Search Zenless Zone Zero tools"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ZZZ tools (e.g. drive disc, pity, daze, bangboo, battery, w-engine)..."
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
              />
            </div>

            <div className="text-xs text-[var(--muted)] flex items-center gap-1.5 self-center sm:self-auto">
              <span>Showing <strong>{filteredTools.length}</strong> of <strong>{zzzTools.length}</strong> tools</span>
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
                    ? 'bg-[var(--primary)] text-white font-bold border-[var(--primary-light)] shadow-md '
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
          tools={zzzTools}
          onNavigate={onNavigate}
        />

        {/* Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-stretch gap-3">
            <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
              Available Zenless Zone Zero Calculators & Guides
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
              <Flame className="w-10 h-10 text-[rgba(139,92,246,0.4)] mx-auto" />
              <p className="text-base text-[var(--text-soft)] font-semibold">No Zenless Zone Zero tools match your search.</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--primary-light)] rounded-xl text-xs font-bold transition-colors"
              >
                Clear Search & Filters
              </button>
            </div>
          )}
        </div>

        {/* Comprehensive Guide & Mechanics Deep-Dive */}
        <div className="bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--primary-light)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Zenless Zone Zero Combat & Systems Theorycrafting
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Shiyu Defense & Hollow Zero Mastery Principles
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Key mathematical mechanics and resource habits to conquer high-tier Critical Nodes and maximize your account power.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            {/* Guide Card 1 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                1
              </div>
              <h3 className="font-bold text-white text-base">The 4-Pc + 2-Pc Disc Allocation</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Partitions 1, 2, and 3 have fixed main stats (HP, ATK, DEF). Partitions 4, 5, and 6 are crucial: run CRIT or Anomaly Proficiency on 4, Elemental DMG or PEN on 5, and Anomaly Buildup or Impact on 6.
              </p>
            </div>

            {/* Guide Card 2 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                2
              </div>
              <h3 className="font-bold text-white text-base">Disorder Detonation Cycles</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Applying a different Anomaly while an existing Anomaly is active instantly cashes out all remaining ticks of the first DoT into an immediate burst scaled by the triggering agent's Anomaly Proficiency.
              </p>
            </div>

            {/* Guide Card 3 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)] font-black">
                3
              </div>
              <h3 className="font-bold text-white text-base">230% Stun Vulnerability Multiplier</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                While enemies take 150% damage during standard stuns, Qingyi's Subjugation stacks boost this to 230%, and Lycaon pushes it to 185%, turning your stun window into an overwhelming damage cascade.
              </p>
            </div>

            {/* Guide Card 4 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                4
              </div>
              <h3 className="font-bold text-white text-base">100% Free Bangboo Selection</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Never worry about spending Polychromes on Bangboos! Boopons are 100% free through gameplay. You can select your desired S-Rank Bangboo and guarantee them with zero 50/50 risk.
              </p>
            </div>

            {/* Guide Card 5 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                5
              </div>
              <h3 className="font-bold text-white text-base">The Coff Cafe Daily Habit</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Always visit Coff Cafe on Sixth Street every single day. Drinking coffee restores +60 Battery Charge (+60 Inter-Knot EXP) and awards bonus drops on targeted upgrade materials.
              </p>
            </div>

            {/* Guide Card 6 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                6
              </div>
              <h3 className="font-bold text-white text-base">R5 Craftable W-Engines vs Signatures</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                A-Rank craftable W-Engines like Starlight Engine R5 or Weeping Gemini R5 deliver within 15–20% of R1 Signature S-Ranks, allowing F2P players to save precious Polychromes for new characters.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-[var(--primary-light)]">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-white">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {zzzFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-[var(--primary-light)] transition-colors"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--primary-light)] shrink-0 ml-2" />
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
            <Compass className="w-5 h-5 text-[var(--primary-light)]" />
            Explore More Action & Gacha Game Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div 
              onClick={() => onNavigate('/games/wuthering-waves')}
              className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] hover:border-[rgba(34,211,238,0.5)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm group-hover:text-[var(--accent)] transition-colors">Wuthering Waves Hub</span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">Echo Tuning Evaluator, 80 Pity, S0-S6 Dupes & Sonata Builder.</p>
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
