/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';

export interface HubToolGuideItem {
  goal: string;
  toolName: string;
  path: string;
}

interface HubIntroAndGuideProps {
  gameName: string;
  paragraphs: string[];
  guideItems: HubToolGuideItem[];
  onNavigate: (path: string) => void;
}

export default function HubIntroAndGuide({
  gameName,
  paragraphs,
  guideItems,
  onNavigate,
}: HubIntroAndGuideProps) {
  return (
    <section
      aria-label={`${gameName} overview and tool guide`}
      className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-3">
        <div className="flex items-stretch gap-3">
          <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)] tracking-tight">
            About {gameName} Calculators &amp; Planning
          </h2>
        </div>

        <div className="space-y-3 text-sm sm:text-[15px] text-[var(--text-soft)] leading-relaxed">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-[var(--border)] space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-[var(--text)] flex items-center gap-2">
          <Compass className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>Which tool do I need?</span>
        </h3>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[var(--text-soft)]">
          {guideItems.map((item) => (
            <li
              key={item.path}
              className="flex items-start gap-2.5 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3"
            >
              <ArrowRight className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">
                <span>{item.goal}{' '}</span>
                <a
                  href={item.path}
                  onClick={(e) => {
                    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                      onNavigate(item.path);
                    }
                  }}
                  className="font-semibold text-[var(--primary-light)] hover:text-[var(--accent)] underline underline-offset-2 transition-colors"
                >
                  {item.toolName}
                </a>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
