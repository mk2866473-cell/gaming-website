/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CloudUpload,
  Copy,
  Info,
  Minus,
  Monitor,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  PUBG_EMULATOR_DPI_OPTIONS,
  PUBG_EMULATOR_GAMELOOP_PRESETS,
  PUBG_EMULATOR_GUIDANCE,
  PUBG_SOURCED_GUIDANCE,
  PUBG_SYSTEM_BOUNDS,
  Pubg6xZoomMode,
  PubgEmulatorDpi,
  PubgEmulatorScopePresetRow,
  clampToBounds,
} from '../../data/pubgMobileSensitivityData';

type EditableScopeId = PubgEmulatorScopePresetRow['id'];

interface EditableDpiRowMap {
  dpi400: number;
  dpi800: number;
  dpi1200: number;
}

function buildDefaultScopeMap(): Record<EditableScopeId, EditableDpiRowMap> {
  const out = {} as Record<EditableScopeId, EditableDpiRowMap>;
  for (const row of PUBG_EMULATOR_GAMELOOP_PRESETS) {
    out[row.id] = {
      dpi400: row.dpi400,
      dpi800: row.dpi800,
      dpi1200: row.dpi1200,
    };
  }
  return out;
}

export default function PubgMobileEmulatorSensitivityConverter() {
  const [selectedDpi, setSelectedDpi] = useState<PubgEmulatorDpi>(800);
  const [freeLookCamera, setFreeLookCamera] = useState<number>(100);
  const [cameraTpp, setCameraTpp] = useState<number>(85);
  const [zoom6xMode, setZoom6xMode] = useState<Pubg6xZoomMode>('6x');
  const [scopeValues, setScopeValues] = useState<Record<EditableScopeId, EditableDpiRowMap>>(
    buildDefaultScopeMap
  );
  const [compareScopeId, setCompareScopeId] = useState<EditableScopeId>('red_dot');
  const [copiedProfile, setCopiedProfile] = useState<boolean>(false);

  const dpiKey =
    selectedDpi === 400 ? 'dpi400' : selectedDpi === 800 ? 'dpi800' : 'dpi1200';

  const hasEditedPreset = useMemo(() => {
    if (freeLookCamera !== 100 || cameraTpp !== 85) return true;
    return PUBG_EMULATOR_GAMELOOP_PRESETS.some((row) => {
      const cur = scopeValues[row.id];
      return (
        cur.dpi400 !== row.dpi400 ||
        cur.dpi800 !== row.dpi800 ||
        cur.dpi1200 !== row.dpi1200
      );
    });
  }, [freeLookCamera, cameraTpp, scopeValues]);

  const handleResetAll = () => {
    setSelectedDpi(800);
    setFreeLookCamera(100);
    setCameraTpp(85);
    setZoom6xMode('6x');
    setScopeValues(buildDefaultScopeMap());
    setCompareScopeId('red_dot');
  };

  const handleUpdateCell = (
    scopeId: EditableScopeId,
    colKey: keyof EditableDpiRowMap,
    rawValue: number
  ) => {
    if (!Number.isFinite(rawValue)) return;
    const bounded = clampToBounds(
      rawValue,
      PUBG_SYSTEM_BOUNDS.adsMin,
      PUBG_SYSTEM_BOUNDS.adsMax
    );
    setScopeValues((prev) => ({
      ...prev,
      [scopeId]: {
        ...prev[scopeId],
        [colKey]: bounded,
      },
    }));
  };

  const compareScopeRow = PUBG_EMULATOR_GAMELOOP_PRESETS.find((r) => r.id === compareScopeId)!;
  const effectiveCompareId: EditableScopeId =
    compareScopeId === '6x' && zoom6xMode === '3x' ? '3x' : compareScopeId;
  const compareEditable = scopeValues[effectiveCompareId];
  const strictHalvedFrom400 = Math.round(compareEditable.dpi400 / 2);
  const strictThirdFrom400 = Math.round(compareEditable.dpi400 / 3);

  const activeRedDotVal = scopeValues.red_dot[dpiKey];
  const withinCorroboratedRedDot = activeRedDotVal >= 35 && activeRedDotVal <= 40;
  const withinCorroboratedTpp = cameraTpp >= 80 && cameraTpp <= 90;
  const withinCorroboratedFreeLook = freeLookCamera >= 80 && freeLookCamera <= 120;

  const handleCopyProfile = async () => {
    const lines: string[] = [
      'PUBG Mobile & BGMI GameLoop Emulator Sensitivity Profile (Numeric)',
      `Emulator: GameLoop (Official · Matchmaking-Separated) · Active Mouse DPI: ${selectedDpi}`,
      'Source: Single-Source Editable Community Preset (playpubgmobile, 12 pro player interviews)',
      '',
      `Camera (Free Look): ${freeLookCamera}% (corroborating starting range: 80–120%, start at 100%)`,
      `Camera (TPP): ${cameraTpp}% (second guide overlapping baseline at 800–1200 DPI: 80–90%)`,
      `6x Scope Row Set For: ${zoom6xMode === '6x' ? 'Full 6x Magnification' : 'Zoomed Down to 3x'}`,
      '',
      `Per-Scope ADS (${selectedDpi} DPI) [1–300%]`,
      ...PUBG_EMULATOR_GAMELOOP_PRESETS.map((row) => {
        const is6xZoomed3x = row.id === '6x' && zoom6xMode === '3x';
        const label = is6xZoomed3x
          ? '6x (Set for Zoomed-Down 3x)'
          : row.label;
        const effectiveRowId: EditableScopeId = is6xZoomed3x ? '3x' : row.id;
        return `  ${label}: ${scopeValues[effectiveRowId][dpiKey]}%`;
      }),
      '',
      `Save & Upload In-Game: ${PUBG_SOURCED_GUIDANCE.cloudShareCodePath}`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedProfile(true);
      window.setTimeout(() => setCopiedProfile(false), 2000);
    } catch {
      setCopiedProfile(true);
      window.setTimeout(() => setCopiedProfile(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Monitor className="w-4 h-4" />
            <span>GameLoop Official Emulator · Matchmaking-Separated · Mouse DPI + 1–300% Sliders</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            GameLoop Emulator Sensitivity &amp; DPI Preset Helper
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasEditedPreset && (
            <button
              type="button"
              onClick={handleResetAll}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Empirical Preset</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyProfile}
            className="btn-primary text-xs font-bold cursor-pointer"
          >
            {copiedProfile ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Profile Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy {selectedDpi} DPI Profile</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Matchmaking & Unverified Mobile->Emulator Formula Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="font-bold text-[var(--text)]">
              Official Emulator Environment (GameLoop)
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {PUBG_EMULATOR_GUIDANCE.emulatorOverview}
            </p>
          </div>
        </div>

        <div className="bg-amber-950/20 border border-amber-500/35 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="font-bold text-amber-300">
              {PUBG_EMULATOR_GUIDANCE.unverifiedMobileFormulaTitle}
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {PUBG_EMULATOR_GUIDANCE.unverifiedMobileFormulaBody}
            </p>
          </div>
        </div>
      </div>

      {/* Mouse DPI Selector, Camera Baselines & 6x Zoom */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Mouse DPI */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Active Mouse DPI
            </span>
            <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
              {selectedDpi} DPI
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
            {PUBG_EMULATOR_DPI_OPTIONS.map((dpiOpt) => (
              <button
                key={dpiOpt}
                type="button"
                onClick={() => setSelectedDpi(dpiOpt)}
                className={`py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer tabular-nums ${
                  selectedDpi === dpiOpt
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                {dpiOpt}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            Selects the empirical DPI column directly—no unverified inverse-DPI override is forced.
          </p>
        </div>

        {/* Camera (Free Look) Baseline */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="emu-free-look"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Camera (Free Look)
            </label>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {freeLookCamera}%
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setFreeLookCamera((v) =>
                  clampToBounds(v - 5, PUBG_SYSTEM_BOUNDS.cameraMin, PUBG_SYSTEM_BOUNDS.cameraMax)
                )
              }
              aria-label="Decrease Camera Free Look by 5%"
              className="w-8 h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <input
              id="emu-free-look"
              type="number"
              min={1}
              max={300}
              value={freeLookCamera}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (Number.isFinite(n)) setFreeLookCamera(clampToBounds(n, 1, 300));
              }}
              className="field flex-1 px-3 py-1.5 text-center text-sm font-mono font-bold text-[var(--text)] tabular-nums"
            />
            <button
              type="button"
              onClick={() =>
                setFreeLookCamera((v) =>
                  clampToBounds(v + 5, PUBG_SYSTEM_BOUNDS.cameraMin, PUBG_SYSTEM_BOUNDS.cameraMax)
                )
              }
              aria-label="Increase Camera Free Look by 5%"
              className="w-8 h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {PUBG_EMULATOR_GUIDANCE.corroboratingFreeLookNote}
            {!withinCorroboratedFreeLook && ' (Currently outside 80–120% baseline.)'}
          </p>
        </div>

        {/* Camera TPP Overlapping Baseline */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="emu-camera-tpp"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Camera TPP Baseline
            </label>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {cameraTpp}%
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setCameraTpp((v) =>
                  clampToBounds(v - 5, PUBG_SYSTEM_BOUNDS.cameraMin, PUBG_SYSTEM_BOUNDS.cameraMax)
                )
              }
              aria-label="Decrease Camera TPP by 5%"
              className="w-8 h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <input
              id="emu-camera-tpp"
              type="number"
              min={1}
              max={300}
              value={cameraTpp}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (Number.isFinite(n)) setCameraTpp(clampToBounds(n, 1, 300));
              }}
              className="field flex-1 px-3 py-1.5 text-center text-sm font-mono font-bold text-[var(--text)] tabular-nums"
            />
            <button
              type="button"
              onClick={() =>
                setCameraTpp((v) =>
                  clampToBounds(v + 5, PUBG_SYSTEM_BOUNDS.cameraMin, PUBG_SYSTEM_BOUNDS.cameraMax)
                )
              }
              aria-label="Increase Camera TPP by 5%"
              className="w-8 h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {PUBG_EMULATOR_GUIDANCE.corroboratingSecondGuideNote}
            {!withinCorroboratedTpp && ' (Outside 80–90% baseline.)'}
          </p>
        </div>

        {/* 6x Zoom Level */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              6x Scope Zoom Level
            </span>
            <span className="text-xs font-mono text-[var(--accent)]">
              {zoom6xMode === '6x' ? 'Full 6x' : 'Zoomed to 3x'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setZoom6xMode('6x')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                zoom6xMode === '6x'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Full 6x
            </button>
            <button
              type="button"
              onClick={() => setZoom6xMode('3x')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                zoom6xMode === '3x'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Zoomed to 3x
            </button>
          </div>
          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {PUBG_SOURCED_GUIDANCE.zoom6xNote}
          </p>
        </div>
      </div>

      {/* Editable GameLoop Community Preset Table (Single Source) */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[var(--border)] flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              GameLoop Per-Scope ADS Sensitivity by Mouse DPI (Editable Community Preset)
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              {PUBG_EMULATOR_GUIDANCE.singleSourcePresetLabel} Bounds: 1–300%.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[var(--accent)] shrink-0">
            Active DPI Highlighted: {selectedDpi} DPI
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
                <th className="py-3 px-4">Scope Tier</th>
                <th
                  className={`py-3 px-4 text-right ${
                    selectedDpi === 400 ? 'text-[var(--accent)] bg-[rgba(34,211,238,0.06)]' : ''
                  }`}
                >
                  400 DPI
                </th>
                <th
                  className={`py-3 px-4 text-right ${
                    selectedDpi === 800 ? 'text-[var(--accent)] bg-[rgba(34,211,238,0.06)]' : ''
                  }`}
                >
                  800 DPI
                </th>
                <th
                  className={`py-3 px-4 text-right ${
                    selectedDpi === 1200 ? 'text-[var(--accent)] bg-[rgba(34,211,238,0.06)]' : ''
                  }`}
                >
                  1200 DPI
                </th>
                <th className="py-3 px-4 text-right">Active {selectedDpi} DPI (±5% Tune)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-sm">
              {PUBG_EMULATOR_GAMELOOP_PRESETS.map((row) => {
                const is6xZoomed3x = row.id === '6x' && zoom6xMode === '3x';
                const effectiveRowId: EditableScopeId = is6xZoomed3x ? '3x' : row.id;
                const current = scopeValues[effectiveRowId];
                const activeVal = current[dpiKey];
                return (
                  <tr key={row.id} className="hover:bg-[var(--surface)]/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[var(--text)] text-xs sm:text-sm">
                        {is6xZoomed3x ? '6x (Set for Zoomed-Down 3x)' : row.label}
                      </div>
                      {row.id === 'red_dot' && (selectedDpi === 800 || selectedDpi === 1200) && (
                        <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5">
                          Corroborating 800–1200 DPI Red Dot ADS range: 35–40% (
                          {withinCorroboratedRedDot ? 'Matches' : 'Outside 35–40%'})
                        </div>
                      )}
                      {is6xZoomed3x && (
                        <div className="text-[10px] font-mono text-[var(--accent)] mt-0.5">
                          Using 3x value ({current.dpi400}/{current.dpi800}/{current.dpi1200}% across 400/800/1200 DPI · active {selectedDpi} DPI: {activeVal}%)
                        </div>
                      )}
                    </td>

                    {(['dpi400', 'dpi800', 'dpi1200'] as const).map((colKey) => {
                      const colDpi = colKey === 'dpi400' ? 400 : colKey === 'dpi800' ? 800 : 1200;
                      const isColActive = selectedDpi === colDpi;
                      return (
                        <td
                          key={colKey}
                          className={`py-3 px-4 text-right ${
                            isColActive ? 'bg-[rgba(34,211,238,0.05)]' : ''
                          }`}
                        >
                          <label className="sr-only" htmlFor={`${row.id}-${colKey}`}>
                            {row.label} at {colDpi} DPI
                          </label>
                          <input
                            id={`${row.id}-${colKey}`}
                            type="number"
                            min={1}
                            max={300}
                            value={current[colKey]}
                            onChange={(e) =>
                              handleUpdateCell(effectiveRowId, colKey, parseInt(e.target.value, 10))
                            }
                            className={`w-16 px-2 py-1 rounded-md text-right text-sm font-mono tabular-nums focus:outline-none ${
                              isColActive
                                ? 'bg-[var(--surface)] border border-[var(--primary)] text-white font-bold'
                                : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)]'
                            }`}
                          />
                        </td>
                      );
                    })}

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateCell(effectiveRowId, dpiKey, activeVal - 5)}
                          aria-label={`Decrease ${row.label} at ${selectedDpi} DPI by 5%`}
                          className="w-7 h-7 rounded-md bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="min-w-[3.2rem] text-center font-mono text-sm font-bold text-[var(--accent)] tabular-nums">
                          {activeVal}%
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateCell(effectiveRowId, dpiKey, activeVal + 5)}
                          aria-label={`Increase ${row.label} at ${selectedDpi} DPI by 5%`}
                          className="w-7 h-7 rounded-md bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white inline-flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Inverse-DPI Scaling Rule vs. Empirical Preset Comparison */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            {PUBG_EMULATOR_GUIDANCE.inverseDpiRuleTitle}
          </h3>
          <p className="text-xs text-[var(--text-soft)] leading-relaxed">
            {PUBG_EMULATOR_GUIDANCE.inverseDpiRuleBody}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PUBG_EMULATOR_GAMELOOP_PRESETS.map((row) => (
            <button
              key={`cmp-${row.id}`}
              type="button"
              onClick={() => setCompareScopeId(row.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                compareScopeId === row.id
                  ? 'bg-[var(--primary)] text-white'
                  : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)] hover:text-white'
              }`}
            >
              {row.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
            <div className="text-[var(--muted)] uppercase text-[11px]">400 DPI Baseline</div>
            <div className="text-lg font-bold text-[var(--text)]">{compareEditable.dpi400}%</div>
            <div className="font-sans text-[11px] text-[var(--muted)]">
              {compareScopeRow.label} preset anchor
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
            <div className="text-[var(--muted)] uppercase text-[11px]">800 DPI (Empirical vs. ÷2)</div>
            <div className="text-lg font-bold text-[var(--accent)]">
              {compareEditable.dpi800}%{' '}
              <span className="text-xs font-normal text-[var(--muted)]">
                (strict ÷2 = {strictHalvedFrom400}%)
              </span>
            </div>
            <div className="font-sans text-[11px] text-[var(--muted)]">
              Uses verified empirical table value ({compareEditable.dpi800}%), not {strictHalvedFrom400}%
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
            <div className="text-[var(--muted)] uppercase text-[11px]">1200 DPI (Empirical vs. ÷3)</div>
            <div className="text-lg font-bold text-[var(--primary-light)]">
              {compareEditable.dpi1200}%{' '}
              <span className="text-xs font-normal text-[var(--muted)]">
                (strict ÷3 = {strictThirdFrom400}%)
              </span>
            </div>
            <div className="font-sans text-[11px] text-[var(--muted)]">
              Empirical pro-settings value at 1200 DPI
            </div>
          </div>
        </div>
      </div>

      {/* Cloud Share Code Guidance */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-3">
        <div className="flex items-start gap-3">
          <CloudUpload className="w-5 h-5 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              {PUBG_SOURCED_GUIDANCE.cloudShareCodeTitle}
            </h3>
            <p className="text-xs text-[var(--text-soft)] leading-relaxed">
              {PUBG_SOURCED_GUIDANCE.cloudShareCodeExplanation}
            </p>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--accent)]">
              In-Game Path: {PUBG_SOURCED_GUIDANCE.cloudShareCodePath}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
