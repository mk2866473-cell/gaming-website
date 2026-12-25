/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { TOOLS } from '../data/gamesAndTools';
import { getGameIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';
import { GTA6_CHEATS, GTA6_CHEATS_LAST_CHECKED } from '../data/gta6Data';

interface Gta6HubPageProps {
  onNavigate: (path: string) => void;
}

export default function Gta6HubPage({ onNavigate }: Gta6HubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const gta6Tools = useMemo(() => {
    return TOOLS.filter((t) => t.gameId === 'gta6');
  }, []);

  const cheatSummary = useMemo(() => {
    let verified = 0;
    let unconfirmed = 0;
    let undiscovered = 0;
    for (const c of GTA6_CHEATS) {
      if (c.inputStatus === 'verified') verified += 1;
      else if (c.inputStatus === 'unconfirmed') unconfirmed += 1;
      else undiscovered += 1;
    }
    return {
      total: GTA6_CHEATS.length,
      verified,
      unconfirmed,
      undiscovered
    };
  }, []);

  const filteredTools = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return gta6Tools;
    return gta6Tools.filter((tool) => {
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [gta6Tools, searchQuery]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Grand Theft Auto VI', path: '/games/gta-6' }
  ];

  const faqs = [
    {
      q: 'How do you enter cheat codes in Grand Theft Auto VI (GTA 6)?',
      a: 'Finish the main story first, press Up on the D-pad to open your in-game phone, hold L1 (PS5) or LB (Xbox) and press R1 or RB, then enter the D-pad sequence. Sequences are identical on PS5 and Xbox Series X|S.'
    },
    {
      q: 'Why do GTA 6 cheats stay locked even if I know the D-pad sequence?',
      a: 'Every cheat in Grand Theft Auto VI stays locked until the credits roll after finishing the main story, and most cheats also require completing a specific unlock challenge first.'
    },
    {
      q: 'Do GTA 6 cheats disable trophies, achievements, and saving?',
      a: 'Yes. Activating a cheat disables trophies and achievements for the rest of that play session, and you cannot save the game while a cheat is active. Always make a clean save before using cheats.'
    }
  ];

  return (
    <div className="space-y-8 font-sans text-[var(--text)]">
      <SEOHead
        title="Grand Theft Auto VI (GTA 6) Tools & Cheat Code Finder"
        description="Verified Grand Theft Auto VI (GTA 6) cheat codes and utilities for PS5 and Xbox Series X|S: search all 61 cheats, check unlock challenges, and copy verified D-pad inputs."
        canonicalPath="/games/gta-6"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Dynamic Game Codes Banner */}
      <HubCodesBanner hubPath="/games/gta-6" onNavigate={onNavigate} />

      {/* Breadcrumb & Hero Header */}
      <div>
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
              {getGameIcon('gta6', 'w-7 h-7')}
            </div>
            <div className="space-y-2 min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                Grand Theft Auto VI Tools &amp; Cheats
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                Search all {cheatSummary.total} GTA 6 cheat codes, track unlock conditions, and copy verified D-pad sequences for PS5 and Xbox Series X|S.
              </p>
              <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                {gta6Tools.length} {gta6Tools.length === 1 ? 'tool' : 'tools'} · {cheatSummary.total} cheats ({cheatSummary.verified} verified) · Last checked {GTA6_CHEATS_LAST_CHECKED}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Grand Theft Auto VI"
        paragraphs={[
          'Grand Theft Auto VI brings players back to Leonida and Vice City, where completionists, sandbox explorers, and achievement hunters carefully separate clean story-mode saves from chaotic free-roam cheat sessions. Unlike classic titles where every button code works from minute one, GTA 6 locks its 61 cheat codes behind finishing the main storyline and clearing specific unlock challenges across PS5 and Xbox Series X|S. Because activating a cheat immediately disables saving, trophies, and achievements for that active session, players verify exact unlock requirements before testing any vehicle spawn or wanted-level code.',
          'Inputting codes also works differently across Leonida: players open the in-game phone using Up on the D-pad, hold L1 or LB alongside R1 or RB, and enter shared platform D-pad sequences—making accurate filtering between verified codes, unconfirmed entries, and undiscovered unlocks essential for avoiding wasted reloads. Keeping track of checked codes and clean manual save slots lets Vice City players experiment safely with weather shifts, fast vehicles, and sandbox chaos without jeopardizing 100% completion progress.',
        ]}
        guideItems={[
          {
            goal: 'Search all 61 GTA 6 cheats, check post-story unlock challenges, and copy PS5 or Xbox D-pad inputs:',
            toolName: 'GTA 6 Cheat Code Finder',
            path: '/tools/gta-6-cheat-code-finder',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={gta6Tools}
        onNavigate={onNavigate}
      />

      {/* Search & Tool Directory */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search GTA 6 tools"
            placeholder="Search GTA 6 tools (Cheat Code Finder, D-pad codes...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-3 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
          />
        </div>

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 3 && (
                  <div className="col-span-full">
                    <AdLayout.HubInFeed />
                  </div>
                )}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate('/tools/' + slug)}
                />
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-[var(--muted)] bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-xl">
            No GTA 6 tools found matching your query.
          </div>
        )}
      </div>

      {/* Verified Strategy FAQ */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
          <h2 className="text-lg font-bold text-white">Grand Theft Auto VI Cheat Code FAQs</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border border-[var(--border)] rounded-xl overflow-hidden bg-[rgba(7,11,25,0.6)]">
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--text)] hover:text-white cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaqIndex === idx ? (
                  <ChevronUp className="w-4 h-4 text-[var(--primary-light)]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--muted)]" />
                )}
              </button>
              {openFaqIndex === idx && (
                <div className="px-4 pb-4 text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--border)] pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Hub Above Footer Banner Ad Slot */}
      <AdLayout.HubAboveFooter />
    </div>
  );
}
