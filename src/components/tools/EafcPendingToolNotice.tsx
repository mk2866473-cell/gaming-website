/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { ToolItem } from '../../data/gamesAndTools';

interface EafcPendingToolNoticeProps {
  tool: ToolItem;
  onNavigate: (path: string) => void;
}

export default function EafcPendingToolNotice({
  tool,
  onNavigate,
}: EafcPendingToolNoticeProps) {
  return (
    <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5 text-violet-400" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            {tool.name} — Scheduled Module
          </h2>
          <p className="text-sm text-[var(--text-soft)] leading-relaxed max-w-2xl">
            This EA FC utility is registered in the 13 free tools directory and is scheduled for
            upcoming implementation using verified EA FC 27 mechanics. No placeholder calculations
            or unverified figures are shown here.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border)]">
        <a
          href="/tools/eafc-chemistry-calculator"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
              onNavigate('/tools/eafc-chemistry-calculator');
            }
          }}
          className="btn-primary text-xs font-bold no-underline inline-flex items-center gap-2"
        >
          <span>Open Live EA FC Chemistry Calculator</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>

        <a
          href="/games/eafc"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
              onNavigate('/games/eafc');
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] no-underline inline-flex items-center gap-1.5 transition-colors"
        >
          <span>All 13 Free EA FC Tools Directory</span>
        </a>
      </div>
    </div>
  );
}
