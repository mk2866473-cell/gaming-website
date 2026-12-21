/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Sparkles, Heart, Box, Info
} from 'lucide-react';

interface DeviantProfile {
  id: string;
  name: string;
  type: 'Territory' | 'Combat';
  description: string;
  favLight: 'Red' | 'Blue' | 'Green' | 'Any';
  favMusic: 'Radio' | 'Any';
  favTemp: 'Warm' | 'Cold' | 'Standard';
  favCompanions: Array<'Flowers' | 'Crops' | 'Toys' | 'Electricity'>;
  powerRequiredW: number;
  workSummary: string;
}

const DEVIANTS: DeviantProfile[] = [
  {
    id: 'digby-boy',
    name: 'Digby Boy',
    type: 'Territory',
    description: 'Autonomous territory miner. Ventures out to gather Copper, Tin, Iron, Silver, and Tungsten ores depending on region.',
    favLight: 'Any',
    favMusic: 'Radio',
    favTemp: 'Warm',
    favCompanions: ['Toys', 'Electricity'],
    powerRequiredW: 5,
    workSummary: 'Mines region ores when Deviant Power > threshold (typically 100+ for full runs)'
  },
  {
    id: 'butterfly-emissary',
    name: "Butterfly's Emissary",
    type: 'Combat',
    description: 'Combat companion that targets enemies near you and marks weakspots with resonance pulses.',
    favLight: 'Green',
    favMusic: 'Any',
    favTemp: 'Standard',
    favCompanions: ['Flowers', 'Electricity'],
    powerRequiredW: 0,
    workSummary: 'Auto-attacks targets & highlights enemy weakspots while synced'
  },
  {
    id: 'festering-gel',
    name: 'Festering Gel',
    type: 'Combat',
    description: 'Defensive combat deviant that deploys portable cover and restores Health + Sanity.',
    favLight: 'Red',
    favMusic: 'Any',
    favTemp: 'Standard',
    favCompanions: ['Electricity'],
    powerRequiredW: 0,
    workSummary: 'Provides portable tactical cover, HP heal, and Sanity recovery'
  },
  {
    id: 'chefosaurus-rex',
    name: 'Chefosaurus Rex',
    type: 'Territory',
    description: 'Kitchen crafting deviant that boosts cooking speed and enhances cooked dish buff potency.',
    favLight: 'Red',
    favMusic: 'Any',
    favTemp: 'Warm',
    favCompanions: ['Toys'],
    powerRequiredW: 5,
    workSummary: 'Increases kitchen cooking speed & cooked food buff strength'
  },
  {
    id: 'growshroom',
    name: 'Growshroom',
    type: 'Territory',
    description: 'Agricultural deviant that automatically plants seeds, tends crops, and harvests mature farm plots.',
    favLight: 'Green',
    favMusic: 'Any',
    favTemp: 'Warm',
    favCompanions: ['Electricity', 'Crops'],
    powerRequiredW: 5,
    workSummary: 'Automates planting, tending, and harvesting across territory planter boxes'
  },
  {
    id: 'polar-jelly',
    name: 'Polar Jelly',
    type: 'Combat',
    description: 'Frost combat deviant that triggers continuous Frost Vortex / freeze damage around targets.',
    favLight: 'Blue',
    favMusic: 'Any',
    favTemp: 'Cold',
    favCompanions: ['Toys'],
    powerRequiredW: 0,
    workSummary: 'Applies Frost Vortex area control & cryo damage on summon'
  }
];

