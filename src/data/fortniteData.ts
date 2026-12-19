/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Centralized Fortnite game data, constants, weapon statistics, sensitivity scaling, and battle pass curves.

export const FORTNITE_CONSTANTS = {
  XP_PER_LEVEL: 80000, // Standardized 80,000 XP per level
  BATTLE_PASS_TIER_100_LEVEL: 100, // 8,000,000 XP
  SUPER_STYLES_LEVEL: 150, // 12,000,000 XP
  MAX_BONUS_REWARDS_LEVEL: 200, // 16,000,000 XP
  MAX_ACCOUNT_LEVEL: 1000,
  DAILY_CREATIVE_XP_CAP: 400000, // ~400k (unverified / dynamic daily cap)
  DAILY_STW_XP_CAP: 320000, // Save the World daily XP cap
  TILE_HEIGHT_METERS: 5.12, // Standard Fortnite building wall height in meters (~5.12m)
  MAX_HP: 100,
  MAX_SHIELD: 100,
  OVERSHIELD_ZERO_BUILD: 50 // Zero Build auto-recharging 50 Overshield
};

export interface ProPlayerSens {
  name: string;
  team: string;
  dpi: number;
  sensX: number; // in percent (e.g. 6.0%)
  sensY: number;
  edpi: number;
  mouse: string;
}

export const FORTNITE_PRO_SENSITIVITIES: ProPlayerSens[] = [
  { name: 'Bugha', team: 'Dignitas (World Cup Champ)', dpi: 800, sensX: 6.0, sensY: 6.0, edpi: 48, mouse: 'Logitech G Pro X Superlight' },
  { name: 'Clix', team: 'XSET', dpi: 800, sensX: 8.5, sensY: 8.5, edpi: 68, mouse: 'Finalmouse UltralightX' },
  { name: 'Mongraal', team: 'FaZe Clan', dpi: 800, sensX: 7.2, sensY: 7.2, edpi: 57.6, mouse: 'Logitech G Pro X Superlight 2' },
  { name: 'MrSavage', team: '00Nation', dpi: 1450, sensX: 8.0, sensY: 8.0, edpi: 116, mouse: 'Razer Viper V2 Pro' },
  { name: 'TaySon', team: 'Falcons Esports (3x FNCS)', dpi: 800, sensX: 6.2, sensY: 6.2, edpi: 49.6, mouse: 'Logitech G Pro X' },
  { name: 'Mero', team: 'Dignitas (Global Champ)', dpi: 800, sensX: 7.0, sensY: 7.0, edpi: 56, mouse: 'Controller / PC Hybrid' }
];

export interface FortniteWeaponItem {
  id: string;
  name: string;
  category: 'shotgun' | 'ar' | 'smg' | 'sniper' | 'pistol';
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
  damage: number;
  fireRate: number; // shots per sec
  headshotMultiplier: number;
  magazineSize: number;
  reloadTime: number;
}

export const FORTNITE_WEAPONS: FortniteWeaponItem[] = [
  // Current Season Loot Pool
  { id: 'thunder-pump-leg', name: 'Thunder Pump Shotgun', category: 'shotgun', rarity: 'Legendary', damage: 113, fireRate: 0.8, headshotMultiplier: 1.6, magazineSize: 8, reloadTime: 4.8 },
  { id: 'thunder-pump-epic', name: 'Thunder Pump Shotgun', category: 'shotgun', rarity: 'Epic', damage: 106, fireRate: 0.8, headshotMultiplier: 1.6, magazineSize: 8, reloadTime: 5.0 },
  { id: 'shatterpoint-leg', name: 'Shatterpoint Shotgun', category: 'shotgun', rarity: 'Legendary', damage: 97, fireRate: 1.0, headshotMultiplier: 1.6, magazineSize: 5, reloadTime: 3.8 },
  { id: 'shatterpoint-epic', name: 'Shatterpoint Shotgun', category: 'shotgun', rarity: 'Epic', damage: 92, fireRate: 1.0, headshotMultiplier: 1.6, magazineSize: 5, reloadTime: 4.0 },
  { id: 'crown-holder-leg', name: 'Crown Holder AR', category: 'ar', rarity: 'Legendary', damage: 43, fireRate: 4.0, headshotMultiplier: 1.8, magazineSize: 27, reloadTime: 2.3 },
  { id: 'crown-holder-epic', name: 'Crown Holder AR', category: 'ar', rarity: 'Epic', damage: 40, fireRate: 4.0, headshotMultiplier: 1.8, magazineSize: 27, reloadTime: 2.5 },
  { id: 'shield-breaker-leg', name: 'Shield Breaker AR', category: 'ar', rarity: 'Legendary', damage: 15, fireRate: 12.3, headshotMultiplier: 1.5, magazineSize: 33, reloadTime: 2.1 },
  { id: 'shield-breaker-epic', name: 'Shield Breaker AR', category: 'ar', rarity: 'Epic', damage: 14, fireRate: 12.3, headshotMultiplier: 1.5, magazineSize: 33, reloadTime: 2.3 },
  { id: 'stampede-smg-leg', name: 'Stampede SMG', category: 'smg', rarity: 'Legendary', damage: 15, fireRate: 13.0, headshotMultiplier: 1.65, magazineSize: 40, reloadTime: 1.9 },
  { id: 'stampede-smg-epic', name: 'Stampede SMG', category: 'smg', rarity: 'Epic', damage: 14, fireRate: 13.0, headshotMultiplier: 1.65, magazineSize: 40, reloadTime: 2.1 },

  // Evergreen & Iconic Benchmarks
  { id: 'gatekeeper-leg', name: 'Gatekeeper Shotgun', category: 'shotgun', rarity: 'Legendary', damage: 85, fireRate: 1.5, headshotMultiplier: 1.75, magazineSize: 3, reloadTime: 2.3 },
  { id: 'pump-leg', name: 'Hammer / Pump Shotgun', category: 'shotgun', rarity: 'Legendary', damage: 105, fireRate: 0.75, headshotMultiplier: 1.85, magazineSize: 5, reloadTime: 3.7 },
  { id: 'striker-ar-leg', name: 'Striker AR', category: 'ar', rarity: 'Legendary', damage: 34, fireRate: 6.25, headshotMultiplier: 1.5, magazineSize: 30, reloadTime: 2.2 },
  { id: 'reaper-sniper-leg', name: 'Reaper Sniper Rifle', category: 'sniper', rarity: 'Legendary', damage: 121, fireRate: 0.33, headshotMultiplier: 2.5, magazineSize: 3, reloadTime: 3.5 }
];

