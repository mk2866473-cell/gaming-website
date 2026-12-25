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
import { FreeFireIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface FreeFireHubPageProps {
  onNavigate: (path: string) => void;
}

export default function FreeFireHubPage({ onNavigate }: FreeFireHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const freeFireTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'free-fire');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return freeFireTools;
    return freeFireTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [freeFireTools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Free Fire & Free Fire MAX', path: '/games/free-fire' },
  ];

  const freeFireFaqs = [
    {
      question: 'Are Free Fire and Free Fire MAX sensitivity settings the same?',
      answer:
        'Yes. Both Free Fire and Free Fire MAX use the exact same six sliders on the post-16 Apr 2024 OB44 scale (0–200): General, Red Dot, 2x Scope, 4x Scope, Sniper Scope, and Free Look, plus Fire Button Size (default 49%).',
    },
    {
      question: 'Does Free Fire have gyroscope sensitivity settings?',
      answer:
        'No. Officially, Free Fire and Free Fire MAX only have six touch sensitivity sliders (0–200) and have no gyroscope sensitivity option.',
    },
    {
      question: 'Why do 2–3 GB RAM phones get higher numbers than 8–12 GB+ phones?',
      answer:
        'Across verified sensitivity guides, lower RAM / lower FPS devices scale higher to compensate for touch latency and lower frame pacing, while flagship devices scale lower. Every generator output stays bounded by [0, 200] and §1b sanity ranges.',
    },
    {
      question: 'Are Free Fire sensitivity settings synced to my account?',
      answer:
        'No. Free Fire stores sensitivity sliders locally per device rather than per account, so switching phones requires entering or converting your values.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Free Fire & Free Fire MAX Calculators & Tools – Sensitivity Generator & 15-Tool Hub"
        description="Free Fire & Free Fire MAX hub featuring the live OB44 0–200 Sensitivity Generator & Headshot Tuner with §1a/§1c Community Presets and §1b sanity bounds, plus all 15 registered suite tools."
        canonicalPath="/games/free-fire"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/free-fire" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <FreeFireIcon className="w-7 h-7" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Free Fire &amp; Free Fire MAX
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Generate 6-slider OB44 sensitivity profiles on the 0–200 scale, apply verified
                    Headshot &amp; Drag Tuner symptom fixes, and explore all 15 registered Free
                    Fire &amp; Free Fire MAX tools.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {freeFireTools.length}{' '}
                    {freeFireTools.length === 1 ? 'tool' : 'tools'} registered · 100% Client-Side
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    OB44 Scale
                  </span>
                  <span className="text-xl font-bold text-[var(--primary-light)] font-mono tabular-nums">
                    0–200
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">
                    6 Touch Sliders
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Fire Button
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    49%
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5">
                    30–60% Range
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
          gameName="Free Fire & Free Fire MAX"
          paragraphs={[
            'Free Fire and Free Fire MAX demand razor-sharp drag-shot control, fast close-quarters gunplay, and smart Diamond budgeting across frequent in-game events. Since the OB44 update expanded touch sensitivity sliders to a unified 0–200 scale—covering General, Red Dot, 2x Scope, 4x Scope, Sniper Scope, and Free Look without any gyroscope option—players moving between budget 2–4 GB RAM phones, 120 Hz gaming flagships, or older pre-OB44 settings routinely convert and fine-tune slider sensitivity alongside Fire Button sizes (30–60%) to eliminate recoil over-drag or frustrating chest-locking.',
            'In Clash Squad and Battle Royale ranked matches, weapon balance shifts quickly around vest levels, armor penetration, headshot multipliers, and close-range SMG versus shotgun TTK matchups, prompting competitive squads to check damage numbers before locking loadouts. Outside live combat, players calculate Heroic and Grandmaster rank push schedules, track Battle Royale and Clash Squad K/D stats, budget Evo Gun level 1–7 upgrade tokens, simulate Evo Vault spin probabilities, and optimize Diamond top-up packs in local currency. Custom Unicode nickname and guild name stylers also help competitive squads stand out.',
          ]}
          guideItems={[
            {
              goal: 'Build an OB44 0–200 six-slider sensitivity profile tailored to your phone RAM and playstyle:',
              toolName: 'Free Fire & MAX Sensitivity Generator',
              path: '/tools/free-fire-sensitivity-generator',
            },
            {
              goal: 'Fix missed drag-shots, chest-locks, or overshooting with symptom-based slider tweaks:',
              toolName: 'Free Fire & MAX Headshot Sensitivity Tuner',
              path: '/tools/free-fire-headshot-sensitivity-tuner',
            },
            {
              goal: 'Compare gun damage, armor penetration, headshot multipliers, and TTK against vests:',
              toolName: 'Free Fire & MAX Damage & TTK Calculator',
              path: '/tools/free-fire-damage-ttk-calculator',
            },
            {
              goal: 'Count exact Evolution Tokens and Diamonds needed to max an Evo Gun from Level 1 to 7:',
              toolName: 'Free Fire & MAX Evo Gun Token Calculator',
              path: '/tools/free-fire-evo-gun-token-calculator',
            },
            {
              goal: 'Find the most cost-effective Diamond bundle combinations for Mystery Shop or store offers:',
              toolName: 'Free Fire & MAX Diamond Pack Optimizer',
              path: '/tools/free-fire-diamond-pack-optimizer',
            },
            {
              goal: 'Plan your Clash Squad or Battle Royale RP climb toward Heroic and Grandmaster:',
              toolName: 'Free Fire & MAX Rank Push Planner',
              path: '/tools/free-fire-rank-push-planner',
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
              aria-label="Search Free Fire tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Free Fire tools (e.g. sensitivity, headshot, evo, diamonds)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{freeFireTools.length}</strong>{' '}
            {freeFireTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={freeFireTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Free Fire &amp; Free Fire MAX Calculators &amp; Tools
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
                No Free Fire tools match your search.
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
              <Lightbulb className="w-4 h-4" /> Free Fire Sensitivity System (§1)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              6 Touch Sliders, OB44 (0–200) Scale &amp; Headshot Drag Rules
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Since the 16 Apr 2024 OB44 patch, all six Free Fire &amp; Free Fire MAX sliders
              span 0–200 and save per device. Starting baselines use clearly labeled Community
              Presets bounded inside §1b sanity ranges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                01. Six Sliders (No Gyro)
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                General Through Free Look
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Includes General, Red Dot, 2x Scope, 4x Scope, Sniper Scope, and Free Look on the
                0–200 scale, plus Fire Button Size (default 49%, range 30–60%).
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. RAM-Tier Direction
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                2–3 GB Higher, Flagships Lower
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Uses SensiAI Pro community RAM-tier tables (2–3 GB DPI ~390–460 up to 8–12 GB+
                DPI ~640) bounded inside verified §1b sanity ranges.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--primary-light)]">
                03. Built-In Headshot Tuner
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Verified Drag Symptom Fixes
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Applies −5 if drag flies over head, +5 General &amp; Red Dot if drag stops at chest,
                −10 for scope shake, +5 for slow tracking, and −5 all if too high.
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
            {freeFireFaqs.map((faq, index) => {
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
              onClick={() => onNavigate('/games/pubg-mobile')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  PUBG Mobile &amp; BGMI Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                5-Group Sensitivity Generator, UC Optimizer, Gun Lab &amp; Damage Calculators.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/fortnite')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--accent)] transition-colors">
                  Fortnite Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                eDPI Calculators, Weapon Damage, Distance &amp; Season XP Pacers.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/fps')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-[var(--primary-light)] transition-colors">
                  FPS &amp; Aim Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--primary-light)] transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Mouse Polling Rate Test, True-DPI Analyzer &amp; Monitor-Distance ADS.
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
