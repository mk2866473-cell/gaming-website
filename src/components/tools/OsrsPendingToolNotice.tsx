/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { ToolItem } from '../../data/gamesAndTools';

interface OsrsPendingToolNoticeProps {
  tool: ToolItem;
  onNavigate: (path: string) => void;
}

export default function OsrsPendingToolNotice({ tool, onNavigate }: OsrsPendingToolNoticeProps) {
  return (
    <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5 text-[var(--primary-light)]" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            {tool.name} — Scheduled Module
          </h2>
          <p className="text-sm text-[var(--text-soft)] leading-relaxed max-w-2xl">
            This Old School RuneScape utility is registered in the OSRS hub directory and is
            scheduled for upcoming implementation using verified OSRS formulas. No placeholder math
            or approximate inputs are shown here.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border)]">
        <a
          href="/tools/osrs-skill-xp-calculator"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
              onNavigate('/tools/osrs-skill-xp-calculator');
            }
          }}
          className="btn-primary text-xs font-bold no-underline inline-flex items-center gap-2"
        >
          <span>Open OSRS Skill XP Calculator</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>

        <a
          href="/games/osrs"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
              onNavigate('/games/osrs');
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] no-underline inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Back to Old School RuneScape Hub</span>
        </a>
      </div>
    </div>
  );
}
