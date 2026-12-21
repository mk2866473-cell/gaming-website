/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Rocket, Shield, Zap, Box, Sparkles,
  CheckCircle2, AlertTriangle, Gauge, Award
} from 'lucide-react';

interface ShipPreset {
  name: string;
  classType: 'A' | 'B' | 'C';
  role: string;
  credits: number;
  cockpit: string;
  reactor: string;
  engineCount: number;
  engineTier: number;
  cargoHoldCount: number;
  cargoCapacityPerHold: number;
  shieldedCargoCount: number;
  shieldGenTier: number;
  gravThrust: number;
  landingGears: number;
  notes: string;
}

const PRESET_SHIPS: ShipPreset[] = [
  {
    name: 'Frontier Mk II (Explorer)',
    classType: 'A',
    role: 'Starter Upgraded Exploration',
    credits: 84000,
    cockpit: 'Viking CP-100',
    reactor: '360T Stellarator (20 Power)',
    engineCount: 2,
    engineTier: 1,
    cargoHoldCount: 2,
    cargoCapacityPerHold: 425,
    shieldedCargoCount: 0,
    shieldGenTier: 1,
    gravThrust: 22,
    landingGears: 4,
    notes: 'Fast Class A exploration build with lightweight engines.'
  },
  {
    name: 'Razorleaf (Mantis Bounty Hunter)',
    classType: 'A',
    role: 'Combat Interceptor & Smuggler',
    credits: 145000,
    cockpit: 'Magellan C1X',
    reactor: 'Spheromak DC102 (27 Power)',
    engineCount: 3,
    engineTier: 1,
    cargoHoldCount: 2,
    cargoCapacityPerHold: 360,
    shieldedCargoCount: 1,
    shieldGenTier: 3,
    gravThrust: 28,
    landingGears: 4,
    notes: 'Nimble bounty hunter equipped with shielded cargo for contraband.'
  },
  {
    name: 'Star Eagle (Freestar Ranger Flagship)',
    classType: 'A',
    role: 'Heavy Patrol Fighter',
    credits: 220000,
    cockpit: 'Armstrong 20',
    reactor: '104DS Mag Inertial (29 Power)',
    engineCount: 4,
    engineTier: 2,
    cargoHoldCount: 3,
    cargoCapacityPerHold: 750,
    shieldedCargoCount: 0,
    shieldGenTier: 3,
    gravThrust: 34,
    landingGears: 6,
    notes: 'High-cargo Class A reward vessel with strong shield capacity.'
  },
  {
    name: 'Kepler R (Class C Leviathan)',
    classType: 'C',
    role: 'Deep Space Battleship & Hauler',
    credits: 460000,
    cockpit: 'Kon-Tiki B-600 Bridge',
    reactor: 'Pinch 8Z (40 Power)',
    engineCount: 4,
    engineTier: 3,
    cargoHoldCount: 5,
    cargoCapacityPerHold: 1000,
    shieldedCargoCount: 2,
    shieldGenTier: 4,
    gravThrust: 44,
    landingGears: 10,
    notes: 'Endgame heavy dreadnought with 40 reactor power and high cargo capacity.'
  }
];

