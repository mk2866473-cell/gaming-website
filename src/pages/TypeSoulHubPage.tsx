/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Swords, Search, Award, ShieldCheck, Layers, TrendingUp, 
  Trophy, HelpCircle, ChevronDown, ChevronUp, Lightbulb, 
  Binary, Compass, Crosshair, Sparkles, Target, Coins, 
  Users, ArrowRight, ShieldAlert, Crown, Package, Flame
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { TypeSoulIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface TypeSoulHubPageProps {
  onNavigate: (path: string) => void;
}

export default function TypeSoulHubPage({ onNavigate }: TypeSoulHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const typeSoulTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'typesoul');
  }, []);

  const categories = [
    { id: 'all', name: `All Type Soul Tools (${typeSoulTools.length || 6})` },
    { id: 'builds', name: 'Stats & Combos (Tree Allocator, Combo Gauge)' },
    { id: 'progression', name: 'Grades & Evolution (Grade Calculator, Bankai Tracker)' },
    { id: 'gacha', name: 'Clans & Raids (Clan Reroll, True Hogyoku Drops)' },
  ];

  const filteredTools = useMemo(() => {
    return typeSoulTools.filter(tool => {
      const matchQuery =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchCategory = true;
      if (selectedCategory === 'builds') {
        matchCategory = ['type-soul-stat-planner', 'type-soul-combo-gauge'].includes(tool.id);
      } else if (selectedCategory === 'progression') {
        matchCategory = ['type-soul-grade-calculator', 'type-soul-evolution-tracker'].includes(tool.id);
      } else if (selectedCategory === 'gacha') {
        matchCategory = ['type-soul-clan-buff-simulator', 'type-soul-raid-drop-checker'].includes(tool.id);
      }

      return matchQuery && matchCategory;
    });
  }, [typeSoulTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Roblox Type Soul Hub', path: '/games/type-soul' }
  ];

  const typeSoulFaqs = [
    {
      question: 'How do you reach Elite Grade (60 Points) in Type Soul?',
      answer: 'Reaching Elite Grade requires progressing through Trainee, Junior, Semi-Grade 2, Grade 2, Semi-Grade 1, Grade 1, and Semi-Special Grade. You must accumulate Division Duty quests, Mission Board points, and secure at least 65 Player Grips and 10 Raid victories.'
    },
    {
      question: 'How does the Hybrid Lockout Warning work in Type Soul?',
      answer: 'Investing 40 or more points into any single stat (e.g. 40 Kendo) permanently designates that tree as your Primary Master path, locking you out of 40+ master skills in all other trees. To build a true dual hybrid, stay at 30/30 (e.g. 30 Kendo / 30 Speed).'
    },
    {
      question: 'What are the exact requirements for Bankai / Resurrección Stage 2?',
      answer: 'Stage 2 requires exactly 26 Player Grips, 15 Faction Raid wins (in Karakura Town or Soul Society), and 1 successful completion of the Hollow Parry mini-game. Dying to enemy players can reset your grips count, so caution is advised.'
    },
    {
      question: 'What is the drop rate of True Hogyoku in Type Soul raids?',
      answer: 'True Hogyoku has an estimated 0.1% drop rate (1 in 1,000 chests) from standard Karakura Town and Faction Raids, while Clan Wars offer double chest rewards.'
    },
    {
      question: 'Which Clan is considered the best in Roblox Type Soul?',
      answer: 'For Kendo and melee physical builds, Zaraki (+25% Posture, +15% Slash DMG, Berserker poise) is top tier. For speed and general mobility, Kurosaki and Shihoin dominate, while Cifer is the undisputed king of Arrancar builds.'
    }
  ];

  return (
    <>
      <SEOHead
        title="Roblox Type Soul Calculators & Build Tools 2026 – Bankai, Stats & Clans Guide"
        description="Comprehensive suite of 6 Roblox Type Soul tools: Stat Skill Tree Allocator with hybrid lockout warnings, Grade Progression Requirement Calculator, Shikai/Bankai/Resurrección Evolution Stage Tracker, Raid Reward & True Hogyoku Drop Rate Checker, Clan Rarity & Buff Simulator, and Abilities Combo Gauge."
        canonicalPath="/games/type-soul"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/type-soul" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <TypeSoulIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Roblox Type Soul Calculators & Build Tools
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Dominate Hueco Mundo, Soul Society, and Karakura Town. Allocate 60-point Elite Grade stats, calculate promotion requirements, track Bankai/Resurrección stages, simulate 0.5% Mythical clans, check True Hogyoku raid drops, and test True Combo guard breaks.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {typeSoulTools.length} tools
                  </p>
                </div>
              </div>

              {/* Quick Metrics Card */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Elite Grade</span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono">60 PTS</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">Max Stat Cap</span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Mythical Clans</span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono">0.5% Rate</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">Kurosaki, Zaraki</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Roblox Type Soul"
          paragraphs={[
            'Roblox Type Soul rewards careful build planning across Soul Reaper, Quincy, and Hollow progression paths from Trainee all the way to 60-point Elite Grade mastery. Because investing 40 or more points into a single stat tree permanently locks you out of 40-plus master skills in every competing tree, players double-check 60-point allocations like 40 Kendo / 20 Speed or 30/30 true hybrids before spending points on Skill Boxes. Grade advancement also demands exact Division Duty completions, Mission Board quotas, 65 Player Grips, and 10 Faction Raid wins.',
            'Unlocking Shikai, Bankai, or Resurrección Stage 2 turns every fight high-stakes since dying to enemy players can reset your 26 required Player Grips alongside 15 Faction Raid clears and Hollow Parry challenges. Beyond combat progression, grinders roll against steep 0.5% Mythical Clan drop tables hunting Zaraki posture buffs, Kurosaki mobility, or Arrancar Cifer scaling, farm Karakura Town and Clan War chests for 0.1% True Hogyoku drops, and lab true-combo posture breaks before stepping into Hueco Mundo and Soul Society ranked duels.',
          ]}
          guideItems={[
            {
              goal: 'Plan 60-point Elite Grade builds and catch 40-point Master Tree hybrid lockouts early:',
              toolName: 'Stat Build Planner & Skill Tree Allocator',
              path: '/tools/type-soul-stat-planner',
            },
            {
              goal: 'Check exact Division Duty XP, Mission points, Grips, and Raids per Grade rank:',
              toolName: 'Grade Progression Requirement Calculator',
              path: '/tools/type-soul-grade-calculator',
            },
            {
              goal: 'Track Shikai, Bankai, and Resurrección Stage 1–3 grips, raids, and parry trials:',
              toolName: 'Shikai/Bankai/Resurrección Evolution Stage Tracker',
              path: '/tools/type-soul-evolution-tracker',
            },
            {
              goal: 'Look up True Hogyoku 0.1% raid odds, Skill Box drops, and Clan War double chest rates:',
              toolName: 'Raid Reward & Item Drop Rate Checker',
              path: '/tools/type-soul-raid-drop-checker',
            },
            {
              goal: 'Simulate Mythical 0.5% clan reroll odds and compare Zaraki, Kurosaki, or Cifer passives:',
              toolName: 'Clan Rarity & Buff Simulator',
              path: '/tools/type-soul-clan-buff-simulator',
            },
            {
              goal: 'Test skill cooldown chains, Reiatsu usage, and posture guard-break combos before duels:',
              toolName: 'Abilities Combo Gauge',
              path: '/tools/type-soul-combo-gauge',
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
                aria-label="Search Type Soul tools"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Type Soul tools (e.g. stat tree, bankai, grade, clan, raid, combo)..."
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
              />
            </div>

            <div className="text-xs text-[var(--muted)] flex items-center gap-1.5 self-center sm:self-auto">
              <span>Showing <strong>{filteredTools.length}</strong> of <strong>{typeSoulTools.length}</strong> tools</span>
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
          tools={typeSoulTools}
          onNavigate={onNavigate}
        />

        {/* Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-stretch gap-3">
            <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
              Available Roblox Type Soul Calculators & Guides
            </h2>
          </div>

          {filteredTools.length > 0 ? (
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
          ) : (
            <div className="bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-2xl p-12 text-center space-y-3">
              <Swords className="w-10 h-10 text-[rgba(139,92,246,0.4)] mx-auto" />
              <p className="text-base text-[var(--text-soft)] font-semibold">No Type Soul tools match your search.</p>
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
              <Lightbulb className="w-4 h-4" /> Type Soul Combat & Progression Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Endgame Mastery Guide: Stats, Bankai & Raids
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Essential knowledge to conquer Ranked 1v1s, defeat Zanpakuto Spirit Bosses, and navigate Grade promotions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            {/* Guide Card 1 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                1
              </div>
              <h3 className="font-bold text-white text-base">The 40-Point Master Lockout</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Investing 40 or more points into any single stat tree locks that path as your Master specialty, permanently barring you from reaching 40+ master skills in other trees. For pure hybrids, stay at 30/30!
              </p>
            </div>

            {/* Guide Card 2 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                2
              </div>
              <h3 className="font-bold text-white text-base">Bankai Stage 2 Grip Survival</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Stage 2 demands 26 Grips and 15 Raids. Player deaths can wipe your grip counter, so avoid high-danger public servers and farm grips in Hueco Mundo during off-peak hours.
              </p>
            </div>

            {/* Guide Card 3 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                3
              </div>
              <h3 className="font-bold text-white text-base">Spirit Boss Wall Cheese</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Defeating your Zanpakuto spirit can be brutal. Back yourself into a corner pillar so the AI cannot flash-step behind your guard, and execute heavy unguardable moves on recovery.
              </p>
            </div>

            {/* Guide Card 4 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                4
              </div>
              <h3 className="font-bold text-white text-base">True Hogyoku Raid Farming</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                With a 0.1% drop rate, True Hogyoku requires consistent raid farming. Prioritize Clan Wars for double chest yields, and use Hogyoku Fragments (0.5%) for intermediate transformations.
              </p>
            </div>

            {/* Guide Card 5 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                5
              </div>
              <h3 className="font-bold text-white text-base">Mythical Clan Synergies</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Match your Clan with your build: Zaraki (+25% Posture, +15% Slash) is the undisputed King of Kendo, Kurosaki dominates Speed/Kido, and Cifer provides Arrancars with aerial flight and Lanza buffs.
              </p>
            </div>

            {/* Guide Card 6 */}
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary-light)] font-black">
                6
              </div>
              <h3 className="font-bold text-white text-base">100 Posture Guard Breaks</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Attacks like Kendo Split Gate and Hakuda Earth Splitter deal 40–55 Posture Damage. Chaining Flowing Water into Split Gate breaks full 100 Posture, leaving opponents vulnerable to execution.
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
            {typeSoulFaqs.map((faq, index) => {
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
            Explore More Action & RPG Game Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div 
              onClick={() => onNavigate('/games/zenless-zone-zero')}
              className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] hover:border-[rgba(139,92,246,0.5)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm group-hover:text-[var(--primary-light)] transition-colors">Zenless Zone Zero Hub</span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">Drive Disc Optimizer, 90 Pity, Daze Multipliers & Bangboos.</p>
            </div>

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
              onClick={() => onNavigate('/games/the-first-descendant')}
              className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] hover:border-[rgba(34,211,238,0.5)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm group-hover:text-[var(--accent)] transition-colors">The First Descendant Hub</span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">Weapon Module DPS, Reactor Rolls, Void Shards & Boss loot.</p>
            </div>
          </div>
        </div>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