export interface StormPhase {
  phase: number;
  waitDurationSec: number;
  shrinkDurationSec: number;
  damagePerSec: number;
  radiusMeters: number;
}

export const FORTNITE_STORM_PHASES: StormPhase[] = [
  { phase: 1, waitDurationSec: 110, shrinkDurationSec: 85, damagePerSec: 1, radiusMeters: 950 },
  { phase: 2, waitDurationSec: 60, shrinkDurationSec: 90, damagePerSec: 1, radiusMeters: 725 },
  { phase: 3, waitDurationSec: 70, shrinkDurationSec: 110, damagePerSec: 1, radiusMeters: 500 },
  { phase: 4, waitDurationSec: 50, shrinkDurationSec: 80, damagePerSec: 1, radiusMeters: 400 },
  { phase: 5, waitDurationSec: 30, shrinkDurationSec: 65, damagePerSec: 1, radiusMeters: 225 },
  { phase: 6, waitDurationSec: 35, shrinkDurationSec: 70, damagePerSec: 2, radiusMeters: 120 },
  { phase: 7, waitDurationSec: 35, shrinkDurationSec: 70, damagePerSec: 5, radiusMeters: 60 },
  { phase: 8, waitDurationSec: 25, shrinkDurationSec: 60, damagePerSec: 8, radiusMeters: 40 },
  { phase: 9, waitDurationSec: 10, shrinkDurationSec: 60, damagePerSec: 10, radiusMeters: 20 },
  { phase: 10, waitDurationSec: 1, shrinkDurationSec: 50, damagePerSec: 10, radiusMeters: 13.5 },
  { phase: 11, waitDurationSec: 1, shrinkDurationSec: 50, damagePerSec: 10, radiusMeters: 10 },
  { phase: 12, waitDurationSec: 1, shrinkDurationSec: 80, damagePerSec: 10, radiusMeters: 0 }
];

export interface TravelSpeedMode {
  id: string;
  name: string;
  speedMetersPerSec: number;
  notes: string;
}

export const FORTNITE_TRAVEL_SPEEDS: TravelSpeedMode[] = [
  { id: 'jogging', name: 'Standard Jog / Run', speedMetersPerSec: 5.48, notes: 'Default weapon-equipped running speed (5.48 m/s)' },
  { id: 'sprinting', name: 'Tactical Sprint (Stamina)', speedMetersPerSec: 7.39, notes: 'Consumes stamina bar (up to ~6s at 7.39 m/s)' },
  { id: 'sprint-jog-avg', name: 'Run + Tactical Sprint Mix (Avg)', speedMetersPerSec: 6.47, notes: 'Stamina-managed continuous rotation average (6.47 m/s)' },
  { id: 'sliding-downhill', name: 'Sliding (Steep Downhill)', speedMetersPerSec: 11.5, notes: 'Momentum boost on declines and slopes' },
  { id: 'glider-launch', name: 'Launch Pad / Glider Redeploy', speedMetersPerSec: 18.5, notes: 'Airborne gliding rotation speed (18.5 m/s)' },
  { id: 'dirt-bike', name: 'Dirt Bike / Motorcycle', speedMetersPerSec: 18.0, notes: 'Fast off-road traverse' },
  { id: 'sports-car', name: 'Whiplash Sports Car (Boost)', speedMetersPerSec: 24.5, notes: 'Fastest paved highway vehicle' },
  { id: 'suv-car', name: 'SUV / Truck', speedMetersPerSec: 16.0, notes: 'All-terrain armored vehicle' },
  { id: 'zipline', name: 'Zipline / Ascender', speedMetersPerSec: 12.0, notes: 'Fixed terrain cables' }
];
