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
import { PubgMobileIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface PubgMobileHubPageProps {
  onNavigate: (path: string) => void;
}

export default function PubgMobileHubPage({ onNavigate }: PubgMobileHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const pubgTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'pubg-mobile');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return pubgTools;
    return pubgTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [pubgTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'PUBG Mobile & BGMI Hub', path: '/games/pubg-mobile' },
  ];

  const pubgFaqs = [
    {
      question: 'Are PUBG Mobile and BGMI sensitivity settings the same?',
      answer:
        'Yes. PUBG Mobile and Battlegrounds Mobile India (BGMI) share the exact same 5-group sensitivity architecture (Free Look, Camera, ADS, Gyroscope, and ADS Gyroscope), 1–300% Camera/ADS limits, and 1–400% Gyroscope limits.',
    },
    {
      question: 'Why does the generator not generate a 19-digit cloud share code directly?',
      answer:
        '19-digit cloud share codes are generated solely by Krafton’s servers when a player uploads a layout from inside the game. Enter the numeric profile generated here in-game and upload your layout via Settings → Sensitivity → Cloud Management → Search Method.',
    },
    {
      question: 'What are the verified slider bounds in PUBG Mobile & BGMI?',
      answer:
        'Camera (Free Look), Camera, and ADS sliders run from 1% to 300%, while Gyroscope and ADS Gyroscope sliders run from 1% to 400%. The generator also bounds interpolated profiles by the §1b sanity ranges and clearly flags any clamped values.',
    },
    {
      question: 'Why do I need to specify full 6x vs. zoomed-down 3x for the 6x scope?',
      answer:
        'A 6x scope can be zoomed down to 3x in-game. Players who zoom 6x down to 3x for mid-range AR sprays need different Camera, ADS, and Gyroscope values than players using full 6x sniper magnification.',
    },
  ];

  return (
    <>
      <SEOHead
        title="PUBG Mobile & BGMI Calculators & Tools – Sensitivity Generator & 13-Tool Hub"
        description="PUBG Mobile & BGMI hub featuring the live 5-group Sensitivity Generator (Camera, ADS, Gyroscope, ADS Gyroscope, Free Look with §1b sanity bounds) and all 13 registered suite utilities."
        canonicalPath="/games/pubg-mobile"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/pubg-mobile" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <PubgMobileIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    PUBG Mobile &amp; BGMI Calculators &amp; Tools
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Generate complete 5-group sensitivity profiles across Camera, ADS, Gyroscope,
                    ADS Gyroscope, and Free Look for PUBG Mobile and Battlegrounds Mobile India
                    (BGMI), bounded by verified §1b sanity ranges.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {pubgTools.length} {pubgTools.length === 1 ? 'tool' : 'tools'} registered ·
                    100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Camera &amp; ADS
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    1–300%
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">
                    Slider Bounds
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Gyroscope Cap
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    1–400%
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">
                    Off / Scope On / Always On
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
          gameName="PUBG Mobile & BGMI"
          paragraphs={[
            'PUBG Mobile and Battlegrounds Mobile India (BGMI) revolve around recoil stability, scope-level sensitivity tuning, weapon damage breakpoints, and long-term upgrade planning. Because both titles share an identical five-group slider architecture—Free Look, Camera, ADS, Gyroscope, and ADS Gyroscope—players switching phones, toggling Always-On gyroscope, or hopping between mobile touch controls and official PC emulators constantly adjust 1–300% touch and 1–400% gyro values. Even switching a 6x scope down to 3x for mid-range M416 or SCAR-L sprays demands balanced red-dot, 3x, and sniper scaling to keep crosshairs steady.',
            'Inside ranked Erangel and Miramar lobbies, combat math matters just as much as aim: players compare helmet and vest mitigation, shots-to-kill, and millisecond TTK across ARs, SMGs, and bolt-action rifles while tracking K/D ratios and RP gains toward Ace or Conqueror tiers. Outside matches, spenders plan Unknown Cash (UC) budgets using real pack bonus tiers, calculate exact Material and Paint requirements for upgradable Gun Lab Mythic finishes, and test Lucky Spin drop odds before committing UC. You can also generate Unicode nicknames and clan tags ready for rename cards.',
          ]}
          guideItems={[
            {
              goal: 'Generate a complete 5-group touch and gyroscope profile calibrated to your device:',
              toolName: 'PUBG Mobile & BGMI Sensitivity Generator',
              path: '/tools/pubg-mobile-sensitivity-generator',
            },
            {
              goal: 'Transfer your existing sensitivity layout cleanly onto a new phone or tablet:',
              toolName: 'PUBG Mobile & BGMI Sensitivity Converter',
              path: '/tools/pubg-mobile-sensitivity-converter',
            },
            {
              goal: 'Compare helmet and vest shots-to-kill, bullet damage, and TTK across loadouts:',
              toolName: 'PUBG Mobile & BGMI Damage & TTK Calculator',
              path: '/tools/pubg-mobile-damage-calculator',
            },
            {
              goal: 'Find the cheapest UC pack combinations and check bonus Unknown Cash per dollar:',
              toolName: 'PUBG Mobile & BGMI UC Pack Optimizer',
              path: '/tools/pubg-mobile-uc-pack-optimizer',
            },
            {
              goal: 'Calculate total Materials, Paint, and UC needed for upgradable Gun Lab skins:',
              toolName: 'PUBG Mobile & BGMI Gun Lab Calculator',
              path: '/tools/pubg-mobile-gun-lab-calculator',
            },
            {
              goal: 'Plan daily matches and RP gains required to reach Ace, Ace Dominator, or Conqueror:',
              toolName: 'PUBG Mobile & BGMI Rank Points Planner',
              path: '/tools/pubg-mobile-rank-points-planner',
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
              aria-label="Search PUBG Mobile and BGMI tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PUBG Mobile & BGMI tools (e.g. sensitivity, uc, damage, kd)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{pubgTools.length}</strong>{' '}
            {pubgTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={pubgTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              PUBG Mobile &amp; BGMI Tools &amp; Calculators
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
                No PUBG Mobile &amp; BGMI tools match your search.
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

        {/* Mechanics Overview */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-[var(--primary-light)] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> PUBG Mobile &amp; BGMI Sensitivity Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              5 Slider Groups, §1b Sanity Bounds &amp; Cloud Codes
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Krafton publishes no official default sensitivity formulas. Our live generator anchors
              to a transparent Community Preset and bounds interpolated profiles strictly inside
              verified slider caps and §1b sanity bands.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. Five Slider Groups
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Free Look, Camera, ADS &amp; Gyro
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Covers Camera (Free Look), Camera, ADS (1–300%), Gyroscope, and ADS Gyroscope
                (1–400%) across TPP/FPP No Scope, Aim, Red Dot/Holo, 2x, 3x, 4x, 6x, and 8x optics.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. 6x-to-3x Scope Zoom
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Zoom Magnification Awareness
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Because a 6x scope can be zoomed down to 3x in-game, you can toggle the 6x row
                between Full 6x sniping values and Zoomed-Down 3x AR spray targets.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. Krafton Cloud Codes
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Server-Issued 19-Digit Codes
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Only Krafton’s servers issue valid 19-digit share codes. Enter your numeric values
                in-game and upload via Settings → Sensitivity → Cloud Management → Search Method.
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
            {pubgFaqs.map((faq, index) => {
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
            Explore More Shooter &amp; Mobile Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/fortnite')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Fortnite Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                eDPI Calculators, Weapon Damage, Distance &amp; Season XP Pacers.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/fps')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  FPS &amp; Aim Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Mouse Polling Rate Test, True-DPI Analyzer &amp; Monitor-Distance ADS.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/osrs')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  Old School RuneScape Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                23-Skill XP Planner, Combat, Max Hit, DPS &amp; Drop Probability.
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
