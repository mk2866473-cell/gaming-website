/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, Sliders, ArrowRight, ShieldCheck, Zap, 
  Target, Award, Heart, Sword, Layers, Box, Footprints, RefreshCw,
  TrendingUp, Dna, Coins, Activity, Gauge
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import SEOHead from '../components/SEOHead';
import { PokeballIcon } from '../components/GameIcons';
import AdLayout from '../components/ads/AdLayout';
import HubCodesBanner from '../components/HubCodesBanner';

interface PokemonGoHubPageProps {
  onNavigate: (path: string) => void;
}

const POKEMON_TOOL_ICONS: Record<string, React.ReactNode> = {
  'pokemon-go-cp-calculator': <Gauge className="w-5 h-5" />,
  'pokemon-go-iv-calculator': <Activity className="w-5 h-5" />,
  'pokemon-go-evolution-cp-calculator': <Dna className="w-5 h-5" />,
  'pokemon-go-level-calculator': <TrendingUp className="w-5 h-5" />,
  'pokemon-go-stardust-calculator': <Coins className="w-5 h-5" />,
  'pokemon-go-candy-calculator': <Box className="w-5 h-5" />,
  'pokemon-go-power-up-cost-calculator': <Zap className="w-5 h-5" />,
  'pokemon-go-raid-damage-calculator': <Sword className="w-5 h-5" />,
  'pokemon-go-pvp-calculator': <Award className="w-5 h-5" />,
  'pokemon-go-catch-cp-calculator': <Target className="w-5 h-5" />
};

