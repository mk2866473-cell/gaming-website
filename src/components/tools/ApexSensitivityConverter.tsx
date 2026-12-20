/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Copy, Check, Move, Sliders } from 'lucide-react';

type GameKey = 'apex' | 'cs2' | 'valorant' | 'fortnite' | 'cod';
type Direction = 'toApex' | 'fromApex';

interface GameSensSpec {
  id: GameKey;
  label: string;
  yawDegPerCount: number;
  unitLabel: string;
  decimals: number;
  defaultSens: number;
  notes: string;
}

const GAME_SPECS: Record<GameKey, GameSensSpec> = {
  apex: {
    id: 'apex',
    label: 'Apex Legends',
    yawDegPerCount: 0.022,
    unitLabel: 'In-Game Mouse Sens',
    decimals: 3,
    defaultSens: 1.5,
    notes: '0.022° yaw/count (Source engine)',
  },
  cs2: {
    id: 'cs2',
    label: 'CS2 / CS:GO',
    yawDegPerCount: 0.022,
    unitLabel: 'CS2 Sensitivity',
    decimals: 3,
    defaultSens: 1.5,
    notes: 'Exact 1:1 yaw match with Apex Legends (0.022°)',
  },
  valorant: {
    id: 'valorant',
    label: 'Valorant',
    yawDegPerCount: 0.07,
    unitLabel: 'Valorant Aim Sens',
    decimals: 3,
    defaultSens: 0.471,
    notes: '0.070° yaw/count (Apex = Valorant × 3.1818)',
  },
  fortnite: {
    id: 'fortnite',
    label: 'Fortnite',
    yawDegPerCount: 0.005555,
    unitLabel: 'X/Y Sensitivity (%)',
    decimals: 2,
    defaultSens: 5.9,
    notes: '0.5555° per 100% slider (0.005555° per 1%)',
  },
  cod: {
    id: 'cod',
    label: 'Call of Duty (MW3 / Warzone)',
    yawDegPerCount: 0.0066,
    unitLabel: 'CoD Mouse Sensitivity',
    decimals: 2,
    defaultSens: 5.0,
    notes: '0.0066° yaw/count (Apex = CoD × 0.30)',
  },
};

const SOURCE_GAMES: GameKey[] = ['cs2', 'valorant', 'fortnite', 'cod'];
const ALL_GAMES: GameKey[] = ['apex', 'cs2', 'valorant', 'fortnite', 'cod'];

const DPI_PRESETS = [400, 800, 1200, 1600, 3200];

const APEX_PRO_PRESETS = [
  { name: 'ImperialHal Style', dpi: 800, sens: 1.5, ads: 1.0, cm360: '34.6 cm' },
  { name: 'Zero / Balanced Beam', dpi: 800, sens: 1.4, ads: 1.0, cm360: '37.1 cm' },
  { name: 'Fast Entry Fragger', dpi: 800, sens: 1.8, ads: 1.0, cm360: '28.9 cm' },
  { name: 'Low-Sens Tracker', dpi: 400, sens: 2.0, ads: 1.0, cm360: '52.0 cm' },
];

