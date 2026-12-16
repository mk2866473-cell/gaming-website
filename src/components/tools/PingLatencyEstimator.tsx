/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Zap,
  Activity,
  Globe,
  Wifi,
  WifiOff,
  Server,
  Cable,
  Radio,
  Info,
  RotateCcw,
  Copy,
  Check,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
  Gauge,
  Sparkles,
} from 'lucide-react';

export type ConnectionTypeId = 'fiber' | 'cable' | 'dsl' | '5g' | '4g' | 'satellite';
export type DistanceUnit = 'km' | 'miles';

interface ConnectionOption {
  id: ConnectionTypeId;
  name: string;
  badge: string;
  overheadMin: number;
  overheadMax: number;
  description: string;
  icon: React.ElementType;
}

interface CityPreset {
  name: string;
  distanceKm: number;
  region: string;
}

const CONNECTION_TYPES: ConnectionOption[] = [
  {
    id: 'fiber',
    name: 'Fiber (FTTH / FTTP)',
    badge: '+2–5ms overhead',
    overheadMin: 2,
    overheadMax: 5,
    description: 'Optical fiber light pulses with near-zero last-mile modulation delay.',
    icon: Zap,
  },
  {
    id: 'cable',
    name: 'Cable (DOCSIS Coax)',
    badge: '+5–15ms overhead',
    overheadMin: 5,
    overheadMax: 15,
    description: 'Shared neighborhood coaxial node with DOCSIS framing delay.',
    icon: Cable,
  },
  {
    id: 'dsl',
    name: 'DSL (VDSL / ADSL)',
    badge: '+10–25ms overhead',
    overheadMin: 10,
    overheadMax: 25,
    description: 'Copper telephone wire interleaving and signal modulation delay.',
    icon: Server,
  },
  {
    id: '5g',
    name: '5G Mobile Cellular',
    badge: '+15–30ms overhead',
    overheadMin: 15,
    overheadMax: 30,
    description: 'Sub-6GHz / mmWave base station scheduling and radio airtime.',
    icon: Radio,
  },
  {
    id: '4g',
    name: '4G LTE Cellular',
    badge: '+30–60ms overhead',
    overheadMin: 30,
    overheadMax: 60,
    description: 'Cellular tower packet scheduling, queueing, and retransmissions.',
    icon: Radio,
  },
  {
    id: 'satellite',
    name: 'Satellite (GEO Orbit)',
    badge: '+500–700ms overhead',
    overheadMin: 500,
    overheadMax: 700,
    description: '~35,786 km orbital relay round-trip signal travel time.',
    icon: Globe,
  },
];

// Presets with approximate distances
const CITY_PRESETS: CityPreset[] = [
  { name: 'Same Metro / Local DC', distanceKm: 30, region: 'Local' },
  { name: 'London ↔ Frankfurt', distanceKm: 650, region: 'Europe' },
  { name: 'New York ↔ Chicago', distanceKm: 1150, region: 'US East' },
  { name: 'Los Angeles ↔ Dallas', distanceKm: 2000, region: 'US Central' },
  { name: 'US Coast-to-Coast (NY ↔ LA)', distanceKm: 3000, region: 'US Direct' },
  { name: 'London ↔ New York', distanceKm: 5600, region: 'Transatlantic' },
  { name: 'Tokyo ↔ Los Angeles', distanceKm: 8800, region: 'Transpacific' },
  { name: 'London ↔ Tokyo', distanceKm: 9600, region: 'Eurasia' },
  { name: 'London ↔ Sydney', distanceKm: 17000, region: 'Global Antipodal' },
];