export default function PokemonGoHubPage({ onNavigate }: PokemonGoHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const pokemonGoTools = useMemo(() => {
    return TOOLS.filter(tool => tool.gameId === 'pokemongo');
  }, []);

  const filteredTools = useMemo(() => {
    return pokemonGoTools.filter(tool => {
      const matchesSearch = 
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = 
        selectedCategory === 'all' || tool.categoryId === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [pokemonGoTools, searchQuery, selectedCategory]);

  const categories = [
    { id: 'all', name: 'All Tools', count: pokemonGoTools.length },
    { id: 'calculators', name: 'Calculators', count: pokemonGoTools.filter(t => t.categoryId === 'calculators').length },
    { id: 'trackers', name: 'Planners', count: pokemonGoTools.filter(t => t.categoryId === 'trackers').length }
  ];

  return (
    <>
      <SEOHead
        title="Pokémon GO Calculators & Tools – CP, IV, PvP & Stardust"
        description="Verified Pokémon GO calculators for trainers: official CPM Combat Power formulas, IV appraisal, Great/Ultra PvP rankers, raid TTW, and stardust budgets."
        canonicalPath="/games/pokemongo"
        breadcrumbs={[
          { name: 'Games', path: '/games' },
          { name: 'Pokémon GO Tools', path: '/games/pokemongo' }
        ]}
      />

      <div className="space-y-12">
        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop currentPath="/games/pokemongo" />

        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/pokemongo" onNavigate={onNavigate} />

        {/* Navigation Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs font-mono text-[var(--muted)]">
          <button onClick={() => onNavigate('/')} className="hover:text-white transition-colors">Home</button>
          <span>/</span>
          <button onClick={() => onNavigate('/games')} className="hover:text-white transition-colors">Games</button>
          <span>/</span>
          <span className="text-[var(--primary-light)]">Pokémon GO Tools</span>
        </nav>

        {/* Hero Section */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
              <PokeballIcon className="w-7 h-7 text-[var(--primary-light)]" />
            </div>
            <div className="space-y-2 min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                Pokémon GO CP, IV, PvP & Stardust Suite
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                Official CP multiplier formulas, 100% IV appraisal evaluations, Great/Ultra League stat product rankings, 
                Raid boss TTW simulators, and step-by-step Level 50 XL Candy power-up budgeting.
              </p>
              <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                {pokemonGoTools.length} tools
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="text-xs text-[var(--text-soft)] font-medium">CPM Cap</div>
              <div className="text-lg font-bold text-[var(--text)] font-mono">Level 50 (51 Buddy)</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="text-xs text-[var(--text-soft)] font-medium">PvP Leagues</div>
              <div className="text-lg font-bold text-[var(--primary-light)] font-mono">1500 / 2500 CP</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="text-xs text-[var(--text-soft)] font-medium">Client Speed</div>
              <div className="text-lg font-bold text-[var(--primary-light)] font-mono">Instant 0ms</div>
            </div>
          </div>
        </div>

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Pokémon GO"
          paragraphs={[
            'Every catch, raid battle, and GO Battle League matchup in Pokémon GO is calculated from species base stats, 0–15 Individual Values (Attack, Defense, and HP), and a level-indexed Combat Power Multiplier (CPM) running from Level 1 to Level 50 (plus Level 51 Best Buddy boost). Because CP weights Attack far more heavily than Defense or Stamina, a top raid attacker looks completely different from an optimal Great League (1500 CP) or Ultra League (2500 CP) contender, where lower Attack often fits extra half-level power-ups and higher overall bulk.',
            'Trainers rely on these calculators before investing scarce Stardust, Candy, and Candy XL: previewing post-evolution CP so a wild catch does not cross 1500 or 2500 CP, ranking PvP stat products against wild, weather, or raid IV floors, totaling Stardust and XL Candy costs across power-up steps, and checking Tier 5 or Mega raid time-to-win (TTW). Planning Lucky Egg evolution batches and friendship trade Stardust discounts keeps resources focused on true keepers.',
          ]}
          guideItems={[
            {
              goal: 'Rank a catch by stat product for Great League (1500 CP) or Ultra League (2500 CP):',
              toolName: 'Pokémon GO PvP IV & Stat Product Calculator',
              path: '/tools/pokemon-go-pvp-calculator',
            },
            {
              goal: 'Preview post-evolution CP before evolving so you stay under a league cap:',
              toolName: 'Pokémon GO Evolution CP Calculator',
              path: '/tools/pokemon-go-evolution-cp-calculator',
            },
            {
              goal: 'Total the Stardust, Candy, and XL Candy needed to reach Level 40 or 50:',
              toolName: 'Pokémon GO Power-Up Cost & Step Matrix',
              path: '/tools/pokemon-go-power-up-cost-calculator',
            },
            {
              goal: 'Verify exact Attack, Defense, and HP IVs from CP, HP, and power-up stardust:',
              toolName: 'Pokémon GO IV Calculator & Appraisal Evaluator',
              path: '/tools/pokemon-go-iv-calculator',
            },
            {
              goal: 'Estimate raid boss DPS, minimum trainers required, and time-to-win (TTW):',
              toolName: 'Pokémon GO Raid Boss Damage & TTW Calculator',
              path: '/tools/pokemon-go-raid-damage-calculator',
            },
            {
              goal: 'Plan mass-evolution XP totals inside a 30-minute Lucky Egg session:',
              toolName: 'Pokémon GO Evolution XP Planner',
              path: '/tools/pokemon-go-evolution-xp-planner',
            },
          ]}
          onNavigate={onNavigate}
        />

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-lg">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              aria-label="Search Pokémon GO tools"
              placeholder="Search CP, IV, PvP, evolution, stardust, raid damage..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[var(--surface)] border border-[var(--border)] rounded-[12px] text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                  selectedCategory === category.id
                    ? 'bg-[var(--primary)] text-white shadow-lg '
                    : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-white hover:border-[var(--primary)]'
                }`}
              >
                <span>{category.name}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  selectedCategory === category.id ? 'bg-black/20 text-white' : 'bg-[var(--surface-raised)] text-[var(--muted)]'
                }`}>
                  {category.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={pokemonGoTools}
          onNavigate={onNavigate}
        />

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