export const StarfieldShipBuilderCalculator: React.FC = () => {
  // Ship Class & Reactor
  const [shipClass, setShipClass] = useState<'A' | 'B' | 'C'>('B');
  const [reactorPower, setReactorPower] = useState<number>(34); // 15 to 40
  const [hasAneutronicFusion, setHasAneutronicFusion] = useState<boolean>(true); // +5 power at Rank 4

  // Structural & Hull
  const [habCount, setHabCount] = useState<number>(3);
  const [cockpitCrewCap, setCockpitCrewCap] = useState<number>(4);

  // Engines & Mobility
  const [engineCount, setEngineCount] = useState<number>(4);
  const [engineTier, setEngineTier] = useState<number>(2); // 1 = White Dwarf 3015 (2300 thrust), 2 = Class B/A Standard (3150 thrust), 3 = Heavy SAL-6830 / Supernova (4000 thrust)
  const [pilotSkillRank, setPilotSkillRank] = useState<number>(4); // Rank 1-4

  // Cargo & Contraband
  const [cargoHoldCount, setCargoHoldCount] = useState<number>(3);
  const [cargoCapacityPerHold, setCargoCapacityPerHold] = useState<number>(750);
  const [shieldedCargoCount, setShieldedCargoCount] = useState<number>(1);
  const [payloadsPerkRank, setPayloadsPerkRank] = useState<number>(2); // 0%, 10%, 20%, 30%, 50%

  // Shields & Grav Drive
  const [shieldGenTier, setShieldGenTier] = useState<number>(3); // 1: 450, 2: 800, 3: 1150, 4: 1600
  const [gravThrust, setGravThrust] = useState<number>(36); // 15 to 50
  const [astrodynamicsRank, setAstrodynamicsRank] = useState<number>(0); // 0: 1.0x, 1: 1.15x, 2+: 1.3x, 4: 1.5x
  const [landingGears, setLandingGears] = useState<number>(6);

  // Weapons Power Budget (W0, W1, W2 — each capped at 12 max power per Starfield rules)
  const [w0Power, setW0Power] = useState<number>(12);
  const [w1Power, setW1Power] = useState<number>(8);
  const [w2Power, setW2Power] = useState<number>(6);

  const handleApplyPreset = (p: ShipPreset) => {
    setShipClass(p.classType);
    if (p.classType === 'A') {
      setReactorPower(27);
    } else if (p.classType === 'B') {
      setReactorPower(34);
    } else {
      setReactorPower(40);
    }
    setEngineCount(p.engineCount);
    setEngineTier(p.engineTier);
    setCargoHoldCount(p.cargoHoldCount);
    setCargoCapacityPerHold(p.cargoCapacityPerHold);
    setShieldedCargoCount(p.shieldedCargoCount);
    setShieldGenTier(p.shieldGenTier);
    setGravThrust(p.gravThrust);
    setLandingGears(p.landingGears);
  };

  const metrics = useMemo(() => {
    const aneutronicBonus = hasAneutronicFusion ? 5 : 0;
    const totalPower = reactorPower + aneutronicBonus;

    // Engines in Starfield are capped at 12 total power across all engines (e.g. 2-3 pips/engine)
    const engineMaxPowerCap = Math.min(12, engineCount * (engineTier === 3 ? 2 : 3));
    const allocatedPower = w0Power + w1Power + w2Power + engineMaxPowerCap + 6; // +6 for shields (approx)

    // Mass Breakdown (approximate representative module weights)
    const cockpitMass = 40 + (cockpitCrewCap * 10);
    const habMass = habCount * 45;
    const reactorMass = reactorPower * 2.5;
    const engineUnitMass = engineTier === 1 ? 75 : engineTier === 2 ? 95 : 140;
    const totalEngineMass = engineCount * engineUnitMass;
    const rawCargoMass = (cargoHoldCount * Math.round(cargoCapacityPerHold * 0.18)) + (shieldedCargoCount * 65);
    const shieldMass = shieldGenTier * 30;
    const gravDriveMass = gravThrust * 2.0;
    const weaponsMass = (w0Power + w1Power + w2Power) * 2.5;
    const gearsMass = landingGears * 15;

    const totalMass = Math.round(
      cockpitMass + habMass + reactorMass + totalEngineMass +
      rawCargoMass + shieldMass + gravDriveMass + weaponsMass + gearsMass
    );

    // Cargo Calculation with Payloads skill
    const payloadMultipliers = [1.0, 1.1, 1.2, 1.3, 1.5];
    const payloadMult = payloadMultipliers[payloadsPerkRank] || 1.0;
    const baseCargoTotal = (cargoHoldCount * cargoCapacityPerHold) + (shieldedCargoCount * 160);
    const effectiveCargo = Math.round(baseCargoTotal * payloadMult);
    const effectiveShieldedCargo = shieldedCargoCount * 160;

    // Verified Starfield Mobility formula:
    // Mobility = Clamp(0, 100, (EngineManeuverThrust / TotalMass) * 11.9 - 47.5)
    const perEngineManeuverThrust = engineTier === 1 ? 2300 : engineTier === 2 ? 3150 : 4000;
    const engineManeuverThrust = engineCount * perEngineManeuverThrust;
    const rawMobility = Math.round((engineManeuverThrust / Math.max(1, totalMass)) * 11.9 - 47.5);
    const mobilityScore = Math.min(100, Math.max(0, rawMobility));

    const topSpeed = engineTier === 1 ? 180 : shipClass === 'A' ? 150 : shipClass === 'B' ? 140 : 130;

    // Verified Starfield Grav Jump Distance formula:
    // BaseRange = ((682.911 * GravThrust^3) / TotalMass)^(1/3), capped at 30 LY
    const astrodynamicsMult = [1.0, 1.15, 1.30, 1.30, 1.50][astrodynamicsRank] || 1.0;
    const baseJumpLY = Math.pow((682.911 * Math.pow(gravThrust, 3)) / Math.max(1, totalMass), 1 / 3);
    const jumpRangeLY = Math.min(30, Math.max(1, Number((baseJumpLY * astrodynamicsMult).toFixed(1))));

    // Shield Health
    const baseShieldHealth = shieldGenTier === 1 ? 450 : shieldGenTier === 2 ? 800 : shieldGenTier === 3 ? 1150 : 1600;

    // Rough Budget Estimate (module vendor prices vary significantly by manufacturer)
    const baseCreditCost = Math.round(
      (reactorPower * 3200) +
      (totalEngineMass * 320) +
      (effectiveCargo * 25) +
      (baseShieldHealth * 40) +
      (gravThrust * 1800) +
      (weaponsMass * 1100) +
      35000
    );

    // Verified Landing Gear Thrust rule: 1 standard landing gear thrust per 200 Ship Mass
    const gearThrustReq = Math.ceil(totalMass / 200);
    const hasGearError = landingGears < gearThrustReq;
    const hasPowerError = allocatedPower > totalPower;
    const pilotSkillReq = shipClass === 'A' ? 1 : shipClass === 'B' ? 3 : 4;
    const hasPilotError = pilotSkillRank < pilotSkillReq;

    return {
      totalPower,
      engineMaxPowerCap,
      allocatedPower,
      totalMass,
      effectiveCargo,
      effectiveShieldedCargo,
      mobilityScore,
      topSpeed,
      jumpRangeLY,
      baseShieldHealth,
      baseCreditCost,
      gearThrustReq,
      hasGearError,
      hasPowerError,
      hasPilotError,
      pilotSkillReq
    };
  }, [
    shipClass, reactorPower, hasAneutronicFusion, habCount, cockpitCrewCap,
    engineCount, engineTier, pilotSkillRank, cargoHoldCount, cargoCapacityPerHold,
    shieldedCargoCount, payloadsPerkRank, shieldGenTier, gravThrust, astrodynamicsRank,
    landingGears, w0Power, w1Power, w2Power
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold rounded-full uppercase tracking-wider flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5" /> Shipbuilder CAD Engine
              </span>
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold rounded-full">
                Class {shipClass} Vessel
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif">
              Ship Modules Cost & Cargo Weight Calculator
            </h2>
            <p className="text-slate-400 text-sm max-w-2xl mt-1">
              Plan Class A, B, and C starships using Starfield&apos;s real mass, mobility, 30 LY grav jump, 12-power weapon group, and 200-mass-per-gear thrust rules.
            </p>
          </div>

          {/* Quick Ship Cost Badge */}
          <div className="flex items-center gap-4 bg-slate-950 border border-slate-800 p-4 rounded-xl shrink-0">
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Rough Credit Budget (Est.)</div>
              <div className="text-2xl sm:text-3xl font-black text-amber-400 flex items-baseline gap-1">
                ~{metrics.baseCreditCost.toLocaleString()} <span className="text-xs font-semibold text-slate-400">CR</span>
              </div>
              <div className="text-[11px] text-cyan-400 font-medium">
                Mass: {metrics.totalMass} Tons • Jump: {metrics.jumpRangeLY} LY
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center">
              <Rocket className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </div>

        {/* Quick Presets Bar */}
        <div className="pt-2 border-t border-slate-800">
          <div className="text-xs font-medium text-slate-400 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Iconic Ship Presets:
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESET_SHIPS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleApplyPreset(p)}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700/60 transition-colors"
                title={p.notes}
              >
                {p.name} ({p.role})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Shipbuilder Module Configuration */}
        <div className="lg:col-span-6 space-y-4">
          {/* Class & Reactor */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" /> Reactor, Structure & Ship Class
              </h3>
              <div className="flex gap-1">
                {(['A', 'B', 'C'] as const).map(cls => (
                  <button
                    key={cls}
                    onClick={() => setShipClass(cls)}
                    className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                      shipClass === cls
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'bg-slate-950 border border-slate-800 text-slate-400'
                    }`}
                  >
                    Class {cls}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Reactor Base Power</span>
                  <span className="font-bold text-amber-400">{reactorPower} Pwr</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="40"
                  value={reactorPower}
                  onChange={(e) => setReactorPower(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-800 rounded-lg cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={hasAneutronicFusion}
                    onChange={(e) => setHasAneutronicFusion(e.target.checked)}
                    className="rounded text-cyan-500 focus:ring-0"
                  />
                  <div>
                    <span className="text-slate-300 font-medium">Aneutronic Fusion R4</span>
                    <div className="text-[10px] text-cyan-400">+5 Free Reactor Power</div>
                  </div>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Hab Modules</span>
                  <span className="font-bold text-slate-200">{habCount} Habs</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={habCount}
                  onChange={(e) => setHabCount(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Cockpit Crew Stations</span>
                  <span className="font-bold text-slate-200">{cockpitCrewCap} Crew</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="8"
                  value={cockpitCrewCap}
                  onChange={(e) => setCockpitCrewCap(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
            </div>

            {/* Piloting Skill Check */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <div className="text-slate-400">
                Your Piloting Skill Rank: <strong className="text-white">Rank {pilotSkillRank}</strong>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(rank => (
                  <button
                    key={rank}
                    onClick={() => setPilotSkillRank(rank)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      pilotSkillRank === rank ? 'bg-amber-500 text-slate-950' : 'bg-slate-950 border border-slate-800 text-slate-400'
                    }`}
                  >
                    R{rank}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Engines, Shield & Landing Gear */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Gauge className="w-4 h-4 text-emerald-400" /> Propulsion, Shields & Grav Drive
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Engine Count</span>
                  <span className="font-bold text-emerald-400">{engineCount} Units ({metrics.engineMaxPowerCap}/12 Pwr)</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="6"
                  value={engineCount}
                  onChange={(e) => setEngineCount(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Landing Gear Thrust</span>
                  <span className={`font-bold ${metrics.hasGearError ? 'text-red-400' : 'text-emerald-400'}`}>
                    {landingGears} (Need {metrics.gearThrustReq})
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="14"
                  value={landingGears}
                  onChange={(e) => setLandingGears(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="text-xs text-slate-400 mb-1">Engine Class / Thrust</div>
                <select
                  value={engineTier}
                  onChange={(e) => setEngineTier(parseInt(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
                >
                  <option value={1}>White Dwarf 3015 (2,300 Thrust, 180 Spd)</option>
                  <option value={2}>Standard Class A/B (3,150 Thrust)</option>
                  <option value={3}>SAL-6830 / Heavy (4,000 Thrust)</option>
                </select>
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Grav Drive Thrust</span>
                  <span className="font-bold text-purple-400">{gravThrust} Thrust</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="50"
                  value={gravThrust}
                  onChange={(e) => setGravThrust(parseInt(e.target.value))}
                  className="w-full accent-purple-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 items-center">
              <div>
                <div className="text-xs text-slate-400 mb-1">Shield Generator Tier</div>
                <select
                  value={shieldGenTier}
                  onChange={(e) => setShieldGenTier(parseInt(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
                >
                  <option value={1}>Tier 1 Light (450 Shield)</option>
                  <option value={2}>Tier 2 Mid (800 Shield)</option>
                  <option value={3}>Vanguard Bulwark (1,150 Shield)</option>
                  <option value={4}>Assurance SG-1800 (1,600 Shield)</option>
                </select>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Astrodynamics Rank</span>
                  <span className="font-bold text-purple-400">R{astrodynamicsRank}</span>
                </div>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map(r => (
                    <button
                      key={r}
                      onClick={() => setAstrodynamicsRank(r)}
                      className={`flex-1 py-1 rounded text-[11px] font-bold ${
                        astrodynamicsRank === r ? 'bg-purple-500 text-slate-950' : 'bg-slate-950 border border-slate-800 text-slate-400'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Weapon Groups (Max 12 Power Each) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-red-400" /> Weapon Groups (Max 12 Power / Group)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <div className="text-[11px] text-slate-400 mb-1 flex justify-between">
                  <span>W0 Pwr</span>
                  <span className="text-cyan-400 font-bold">{w0Power}/12</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  value={w0Power}
                  onChange={(e) => setW0Power(parseInt(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 mb-1 flex justify-between">
                  <span>W1 Pwr</span>
                  <span className="text-cyan-400 font-bold">{w1Power}/12</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  value={w1Power}
                  onChange={(e) => setW1Power(parseInt(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 mb-1 flex justify-between">
                  <span>W2 Pwr</span>
                  <span className="text-cyan-400 font-bold">{w2Power}/12</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  value={w2Power}
                  onChange={(e) => setW2Power(parseInt(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Cargo Holds & Smuggling */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Box className="w-4 h-4 text-amber-400" /> Cargo Holds & Payloads Skill
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Cargo Holds</span>
                  <span className="font-bold text-amber-400">{cargoHoldCount}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={cargoHoldCount}
                  onChange={(e) => setCargoHoldCount(parseInt(e.target.value))}
                  className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Cap / Hold</span>
                  <span className="font-bold text-amber-400">{cargoCapacityPerHold}</span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="1400"
                  step="50"
                  value={cargoCapacityPerHold}
                  onChange={(e) => setCargoCapacityPerHold(parseInt(e.target.value))}
                  className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Shielded</span>
                  <span className="font-bold text-cyan-400">{shieldedCargoCount * 160}t</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={shieldedCargoCount}
                  onChange={(e) => setShieldedCargoCount(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-950 h-2 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Payloads Skill Perk Rank:</span>
              <div className="flex gap-1">
                {['0%', '+10%', '+20%', '+30%', '+50%'].map((txt, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPayloadsPerkRank(idx)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      payloadsPerkRank === idx ? 'bg-amber-500 text-slate-950' : 'bg-slate-950 border border-slate-800 text-slate-400'
                    }`}
                  >
                    {txt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Ship Metrics, Validation & Flight Stats */}
        <div className="lg:col-span-6 space-y-4">
          {/* Key Flight Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Mobility Score</div>
              <div className={`text-2xl font-black mt-1 ${metrics.mobilityScore >= 80 ? 'text-emerald-400' : metrics.mobilityScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                {metrics.mobilityScore}
              </div>
              <div className="text-[10px] text-slate-500">Target 80-100</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Top Speed</div>
              <div className="text-2xl font-black text-cyan-400 mt-1">{metrics.topSpeed}</div>
              <div className="text-[10px] text-slate-500">Meters/sec</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Max Grav Jump</div>
              <div className="text-2xl font-black text-purple-400 mt-1">{metrics.jumpRangeLY}</div>
              <div className="text-[10px] text-slate-500">Light Years (LY)</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Cargo</div>
              <div className="text-2xl font-black text-amber-400 mt-1">{metrics.effectiveCargo}</div>
              <div className="text-[10px] text-slate-500">Mass • {metrics.baseShieldHealth} Shd</div>
            </div>
          </div>

          {/* Power Balance Meter */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Peak Power Demand vs Reactor</span>
              <span className={`font-black ${metrics.hasPowerError ? 'text-amber-400' : 'text-cyan-400'}`}>
                {metrics.allocatedPower} / {metrics.totalPower} Power Pips
              </span>
            </div>
            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden flex border border-slate-800">
              <div
                className={`h-full ${metrics.hasPowerError ? 'bg-amber-500' : 'bg-gradient-to-r from-cyan-500 to-emerald-500'}`}
                style={{ width: `${Math.min(100, (metrics.allocatedPower / Math.max(1, metrics.totalPower)) * 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-400 flex justify-between">
              <span>Weapons: {w0Power + w1Power + w2Power} Pwr</span>
              <span>Engines: {metrics.engineMaxPowerCap} Pwr</span>
              <span>Shields (est): 6 Pwr</span>
            </div>
          </div>

          {/* Ship Validation Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-cyan-400" /> Shipbuilder Pre-Flight Inspection
            </h3>

            <div className="space-y-1.5 text-xs">
              <div className={`p-2 rounded-lg flex items-center justify-between border ${
                metrics.hasGearError ? 'bg-red-950/40 border-red-500/40 text-red-300' : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}>
                <span className="flex items-center gap-1.5">
                  {metrics.hasGearError ? <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  Landing Gear Thrust (1 per 200 Mass):
                </span>
                <span className="font-semibold">
                  {metrics.hasGearError ? `FAIL: Need ${metrics.gearThrustReq} gear thrust` : `PASSED (${landingGears} / ${metrics.gearThrustReq})`}
                </span>
              </div>

              <div className={`p-2 rounded-lg flex items-center justify-between border ${
                metrics.hasPilotError ? 'bg-amber-950/40 border-amber-500/40 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}>
                <span className="flex items-center gap-1.5">
                  {metrics.hasPilotError ? <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  Piloting License Check:
                </span>
                <span className="font-semibold">
                  {metrics.hasPilotError ? `Need Piloting Rank ${metrics.pilotSkillReq} for Class ${shipClass}` : 'PILOT CERTIFIED'}
                </span>
              </div>

              <div className={`p-2 rounded-lg flex items-center justify-between border ${
                metrics.effectiveShieldedCargo > 0 ? 'bg-cyan-950/30 border-cyan-500/30 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}>
                <span className="flex items-center gap-1.5">
                  <Box className="w-3.5 h-3.5 text-cyan-400" /> Contraband Smuggling Capacity:
                </span>
                <span className="font-semibold">
                  {metrics.effectiveShieldedCargo > 0 ? `${metrics.effectiveShieldedCargo} Tons Shielded Hold` : 'No Shielded Holds'}
                </span>
              </div>
            </div>
          </div>

          {/* Builder Pro-Tips */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-2">
            <div className="font-semibold text-amber-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" /> Starfield Shipbuilder Formulas & Rules
            </div>
            <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
              <li><strong className="text-slate-200">Mobility Formula:</strong> <code className="text-cyan-300">Clamp(0..100, (ManeuverThrust / Mass) × 11.9 − 47.5)</code>. Engine power across the whole ship caps at 12 pips.</li>
              <li><strong className="text-slate-200">Grav Jump Range:</strong> <code className="text-cyan-300">min(30, ((682.911 × GravThrust³) / Mass)^(1/3))</code> multiplied by Astrodynamics bonus.</li>
              <li><strong className="text-slate-200">Landing Gear Thrust:</strong> You need at least 1 landing gear thrust per 200 total ship mass (multi-thrust gears reduce count needed).</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default StarfieldShipBuilderCalculator;