export default function PingLatencyEstimator() {
  // Inputs state - Distance defaults to 3000 km as benchmark
  const [distanceInput, setDistanceInput] = useState<string>('3000');
  const [unit, setUnit] = useState<DistanceUnit>('km');
  const [connectionType, setConnectionType] = useState<ConnectionTypeId>('fiber');
  const [isWifi, setIsWifi] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Parse numeric distance
  const rawParsedDistance = parseFloat(distanceInput);
  const isValidDistance =
    !isNaN(rawParsedDistance) && isFinite(rawParsedDistance) && rawParsedDistance > 0 && rawParsedDistance <= 40000;

  // Canonical distance in km
  const distanceKm = useMemo(() => {
    if (!isValidDistance) return 0;
    if (unit === 'miles') {
      return rawParsedDistance / 0.621371;
    }
    return rawParsedDistance;
  }, [isValidDistance, rawParsedDistance, unit]);

  // Handle switching unit
  const handleUnitToggle = (newUnit: DistanceUnit) => {
    if (newUnit === unit) return;
    if (isValidDistance) {
      if (newUnit === 'miles') {
        setDistanceInput((distanceKm * 0.621371).toFixed(0));
      } else {
        setDistanceInput(distanceKm.toFixed(0));
      }
    }
    setUnit(newUnit);
  };

  // Preset selector
  const handleSelectPreset = (presetKm: number) => {
    if (unit === 'miles') {
      setDistanceInput(Math.round(presetKm * 0.621371).toString());
    } else {
      setDistanceInput(presetKm.toString());
    }
  };

  // Selected Connection details
  const selectedConnection = useMemo(() => {
    return CONNECTION_TYPES.find((c) => c.id === connectionType) || CONNECTION_TYPES[0];
  }, [connectionType]);

  // Wi-Fi Overhead: +3 to +10 ms when active, 0 ms for wired Ethernet
  const wifiOverhead = isWifi ? { min: 3, max: 10 } : { min: 0, max: 0 };

  // Real Physics Calculations:
  // Speed of light in vacuum c = 300,000 km/s
  // Refractive index in optical silica glass n ≈ 1.5
  // Light speed in fiber = 200,000 km/s
  // Minimum round-trip time: (2 * distance) / 200,000 s = distance / 100 ms
  const theoreticalMinPing = useMemo(() => {
    if (!isValidDistance) return 0;
    return distanceKm / 100;
  }, [isValidDistance, distanceKm]);

  // Realistic Estimated Range:
  // Theoretical Minimum + Connection Overhead (typical range) + Wi-Fi Overhead (typical range)
  const realisticMinPing = useMemo(() => {
    if (!isValidDistance) return 0;
    return theoreticalMinPing + selectedConnection.overheadMin + wifiOverhead.min;
  }, [isValidDistance, theoreticalMinPing, selectedConnection.overheadMin, wifiOverhead.min]);

  const realisticMaxPing = useMemo(() => {
    if (!isValidDistance) return 0;
    return theoreticalMinPing + selectedConnection.overheadMax + wifiOverhead.max;
  }, [isValidDistance, theoreticalMinPing, selectedConnection.overheadMax, wifiOverhead.max]);

  const averageRealisticPing = useMemo(() => {
    return (realisticMinPing + realisticMaxPing) / 2;
  }, [realisticMinPing, realisticMaxPing]);

  // Verdict Criteria:
  // <30ms: Esports-ready
  // <60ms: Good
  // <100ms: Playable
  // 100ms+: Rough
  const verdict = useMemo(() => {
    if (!isValidDistance) {
      return {
        label: 'Awaiting Distance',
        tier: 'none',
        badgeColor: 'bg-slate-800 text-slate-400 border-slate-700',
        textColor: 'text-slate-400',
        barColor: 'bg-slate-700',
        description: 'Enter a valid positive distance to compute estimated latency.',
      };
    }
    if (averageRealisticPing < 30) {
      return {
        label: 'Esports-Ready (<30ms)',
        tier: 'esports',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        textColor: 'text-emerald-400',
        barColor: 'bg-emerald-500',
        description: 'Optimal competitive tier. Imperceptible delay, ideal for CS2, Valorant, and twitch shooters.',
      };
    }
    if (averageRealisticPing < 60) {
      return {
        label: 'Good (<60ms)',
        tier: 'good',
        badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        textColor: 'text-cyan-400',
        barColor: 'bg-cyan-500',
        description: 'Smooth and highly responsive across all multiplayer genres. Minimum peeker’s advantage.',
      };
    }
    if (averageRealisticPing < 100) {
      return {
        label: 'Playable (<100ms)',
        tier: 'playable',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        textColor: 'text-amber-400',
        barColor: 'bg-amber-500',
        description: 'Noticeable delay in tactical shooters; client interpolation compensates. Fully fine for MOBAs & MMOs.',
      };
    }
    return {
      label: 'Rough (100ms+)',
      tier: 'rough',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      textColor: 'text-rose-400',
      barColor: 'bg-rose-500',
      description: 'Heavy latency, delay in hit confirmation, and desynchronization. Noticeable disadvantage in fast gaming.',
    };
  }, [isValidDistance, averageRealisticPing]);

  // Range bar positions (0 to 150 ms scale)
  const rangeBarMetrics = useMemo(() => {
    const scaleMax = 150;
    if (!isValidDistance) {
      return { startPct: 0, widthPct: 0, minMarkerPct: 0, isOffscale: false };
    }
    const isOffscale = realisticMinPing >= scaleMax;
    const startPct = Math.min(100, Math.max(0, (realisticMinPing / scaleMax) * 100));
    const endPct = Math.min(100, Math.max(0, (realisticMaxPing / scaleMax) * 100));
    const widthPct = Math.max(2, endPct - startPct);
    const minMarkerPct = Math.min(100, Math.max(0, (theoreticalMinPing / scaleMax) * 100));
    return { startPct, widthPct, minMarkerPct, isOffscale };
  }, [isValidDistance, realisticMinPing, realisticMaxPing, theoreticalMinPing]);

  // Copy Summary Handler
  const handleCopySummary = () => {
    if (!isValidDistance) return;

    const text = [
      `=== Physics-Based Network Ping & Latency Estimate ===`,
      `Distance: ${Math.round(distanceKm).toLocaleString()} km (${Math.round(distanceKm * 0.621371).toLocaleString()} miles)`,
      `Connection Type: ${selectedConnection.name} (Typical overhead: +${selectedConnection.overheadMin}–${selectedConnection.overheadMax}ms)`,
      `Local Device Connection: ${isWifi ? 'Wi-Fi (+3–10ms overhead)' : 'Wired Ethernet (0ms)'}`,
      ``,
      `--- Outputs ---`,
      `Theoretical Minimum Ping: ${theoreticalMinPing.toFixed(1)} ms (Speed of light in fiber optic glass: distance ÷ 100 ms)`,
      `Estimated Realistic Range: ${Math.round(realisticMinPing)} – ${Math.round(realisticMaxPing)} ms`,
      `Verdict: ${verdict.label}`,
      `Description: ${verdict.description}`,
      ``,
      `* Note: Light in telecom fiber travels ~200,000 km/s. This is an honest infrastructure estimate, not an active speed test.`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Reset to Defaults (3000 km fiber wired benchmark)
  const handleReset = () => {
    setDistanceInput('3000');
    setUnit('km');
    setConnectionType('fiber');
    setIsWifi(false);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 py-2 px-2 sm:px-4 text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Zap className="w-3.5 h-3.5" />
              Physics Latency Engine
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <ShieldCheck className="w-3 h-3" />
              Fiber Optic Speed Limit (~200,000 km/s)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Ping & Latency Distance Estimator
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Honest physics-based round-trip latency calculated from optical fiber propagation, ISP connection type, and local Wi-Fi overhead.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handleCopySummary}
            disabled={!isValidDistance}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 text-xs font-medium border border-slate-700 transition min-h-[38px]"
            title="Copy estimate breakdown"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 transition min-h-[38px]"
            title="Reset to 3,000 km fiber wired benchmark"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Honest Physics Disclaimer Banner */}
      <div className="rounded-xl border border-blue-500/30 bg-blue-950/30 p-4 sm:p-5 flex items-start gap-3.5 text-slate-300 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <p className="font-semibold text-blue-300 text-sm sm:text-base">
            Honest Physics Model — Not a Live Speed Test
          </p>
          <p className="text-slate-300 leading-relaxed">
            Light travels through telecom silica optical fiber at roughly <strong>200,000 km/s</strong> (slowed by the glass refractive index $n \approx 1.5$, approximately two-thirds the speed of light in vacuum). Because packets make a round trip (PC → game server → PC), the absolute minimum theoretical ping is:
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 font-mono text-xs sm:text-sm text-cyan-300 font-semibold my-1">
            Minimum Theoretical Round-Trip Time (RTT) ≈ Distance (km) ÷ 100 ms
          </div>
          <p className="text-slate-400 leading-relaxed">
            All values here are labelled as <strong>honest engineering estimates</strong> based on fiber transit physics plus verified typical equipment overheads (fiber, cable, DSL, cellular, satellite, and Wi-Fi). This is not an active network probe.
          </p>
        </div>
      </div>

      {/* Main Grid: Inputs (Left) and Results (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Inputs (5 cols) */}
        <div className="lg:col-span-5 space-y-5 bg-slate-900/90 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-400" />
              Route & Connection Inputs
            </h2>
            <span className="text-[11px] text-slate-400">Validated 1 – 40,000 km</span>
          </div>

          {/* 1. Distance Input with Validation */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label htmlFor="distance-input-field" className="font-semibold text-slate-300">
                Distance to Game Server <span className="text-rose-400">*</span>
              </label>
              <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-md border border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleUnitToggle('km')}
                  className={`px-2 py-0.5 rounded font-medium transition ${
                    unit === 'km' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Kilometers (km)
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitToggle('miles')}
                  className={`px-2 py-0.5 rounded font-medium transition ${
                    unit === 'miles' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Miles (mi)
                </button>
              </div>
            </div>

            <div className="relative">
              <input
                id="distance-input-field"
                type="number"
                min="1"
                max="40000"
                step="10"
                value={distanceInput}
                onChange={(e) => setDistanceInput(e.target.value)}
                placeholder="e.g. 3000"
                className={`w-full bg-slate-950 border rounded-lg px-3.5 py-2.5 text-white font-mono text-base font-bold focus:outline-none focus:ring-2 pr-16 ${
                  isValidDistance
                    ? 'border-slate-700 focus:ring-blue-500'
                    : 'border-rose-500 focus:ring-rose-500'
                }`}
              />
              <span className="absolute right-3.5 top-2.5 text-slate-500 font-semibold text-sm pointer-events-none">
                {unit}
              </span>
            </div>

            {/* Validation Message */}
            {!isValidDistance && (
              <p className="text-xs text-rose-400 flex items-center gap-1.5 pt-0.5">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                Please enter a valid distance greater than 0 {unit} (up to 40,000 {unit}).
              </p>
            )}

            {/* Slider */}
            {isValidDistance && (
              <input
                type="range"
                min="10"
                max="15000"
                step="50"
                value={Math.min(15000, distanceKm)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (unit === 'miles') {
                    setDistanceInput(Math.round(val * 0.621371).toString());
                  } else {
                    setDistanceInput(val.toString());
                  }
                }}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            )}

            {/* Approximate City-Pair Presets */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-medium">City-Pair Presets:</span>
                <span className="text-slate-500 text-[10px] italic">approximate straight-line</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto p-1 bg-slate-950/80 rounded-lg border border-slate-800/80">
                {CITY_PRESETS.map((preset) => {
                  const isSelected = isValidDistance && Math.abs(distanceKm - preset.distanceKm) < 15;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleSelectPreset(preset.distanceKm)}
                      className={`text-left p-2 rounded-lg text-xs transition border ${
                        isSelected
                          ? 'bg-blue-950 border-blue-500 text-blue-200'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      <div className="font-semibold truncate leading-tight">{preset.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        ~{preset.distanceKm.toLocaleString()} km
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Connection Type Selection */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-slate-300">
                ISP Connection Type
              </label>
              <span className="text-slate-400 text-[10px] italic">
                typical overhead ranges
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CONNECTION_TYPES.map((conn) => {
                const IconComponent = conn.icon;
                const isSelected = connectionType === conn.id;
                return (
                  <button
                    key={conn.id}
                    type="button"
                    onClick={() => setConnectionType(conn.id)}
                    className={`text-left p-2.5 rounded-xl border transition min-h-[64px] ${
                      isSelected
                        ? 'bg-blue-950/70 border-blue-500 text-white ring-1 ring-blue-500/30'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 font-semibold text-xs text-white">
                        <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-400' : 'text-slate-400'}`} />
                        {conn.name}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span className="text-slate-400 truncate">{conn.description}</span>
                      <span className="font-mono text-cyan-300 flex-shrink-0 font-semibold">
                        +{conn.overheadMin}–{conn.overheadMax}ms
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Wi-Fi vs Wired Toggle */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-slate-300">
                Local Device Connection
              </label>
              <span className="text-slate-400 text-[10px] italic">
                {isWifi ? 'Wi-Fi overhead (+3–10ms)' : 'Wired Ethernet (+0ms)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsWifi(false)}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition min-h-[44px] ${
                  !isWifi
                    ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Cable className="w-4 h-4 text-emerald-400" />
                Wired Ethernet (0ms)
              </button>
              <button
                type="button"
                onClick={() => setIsWifi(true)}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition min-h-[44px] ${
                  isWifi
                    ? 'bg-amber-950/60 border-amber-500 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Wifi className="w-4 h-4 text-amber-400" />
                Wi-Fi (+3–10ms)
              </button>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Wi-Fi adds radio airwave contention and router packet buffering (+3 to +10 ms typical overhead).
            </p>
          </div>
        </div>

        {/* Right Column: Calculated Outputs & Visual Range Bar (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Output Card */}
          <div className="bg-slate-900/90 rounded-2xl p-5 sm:p-6 border border-slate-800 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Estimated Realistic Ping Range
                </span>
                <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono mt-0.5">
                  {isValidDistance ? (
                    <>
                      {Math.round(realisticMinPing)} – {Math.round(realisticMaxPing)}{' '}
                      <span className="text-base sm:text-xl font-normal text-slate-400">ms</span>
                    </>
                  ) : (
                    <span className="text-slate-500 text-2xl">—</span>
                  )}
                </div>
              </div>

              {/* Verdict Label */}
              <div className="self-start sm:self-auto">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border tracking-wide uppercase ${verdict.badgeColor}`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  {verdict.label}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
              {verdict.description}
            </p>

            {/* Visual Latency Range Bar */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                  Latency Spectrum & Verdict Visualizer
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Scale: 0 ms to 150+ ms
                </span>
              </div>

              {/* Range bar background with tiered zones */}
              <div className="relative w-full h-8 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex items-stretch">
                {/* Zones: 0-30ms (20%), 30-60ms (20%), 60-100ms (26.6%), 100-150ms (33.3%) */}
                <div className="w-[20%] bg-emerald-950/30 border-r border-slate-800/80 flex items-center justify-center text-[10px] text-emerald-400/80 font-mono">
                  &lt;30ms
                </div>
                <div className="w-[20%] bg-cyan-950/30 border-r border-slate-800/80 flex items-center justify-center text-[10px] text-cyan-400/80 font-mono">
                  30–59ms
                </div>
                <div className="w-[26.6%] bg-amber-950/30 border-r border-slate-800/80 flex items-center justify-center text-[10px] text-amber-400/80 font-mono">
                  60–99ms
                </div>
                <div className="w-[33.4%] bg-rose-950/30 flex items-center justify-center text-[10px] text-rose-400/80 font-mono">
                  100ms+
                </div>

                {/* Overlaid Active Estimated Range Bar */}
                {isValidDistance && !rangeBarMetrics.isOffscale && (
                  <div
                    className={`absolute top-1 bottom-1 rounded-lg ${verdict.barColor} opacity-90 shadow-lg flex items-center justify-center transition-all duration-300`}
                    style={{
                      left: `${rangeBarMetrics.startPct}%`,
                      width: `${rangeBarMetrics.widthPct}%`,
                    }}
                    title={`Estimated Range: ${Math.round(realisticMinPing)}–${Math.round(realisticMaxPing)}ms`}
                  >
                    <span className="text-[10px] font-mono font-black text-black px-1 truncate">
                      {Math.round(realisticMinPing)}–{Math.round(realisticMaxPing)}ms
                    </span>
                  </div>
                )}

                {/* If satellite / off-scale (150ms+) */}
                {isValidDistance && rangeBarMetrics.isOffscale && (
                  <div className="absolute inset-y-1 right-1 w-24 bg-rose-600 rounded-lg flex items-center justify-center text-[10px] font-mono font-bold text-white shadow-lg animate-pulse">
                    {Math.round(realisticMinPing)}ms+ (Offscale)
                  </div>
                )}

                {/* Physics theoretical minimum marker */}
                {isValidDistance && (
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white z-10 shadow-sm"
                    style={{ left: `${rangeBarMetrics.minMarkerPct}%` }}
                    title={`Theoretical Minimum: ${theoreticalMinPing.toFixed(1)}ms`}
                  />
                )}
              </div>

                {/* Legend under Range Bar */}
              <div className="flex flex-wrap justify-between items-center text-[11px] text-slate-400 gap-2 pt-1 font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-white inline-block" />
                  <span>White line = Minimum physics limit ({theoreticalMinPing.toFixed(1)}ms)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">Esports</span>
                  <span>•</span>
                  <span className="text-cyan-400">Good</span>
                  <span>•</span>
                  <span className="text-amber-400">Playable</span>
                  <span>•</span>
                  <span className="text-rose-400">Rough</span>
                </div>
              </div>
            </div>

            {/* Sub-Metric Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-800/80">
              {/* Theoretical Minimum (Physics limit) */}
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-semibold text-slate-300">Theoretical Minimum Ping</span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-blue-500/20 text-blue-300">
                    d(km) ÷ 100 ms
                  </span>
                </div>
                <div className="text-2xl font-bold font-mono text-cyan-300">
                  {isValidDistance ? `${theoreticalMinPing.toFixed(1)} ms` : '—'}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Speed of light in telecom fiber optic glass (~200,000 km/s).
                </p>
              </div>

              {/* Total Added Overhead */}
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-semibold text-slate-300">Total Equipment Overhead</span>
                  <span className="text-[10px] text-slate-500">Medium + Wi-Fi</span>
                </div>
                <div className="text-2xl font-bold font-mono text-amber-300">
                  +{selectedConnection.overheadMin + wifiOverhead.min} –{' '}
                  +{selectedConnection.overheadMax + wifiOverhead.max}{' '}
                  <span className="text-xs font-normal text-slate-400">ms</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {selectedConnection.name} (+{selectedConnection.overheadMin}–{selectedConnection.overheadMax}ms)
                  {isWifi ? ' with Wi-Fi (+3–10ms)' : ' with Ethernet (0ms)'}.
                </p>
              </div>
            </div>
          </div>

          {/* Verification Box for Key Benchmarks */}
          <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Verified Physics & Benchmark Checks
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 space-y-1">
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-blue-400" />
                  3,000 km Fiber + Wired Ethernet
                </div>
                <div className="text-slate-400 text-[11px]">
                  • Minimum: <strong className="text-white font-mono">30.0 ms</strong> (3000 ÷ 100)
                </div>
                <div className="text-slate-400 text-[11px]">
                  • Estimated range: <strong className="text-cyan-300 font-mono">32 – 35 ms</strong> (+2–5ms fiber)
                </div>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 space-y-1">
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-rose-400" />
                  Satellite Connection (GEO Orbit)
                </div>
                <div className="text-slate-400 text-[11px]">
                  • Overhead: <strong className="text-rose-400 font-mono">+500 – 700 ms</strong>
                </div>
                <div className="text-slate-400 text-[11px]">
                  • Shows <strong className="text-rose-300 font-mono">500ms+</strong> at any distance.
                </div>
              </div>
            </div>
          </div>

          {/* Multiplayer Gaming Genre Impact */}
          <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Multiplayer Gaming Genre Impact
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div
                className={`p-3 rounded-xl border ${
                  isValidDistance && averageRealisticPing < 30
                    ? 'bg-emerald-950/40 border-emerald-500/50'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white">Competitive FPS (CS2 / Valorant)</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      isValidDistance && averageRealisticPing < 30
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : isValidDistance && averageRealisticPing < 60
                        ? 'bg-blue-500/20 text-blue-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isValidDistance && averageRealisticPing < 30
                      ? 'Optimal (<30ms)'
                      : isValidDistance && averageRealisticPing < 60
                      ? 'Good'
                      : 'Disadvantaged'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Sub-30ms minimizes peeker’s advantage and provides pixel-exact server tick synchronization.
                </p>
              </div>

              <div
                className={`p-3 rounded-xl border ${
                  isValidDistance && averageRealisticPing < 60
                    ? 'bg-blue-950/40 border-blue-500/50'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white">Battle Royale (Apex / Fortnite)</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      isValidDistance && averageRealisticPing < 60
                        ? 'bg-blue-500/20 text-blue-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {isValidDistance && averageRealisticPing < 60 ? 'Competitive' : 'Noticeable Lag'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Hit registration operates cleanly under 60ms without server-side rewind anomalies.
                </p>
              </div>

              <div
                className={`p-3 rounded-xl border ${
                  isValidDistance && averageRealisticPing < 100
                    ? 'bg-cyan-950/40 border-cyan-500/50'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white">MOBAs & RTS (LoL / Dota 2)</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      isValidDistance && averageRealisticPing < 80
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isValidDistance && averageRealisticPing < 80 ? 'Very Good' : 'Acceptable'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Targeting skillshots and movement commands remain fluid under 80ms.
                </p>
              </div>

              <div
                className={`p-3 rounded-xl border ${
                  isValidDistance && averageRealisticPing < 60
                    ? 'bg-purple-950/40 border-purple-500/50'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white">Fighting Games (SF6 / Tekken 8)</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      isValidDistance && averageRealisticPing < 45
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : isValidDistance && averageRealisticPing < 90
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {isValidDistance && averageRealisticPing < 45
                      ? '1 Frame Rollback'
                      : isValidDistance && averageRealisticPing < 90
                      ? '2–3 Frames'
                      : 'Severe Teleporting'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Rollback netcode functions transparently under 50ms; higher delays cause visual teleportation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Physics Reference & Technical Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
            <Zap className="w-4 h-4" />
            The Physics Limit: Light in Fiber (~200,000 km/s)
          </div>
          <p className="text-slate-400 leading-relaxed">
            Light in a vacuum travels at 299,792 km/s ($c$). In telecom optical glass fibers, the refractive index ($n \approx 1.5$) reduces signal speed to roughly <strong>200,000 km/s</strong>.
          </p>
          <p className="text-slate-400 leading-relaxed">
            Because a ping packet must travel to the server and back, a 3,000 km journey requires 6,000 km of round-trip fiber travel. Dividing 6,000 km by 200,000 km/s yields an exact physics floor of <code className="text-white font-mono">30.0 milliseconds</code>.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
            <Cable className="w-4 h-4" />
            Connection Overheads & Wi-Fi Delay
          </div>
          <p className="text-slate-400 leading-relaxed">
            • <strong>Fiber (+2–5ms):</strong> Direct optical pulse termination with minimal equipment queueing.
          </p>
          <p className="text-slate-400 leading-relaxed">
            • <strong>Cable DOCSIS (+5–15ms) & DSL (+10–25ms):</strong> Radio frequency modulation and interleaving buffering on copper lines.
          </p>
          <p className="text-slate-400 leading-relaxed">
            • <strong>Satellite (+500–700ms):</strong> Signal must travel to geostationary orbit (35,786 km above Earth) and back twice per round trip, enforcing a 500ms+ physical delay floor.
          </p>
        </div>
      </div>
    </div>
  );
}