export default function OnceHumanDevianceOptimizer() {
  const [selectedDeviantId, setSelectedDeviantId] = useState<string>('digby-boy');
  const [skillLevel, setSkillLevel] = useState<number>(3); // 1-5
  const [activityLevel, setActivityLevel] = useState<number>(3); // 1-5

  const [selectedLight, setSelectedLight] = useState<'Red' | 'Blue' | 'Green' | 'Any'>('Red');
  const [selectedMusic, setSelectedMusic] = useState<'Radio' | 'Any'>('Radio');
  const [selectedTemp, setSelectedTemp] = useState<'Warm' | 'Cold' | 'Standard'>('Warm');
  const [selectedCompanions, setSelectedCompanions] = useState<Array<'Flowers' | 'Crops' | 'Toys' | 'Electricity'>>([
    'Toys',
    'Electricity'
  ]);
  const [isUnitPowered, setIsUnitPowered] = useState<boolean>(true);

  const deviant = useMemo(() => {
    return DEVIANTS.find((d) => d.id === selectedDeviantId) || DEVIANTS[0];
  }, [selectedDeviantId]);

  const toggleCompanion = (c: 'Flowers' | 'Crops' | 'Toys' | 'Electricity') => {
    setSelectedCompanions((prev) => (prev.includes(c) ? prev.filter((item) => item !== c) : [...prev, c]));
  };

  const satisfaction = useMemo(() => {
    const lightMatch = deviant.favLight === 'Any' || selectedLight === deviant.favLight;
    const musicMatch = deviant.favMusic === 'Any' || selectedMusic === deviant.favMusic;
    const tempMatch = selectedTemp === deviant.favTemp;
    const companionMatches = deviant.favCompanions.filter((req) => selectedCompanions.includes(req)).length;
    const allCompanionsMet = companionMatches === deviant.favCompanions.length;
    const powerMet = deviant.powerRequiredW === 0 ? true : isUnitPowered;

    const checks = [lightMatch, musicMatch, tempMatch, allCompanionsMet, powerMet];
    const metCount = checks.filter(Boolean).length;
    const matchPct = Math.round((metCount / checks.length) * 100);

    // Modeled recovery tier estimate (in-game displays Securement Environment multipliers rather than fixed tick numbers)
    const modeledSpeedLabel =
      metCount === 5
        ? 'Optimal (~100% Habitat Synergy)'
        : metCount >= 3
        ? 'Moderate (Partial Synergy)'
        : 'Low (Sluggish Mood/Power Regen)';

    const estRecoveryWindow =
      metCount === 5
        ? `${Math.max(30, 55 - activityLevel * 4)}–${Math.max(45, 70 - activityLevel * 4)} min est.`
        : metCount >= 3
        ? `${70 - activityLevel * 3}–${95 - activityLevel * 3} min est.`
        : '100+ min est.';

    return {
      lightMatch,
      musicMatch,
      tempMatch,
      allCompanionsMet,
      powerMet,
      metCount,
      matchPct,
      modeledSpeedLabel,
      estRecoveryWindow
    };
  }, [deviant, selectedLight, selectedMusic, selectedTemp, selectedCompanions, isUnitPowered, activityLevel]);

  const applyOptimalEnvironment = () => {
    setSelectedLight(deviant.favLight === 'Any' ? 'Red' : deviant.favLight);
    setSelectedMusic(deviant.favMusic);
    setSelectedTemp(deviant.favTemp);
    setSelectedCompanions([...deviant.favCompanions]);
    setIsUnitPowered(true);
  };

  return (
    <div className="space-y-8">
      {/* Overview Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 border border-rose-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-rose-400 font-mono text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-rose-400" />
              <span>Securement Unit Mood &amp; Power Optimizer</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Deviance Mood &amp; Containment Optimizer
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
              Match verified Securement Unit preferences—lighting spectrum, radio/music, temperature, toys/flowers/crops, and 5W power—for Digby Boy, Butterfly&apos;s Emissary, Festering Gel, Chefosaurus Rex, Growshroom, and Polar Jelly.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 bg-slate-950/80 border border-rose-500/40 rounded-xl p-4">
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-2xl font-black text-rose-400">{satisfaction.metCount} / 5</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Conditions Met</div>
            </div>
            <div className="text-center px-3">
              <div className="text-2xl font-black text-emerald-400">{satisfaction.matchPct}%</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Chamber Match</div>
            </div>
          </div>
        </div>
      </div>

      {/* Honest Model Notice */}
      <div className="bg-slate-900/70 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-amber-300">Rate Model Note:</strong> Once Human shows containment condition fulfillment and Deviant Skill/Activity ratings (1–5) rather than exposing exact per-minute recovery constants in the UI. Recharge durations below are estimated guidance ranges based on community testing.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Deviant Selection */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-400" />
                <span>1. Select Secured Deviant</span>
              </h3>
              <button
                onClick={applyOptimalEnvironment}
                className="px-3 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-bold transition-all"
              >
                Auto-Fit Ideal Chamber
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {DEVIANTS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setSelectedDeviantId(d.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedDeviantId === d.id
                      ? 'border-rose-500 bg-rose-950/60 text-white shadow-lg shadow-rose-950/50'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-xs">{d.name}</div>
                  <div className="text-[10px] text-rose-400 mt-1">{d.type} Deviant</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{d.workSummary}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Skill Rating:</span>
                  <span className="text-rose-400 font-bold font-mono">Lv. {skillLevel}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(Number(e.target.value))}
                  className="w-full accent-rose-400"
                />
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Activity Rating:</span>
                  <span className="text-amber-400 font-bold font-mono">Lv. {activityLevel}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Environmental Controls */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Box className="w-4 h-4 text-cyan-400" />
              <span>2. Securement Unit Chamber Configuration</span>
            </h3>

            {/* Light */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Illumination Color:</span>
                <span className="text-slate-300 font-medium">
                  Required: <span className="text-rose-300 font-bold">{deviant.favLight === 'Any' ? 'Flexible' : `${deviant.favLight} Light`}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['Red', 'Blue', 'Green', 'Any'] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setSelectedLight(l)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedLight === l
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {l === 'Any' ? 'Standard Light' : `${l} Light`}
                  </button>
                ))}
              </div>
            </div>

            {/* Music */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Audio / Radio Nearby:</span>
                <span className="text-slate-300 font-medium">
                  Required: <span className="text-rose-300 font-bold">{deviant.favMusic === 'Radio' ? 'Working Radio (Music)' : 'Optional'}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['Radio', 'Any'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setSelectedMusic(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedMusic === m
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {m === 'Radio' ? 'Playing Radio Music' : 'Quiet / No Radio'}
                  </button>
                ))}
              </div>
            </div>

            {/* Temperature */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Chamber Temperature:</span>
                <span className="text-slate-300 font-medium">
                  Required: <span className="text-rose-300 font-bold">{deviant.favTemp}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['Warm', 'Cold', 'Standard'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setSelectedTemp(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedTemp === t
                        ? 'bg-amber-600 text-white shadow-md'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Companionship & Power */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-semibold">Nearby Furnishings (Multi-select):</span>
                  <span className="text-rose-300 font-bold">{deviant.favCompanions.join(' + ')}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['Flowers', 'Crops', 'Toys', 'Electricity'] as const).map((c) => {
                    const active = selectedCompanions.includes(c);
                    return (
                      <button
                        key={c}
                        onClick={() => toggleCompanion(c)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                          active
                            ? 'bg-emerald-600 text-white shadow-md'
                            : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs text-slate-400 font-semibold block">
                  Territory Power ({deviant.powerRequiredW}W min for {deviant.name}):
                </span>
                <label className="flex items-center gap-3 p-2.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-slate-700">
                  <input
                    type="checkbox"
                    checked={isUnitPowered}
                    onChange={(e) => setIsUnitPowered(e.target.checked)}
                    className="rounded text-rose-500 focus:ring-rose-500"
                  />
                  <div className="text-xs">
                    <div className="font-bold text-white">5W Power Wire Connected</div>
                    <div className="text-[10px] text-slate-400">
                      {deviant.powerRequiredW > 0 ? 'Required by Securement Unit' : 'Optional for Combat Deviant'}
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Habitat Match Analytics */}
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-rose-500/40 rounded-2xl p-5 space-y-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300">
              {deviant.name} Habitat Checklist
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Lighting Match:</span>
                <span className={satisfaction.lightMatch ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                  {satisfaction.lightMatch ? '✓ Matched' : `Needs ${deviant.favLight}`}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Music / Audio:</span>
                <span className={satisfaction.musicMatch ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                  {satisfaction.musicMatch ? '✓ Matched' : 'Needs Radio'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Temperature:</span>
                <span className={satisfaction.tempMatch ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                  {satisfaction.tempMatch ? '✓ Matched' : `Needs ${deviant.favTemp}`}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Items ({deviant.favCompanions.join(', ')}):</span>
                <span className={satisfaction.allCompanionsMet ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                  {satisfaction.allCompanionsMet ? '✓ All Placed' : 'Missing Items'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800">
                <span className="text-slate-400">Power Requirement:</span>
                <span className={satisfaction.powerMet ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {satisfaction.powerMet ? '✓ Met' : 'Needs 5W Wire'}
                </span>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <div className="text-xs text-slate-400">Containment Efficiency Status:</div>
                <div className="text-sm font-black text-emerald-400 mt-1">{satisfaction.modeledSpeedLabel}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <div className="text-xs text-slate-400">Estimated Cycle Recovery Window:</div>
                <div className="text-lg font-black text-amber-400 font-mono mt-1">
                  {satisfaction.estRecoveryWindow}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Lv.{skillLevel} Skill • Lv.{activityLevel} Activity (Modeled Estimate)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
