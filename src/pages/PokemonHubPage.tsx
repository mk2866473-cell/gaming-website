/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Search, HelpCircle, ChevronDown, ChevronUp, Lightbulb,
  Compass, Sparkles, ArrowRight
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { PokemonIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface PokemonHubPageProps {
  onNavigate: (path: string) => void;
}

export default function PokemonHubPage({ onNavigate }: PokemonHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const pokemonTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'pokemon');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return pokemonTools;
    return pokemonTools.filter(tool => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some(t => t.toLowerCase().includes(query))
      );
    });
  }, [pokemonTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Pokémon Hub', path: '/games/pokemon' }
  ];

  const pokemonFaqs = [
    {
      question: 'How is the mainline Pokémon Catch Rate calculated in Generation 5–9?',
      answer: 'Mainline titles calculate the modified catch value a = (((3 × MaxHP − 2 × CurrentHP) × CatchRate × BallBonus) / (3 × MaxHP)) × StatusBonus (with Heavy Ball adjusting base CatchRate by target weight before multipliers, and Gen 9 adding a low-level boost at Level 13 or below). When a ≥ 255 or a Master Ball is thrown, capture is guaranteed; otherwise catch probability per throw across four shake checks is approximately (a / 255)^0.75.'
    },
    {
      question: 'How does this mainline Pokémon hub differ from the Pokémon GO hub?',
      answer: 'This Pokémon hub covers mainline console RPG mechanics (Generations 5–9 catch formulas, EV training, IV & Nature stat formulas, 18-type effectiveness, team coverage, experience curves, shiny odds, and battle damage), whereas the Pokémon GO hub covers mobile Combat Power multipliers, Stardust powerups, and Go Battle League IV rankings.'
    },
    {
      question: 'Why do status conditions like Sleep and Paralysis improve capture rates so much?',
      answer: 'In Generations 5 through 9, Sleep and Freeze apply a 2.5× status multiplier directly to your modified catch value a, while Paralysis, Poison, and Burn apply a 1.5× multiplier—stacking multiplicatively alongside Poké Ball bonuses and low HP.'
    },
    {
      question: 'Do Heavy Balls work as a catch multiplier or base catch rate modifier?',
      answer: 'Heavy Balls modify the target species\' base catch rate directly by weight before other multipliers (−20 at ≤99.8 kg, +0 from 99.9–204.7 kg, +20 from 204.8–307.1 kg, and +30 at ≥307.2 kg, clamped to a minimum catch rate of 1) while keeping the ball multiplier itself at 1×.'
    }
  ];

  return (
    <>
      <SEOHead
        title="Pokémon Calculators & Tools – Catch Rate, Damage, Stats & EV Planners"
        description="Precision mainline Pokémon calculators for Gen 5–9 catch rates, damage rolls, stats, type effectiveness, team coverage, shiny odds, EVs, and EXP."
        canonicalPath="/games/pokemon"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/pokemon" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <PokemonIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Pokémon Tools &amp; Calculators
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Plan mainline Pokémon captures, battle builds, EV spreads, type coverage, shiny hunts, and EXP progression using verified Generation 5–9 formulas directly in your browser.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {pokemonTools.length} {pokemonTools.length === 1 ? 'tool' : 'tools'} · 100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Gen 5–9 Catch</span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">(a / 255)^0.75</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">4 Shake Checks</span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">Status Mult</span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">2.5× / 1.5×</span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">Sleep/Frz · Para/Psn/Brn</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Pokémon"
          paragraphs={[
            "Mainline Pokémon RPGs combine deep deterministic battle mechanics with patient breeding, capture optimization, and shiny-hunting probability math across Generations 5 through 9. When encountering rare legendaries or Paradox species, trainers maximize modified catch values by lowering target health cleanly to 1 HP, inflicting Sleep or Freeze (for a 2.5× catch bonus over Paralysis's 1.5×), and picking situational Poké Balls—such as Turn 1 Quick Balls (5×), cave or nighttime Dusk Balls (3×), late-turn Timer Balls (up to 4×), or weight-adjusted Heavy Balls—so rare Apriballs are never wasted.",
            'For competitive teambuilding in VGC doubles and singles ladders, players calculate exact Level 50 or Level 100 stat totals from species Base Stats, 0–31 IVs, 0–252 EV spreads, and +10%/−10% Natures, verify OHKO and 2HKO damage rolls against bulky defensive cores, and audit six-Pokémon team coverage across all 18 elemental types to spot glaring Ground, Fairy, or Steel weaknesses. Dedicated hunters also calculate Shiny Charm, Masuda Method, and Mass Outbreak shiny odds alongside EXP Candy or Rare Candy level-up training schedules before ranked tournaments.',
          ]}
          guideItems={[
            {
              goal: 'Calculate exact Poké Ball capture odds using Gen 5–9 HP, status, and weight formulas:',
              toolName: 'Pokémon Catch Rate Calculator',
              path: '/tools/pokemon-catch-rate-calculator',
            },
            {
              goal: 'Simulate competitive attack damage rolls, STAB, crits, weather, and Tera multipliers:',
              toolName: 'Pokémon Damage Calculator',
              path: '/tools/pokemon-damage-calculator',
            },
            {
              goal: 'Compute final HP, Attack, Defense, Sp. Atk, Sp. Def, and Speed from IVs, EVs, and Nature:',
              toolName: 'Pokémon Stat Calculator',
              path: '/tools/pokemon-stat-calculator',
            },
            {
              goal: 'Check offensive coverage and defensive shared weaknesses across your full six-mon squad:',
              toolName: 'Pokémon Team Type Coverage Checker',
              path: '/tools/pokemon-team-type-coverage-checker',
            },
            {
              goal: 'Track optimal 252/252/4 EV training spreads and Pokérus or Power Item defeat counts:',
              toolName: 'Pokémon EV Calculator',
              path: '/tools/pokemon-ev-calculator',
            },
            {
              goal: 'Estimate shiny encounter probabilities across Masuda Method, Shiny Charm, and Outbreaks:',
              toolName: 'Pokémon Shiny Odds Calculator',
              path: '/tools/pokemon-shiny-odds-calculator',
            },
          ]}
          onNavigate={onNavigate}
        />

        {/* Search & Dynamic Count */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
            <input
              type="text"
              aria-label="Search Pokémon tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Pokémon tools (e.g. catch rate, damage, ev, shiny)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{pokemonTools.length}</strong>{' '}
            {pokemonTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={pokemonTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Pokémon Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Available Pokémon Tools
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
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-10 text-center space-y-3">
              <p className="text-base text-[var(--text-soft)] font-semibold">
                No Pokémon tools match your search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--primary-light)] rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Mainline Mechanics Overview */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--primary-light)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Mainline Pokémon Capture &amp; Training Mechanics
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              How Catch Odds, Balls &amp; Training Formulas Work
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Accurate capture math combines species base catch rate, remaining HP percentage, status multipliers, Gen 9 Poké Ball conditions, and critical capture tiers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">01. Capture Shake Checks</div>
              <h3 className="font-bold text-[var(--text)] text-base">Modified Rate a &amp; Value b</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Lowering HP from 100% to 1% triples the HP term from 1/3 to 298/300, while Sleep/Freeze adds 2.5× before computing four shake checks around (a / 255)^0.75.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">02. Situational Balls</div>
              <h3 className="font-bold text-[var(--text)] text-base">Quick, Timer, Dusk &amp; Heavy</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Quick Ball delivers 5× on Turn 1, Timer Ball climbs to 4× by Turn 10, Dusk Ball yields 3× in caves/night, and Heavy Ball shifts species catch rate directly by weight tier.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">03. Critical Capture</div>
              <h3 className="font-bold text-[var(--text)] text-base">Pokédex Tiers &amp; Charm</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Filling your Pokédex raises critical capture frequency from 0.5× (31+) up to 2.5× (600+), further boosted by the Catching Charm to bypass three shake checks.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-[var(--primary-light)]">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {pokemonFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-[var(--primary-light)] transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--primary-light)] shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--muted)] shrink-0 ml-2" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="p-4 pt-2 text-xs sm:text-sm text-[var(--muted)] leading-relaxed border-t border-[var(--border)]">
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
          <h3 className="text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Compass className="w-5 h-5 text-[var(--primary-light)]" />
            Explore Related RPG &amp; Creature Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/pokemongo')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Pokémon GO Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                CP Multiplier, Raid Catch IVs, Great/Ultra League PvP &amp; Stardust Planners.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/palworld')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Palworld Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Capture Probability, Breeding Combos, Passive Inheritance &amp; IV Calculators.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/honkai-star-rail')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Honkai: Star Rail Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Warp Simulators, Damage Formulas, SPD Breakpoints &amp; Relic Scorer.
              </p>
            </div>
          </div>
        </div>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