export default function ApexSensitivityConverter() {
  const [direction, setDirection] = useState<Direction>('toApex');
  const [otherGame, setOtherGame] = useState<GameKey>('valorant');
  const [inputSens, setInputSens] = useState<string>('0.471');
  const [sourceDpi, setSourceDpi] = useState<string>('800');
  const [targetDpi, setTargetDpi] = useState<string>('800');
  const [fov, setFov] = useState<number>(110);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const parsedSens = Math.max(0.001, parseFloat(inputSens) || 0.001);
  const parsedSrcDpi = Math.max(50, parseFloat(sourceDpi) || 800);
  const parsedTgtDpi = Math.max(50, parseFloat(targetDpi) || 800);

  const fromGameKey: GameKey = direction === 'toApex' ? otherGame : 'apex';
  const toGameKey: GameKey = direction === 'toApex' ? 'apex' : otherGame;

  const calculation = useMemo(() => {
    const fromSpec = GAME_SPECS[fromGameKey];
    const toSpec = GAME_SPECS[toGameKey];

    // Degrees turned per physical mouse count at source game
    const degPerCountSrc = fromSpec.yawDegPerCount * parsedSens;
    // Physical distance per 360 turn in cm: (360 / (degPerCount * srcDPI)) * 2.54
    const cmPer360 = (360 / (degPerCountSrc * parsedSrcDpi)) * 2.54;
    const inPer360 = cmPer360 / 2.54;

    // Target sensitivity keeping identical cm/360 across sourceDpi -> targetDpi
    const convertedSens =
      parsedSens * (fromSpec.yawDegPerCount / toSpec.yawDegPerCount) * (parsedSrcDpi / parsedTgtDpi);

    // Equivalent Apex sensitivity at target DPI
    const apexSensAtTargetDpi =
      parsedSens * (fromSpec.yawDegPerCount / GAME_SPECS.apex.yawDegPerCount) * (parsedSrcDpi / parsedTgtDpi);
    const apexEdpi = apexSensAtTargetDpi * parsedTgtDpi;

    // Compute exact equivalent for all 5 games at target DPI
    const allGameEquivalents = ALL_GAMES.map((key) => {
      const spec = GAME_SPECS[key];
      const sens =
        parsedSens * (fromSpec.yawDegPerCount / spec.yawDegPerCount) * (parsedSrcDpi / parsedTgtDpi);
      return {
        ...spec,
        sens,
        edpi: key === 'fortnite' ? (sens * parsedTgtDpi) / 100 : sens * parsedTgtDpi,
      };
    });

    // Exact Apex Source-engine FOV & 1x ADS monitor-match trigonometry (16:9 baseline).
    // Apex FOV 110 corresponds to cl_fovScale 1.55 (not 110/70 = 1.5714).
    const clFovScale = fov === 110 ? 1.55 : fov / 70;
    const tanHalfHipV = clFovScale * 0.75 * Math.tan((35 * Math.PI) / 180);
    const tanHalfAdsV = clFovScale * 0.75 * Math.tan((30 * Math.PI) / 180);
    const hipHfov = 2 * Math.atan((16 / 9) * tanHalfHipV);
    const adsHfov = 2 * Math.atan((16 / 9) * tanHalfAdsV);

    // 0% Monitor Distance (Focal-Length Scaling): Apex native 1.00 is already exact tan(adsV/2)/tan(hipV/2).
    const focalLengthAds1x = 1.0;
    // 100% Horizontal Monitor Distance (MDH 100%, 16:9): matches screen-edge mouse flicks.
    const mdh100Ads1x = (adsHfov / hipHfov) / (tanHalfAdsV / tanHalfHipV);
    // 1:1 360° hipfire/ADS turn distance parity.
    const turn360Ads1x = tanHalfHipV / tanHalfAdsV;

    return {
      convertedSens,
      cmPer360,
      inPer360,
      apexSensAtTargetDpi,
      apexEdpi,
      allGameEquivalents,
      focalLengthAds1x,
      mdh100Ads1x,
      turn360Ads1x,
      fromSpec,
      toSpec,
    };
  }, [fromGameKey, toGameKey, parsedSens, parsedSrcDpi, parsedTgtDpi, fov]);

  const handleSwapDirection = () => {
    const nextSens = calculation.convertedSens.toFixed(GAME_SPECS[toGameKey].decimals);
    setDirection((prev) => (prev === 'toApex' ? 'fromApex' : 'toApex'));
    setInputSens(nextSens);
    setSourceDpi(targetDpi);
    setTargetDpi(sourceDpi);
  };

  const handleSelectOtherGame = (key: GameKey) => {
    setOtherGame(key);
    if (direction === 'toApex') {
      setInputSens(String(GAME_SPECS[key].defaultSens));
    }
  };

  const copyValue = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Mode & Game Pair Bar */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {SOURCE_GAMES.map((key) => {
              const active = otherGame === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectOtherGame(key)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition ${
                    active
                      ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                      : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  {GAME_SPECS[key].label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleSwapDirection}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:border-rose-500 transition"
          >
            <ArrowRightLeft className="w-4 h-4 text-rose-400" />
            {direction === 'toApex'
              ? `${GAME_SPECS[otherGame].label} → Apex`
              : `Apex → ${GAME_SPECS[otherGame].label}`}
          </button>
        </div>

        {/* Inputs Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4">
            <label htmlFor="apex-sens-input" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              {calculation.fromSpec.label} ({calculation.fromSpec.unitLabel})
            </label>
            <input
              id="apex-sens-input"
              type="number"
              step="0.001"
              min="0.001"
              value={inputSens}
              onChange={(e) => setInputSens(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-lg font-mono font-bold text-white focus:border-rose-500 focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-zinc-400">{calculation.fromSpec.notes}</p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4">
            <label htmlFor="apex-src-dpi" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              {calculation.fromSpec.label} Mouse DPI
            </label>
            <input
              id="apex-src-dpi"
              type="number"
              step="50"
              min="100"
              value={sourceDpi}
              onChange={(e) => setSourceDpi(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-lg font-mono font-bold text-white focus:border-rose-500 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {DPI_PRESETS.map((dpi) => (
                <button
                  key={`src-${dpi}`}
                  type="button"
                  onClick={() => setSourceDpi(String(dpi))}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                    parsedSrcDpi === dpi
                      ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
                  }`}
                >
                  {dpi}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4">
            <label htmlFor="apex-tgt-dpi" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              {calculation.toSpec.label} Target DPI
            </label>
            <input
              id="apex-tgt-dpi"
              type="number"
              step="50"
              min="100"
              value={targetDpi}
              onChange={(e) => setTargetDpi(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-lg font-mono font-bold text-white focus:border-rose-500 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {DPI_PRESETS.map((dpi) => (
                <button
                  key={`tgt-${dpi}`}
                  type="button"
                  onClick={() => setTargetDpi(String(dpi))}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                    parsedTgtDpi === dpi
                      ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
                  }`}
                >
                  {dpi}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Results */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-br from-rose-950/50 to-zinc-950 p-4 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
              {calculation.toSpec.label} Sens
            </span>
            <button
              type="button"
              onClick={() => copyValue('main', calculation.convertedSens.toFixed(calculation.toSpec.decimals))}
              className="text-xs inline-flex items-center gap-1 text-zinc-300 hover:text-white"
            >
              {copiedKey === 'main' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'main' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-white">
            {calculation.convertedSens.toFixed(calculation.toSpec.decimals)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">At {parsedTgtDpi} DPI</div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Move className="w-3.5 h-3.5 text-emerald-400" /> cm / 360°
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-emerald-300">
            {calculation.cmPer360.toFixed(2)} <span className="text-base font-semibold">cm</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">{calculation.inPer360.toFixed(2)} inches per 360°</div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Sliders className="w-3.5 h-3.5 text-sky-400" /> Apex eDPI
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-sky-300">
            {Math.round(calculation.apexEdpi)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {calculation.apexSensAtTargetDpi.toFixed(3)} Apex sens × {parsedTgtDpi} DPI
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
            <span>Apex FOV Context</span>
            <span className="font-mono text-white">{fov}°</span>
          </div>
          <input
            type="range"
            min="70"
            max="110"
            step="2"
            value={fov}
            onChange={(e) => setFov(Number(e.target.value))}
            className="w-full accent-rose-500 my-1"
          />
          <div className="text-xs text-zinc-400 mt-1 space-y-0.5">
            <div>
              0% Focal Match: <span className="text-zinc-200 font-semibold font-mono">{calculation.focalLengthAds1x.toFixed(2)}</span> · 100% MDH (16:9): <span className="text-rose-300 font-semibold font-mono">{calculation.mdh100Ads1x.toFixed(2)}</span>
            </div>
            <div className="text-[11px] text-zinc-500">
              1:1 360° turn parity ≈ {calculation.turn360Ads1x.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* All-Games Equivalent Table */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-white">
            All-Games Equivalent Sensitivity Table ({calculation.cmPer360.toFixed(2)} cm/360° @ {parsedTgtDpi} DPI)
          </h2>
          <p className="text-xs text-zinc-400">
            Identical physical 360° turn distance across CS2, Valorant, Fortnite, Call of Duty, and Apex Legends.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">Game</th>
                <th className="py-3 px-3">Yaw Scale</th>
                <th className="py-3 px-3 text-right">Sensitivity ({parsedTgtDpi} DPI)</th>
                <th className="py-3 px-3 text-right">eDPI</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {calculation.allGameEquivalents.map((item) => {
                const formatted = item.sens.toFixed(item.decimals);
                return (
                  <tr key={item.id} className={item.id === 'apex' ? 'bg-rose-500/10' : 'hover:bg-zinc-800/40'}>
                    <td className="py-2.5 px-3 font-semibold text-white whitespace-nowrap">{item.label}</td>
                    <td className="py-2.5 px-3 text-zinc-400">{item.notes}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-300">{formatted}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-zinc-300">
                      {item.id === 'fortnite' ? item.edpi.toFixed(1) : Math.round(item.edpi)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => copyValue(item.id, formatted)}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-zinc-300 hover:text-white"
                      >
                        {copiedKey === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === item.id ? 'Copied' : 'Copy'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Pro Presets */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
          Quick Apex Legends Benchmarks (Click to Load into Converter)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {APEX_PRO_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => {
                setDirection('fromApex');
                setSourceDpi(String(preset.dpi));
                setTargetDpi(String(preset.dpi));
                setInputSens(String(preset.sens));
              }}
              className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 text-left hover:border-rose-500/60 transition"
            >
              <div className="text-xs font-semibold text-white">{preset.name}</div>
              <div className="text-sm font-mono font-bold text-rose-300 mt-1">
                {preset.sens} @ {preset.dpi} DPI
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">{preset.cm360} / 360°</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
