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
  Cpu,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';

interface PcToolsHubPageProps {
  onNavigate: (path: string) => void;
}

export default function PcToolsHubPage({ onNavigate }: PcToolsHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const pcTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'pc-tools');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return pcTools;
    return pcTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [pcTools, searchQuery]);

  const breadcrumbs = [
    { name: 'PC & Device Tools', path: '/pc-tools' },
    { name: 'PC Tools', path: '/pc-tools' },
  ];

  const pcFaqs = [
    {
      question: 'What tools are included in the PC Tools suite?',
      answer:
        'The PC Tools section contains 4 free tools: Game Compatibility Checker, Game Storage Planner, Download Time Calculator, and Universal FOV Converter.',
    },
    {
      question: 'How does the Game Compatibility Checker evaluate your PC?',
      answer:
        'It compares specs on paper against requirements you copy from the game’s store page: RAM (GB) and free storage (GB) compare arithmetically, CPU and GPU use your own Weaker/Same/Stronger pick, and the overall verdict equals the weakest part. It is not a benchmark and makes no FPS estimates.',
    },
    {
      question: 'Why does a 1,000 GB drive show less free space in Windows?',
      answer:
        'Drive labels use decimal gigabytes (1 GB = 1,000,000,000 bytes), whereas Windows reports binary gibibytes (1 GiB = 1,073,741,824 bytes), so a 1,000 GB drive appears as roughly 931 GiB. Always check Windows free space before entering game install sizes copied from store pages.',
    },
    {
      question: 'How does FOV conversion work between different game engines?',
      answer:
        'Games project 3D worlds using different angle references: horizontal 16:9, vertical degrees, or 4:3 base. The FOV converter uses arc-tangent trigonometry to match your exact visual field across engines.',
    },
  ];

  return (
    <>
      <SEOHead
        title="PC Gaming Tools – 4 Free Tools | GamingToolsHub"
        description="Explore 4 free PC gaming tools: Game Compatibility Checker, Game Storage Planner, Download Time Calculator, and Universal FOV Converter."
        canonicalPath="/pc-tools"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shrink-0">
                  <Cpu className="w-7 h-7 text-cyan-400" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    PC Tools
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Optimize your PC gaming rig with precision utilities: check hardware compatibility,
                    budget SSD storage headroom, calculate download durations, and match FOV angles across game engines.
                  </p>
                  <p className="text-xs font-mono text-cyan-400 font-semibold tabular-nums">
                    4 free tools · Hardware &amp; Utility Suite
                  </p>
                </div>
              </div>

              {/* Key Suite Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Suite Size
                  </span>
                  <span className="text-xl font-bold text-cyan-400 font-mono tabular-nums">
                    4 Free Tools
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    PC Hardware &amp; OS
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Zero Lag
                  </span>
                  <span className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
                    Client-Side
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Instant Calculations
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Search & Dynamic Count */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
            <input
              type="text"
              aria-label="Search PC tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PC tools (e.g. compatibility, storage, download, FOV)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-cyan-500 transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{pcTools.length}</strong>{' '}
            {pcTools.length === 1 ? 'tool' : 'tools'} (4 free tools)
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={pcTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              PC Gaming Utilities
            </h2>
          </div>

          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools.map((tool, idx) => (
                <React.Fragment key={tool.id}>
                  {idx === 2 && (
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
                No PC tools match your search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-cyan-400 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Performance Deep Dive */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> PC Rig Diagnostics
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              System Headroom &amp; Trigonometric Engine Matching
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Accurate mathematical models translate broadband bandwidth, storage provisions, and projection geometries with zero guesswork.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-cyan-400">
                01. Store-Page Spec Check
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Weakest-Part Overall Verdict
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Compares your entered RAM (GB), free storage (GB), and CPU/GPU picks directly against copied store-page requirements—no invented hardware rankings or FPS promises.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-emerald-400">
                02. Drive Budget &amp; GiB Math
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                1,000 GB ≈ 931 GiB in Windows
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Sum install sizes copied from store pages, verify total needed against free capacity, and identify the largest entries to clear if space runs short.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-cyan-400">
                03. Angular Sensitivity
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Matching FOV Projections
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Horizontal and vertical FOVs scale mouse flick distances differently. Keeping exact focal ratio matches protects hard-earned aim muscle memory.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-cyan-400">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {pcFaqs.map((faq, index) => {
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
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-cyan-400 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-cyan-400 shrink-0 ml-2" />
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

        {/* Related Hub Navigation */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-400" />
            Explore More Suites
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/device-testers')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-cyan-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-cyan-400 transition-colors">
                  Device Testers Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-cyan-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Mouse DPI Analyzer, CPS, Polling Rate, Monitor Hz, and 17 free device testers.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/cs2')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-amber-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-amber-400 transition-colors">
                  Counter-Strike 2 Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-amber-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Crosshair Share Codes, Sensitivity Converter, eDPI &amp; 17 free CS2 tools.
              </p>
            </div>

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
                VP to USD, Crosshairs, Sensitivity &amp; 14 free Valorant tools.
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
