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
  Mouse,
  Search,
  Sparkles,
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';

interface DeviceTestersHubPageProps {
  onNavigate: (path: string) => void;
}

export default function DeviceTestersHubPage({ onNavigate }: DeviceTestersHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const deviceTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'device-testers');
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return deviceTools;
    return deviceTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [deviceTools, searchQuery]);

  const breadcrumbs = [
    { name: 'PC & Device Tools', path: '/device-testers' },
    { name: 'Device Testers', path: '/device-testers' },
  ];

  const deviceFaqs = [
    {
      question: 'What tools are included in the Device Testers hub?',
      answer:
        'The Device Testers suite features 17 free tools: Mouse DPI Analyzer, CPS Test, Polling Rate Test, Reaction Time Test, Keyboard Ghosting & NKRO Test, Mouse Double Click Test, Monitor Refresh Rate (Hz) Test, Dead Pixel Test, Microphone Test, Webcam Test, Speaker & Headphone Test, Gamepad Tester, Stick Drift Test, Controller Vibration Test, Frame Skipping Test, Online Keyboard Tester, and Browser Aim Trainer.',
    },
    {
      question: 'How does the Mouse DPI Analyzer measure true sensor DPI?',
      answer:
        'It uses the browser Pointer Lock API to capture raw, unaccelerated mouse counts across a known physical drag distance (inches or cm). It divides counts by inches to report true DPI, sensor deviation percentage, and compensated sensitivity.',
    },
    {
      question: 'Why does physical sensor DPI commonly deviate from the advertised DPI box rating?',
      answer:
        'Real-world optical sensors regularly exhibit 1% to 6% manufacturing tolerance deviation. Variance in lens assembly distance, mouse skate thickness, and mousepad weave affect the focal length of the optical sensor.',
    },
    {
      question: 'Do I need to install any software or drivers to use these hardware testers?',
      answer:
        'No. Every tester in the suite runs 100% client-side in your modern web browser using standardized HTML5 APIs (Pointer Lock, Gamepad API, Web Audio API, WebRTC, and requestAnimationFrame) with zero installation required.',
    },
  ];

  return (
    <>
      <SEOHead
        title="Device Testers & Hardware Diagnostics – 17 Free Tools | GamingToolsHub"
        description="Benchmark and diagnose your gaming peripherals with 17 free tools: Mouse DPI Analyzer, CPS Test, Polling Rate, Keyboard Ghosting, Stick Drift, and Monitor Hz."
        canonicalPath="/device-testers"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <Mouse className="w-7 h-7 text-emerald-400" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Device Testers
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Test and calibrate your gaming hardware: measure true optical mouse DPI with Pointer Lock,
                    detect double-click chatter, test controller stick drift, check monitor refresh rates, and audit keyboard ghosting.
                  </p>
                  <p className="text-xs font-mono text-emerald-400 font-semibold tabular-nums">
                    17 free tools · Peripheral &amp; Hardware Diagnostics
                  </p>
                </div>
              </div>

              {/* Key Suite Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Suite Size
                  </span>
                  <span className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
                    17 Free Tools
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Mice, Keys, Monitors, Audio
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Driverless
                  </span>
                  <span className="text-xl font-bold text-cyan-400 font-mono tabular-nums">
                    Pure Web APIs
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Pointer Lock &amp; Gamepad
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
              aria-label="Search device testers"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search device testers (e.g. mouse DPI, CPS, polling rate, keyboard, gamepad)..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-emerald-500 transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{deviceTools.length}</strong>{' '}
            {deviceTools.length === 1 ? 'tool' : 'tools'} (17 free tools)
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={deviceTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Hardware &amp; Peripheral Diagnostics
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
                No device testers match your search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-emerald-400 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Verified Protocols Deep Dive */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Hardware Test Protocols
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Pointer Lock Capture &amp; Browser Measurement Protocols
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Follow standard browser API setup steps to ensure clean, repeatable peripheral diagnostics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-emerald-400">
                01. Disable OS Pointer Acceleration
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Enhance Pointer Precision OFF
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Windows pointer acceleration warps motion counts based on stroke velocity. Turn off Enhance Pointer Precision in Windows Mouse Properties before running DPI and sensitivity tests.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-cyan-400">
                02. 3-Pass Physical Averaging
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Mitigating Human Measurement Error
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Align the mouse against a physical ruler, drag slowly in one smooth stroke, and average 3 passes to isolate true sensor DPI from human start/stop hand jitter.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-emerald-400">
                03. Sensor Variance Context
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Normal Manufacturing Spread
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Optical sensors deviate between 1% and 6% across manufacturers. Use compensated sensitivity to adjust your in-game slider to restore exact physical cm/360 rotation.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-emerald-400">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {deviceFaqs.map((faq, index) => {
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
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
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
            <Compass className="w-5 h-5 text-emerald-400" />
            Explore More Suites
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('/pc-tools')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-cyan-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-cyan-400 transition-colors">
                  PC Tools Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-cyan-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Game Compatibility Checker, Storage Planner, Download Calculator &amp; FOV Converter (4 free tools).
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
              onClick={() => onNavigate('/games/eafc')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-violet-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-violet-400 transition-colors">
                  EA FC Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-violet-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                EA FC 27 Chemistry Calculator, SBC Rating, FC Points &amp; 13 free tools.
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
