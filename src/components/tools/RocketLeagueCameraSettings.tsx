/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Camera,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  Users,
  Info,
  Eye,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export interface CameraSettingsConfig {
  fov: number;
  distance: number;
  height: number;
  angle: number;
  stiffness: number;
  swivelSpeed: number;
  transitionSpeed: number;
  ballCamMode: 'Toggle' | 'Hold';
  invertSwivel: boolean;
}

export interface ProPreset {
  id: string;
  player: string;
  region: 'EU' | 'NA' | 'MENA';
  playstyle: string;
  settings: CameraSettingsConfig;
}

export const DEFAULT_RL_CAMERA: CameraSettingsConfig = {
  fov: 110,
  distance: 270,
  height: 100,
  angle: -4,
  stiffness: 0.45,
  swivelSpeed: 5.0,
  transitionSpeed: 1.2,
  ballCamMode: 'Toggle',
  invertSwivel: false,
};

export const IN_GAME_DEFAULT_RL_CAMERA: CameraSettingsConfig = {
  fov: 90,
  distance: 240,
  height: 100,
  angle: -5,
  stiffness: 0.0,
  swivelSpeed: 2.5,
  transitionSpeed: 1.0,
  ballCamMode: 'Toggle',
  invertSwivel: false,
};

export const PRO_CAMERA_PRESETS: ProPreset[] = [
  {
    id: 'zen',
    player: 'Zen',
    region: 'EU',
    playstyle: 'Mechanical / Aerial Control',
    settings: { fov: 110, distance: 270, height: 100, angle: -4, stiffness: 0.45, swivelSpeed: 5.0, transitionSpeed: 1.3, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'vatira',
    player: 'Vatira',
    region: 'EU',
    playstyle: 'All-Rounder / Defensive Anchor',
    settings: { fov: 110, distance: 270, height: 100, angle: -5, stiffness: 0.45, swivelSpeed: 5.2, transitionSpeed: 1.2, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'm0nkey-m00n',
    player: 'M0nkey M00n',
    region: 'EU',
    playstyle: 'Precision Positioning',
    settings: { fov: 110, distance: 270, height: 100, angle: -4, stiffness: 0.45, swivelSpeed: 4.7, transitionSpeed: 1.2, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'firstkiller',
    player: 'Firstkiller',
    region: 'NA',
    playstyle: 'Fast Striker / 1v1 Carry',
    settings: { fov: 110, distance: 270, height: 100, angle: -4, stiffness: 0.40, swivelSpeed: 5.0, transitionSpeed: 1.1, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'daniel',
    player: 'Daniel',
    region: 'NA',
    playstyle: '1s & 3s Mechanical Prodigy',
    settings: { fov: 110, distance: 270, height: 100, angle: -5, stiffness: 0.50, swivelSpeed: 5.5, transitionSpeed: 1.2, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'beastmode',
    player: 'BeastMode',
    region: 'NA',
    playstyle: 'Aggressive Aerial Finisher',
    settings: { fov: 110, distance: 270, height: 100, angle: -4, stiffness: 0.40, swivelSpeed: 4.5, transitionSpeed: 1.2, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'apparentlyjack',
    player: 'ApparentlyJack',
    region: 'EU',
    playstyle: 'Low-Height Dribble & Flicks',
    settings: { fov: 110, distance: 270, height: 90, angle: -4, stiffness: 0.45, swivelSpeed: 4.2, transitionSpeed: 1.1, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'joyo',
    player: 'Joyo',
    region: 'EU',
    playstyle: 'Freestyle & Flip Resets',
    settings: { fov: 110, distance: 260, height: 100, angle: -4, stiffness: 0.50, swivelSpeed: 6.0, transitionSpeed: 1.4, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'rw9',
    player: 'Rw9',
    region: 'MENA',
    playstyle: '1v1 Shadow Defense',
    settings: { fov: 110, distance: 280, height: 100, angle: -4, stiffness: 0.40, swivelSpeed: 5.0, transitionSpeed: 1.3, ballCamMode: 'Toggle', invertSwivel: false },
  },
  {
    id: 'jstn',
    player: 'jstn.',
    region: 'NA',
    playstyle: 'Classic High-Stiffness Aerial',
    settings: { fov: 110, distance: 270, height: 100, angle: -5, stiffness: 0.55, swivelSpeed: 4.5, transitionSpeed: 1.2, ballCamMode: 'Toggle', invertSwivel: false },
  },
];

interface SettingMeta {
  key: keyof Pick<
    CameraSettingsConfig,
    'fov' | 'distance' | 'height' | 'angle' | 'stiffness' | 'swivelSpeed' | 'transitionSpeed'
  >;
  label: string;
  min: number;
  max: number;
  step: number;
  recMin: number;
  recMax: number;
  recLabel: string;
  unit: string;
  description: string;
}

const SETTING_GUIDES: SettingMeta[] = [
  {
    key: 'fov',
    label: 'Field of View (FOV)',
    min: 60,
    max: 110,
    step: 1,
    recMin: 108,
    recMax: 110,
    recLabel: '108 – 110°',
    unit: '°',
    description:
      'Controls horizontal viewing angle. Almost every competitive player uses 110° for maximum peripheral awareness of teammates and boosts.',
  },
  {
    key: 'distance',
    label: 'Camera Distance',
    min: 100,
    max: 400,
    step: 10,
    recMin: 260,
    recMax: 280,
    recLabel: '260 – 280',
    unit: ' uu',
    description:
      'How far behind the car the camera sits. Lower (250–260) helps fine car touches; higher (270–290) widens field vision.',
  },
  {
    key: 'height',
    label: 'Camera Height',
    min: 40,
    max: 200,
    step: 10,
    recMin: 90,
    recMax: 110,
    recLabel: '90 – 110',
    unit: ' uu',
    description:
      'Vertical elevation above your battle-car. 90–100 improves ground dribbling vision behind the ball; 110 helps reading ground challenges.',
  },
  {
    key: 'angle',
    label: 'Camera Angle',
    min: -15,
    max: 0,
    step: 1,
    recMin: -5,
    recMax: -3,
    recLabel: '-5.0° to -3.0°',
    unit: '°',
    description:
      'Downward pitch angle of the camera. Flatter angles (-3° to -4°) help aerial accuracy; steeper (-5°) improves seeing opponents over the ball.',
  },
  {
    key: 'stiffness',
    label: 'Camera Stiffness',
    min: 0,
    max: 1,
    step: 0.05,
    recMin: 0.35,
    recMax: 0.65,
    recLabel: '0.35 – 0.65',
    unit: '',
    description:
      'Controls how rigidly the camera tracks your car when accelerating or reaching supersonic speed (1.00 = locked; 0.00 = maximum dynamic zoom-out).',
  },
  {
    key: 'swivelSpeed',
    label: 'Swivel Speed',
    min: 1,
    max: 10,
    step: 0.1,
    recMin: 4.0,
    recMax: 6.5,
    recLabel: '4.00 – 6.50',
    unit: '',
    description:
      'Speed at which the right analog stick pans the camera around your car to check teammate spacing or boost pads.',
  },
  {
    key: 'transitionSpeed',
    label: 'Transition Speed',
    min: 1,
    max: 2,
    step: 0.1,
    recMin: 1.0,
    recMax: 1.5,
    recLabel: '1.00 – 1.50',
    unit: '',
    description:
      'How rapidly the camera snaps when toggling between Ball Cam and Car Cam. Faster values check field positioning quicker without disorientation.',
  },
];

export default function RocketLeagueCameraSettings() {
  const [settings, setSettings] = useState<CameraSettingsConfig>(DEFAULT_RL_CAMERA);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const updateNumeric = (key: SettingMeta['key'], value: number) => {
    setActivePresetId(null);
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const loadPreset = (preset: ProPreset) => {
    setSettings({ ...preset.settings });
    setActivePresetId(preset.id);
  };

  const resetProBaseline = () => {
    setSettings(DEFAULT_RL_CAMERA);
    setActivePresetId(null);
  };

  const loadInGameDefault = () => {
    setSettings(IN_GAME_DEFAULT_RL_CAMERA);
    setActivePresetId(null);
  };

  const formattedString = useMemo(() => {
    return [
      `FOV: ${settings.fov}`,
      `Distance: ${settings.distance}`,
      `Height: ${settings.height}`,
      `Angle: ${settings.angle.toFixed(1)}`,
      `Stiffness: ${settings.stiffness.toFixed(2)}`,
      `Swivel Speed: ${settings.swivelSpeed.toFixed(2)}`,
      `Transition Speed: ${settings.transitionSpeed.toFixed(2)}`,
      `Ball Cam: ${settings.ballCamMode}`,
      `Invert Swivel: ${settings.invertSwivel ? 'On' : 'Off'}`,
    ].join(' | ');
  }, [settings]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  // Compute out-of-range warnings count
  const rangeAudit = useMemo(() => {
    return SETTING_GUIDES.map((g) => {
      const val = settings[g.key];
      const inRange = val >= g.recMin && val <= g.recMax;
      return { ...g, val, inRange };
    });
  }, [settings]);

  const inRangeCount = rangeAudit.filter((r) => r.inRange).length;

  // Visual preview coordinates (side profile geometry)
  const camX = 160 - ((settings.distance - 100) / 300) * 110; // closer to left = further back
  const camY = 125 - ((settings.height - 40) / 160) * 70; // higher up = smaller Y
  const angleRad = (settings.angle * Math.PI) / 180;
  const coneLen = 175;
  const halfFovRad = ((settings.fov / 2) * 0.38 * Math.PI) / 180; // scaled nicely for 2D side SVG
  const topRayY = camY + Math.sin(-angleRad - halfFovRad) * coneLen;
  const botRayY = camY + Math.sin(-angleRad + halfFovRad) * coneLen;

  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-950/60 border border-sky-700/40 rounded-xl text-sky-400">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                Rocket League Camera Settings Builder &amp; Pro Presets
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Tune FOV, Distance, Height, Angle, Stiffness, Swivel &amp; Transition Speed with live framing preview
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <span className="text-xs bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-full border border-zinc-700 font-mono">
              {inRangeCount}/7 Pro-Range Aligned
            </span>
            <button
              type="button"
              onClick={loadInGameDefault}
              className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold border border-zinc-700 cursor-pointer"
              title="Load Rocket League's fresh-install in-game defaults (90° FOV, 240 Distance, 0.00 Stiffness)"
            >
              Game Default (90°)
            </button>
            <button
              type="button"
              onClick={resetProBaseline}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 border border-zinc-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset (Pro Baseline)
            </button>
          </div>
        </div>

        {/* Live Copyable Summary String */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Your Current Camera Settings String
              {activePresetId && (
                <span className="ml-2 text-amber-300 normal-case">
                  • Loaded:{' '}
                  {PRO_CAMERA_PRESETS.find((p) => p.id === activePresetId)?.player} (Approx.)
                </span>
              )}
            </div>
            <div className="text-xs sm:text-sm font-mono text-sky-300 break-all">
              {formattedString}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="shrink-0 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Settings'}
          </button>
        </div>
      </div>

      {/* Main Builder: Sliders + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: All Sliders & Toggles */}
        <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-5 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-400" />
            Camera Geometry &amp; Speed Controls
          </h3>

          <div className="space-y-4">
            {SETTING_GUIDES.map((g) => {
              const val = settings[g.key];
              const inRec = val >= g.recMin && val <= g.recMax;
              return (
                <div
                  key={g.key}
                  className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-zinc-200">{g.label}</label>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${
                          inRec
                            ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/50'
                            : 'bg-amber-950/70 text-amber-300 border border-amber-800/50'
                        }`}
                      >
                        {inRec ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        Rec: {g.recLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={g.min}
                        max={g.max}
                        step={g.step}
                        value={val}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          if (!Number.isNaN(parsed)) {
                            updateNumeric(g.key, Math.min(g.max, Math.max(g.min, parsed)));
                          }
                        }}
                        className="w-20 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-right font-mono text-xs text-white"
                      />
                      {g.unit && <span className="text-[11px] font-mono text-zinc-500">{g.unit}</span>}
                    </div>
                  </div>

                  <input
                    type="range"
                    min={g.min}
                    max={g.max}
                    step={g.step}
                    value={val}
                    onChange={(e) => updateNumeric(g.key, parseFloat(e.target.value))}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </div>
              );
            })}

            {/* Ball Cam Behaviour & Invert Swivel */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-3.5 space-y-2">
                <div className="text-xs font-bold text-zinc-200">Ball Cam Behaviour</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['Toggle', 'Hold'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setActivePresetId(null);
                        setSettings((p) => ({ ...p, ballCamMode: mode }));
                      }}
                      className={`py-1.5 px-3 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                        settings.ballCamMode === mode
                          ? 'bg-sky-950/70 border-sky-500 text-sky-300'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-zinc-500">
                  99%+ of competitive players use Toggle to keep thumbs free for aerials.
                </p>
              </div>

              <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-3.5 space-y-2">
                <div className="text-xs font-bold text-zinc-200">Invert Swivel</div>
                <div className="grid grid-cols-2 gap-2">
                  {[false, true].map((inv) => (
                    <button
                      key={String(inv)}
                      type="button"
                      onClick={() => {
                        setActivePresetId(null);
                        setSettings((p) => ({ ...p, invertSwivel: inv }));
                      }}
                      className={`py-1.5 px-3 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                        settings.invertSwivel === inv
                          ? 'bg-sky-950/70 border-sky-500 text-sky-300'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {inv ? 'On (Inverted)' : 'Off (Standard)'}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-zinc-500">
                  Reverses vertical/horizontal right-stick camera look direction.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Side Profile Schematic & Live Readout */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-sky-400" />
              Side-Profile Camera Framing Preview
            </h3>

            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3">
              <svg viewBox="0 0 360 175" className="w-full h-auto">
                {/* Arena pitch ground line */}
                <line x1="15" y1="145" x2="345" y2="145" stroke="#334155" strokeWidth="2" />
                {/* Distance measurement line */}
                <line
                  x1={camX}
                  y1="155"
                  x2="215"
                  y2="155"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <text
                  x={(camX + 215) / 2}
                  y="168"
                  fill="#7dd3fc"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  Dist: {settings.distance} | H: {settings.height}
                </text>

                {/* FOV Cone */}
                <polygon
                  points={`${camX},${camY} ${camX + coneLen},${topRayY} ${camX + coneLen},${botRayY}`}
                  fill="rgba(56, 189, 248, 0.14)"
                  stroke="rgba(56, 189, 248, 0.45)"
                  strokeWidth="1"
                />

                {/* Battle-Car Silhouette */}
                <rect x="200" y="128" width="44" height="14" rx="4" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.2" />
                <polygon points="210,128 218,119 234,119 240,128" fill="#0ea5e9" />
                <circle cx="211" cy="143" r="4.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
                <circle cx="234" cy="143" r="4.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />

                {/* Ball */}
                <circle cx="305" cy="127" r="17" fill="#1e293b" stroke="#f97316" strokeWidth="2" />
                <circle cx="305" cy="127" r="7" fill="none" stroke="#fed7aa" strokeWidth="1.2" />

                {/* Camera Node */}
                <rect
                  x={camX - 7}
                  y={camY - 5}
                  width="14"
                  height="10"
                  rx="2"
                  fill="#f97316"
                  stroke="#fff"
                  strokeWidth="1"
                />
                <text
                  x={camX}
                  y={camY - 10}
                  fill="#fdba74"
                  fontSize="9"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  CAM ({settings.angle}°)
                </text>
              </svg>
            </div>

            {/* Live Compact Tile Grid */}
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { k: 'FOV', v: `${settings.fov}°` },
                { k: 'Distance', v: `${settings.distance}` },
                { k: 'Height', v: `${settings.height}` },
                { k: 'Angle', v: `${settings.angle.toFixed(1)}°` },
                { k: 'Stiffness', v: `${settings.stiffness.toFixed(2)}` },
                { k: 'Swivel / Trans', v: `${settings.swivelSpeed.toFixed(1)} / ${settings.transitionSpeed.toFixed(1)}` },
              ].map((item) => (
                <div
                  key={item.k}
                  className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5"
                >
                  <div className="text-[10px] text-zinc-500 uppercase font-semibold">{item.k}</div>
                  <div className="text-sm font-mono font-bold text-white mt-0.5">{item.v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Guidance Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-400" />
              Competitive Camera Tuning Tips
            </h4>
            <ul className="text-xs text-zinc-400 space-y-2 list-disc list-inside leading-relaxed">
              <li>
                Keep <strong className="text-zinc-200">Camera Shake OFF</strong> in-game so bumps,
                boost pads, and supersonic hits never blur aerial reads.
              </li>
              <li>
                <strong className="text-zinc-200">Stiffness 0.40–0.55</strong> blends smooth speed
                zoom-out with reliable hitbox alignment during air dribbles.
              </li>
              <li>
                If ground dribbles obscure opponents ahead, raise{' '}
                <strong className="text-zinc-200">Height to 100–110</strong> or steepen{' '}
                <strong className="text-zinc-200">Angle to -5°</strong>.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Pro Player Presets Database Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-sky-400" />
              Pro Player Camera Presets Database (Approx.)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Click any row to load those approximate pro settings into the camera builder above
            </p>
          </div>
          <span className="text-[11px] bg-amber-950/60 text-amber-300 border border-amber-700/50 px-2.5 py-1 rounded-full">
            Approx. / Community-Reported RLCS Presets
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-semibold">
                <th className="py-2.5 px-3">Pro Player</th>
                <th className="py-2.5 px-3">Playstyle Focus</th>
                <th className="py-2.5 px-3">FOV</th>
                <th className="py-2.5 px-3">Dist</th>
                <th className="py-2.5 px-3">Height</th>
                <th className="py-2.5 px-3">Angle</th>
                <th className="py-2.5 px-3">Stiff</th>
                <th className="py-2.5 px-3">Swivel</th>
                <th className="py-2.5 px-3">Trans</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-mono">
              {PRO_CAMERA_PRESETS.map((p) => {
                const isSelected = activePresetId === p.id;
                return (
                  <tr
                    key={p.id}
                    onClick={() => loadPreset(p)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-sky-950/40 text-white' : 'hover:bg-zinc-800/40'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-sans font-bold text-white">
                      {p.player}{' '}
                      <span className="text-[10px] text-zinc-500 font-normal">({p.region} · Approx.)</span>
                    </td>
                    <td className="py-2.5 px-3 font-sans text-zinc-400">{p.playstyle}</td>
                    <td className="py-2.5 px-3">{p.settings.fov}</td>
                    <td className="py-2.5 px-3">{p.settings.distance}</td>
                    <td className="py-2.5 px-3">{p.settings.height}</td>
                    <td className="py-2.5 px-3">{p.settings.angle.toFixed(1)}</td>
                    <td className="py-2.5 px-3">{p.settings.stiffness.toFixed(2)}</td>
                    <td className="py-2.5 px-3">{p.settings.swivelSpeed.toFixed(2)}</td>
                    <td className="py-2.5 px-3">{p.settings.transitionSpeed.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right font-sans">
                      <span
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                          isSelected
                            ? 'bg-sky-600 text-white'
                            : 'bg-zinc-800 text-sky-400 hover:bg-zinc-700'
                        }`}
                      >
                        {isSelected ? 'Loaded (Approx.)' : 'Load Approx.'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommended Ranges Reference */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-white">
          Recommended Camera Ranges &amp; What Each Setting Does
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SETTING_GUIDES.map((g) => (
            <div
              key={g.key}
              className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-200">{g.label}</span>
                <span className="font-mono text-sky-400 font-semibold">Rec: {g.recLabel}</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">{g.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
