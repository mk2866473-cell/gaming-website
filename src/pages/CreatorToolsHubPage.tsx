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
  Palette,
  Search,
  Sparkles,
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';

interface CreatorToolsHubPageProps {
  onNavigate: (path: string) => void;
}

export default function CreatorToolsHubPage({ onNavigate }: CreatorToolsHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const creatorTools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'creator-tools' || t.creatorHub === true);
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return creatorTools;
    return creatorTools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [creatorTools, searchQuery]);

  const breadcrumbs = [{ name: 'Creator Tools', path: '/creator-tools' }];

  const itemList = useMemo(() => {
    return creatorTools.map((tool) => ({
      name: tool.name,
      url: `https://gamingtoolshub.com/tools/${tool.slug}`,
    }));
  }, [creatorTools]);

  const creatorFaqs = [
    {
      question: 'How do Creator Tools work without uploading my files?',
      answer:
        'Every editor and maker in Creator Tools runs 100% locally inside your web browser using client-side Canvas, SVG, audio, and file APIs. Your artwork, assets, and exports never leave your device.',
    },
    {
      question: 'What can I do with tools in the Creator Tools hub?',
      answer:
        'These are free browser-based editors and makers where you design, customize, and preview your creation interactively, then download the finished file straight to your computer or phone.',
    },
    {
      question: 'Do I need an account or paid software to download finished files?',
      answer:
        'No account, watermark removal fee, or desktop installation is required. Open any tool in the suite, build what you need, and export your finished file directly.',
    },
  ];

  const toolCountLabel = `${creatorTools.length} ${creatorTools.length === 1 ? 'free tool' : 'free tools'}`;

  return (
    <>
      <SEOHead
        title="Creator Tools – Free Browser-Based Editors & File Makers | GamingToolsHub"
        description="Free browser-based editors and makers where you design something and download the finished file. Everything runs locally in your browser — nothing is uploaded."
        canonicalPath="/creator-tools"
        breadcrumbs={breadcrumbs}
        pageType="CollectionPage"
        itemList={itemList}
      />

      <div className="space-y-10 sm:space-y-12">
        {/* Breadcrumb & Hero Header */}
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
                  <Palette className="w-7 h-7 text-violet-400" />
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Creator Tools
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                    Free browser-based editors and makers where you design something and download the finished file —
                    everything runs in the browser, nothing is uploaded.
                  </p>
                  <p className="text-xs font-mono text-violet-400 font-semibold tabular-nums">
                    {toolCountLabel} · Client-Side Editors &amp; File Makers
                  </p>
                </div>
              </div>

              {/* Key Suite Snapshot */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Suite Size
                  </span>
                  <span className="text-xl font-bold text-violet-400 font-mono tabular-nums">
                    {creatorTools.length} {creatorTools.length === 1 ? 'Tool' : 'Tools'}
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Editors &amp; Makers
                  </span>
                </div>
                <div className="bg-[var(--bg)] p-3 rounded-xl border border-[var(--border)] text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] block">
                    Privacy First
                  </span>
                  <span className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
                    In-Browser
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block mt-0.5 tabular-nums">
                    Nothing Uploaded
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
              aria-label="Search creator tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search creator tools..."
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500 transition-all"
            />
          </div>

          <div className="text-xs text-[var(--muted)] font-mono tabular-nums self-center sm:self-auto">
            Showing <strong className="text-[var(--text)]">{filteredTools.length}</strong> of{' '}
            <strong className="text-[var(--text)]">{creatorTools.length}</strong>{' '}
            {creatorTools.length === 1 ? 'tool' : 'tools'}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={creatorTools}
          onNavigate={onNavigate}
        />

        {/* Dynamic Tools Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-bold text-[var(--text)]">
              Browser-Based Editors &amp; Makers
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
          ) : creatorTools.length === 0 ? (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-10 text-center space-y-3">
              <p className="text-base text-[var(--text-soft)] font-semibold">
                Creator Tools are arriving soon.
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] max-w-xl mx-auto leading-relaxed">
                This hub will host free browser-based editors and file makers that run entirely on your device —
                design right in your browser and download the finished file with zero server uploads.
              </p>
            </div>
          ) : (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-10 text-center space-y-3">
              <p className="text-base text-[var(--text-soft)] font-semibold">
                No creator tools match your search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-[var(--surface-raised)] hover:bg-[var(--border)] text-violet-400 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Workflow Deep Dive */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 border-b border-[var(--border)] pb-6">
            <span className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Local Creation Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
              Design in the Browser &amp; Export Locally
            </h2>
            <p className="text-sm text-[var(--muted)] max-w-3xl">
              Every creator utility processes graphics, layouts, and files directly on your device without server round-trips or uploads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[var(--text-soft)]">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-violet-400">
                01. Interactive Canvas &amp; Controls
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Design Directly in Your Tab
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Adjust dimensions, colors, layers, and layouts in real time with instant visual previews and zero desktop software installs.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-emerald-400">
                02. Private Client-Side Processing
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Nothing Is Uploaded
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Images, textures, and configurations stay inside browser memory on your own machine—no cloud queues or external storage.
              </p>
            </div>

            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-violet-400">
                03. Instant File Download
              </div>
              <h3 className="font-bold text-[var(--text)] text-base">
                Save the Finished File
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                When your design is ready, export and download the finished file immediately with clean output ready for your project or game.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-violet-400">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {creatorFaqs.map((faq, index) => {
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
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-[var(--text)] hover:text-violet-400 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-violet-400 shrink-0 ml-2" />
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
            <Compass className="w-5 h-5 text-violet-400" />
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
              onClick={() => onNavigate('/device-testers')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-emerald-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-emerald-400 transition-colors">
                  Device Testers Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-emerald-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Mouse DPI Analyzer, CPS, Polling Rate, Monitor Hz, and 17 free device testers.
              </p>
            </div>

            <div
              onClick={() => onNavigate('/games/minecraft')}
              className="bg-[var(--surface)] border border-[var(--border)] hover:border-violet-500/50 rounded-2xl p-4 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text)] text-sm group-hover:text-violet-400 transition-colors">
                  Minecraft Hub
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-violet-400 transition-colors" />
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">
                Circle Generator, Pixel Art, Nether Portal Linker &amp; voxel building utilities.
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
