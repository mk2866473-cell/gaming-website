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
  Crosshair,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { Cs2Icon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface Cs2HubPageProps {
  onNavigate: (path: string) => void;
}

export default function Cs2HubPage({ onNavigate }: Cs2HubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const cs2Tools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'cs2');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return cs2Tools;
    return cs2Tools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [cs2Tools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Counter-Strike 2', path: '/games/cs2' },
  ];

  const cs2Faqs = [
    {
      question: 'How does the CS2 Crosshair share code format work?',
      answer:
        'Valve updated the Counter-Strike 2 crosshair share format on 30 Sep 2026. Official codes start with "CS" followed by 44 base-57 alphanumeric characters (encoding 32 big-endian bytes with byte 0 as the checksum). Older "CSGO-xxxxx-..." formats are retired and no longer imported by CS2.',
    },
    {
      question: 'What are the verified CS2 crosshair styles?',
      answer:
        'CS2 supports 10 numbered crosshair styles (0–9), with four verified named modes: Style 3 (Static Circle), Style 4 (Static Cross), Style 7 (Dynamic Quad, the game default), and Style 8 (Static Square).',
    },
    {
      question: 'What does "Follow Recoil" do in Counter-Strike 2?',
      answer:
        'Follow Recoil (cl_crosshair_recoil 1) causes your reticle to dynamically track the weapon spray path during sustained fire. This visually demonstrates where bullets land rather than keeping the crosshair fixed at the center of your screen.',
    },
    {
      question: 'Can I copy console commands directly into my autoexec.cfg?',
      answer:
        'Yes! The CS2 Crosshair Builder outputs all 25 console variables (including cl_crosshairstyle, cl_crosshaircolor, cl_crosshair_gap, and cl_crosshair_drawoutline) in ready-to-run autoexec format.',
    },
    {
      question: 'What tools are included in the Counter-Strike 2 suite?',
      answer:
        'The suite features 17 free tools covering crosshairs, mouse sensitivity converters (m_yaw 0.022), eDPI and cm/360 turn distance, MR12 round economy, Premier Rating progression, weapon viewmodels, sub-tick binds, practice scripts, 40s bomb timers, weapon damage, and trade-up contracts.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Counter-Strike 2 Calculators & Tools – 17 Free Tools | GamingToolsHub"
        description="Counter-Strike 2 hub featuring the live CS2 Crosshair Builder & share-code generator (current 44-character format) alongside 17 free tools for Premier, sensitivity, and economy."
        canonicalPath="/games/cs2"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Dynamic Game Codes Banner */}
        <HubCodesBanner hubPath="/games/cs2" onNavigate={onNavigate} />

        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Cs2Icon className="w-7 h-7 text-amber-400" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Counter-Strike 2
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Build and share custom reticles with the official 44-character Valve code
                    generator, convert mouse sensitivity across games, and explore 17 free tools
                    engineered for Counter-Strike 2.
                  </p>
                  <p className="text-xs font-mono text-amber-400 font-semibold tabular-nums">
                    17 free tools · 100% Client-Side Engine
                  </p>
                </div>
              </div>

              {/* Key Mechanics Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Code Format
                  </span>
                  <span className="text-xl font-bold text-amber-400 font-mono tabular-nums">
                    44-Char
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    30 Sep 2026 Spec
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Total Suite
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)] font-mono tabular-nums">
                    17 Tools
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    17 free tools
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
          gameName="Counter-Strike 2"
          paragraphs={[
            'Counter-Strike 2 blends crisp mechanical consistency with strict MR12 round-economy rules and console-driven configuration tuning. Because CS2 runs on Source 2 with sub-tick input handling and a fixed 0.022° horizontal yaw multiplier (m_yaw), players migrating from Valorant, Apex Legends, or Call of Duty regularly convert sensitivity, compare physical cm/360 mouse turn distances, check pro eDPI benchmarks, and adjust 16:9 versus 4:3 stretched aspect-ratio FOV scaling before stepping into Premier or Faceit matches.',
            "Inside competitive MR12 halves, racing to 12 round wins leaves very little room for sloppy buys: teams constantly weigh $1,400–$3,400 loss-bonus steps, eco resets, weapon armor-penetration damage formulas across distance drop-offs, and the 40-second C4 bomb timer against 10-second or 5-second defuse-kit windows. On the customization side, CS2's updated 44-character crosshair share codes, 25 crosshair cl_ console variables, Follow Recoil toggles, viewmodel offsets, jump-throw and sub-tick utility bind scripts, and noclip grenade-practice configs let players build clean autoexec.cfg setups in seconds. Beyond live matches, traders and ranked grinders track Premier Rating promotion streaks alongside 10-skin Trade-Up Contract float targets and rarity outcome probabilities.",
          ]}
          guideItems={[
            {
              goal: 'Generate valid 44-character CS2 crosshair share codes and autoexec console lines:',
              toolName: 'CS2 Crosshair Builder & Code Generator',
              path: '/tools/cs2-crosshair-builder',
            },
            {
              goal: 'Convert sensitivity 1:1 from Valorant, Apex Legends, or Call of Duty:',
              toolName: 'CS2 Sensitivity Converter',
              path: '/tools/cs2-sensitivity-converter',
            },
            {
              goal: 'Check your exact eDPI and physical cm/360 mouse turn distance:',
              toolName: 'CS2 eDPI & cm/360 Calculator',
              path: '/tools/cs2-edpi-calculator',
            },
            {
              goal: 'Plan MR12 round buys, loss-streak cash, and eco thresholds:',
              toolName: 'CS2 Economy & Buy Planner (MR12 Simulator)',
              path: '/tools/cs2-economy-planner',
            },
            {
              goal: 'Create ready-to-paste grenade, quick-buy, and utility console binds:',
              toolName: 'CS2 Bind Generator',
              path: '/tools/cs2-bind-generator',
            },
            {
              goal: 'Calculate 10-skin Trade-Up Contract output floats and rarity drop odds:',
              toolName: 'CS2 Trade-Up Float & Odds Calculator',
              path: '/tools/cs2-trade-up-calculator',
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
              aria-label="Search Counter-Strike 2 tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CS2 tools (e.g. crosshair, sensitivity, eDPI, economy, binds)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-amber-500 transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{cs2Tools.length}</strong>{' '}
            {cs2Tools.length === 1 ? 'tool' : 'tools'} (17 free tools)
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={cs2Tools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Counter-Strike 2 Calculators &amp; Tools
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
                No Counter-Strike 2 tools match your search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-amber-400 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Verified Mechanics Deep Dive */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Verified Counter-Strike 2 Specifications (§1)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Valve Share Code Architecture &amp; Autoexec Engine
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Counter-Strike 2 introduces sub-tick input architecture, a redesigned 32-byte
              checksummed share-code format, and updated competitive MR12 economy rules.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-amber-400">
                01. 30 Sep 2026 Code Format
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                44-Char Base-57 Payload
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Codes start with &quot;CS&quot; followed by 44 payload characters over a 57-char
                alphabet, mapping directly to 32 bytes with byte 0 validating the sum of bytes 1..31
                mod 256.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-[var(--accent)]">
                02. 25 Console Variables
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Autoexec Ready
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Every slider adjustment updates 25 verified Source 2 console commands, including
                cl_crosshairstyle, cl_crosshair_recoil, cl_crosshair_drawoutline, and cl_crosshair_gap.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-amber-400">
                03. Zero Data Guessing
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Client-Side Accuracy
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                All 17 tools strictly use verified game data blocks and client-side arithmetic.
                Non-editable fields preserve original imported byte data for byte-identical re-exports.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-amber-400">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {cs2Faqs.map((faq, index) => {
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
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-amber-400 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-amber-400 shrink-0 ml-2" />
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

        {/* Related Tactical & FPS Hubs */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-400" />
            Explore More Tactical &amp; Competitive Hubs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/games/valorant')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-rose-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-rose-400 transition-colors">
                  Valorant Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-rose-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                VP to USD Converter, Night Market Calculator, Spike Timer &amp; 17 tactical tools.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/league-of-legends')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-sky-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-sky-400 transition-colors">
                  League of Legends Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-sky-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                NA RP Bundle Converter, LP Climb, Ability Haste &amp; 22 Summoner’s Rift tools.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/pubg-mobile')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-amber-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-amber-400 transition-colors">
                  PUBG Mobile &amp; BGMI Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-amber-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                5-Group Sensitivity Generator, UC Pack Optimizer &amp; Ballistic Calculators.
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
