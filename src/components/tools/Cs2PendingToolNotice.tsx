/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { ToolItem } from '../../data/gamesAndTools';

interface Cs2PendingToolNoticeProps {
  tool: ToolItem;
  onNavigate: (path: string) => void;
}

export default function Cs2PendingToolNotice({
  tool,
  onNavigate,
}: Cs2PendingToolNoticeProps) {
  return (
    <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5 text-amber-400" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            {tool.name} — Scheduled Module
          </h2>
          <p className="text-sm text-[var(--text-soft)] leading-relaxed max-w-2xl">
            This Counter-Strike 2 utility is registered in the CS2 directory and is scheduled for
            upcoming implementation using verified Source 2 game formulas. No placeholder calculations
            or unverified figures are shown here.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border)]">
        <a
          href="/tools/cs2-crosshair-builder"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
              onNavigate('/tools/cs2-crosshair-builder');
            }
          }}
          className="btn-primary text-xs font-bold no-underline inline-flex items-center gap-2"
        >
          <span>Open Live CS2 Crosshair Builder</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>

        <a
          href="/games/cs2"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
              onNavigate('/games/cs2');
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] no-underline inline-flex items-center gap-1.5 transition-colors"
        >
          <span>All 17 CS2 Tools Directory</span>
        </a>
      </div>
    </div>
  );
}
