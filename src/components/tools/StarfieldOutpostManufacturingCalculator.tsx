/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Boxes, Layers, Minus, Plus, RotateCcw, Search } from 'lucide-react';
import {
  CONTAINER_MASS_CAPACITY,
  RAW_RESOURCE_MASS,
  STARFIELD_COMPONENTS,
  calculateStarfieldManufacturingChain,
  type RawResourceName,
  type ComponentName,
  type IngredientName,
  type ManufacturedComponentRecipe,
  type RawResourceRollupRow,
  type IntermediateComponentRow,
  type StarfieldManufacturingRollup
} from '../../data/starfieldData';

export {
  CONTAINER_MASS_CAPACITY,
  RAW_RESOURCE_MASS,
  STARFIELD_COMPONENTS,
  calculateStarfieldManufacturingChain,
  type RawResourceName,
  type ComponentName,
  type IngredientName,
  type ManufacturedComponentRecipe,
  type RawResourceRollupRow,
  type IntermediateComponentRow,
  type StarfieldManufacturingRollup
};

const DEFAULT_QUANTITIES: Partial<Record<ComponentName, number>> = {
  'Aldumite Drilling Rig': 1
};

export default function StarfieldOutpostManufacturingCalculator() {
  const [quantities, setQuantities] = useState<Partial<Record<ComponentName, number>>>(DEFAULT_QUANTITIES);
  const [tierFilter, setTierFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const rollup = useMemo(() => calculateStarfieldManufacturingChain(quantities), [quantities]);

  const visibleComponents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STARFIELD_COMPONENTS.filter((comp) => {
      const matchesTier = tierFilter === 'all' || comp.tier === tierFilter;
      const matchesQuery =
        q === '' ||
        comp.name.toLowerCase().includes(q) ||
        comp.ingredients.some((i) => i.name.toLowerCase().includes(q));
      return matchesTier && matchesQuery;
    });
  }, [tierFilter, searchQuery]);

  const setQty = (name: ComponentName, value: number) => {
    const clean = Math.max(0, Math.round(Number.isFinite(value) ? value : 0));
    setQuantities((prev) => {
      const next = { ...prev };
      if (clean === 0) {
        delete next[name];
      } else {
        next[name] = clean;
      }
      return next;
    });
  };

  const handleClearAll = () => setQuantities({});
  const handleResetExample = () => setQuantities(DEFAULT_QUANTITIES);

  return (
    <div className="space-y-6">
      {/* Top Bar: Search, Tier Filter, Clear/Reset */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Filter manufactured components"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 30 components or ingredients..."
              className="w-full pl-9 pr-4 py-2 bg-[var(--surface)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 1, 2, 3, 4] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  tierFilter === tier
                    ? 'bg-[var(--primary)] border-[var(--primary-light)] text-white'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                {tier === 'all' ? 'All Tiers (30)' : `Tier ${tier}`}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClearAll}
              className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleResetExample}
              className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Component Quantity Picker Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
        {visibleComponents.map((comp) => {
          const qty = quantities[comp.name] ?? 0;
          return (
            <div
              key={comp.name}
              className={`border rounded-xl p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                qty > 0
                  ? 'bg-[rgba(139,92,246,0.08)] border-[var(--primary)]'
                  : 'bg-[var(--bg)] border-[var(--border)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--text)] truncate" title={comp.name}>
                    {comp.name}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] leading-snug mt-0.5">
                    {comp.ingredients.map((i) => `${i.name} ×${i.quantity}`).join(' · ')}
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] shrink-0">
                  T{comp.tier}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]">
                <button
                  type="button"
                  aria-label={`Decrease ${comp.name} quantity`}
                  disabled={qty <= 0}
                  onClick={() => setQty(comp.name, qty - 1)}
                  className="h-9 w-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[var(--text)] cursor-pointer shrink-0"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  aria-label={`${comp.name} quantity`}
                  min={0}
                  step={1}
                  value={qty}
                  onChange={(e) => setQty(comp.name, parseInt(e.target.value, 10) || 0)}
                  className="w-20 text-center bg-[var(--surface)] border border-[var(--border)] rounded-lg py-1.5 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
                />
                <button
                  type="button"
                  aria-label={`Increase ${comp.name} quantity`}
                  onClick={() => setQty(comp.name, qty + 1)}
                  className="h-9 w-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] flex items-center justify-center text-[var(--text)] cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grand Totals Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--primary-light)] flex items-center gap-1.5">
            <Boxes className="w-3.5 h-3.5" />
            Total Raw Resource Units
          </span>
          <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {rollup.totalRawUnits.toLocaleString()}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
            Across {rollup.rawResources.length} raw resource types
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-cyan-500/40 rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-cyan-400 block">Grand Total Mass</span>
          <div className="text-3xl font-extrabold font-mono text-cyan-400 tabular-nums">
            {rollup.grandTotalMass.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
            For {rollup.totalRequestedComponents} requested output item(s)
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Grand Total Storage Containers
          </span>
          <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {rollup.grandTotalContainers.toLocaleString()}
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
            300 mass Large container capacity (per raw)
          </span>
        </div>
      </div>

      {/* Primary Table: Total Raw Resources Needed */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--text)]">Total Raw Resources Needed</h2>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Containers = ceil(Total Mass / 300)
          </span>
        </div>

        {rollup.rawResources.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--muted)]">
            Select at least 1 manufactured component above to roll up raw resource totals.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] uppercase">
                  <th className="py-2.5 px-4">Raw Resource</th>
                  <th className="py-2.5 px-4 text-right">Quantity</th>
                  <th className="py-2.5 px-4 text-right">Unit Mass</th>
                  <th className="py-2.5 px-4 text-right">Total Mass</th>
                  <th className="py-2.5 px-4 text-right">Containers</th>
                </tr>
              </thead>
              <tbody>
                {rollup.rawResources.map((row) => (
                  <tr
                    key={row.name}
                    className="border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--surface)]/50"
                  >
                    <td className="py-2.5 px-4 font-sans font-semibold text-[var(--text)]">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-[var(--primary-light)]">
                      {row.quantity.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 text-right text-[var(--muted)]">
                      {row.unitMass.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-cyan-400">
                      {row.totalMass.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-4 text-right text-[var(--text)]">
                      {row.containers.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Secondary Table: Intermediate Components Required */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--text)]">
            Intermediate Sub-Components Required
          </h2>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Crafted recursively inside selected outputs
          </span>
        </div>

        {rollup.intermediateComponents.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--muted)]">
            No intermediate sub-components required for the current selection.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] uppercase">
                  <th className="py-2.5 px-4">Intermediate Component</th>
                  <th className="py-2.5 px-4">Tier</th>
                  <th className="py-2.5 px-4 text-right">Quantity Required</th>
                </tr>
              </thead>
              <tbody>
                {rollup.intermediateComponents.map((row) => (
                  <tr
                    key={row.name}
                    className="border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--surface)]/50"
                  >
                    <td className="py-2.5 px-4 font-sans font-semibold text-[var(--text)]">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-4 text-[var(--muted)]">Tier {row.tier}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-[var(--primary-light)]">
                      {row.quantity.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
