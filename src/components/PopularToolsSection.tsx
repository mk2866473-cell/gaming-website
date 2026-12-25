/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { ToolItem } from '../data/types';
import ToolCard from './ToolCard';

interface PopularToolsSectionProps {
  tools: ToolItem[];
  onNavigate: (path: string) => void;
  title?: string;
  limit?: number;
}

const POPULAR_TOOL_IDS = new Set([
  'palworld-breeding-calculator',
  'minecraft-circle-generator',
  'pokemon-go-cp-calculator',
  'genshin-pity-calculator',
  'robux-to-usd-calculator',
  'universal-mouse-sensitivity-converter',
  'minecraft-3d-portal-linker',
  'fortnite-weapon-dps-calculator',
  'valorant-edpi-calculator',
  'fps-valorant-edpi-benchmark',
  'roblox-tax-calculator',
]);

export default function PopularToolsSection({
  tools,
  onNavigate,
  title = 'Popular Tools',
  limit = 6,
}: PopularToolsSectionProps) {
  const popularTools = useMemo(() => {
    if (!tools || tools.length === 0) return [];
    const prioritized = [...tools].sort((a, b) => {
      const aScore =
        (POPULAR_TOOL_IDS.has(a.id) || POPULAR_TOOL_IDS.has(a.slug) || a.badge === 'Popular' ? 2 : 0) +
        (a.featured ? 1 : 0);
      const bScore =
        (POPULAR_TOOL_IDS.has(b.id) || POPULAR_TOOL_IDS.has(b.slug) || b.badge === 'Popular' ? 2 : 0) +
        (b.featured ? 1 : 0);
      return bScore - aScore;
    });
    return prioritized.slice(0, limit);
  }, [tools, limit]);

  if (popularTools.length === 0) return null;

  return (
    <section aria-label={title} className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-stretch gap-3">
          <span aria-hidden="true" className="w-1 rounded-full bg-[var(--accent)] shrink-0" />
          <h2 className="text-xl font-bold text-[var(--text)] tracking-tight">
            {title}
          </h2>
        </div>
        <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
          Top {popularTools.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {popularTools.map((tool) => (
          <ToolCard
            key={`popular-${tool.id}`}
            tool={tool}
            onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
          />
        ))}
      </div>
    </section>
  );
}
