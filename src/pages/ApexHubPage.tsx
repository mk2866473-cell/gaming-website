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
import { ApexIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface ApexHubPageProps {
  onNavigate: (path: string) => void;
}

export default function ApexHubPage({ onNavigate }: ApexHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const apexTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'apex');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return apexTools;
    return apexTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [apexTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Apex Legends', path: '/games/apex-legends' },
  ];

  const apexFaqs = [
    {
      question: 'What calculators and utilities are hosted in the Apex Legends hub?',
      answer:
        'This hub at /games/apex-legends covers Apex Legends mechanics—including weapon TTK and helmet/Evo shield damage calculations, 0.022° Source-engine sensitivity & FOV scaling, Ranked RP entry cost & ladder progression, Heirloom Apex Pack pity math, and Legend utility tools—running 100% locally in your browser.',
    },
    {
      question: 'How does Apex Legends mouse sensitivity scaling work?',
      answer:
        'Apex Legends runs on a modified Source engine with a standard 0.022° yaw-per-count multiplier, meaning your raw hipfire eDPI equals DPI × In-Game Sensitivity and matches Counter-Strike 2 / CS:GO hipfire rotation directly.',
    },
    {
      question: 'How much total Effective HP do Evo Shields provide in Apex Legends?',
      answer:
        'Every Legend starts with 100 base Health plus Evo Shield tiers: White (50 HP → 150 total), Blue (75 HP → 175 total), Purple/Gold (100 HP → 200 total), and Red Evo (125 HP → 225 total), further modified by Fortified (−15% incoming damage) and Helmet headshot reduction.',
    },
    {
      question: 'Do any Apex Legends tools here require EA account login or overlays?',
      answer:
        'No. All calculators and converters on GamingToolsHub execute strictly client-side in your browser with zero EA sign-in or third-party executables.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Apex Legends Calculators & Tools – TTK, Sens, Evo EHP & Ranked RP Hub"
        description="Official GamingToolsHub Apex Legends directory for weapon TTK math, 0.022° sensitivity & FOV converters, Evo shield EHP, Ranked RP planners, and Heirloom trackers."
        canonicalPath="/games/apex-legends"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        <HubCodesBanner hubPath="/games/apex-legends" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <ApexIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Apex Legends
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Apex Legends hub for weapon TTK &amp; Evo Shield EHP math, 0.022° sensitivity
                    and FOV scaling, Ranked RP progression planning, and client-side match utilities.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {apexTools.length} {apexTools.length === 1 ? 'tool' : 'tools'} registered ·
                    100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Yaw Constant
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    0.022°
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Source Engine Sens
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Max Evo EHP
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    225 HP
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    100 Base + 125 Red Evo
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
          gameName="Apex Legends"
          paragraphs={[
            'Apex Legends combines high-speed movement mechanics, multi-tier armor scaling, and sustained tracking gunfights where small statistical edges decide engagements. Built on a modified Source engine with a 0.022° horizontal yaw scale, Apex lets players moving from Counter-Strike 2, Valorant, Fortnite, or Call of Duty match hipfire cm/360 turn distances and per-optic ADS multipliers across varied FOV settings. Movement specialists also drill frame-tight superglide inputs at 60–240 FPS while checking how Legend classes—Assault, Skirmisher, Recon, Controller, and Support—complement overall squad team utility.',
            'During ranked matches, squads constantly evaluate weapon TTK, headshot scaling, and full magazine damage against 150–225 Effective HP across White, Blue, Purple/Gold, and Red Evo Shields, factoring in Fortified (−15% damage) mitigation and Helmet headshot reductions. Players also track closing Ring timers and storm tick damage, plan Replicator crafting schedules, build balanced trios, and calculate net Ranked Points (RP) after tier entry costs, kills, assists, and placement multipliers. Beyond live drops, long-time collectors track their 500-pack Heirloom Shard pity counter and compare percentile rank distributions across seasonal ranked splits.',
          ]}
          guideItems={[
            {
              goal: 'Compare weapon TTK, DPS, and mag damage against White through Red Evo Shields:',
              toolName: 'Apex Legends Weapon TTK & DPS Calculator',
              path: '/tools/apex-weapon-ttk-calculator',
            },
            {
              goal: 'Convert hipfire and per-optic ADS sensitivity cleanly from CS2, Valorant, Fortnite, or CoD:',
              toolName: 'Apex Legends Sensitivity Converter',
              path: '/tools/apex-sensitivity-converter',
            },
            {
              goal: 'Calculate net Ranked Points from entry costs, placement, and eliminations across tiers:',
              toolName: 'Apex Legends Ranked Points (RP) Calculator',
              path: '/tools/apex-ranked-points-calculator',
            },
            {
              goal: 'Track your cumulative Apex Pack openings and remaining distance to the 500-pack Heirloom pity:',
              toolName: 'Apex Legends Pack & Heirloom Pity Calculator',
              path: '/tools/apex-pack-heirloom-calculator',
            },
            {
              goal: 'Check ring close countdowns, storm damage per tick, and Evo Shield EHP breakpoints:',
              toolName: 'Apex Legends Ring Timer & Zone Damage Guide',
              path: '/tools/apex-ring-timer',
            },
            {
              goal: 'Practice frame-exact jump-plus-crouch superglide timing at your monitor refresh rate:',
              toolName: 'Apex Legends Superglide Trainer & Timing Tester',
              path: '/tools/apex-superglide-trainer',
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
              aria-label="Search Apex Legends tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Apex Legends tools (e.g. TTK, sensitivity, RP, heirloom)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{apexTools.length}</strong>{' '}
            {apexTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={apexTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Apex Legends Calculators &amp; Tools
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
                  ? 'No Apex Legends tools match your search.'
                  : 'Apex Legends calculators and combat utilities are being prepared for this hub.'}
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
              <Lightbulb className="w-4 h-4" /> Apex Legends Core Mechanics Reference
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Evo Armor EHP, 0.022° Sensitivity &amp; Weapon TTK Fundamentals
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Core formulas used across Apex Legends theorycrafting for shield health breakpoints,
              per-optic ADS scaling, and Ranked RP thresholds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. Evo Shield Breakpoints
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                150 / 175 / 200 / 225 EHP
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Legends start at 100 Health and gain +50 (White), +75 (Blue), +100 (Purple/Gold),
                or +125 (Red Evo) Shield HP—before factoring Helmet headshot reductions and Fortified.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. Source Sensitivity &amp; ADS
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                0.022° Yaw Parity
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Apex shares CS2’s exact 0.022°/dot yaw constant: cm/360° = (2.54 × 360) ÷ (DPI ×
                Sens × 0.022). Per-optic ADS multipliers scale off your hipfire and 4:3/16:9 FOV.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. Heirloom &amp; Pack Pity
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Guaranteed 500th Apex Pack
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Every standard Apex Pack carries a hard 500-pack pity timer guaranteeing Mythic
                Heirloom Shards once your cumulative unopened gap reaches 500 packs.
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
            {apexFaqs.map((faq, index) => {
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
            Explore More Competitive &amp; FPS Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/valorant')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Valorant Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                eDPI Converter, Crosshair Builder, RR Climb &amp; Valorant Weapon TTK.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/cs2')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Counter-Strike 2 Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Shared 0.022° Yaw eDPI Converter, Crosshair Codes &amp; Economy Planner.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/cod')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Call of Duty Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Warzone TTK Calculator, FOV Converter &amp; Sensitivity Conversion.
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
