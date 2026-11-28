/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Clock, Globe, HelpCircle } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import { getGameIcon } from '../components/GameIcons';
import {
  RESET_TIMER_FAQS,
  RESET_TIMER_GAMES,
  RELATED_RESET_HUBS,
  formatCountdownParts,
  formatLocalResetLabel,
  getNextResetTimestamp
} from '../data/resetTimers';

interface ResetTimersPageProps {
  onNavigate: (path: string) => void;
}

export default function ResetTimersPage({ onNavigate }: ResetTimersPageProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [localTzName, setLocalTzName] = useState<string>('Local Time');

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setLocalTzName(tz);
    } catch {
      // Fallback to generic label if Intl timezone is unavailable
    }

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Reset Timers', path: '/reset-timers' }
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <>
      <SEOHead
        title="Game Reset Countdown Timers – Daily & Weekly Reset Times | GamingToolsHub"
        description="Live countdown timers to the next daily and weekly resets for Genshin Impact, Wuthering Waves, Zenless Zone Zero, Fortnite Item Shop, and GTA Online converted into your local time."
        canonicalPath="/reset-timers"
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-8 sm:space-y-10">
        {/* Top Banner Ad Slot */}
        <AdLayout.HubTop currentPath="/reset-timers" />

        {/* Breadcrumbs & Page Header */}
        <div className="space-y-4">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2.5 max-w-3xl">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent)] font-semibold">
                  <Clock className="w-4 h-4" />
                  <span>Live UTC Server Countdowns</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Game Reset Countdown Timers
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed">
                  Track every upcoming daily and weekly reset across Genshin Impact, Wuthering Waves, Zenless Zone Zero, Fortnite, and GTA Online in real time. Every countdown calculates directly in your browser from fixed UTC server rules that never shift for daylight saving time, alongside the exact reset instant converted to your local timezone.
                </p>
              </div>

              <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-xs font-mono shrink-0 space-y-1">
                <div className="flex items-center gap-2 text-[var(--muted)]">
                  <Globe className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                  <span>Detected Timezone</span>
                </div>
                <div className="text-sm font-bold text-[var(--text)]">{localTzName}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Game Cards Grid (21 Countdown Rows Total) */}
        <section aria-label="Live game reset countdowns" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {RESET_TIMER_GAMES.map((game) => (
            <article
              key={game.id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center shrink-0">
                      {getGameIcon(game.gameId, 'w-6 h-6')}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg sm:text-xl font-bold text-[var(--text)] tracking-tight">
                        {game.name}
                      </h2>
                      <p className="text-xs text-[var(--text-soft)] mt-0.5 leading-relaxed">
                        {game.summary}
                      </p>
                    </div>
                  </div>
                  <a
                    href={game.hubPath}
                    onClick={(e) => handleLinkClick(e, game.hubPath)}
                    className="text-xs font-semibold text-[var(--primary-light)] hover:text-[var(--accent)] inline-flex items-center gap-1 shrink-0 no-underline pt-1"
                  >
                    <span>Hub</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Timer Rows (All servers displayed simultaneously) */}
                <div className="space-y-3">
                  {game.timers.map((timer) => {
                    const nextUtcMs = getNextResetTimestamp(timer, nowMs);
                    const countdown = formatCountdownParts(nextUtcMs - nowMs);
                    const localResetText = formatLocalResetLabel(nextUtcMs, timer.frequency);
                    const isWeekly = timer.frequency === 'weekly';

                    return (
                      <div
                        key={timer.id}
                        data-timer-row="true"
                        className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[var(--text)]">
                              {timer.label}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded border ${
                                isWeekly
                                  ? 'bg-[rgba(139,92,246,0.14)] text-[var(--primary-light)] border-[var(--primary)]/40'
                                  : 'bg-[rgba(34,211,238,0.1)] text-[var(--accent)] border-cyan-500/35'
                              }`}
                            >
                              {isWeekly ? 'Weekly' : 'Daily'}
                            </span>
                          </div>
                          <div className="text-xs text-[var(--muted)] font-mono">
                            {timer.scheduleText}
                          </div>
                        </div>

                        <div className="sm:text-right shrink-0 space-y-0.5">
                          <div className="text-lg sm:text-xl font-extrabold font-mono text-[var(--text)] tabular-nums tracking-tight">
                            {countdown.formatted}
                          </div>
                          <div className="text-xs font-medium text-[var(--accent)]">
                            {localResetText}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Mid-Content Ad Slot */}
        <AdLayout.ToolMidContent />

        {/* Related Game Hubs Section */}
        <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Explore Related Game Hubs
            </h2>
            <span className="text-xs font-mono text-[var(--muted)]">
              5 Calculator &amp; Planner Hubs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {RELATED_RESET_HUBS.map((hub) => (
              <a
                key={hub.path}
                href={hub.path}
                onClick={(e) => handleLinkClick(e, hub.path)}
                className="group bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--primary)] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors no-underline"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
                    {getGameIcon(hub.gameId, 'w-5 h-5')}
                  </div>
                  <div className="text-sm font-bold text-[var(--text)] group-hover:text-[var(--primary-light)] transition-colors">
                    {hub.name}
                  </div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {hub.tagline}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[var(--primary-light)] group-hover:text-[var(--accent)] inline-flex items-center gap-1">
                  <span>Open Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* FAQ Section (3 Questions) */}
        <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border)]">
            <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Reset Timer Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3 pt-1">
            {RESET_TIMER_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--bg)]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-[var(--surface-raised)]/40 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-xs sm:text-sm text-[var(--text)] flex items-center gap-2">
                      <span className="text-[var(--primary-light)] font-bold font-mono">Q{idx + 1}.</span>
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--muted)] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-4 pt-2 border-t border-[var(--border)] text-xs sm:text-sm text-[var(--text-soft)] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Above Footer Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
