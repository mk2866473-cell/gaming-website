/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { RocketLeagueIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface RocketLeagueHubPageProps {
  onNavigate: (path: string) => void;
}

export default function RocketLeagueHubPage({ onNavigate }: RocketLeagueHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const rocketLeagueTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'rocket-league');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return rocketLeagueTools;
    return rocketLeagueTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [rocketLeagueTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Rocket League', path: '/games/rocket-league' },
  ];

  const rocketLeagueFaqs = [
    {
      question: 'What calculators and utilities are hosted in the Rocket League hub?',
      answer:
        'This hub at /games/rocket-league is dedicated to Rocket League mechanics and competitive calculators—including MMR & rank progression trackers, car hitbox preset comparisons, camera FOV & sensitivity converters, training pack planners, and tournament utilities—all running 100% locally in your browser.',
    },
    {
      question: 'How do Rocket League car hitbox classes work?',
      answer:
        'All Rocket League battle-cars share one of six standardized hitbox presets: Octane, Dominus, Breakout, Plank, Hybrid, and Merc. While turning radius and visual models vary slightly across bodies, cars in the same hitbox class share identical physical collision length, width, height, and elevation.',
    },
    {
      question: 'How is competitive MMR calculated in Ranked playlists?',
      answer:
        'Rocket League uses a TrueSkill-inspired Matchmaking Rating (MMR) system where a typical win or loss against an evenly matched lobby awards or deducts roughly 8 to 10 MMR points after placement calibration. Division boundaries and seasonal soft resets scale cleanly around each playlist threshold.',
    },
    {
      question: 'Do any Rocket League tools here require Epic Games login or BakkesMod?',
      answer:
        'No. Every calculator and utility on GamingToolsHub runs 100% client-side in your browser with zero Epic Games sign-in, third-party plugins, or downloads required.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Rocket League Calculators & Tools – MMR, Hitboxes, Camera & Mechanics Hub"
        description="Official GamingToolsHub Rocket League directory for competitive MMR & rank calculators, standardized car hitbox comparisons, camera FOV settings, and training utilities."
        canonicalPath="/games/rocket-league"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        <HubCodesBanner hubPath="/games/rocket-league" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <RocketLeagueIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Rocket League
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Rocket League hub for competitive MMR &amp; rank threshold tracking, 6-class car
                    hitbox comparisons, camera &amp; controller deadzone math, and training utilities.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {rocketLeagueTools.length} {rocketLeagueTools.length === 1 ? 'tool' : 'tools'}{' '}
                    registered · 100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Hitbox Classes
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    6 Classes
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Octane to Merc
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Supersonic
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    2,200 uu/s
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Max Car Speed (95%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Hub Intro & Tool Selection Guide */}
        <HubIntroAndGuide
          gameName="Rocket League"
          paragraphs={[
            'Rocket League is driven by pure physics consistency, car hitbox geometry, camera visibility, and boost management across fast-paced 1v1, 2v2, and 3v3 competitive arenas. Because every car body maps to one of six standardized hitbox classes—Octane, Dominus, Breakout, Plank, Hybrid, or Merc—players regularly compare exact collision length, width, height, and ground elevation before picking a main vehicle. Mechanical consistency also depends heavily on dialing in camera FOV, distance, height, angle, and stiffness alongside steering sensitivity, aerial sensitivity, dodge deadzones, and controller input deadzone shapes.',
            'On the pitch, players time 10-second big 100-boost pad respawns and 4-second small 12-boost pad cycles while reaching supersonic speed (2,200 uu/s) and training consistent shot placement off backboards and open nets. In ranked playlists, grinders closely watch TrueSkill-style Matchmaking Rating (MMR) thresholds—usually shifting 8 to 10 points per evenly matched game—to track exact promotions from Bronze through Supersonic Legend and check where their MMR lands in global percentile distributions. Season grinders also plan daily match XP and challenge bonus rates needed to finish Rocket Pass Pro tiers on time.',
          ]}
          guideItems={[
            {
              goal: 'Check exact MMR needed for your next rank division or Supersonic Legend promotion:',
              toolName: 'Rocket League Rank & MMR Calculator',
              path: '/tools/rocket-league-rank-calculator',
            },
            {
              goal: 'Compare length, width, height, and elevation across all six standardized car hitboxes:',
              toolName: 'Rocket League Hitbox Comparison & Car Lookup',
              path: '/tools/rocket-league-hitbox-comparison',
            },
            {
              goal: 'Configure FOV, camera distance, stiffness, and apply pro player camera presets:',
              toolName: 'Rocket League Camera Settings Builder & Pro Presets',
              path: '/tools/rocket-league-camera-settings',
            },
            {
              goal: 'Tune steering/aerial sensitivity, dodge deadzone, and controller input deadzones:',
              toolName: 'Rocket League Sensitivity & Deadzone Calculator',
              path: '/tools/rocket-league-sensitivity-converter',
            },
            {
              goal: 'See where your playlist MMR sits in the global competitive rank percentile distribution:',
              toolName: 'Rocket League Rank Distribution & Percentile Calculator',
              path: '/tools/rocket-league-rank-distribution',
            },
            {
              goal: 'Plan weekly matches and XP bonuses needed to hit your target Rocket Pass tier:',
              toolName: 'Rocket League XP & Level Calculator',
              path: '/tools/rocket-league-xp-level-calculator',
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
              aria-label="Search Rocket League tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Rocket League tools (e.g. MMR, hitbox, camera, speedflip)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{rocketLeagueTools.length}</strong>{' '}
            {rocketLeagueTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={rocketLeagueTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Rocket League Calculators &amp; Tools
            </h2>
          </div>

          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools.map((tool, idx) => (
                <React.Fragment key={tool.id}>
                  {idx === 4 && (
                    <div className="col-span-full">
                      <AdLayout.HubInFeed />
                    </div>
                  )}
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
                {searchQuery.trim()
                  ? 'No Rocket League tools match your search.'
                  : 'Rocket League calculators and competitive utilities are being prepared for this hub.'}
              </p>
              {searchQuery.trim() ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--primary-light)] rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Clear Search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('/tools')}
                  className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--primary-light)] rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Browse All Gaming Tools
                </button>
              )}
            </div>
          )}
        </div>

        {/* Mechanics Overview */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--primary-light)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Rocket League Core Mechanics Reference
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Hitbox Presets, Competitive MMR &amp; Physics Fundamentals
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Core formulas and Unreal Engine physics constants used across Rocket League ranked
              progression, hitbox comparisons, and controller tuning.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. Standardized Hitboxes
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                6 Battle-Car Presets
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Every vehicle maps to Octane, Dominus, Breakout, Plank, Hybrid, or Merc dimensions—
                governing pivot offset, visual alignment, and aerial fifty-fifty surface area.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. Ranked MMR Progression
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Bronze I to Supersonic Legend
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Competitive 1v1, 2v2, and 3v3 playlists track Skill Rating continuously across 22
                rank tiers, from Bronze I up to Grand Champion III and 1,860+ SSL thresholds.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. Boost &amp; Speed Math
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                33.3 Boost/Sec &amp; 2,300 uu/s Cap
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Boosting consumes 33.3 boost per second (3.00s for a full 100-tank), while Supersonic
                trail triggers at 2,200 uu/s (95.7% of the hard 2,300 uu/s horizontal cap).
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-[var(--primary-light)]">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {rocketLeagueFaqs.map((faq, index) => {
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
            Explore More Competitive &amp; Esports Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/apex-legends')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Apex Legends Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Ranked RP Calculator, TTK Math, Sensitivity Converter &amp; Superglide Trainer.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/dota-2')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Dota 2 Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                MMR Rank Calculator, Hero Counters, Roshan Timer &amp; Draft Simulator.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/eafc')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  EA FC Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Squad Chemistry, SBC Rating Math, Champions Planner &amp; Player Comparison.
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
