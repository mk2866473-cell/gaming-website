/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Crosshair, Search, Sliders, ArrowRight, Star, ShieldCheck, Zap, 
  Trophy, Award, Compass, Timer, MousePointer, Shield, Sword, Layers
} from 'lucide-react';
import { TOOLS, ToolItem } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { getGameIcon } from '../components/GameIcons';
import AdLayout from '../components/ads/AdLayout';

interface FortniteHubPageProps {
  onNavigate: (path: string) => void;
}

export default function FortniteHubPage({ onNavigate }: FortniteHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');

  const fortniteTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'fortnite');
  }, []);

  const categories = [
    { id: 'all', name: 'All Fortnite Tools (10)' },
    { id: 'xp', name: 'Battle Pass & XP (Level 100/200, XP Calc, Pacing)' },
    { id: 'aim', name: 'Aim & Sensitivity (Converter, eDPI, Pro Meta)' },
    { id: 'combat', name: 'Combat & Survival (Damage, Fall Dmg, Storm Timer)' }
  ];

  const filteredTools = useMemo(() => {
    return fortniteTools.filter(tool => {
      const matchQuery =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchCategory = true;
      if (selectedSubCategory === 'xp') {
        matchCategory = ['fortnite-xp-calculator', 'fortnite-battle-pass-calculator', 'fortnite-level-calculator', 'fortnite-xp-required-calculator'].includes(tool.id);
      } else if (selectedSubCategory === 'aim') {
        matchCategory = ['fortnite-sensitivity-converter', 'fortnite-edpi-calculator'].includes(tool.id);
      } else if (selectedSubCategory === 'combat') {
        matchCategory = ['fortnite-damage-calculator', 'fortnite-fall-damage-calculator', 'fortnite-distance-calculator', 'fortnite-session-timer'].includes(tool.id);
      }

      return matchQuery && matchCategory;
    });
  }, [fortniteTools, searchQuery, selectedSubCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Fortnite Tools', path: '/games/fortnite' }
  ];

  return (
    <>
      <SEOHead
        title="Fortnite Calculators & Tools – Battle Pass XP, Sensitivity & Damage"
        description="Comprehensive suite of 10+ Fortnite tools: Battle Pass XP Pacing to Level 200, 80k XP Leveling, Mouse Sensitivity Converter, eDPI Pro calculator, Weapon Damage, Fall Damage height math & Storm Timers."
        canonicalPath="/games/fortnite"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop currentPath="/games/fortnite" />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                {getGameIcon('fortnite', 'w-7 h-7')}
              </div>
              <div className="space-y-2 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Fortnite Calculators & Aim Utilities
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                  Precision Battle Pass pacing calculators, 80k XP curve planners, cross-game mouse sensitivity converters, weapon TTK simulators, and tournament storm circle timers.
                </p>
                <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {fortniteTools.length} tools
                </p>
              </div>
            </div>

            {/* Quick Search */}
            <div className="max-w-lg">
              <div className="flex items-center gap-2 px-3.5 py-2.5 bg-[var(--bg)] border border-[var(--border)] rounded-[12px] focus-within:border-[var(--primary)] transition-colors">
                <Search className="w-4 h-4 text-[var(--primary-light)] flex-shrink-0" />
                <input
                  type="text"
                  aria-label="Search Fortnite tools"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search XP, battle pass, sensitivity, damage, storm..."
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
          gameName="Fortnite"
          paragraphs={[
            'Fortnite matches and seasonal Battle Pass grinds turn on narrow numeric margins across Battle Royale, Zero Build, Ranked, and Creative. Over a season, players checking whether daily quests, weekly milestones, Story quests, and Creative playtime XP caps will carry them to Level 100 or Level 200 Super Styles need concrete pacing targets measured against the fixed 80,000 XP-per-level curve and the exact days remaining before downtime.',
            'Inside live matches, consistency begins with mechanical tuning and combat math. Players cross-training from Valorant, CS2, Overwatch 2, or Apex Legends want identical 360-degree turn distances instead of guessing mouse sliders, while fighters choosing between shotguns, SMGs, and assault rifles compare true DPS, headshot multipliers, first-shot bloom reset delays, reload downtime, and time-to-kill rather than inventory rarity colors. Endgame survival depends just as heavily on knowing fatal fall-damage tile heights, building material HP pools, storm tick DPS versus Medkit heal windows, reboot card expiration timers, glider rotation speeds, and Storm Surge damage thresholds before moving across late zones.',
          ]}
          guideItems={[
            {
              goal: 'Check daily XP targets to finish Level 100 or Level 200 before the season ends:',
              toolName: 'Fortnite Battle Pass Pacing Calculator',
              path: '/tools/fortnite-battle-pass-calculator',
            },
            {
              goal: 'Match your exact mouse turn distance from Valorant, CS2, OW2, or Apex:',
              toolName: 'Fortnite Sensitivity Converter',
              path: '/tools/fortnite-sensitivity-converter',
            },
            {
              goal: 'Benchmark your DPI and in-game slider against competitive pro eDPI ranges:',
              toolName: 'Fortnite eDPI & Pro Sensitivity Calculator',
              path: '/tools/fortnite-edpi-calculator',
            },
            {
              goal: 'Compare weapon DPS, headshot bursts, and time-to-kill across rarities:',
              toolName: 'Fortnite Weapon DPS & TTK Comparison',
              path: '/tools/fortnite-weapon-dps-calculator',
            },
            {
              goal: 'Verify exact build tile heights before taking fatal fall damage:',
              toolName: 'Fortnite Fall Damage & Tile Height Calculator',
              path: '/tools/fortnite-fall-damage-calculator',
            },
            {
              goal: 'Time Medkit ticks against late-zone storm damage and tanking windows:',
              toolName: 'Fortnite Storm Phase DPS & Medkit Timer',
              path: '/tools/fortnite-storm-survival-timer',
            },
          ]}
          onNavigate={onNavigate}
        />

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedSubCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedSubCategory === cat.id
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
          tools={fortniteTools}
          onNavigate={onNavigate}
        />

        {/* Fortnite Tools Grid */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-stretch gap-3">
              <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
              <h2 className="text-xl font-bold text-white">
                Available Fortnite Utilities ({filteredTools.length})
              </h2>
            </div>
            <span className="text-xs font-mono text-[var(--muted)]">
              100% Client-Side Engine
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 9 && <AdLayout.HubInFeed />}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
                />
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Fortnite Meta Mechanics Guide */}
        <section className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
            <ShieldCheck className="w-5 h-5 text-[var(--primary-light)]" />
            <h3 className="text-lg font-bold text-white">
              Current Fortnite Battle Royale Standards
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
            <div className="bg-[var(--bg)] border border-[var(--border)] p-4 rounded-xl space-y-2">
              <span className="font-bold text-[var(--primary-light)] text-sm block">Battle Pass & Leveling Formula</span>
              <p className="text-[var(--muted)]">
                • <strong>80k XP per Level:</strong> Fortnite standardizes exactly 80,000 XP per level from Level 1 to 1000.
              </p>
              <p className="text-[var(--muted)]">
                • <strong>Battle Pass Caps:</strong> Level 100 for base tier rewards, Level 150 for Super Level Styles, and Level 200 for full bonus unlocks.
              </p>
              <p className="text-[var(--muted)]">
                • <strong>Creative XP Limit:</strong> Creative maps award approx 400,000 XP per day before diminishing returns.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] p-4 rounded-xl space-y-2">
              <span className="font-bold text-[var(--accent)] text-sm block">Movement, Aim & Fall Physics</span>
              <p className="text-[var(--muted)]">
                • <strong>Safe Fall Limit:</strong> Falling up to 3 building tiles (approx 15.3 meters) deals 0 damage. Falls $\ge 4.5$ tiles are fatal.
              </p>
              <p className="text-[var(--muted)]">
                • <strong>eDPI Pro Meta:</strong> Top competitive pro players maintain 45 to 75 eDPI for balanced building and pump shotgun precision.
              </p>
              <p className="text-[var(--muted)]">
                • <strong>Zero Build Overshield:</strong> Adds 50 auto-recharging shield over standard 100 HP + 100 Shield (250 EHP total).
              </p>
            </div>
          </div>
        </section>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
