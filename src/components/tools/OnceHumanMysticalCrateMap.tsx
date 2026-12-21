/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  MapPin, CheckCircle, Circle, Search, Compass,
  Gift, Box, Eye, EyeOff, Info
} from 'lucide-react';

export interface MysticalCrateLocation {
  id: string;
  name: string;
  region:
    | 'Dayton Wetlands'
    | 'Broken Delta'
    | 'Iron River'
    | 'Chalk Peak'
    | 'Red Sands'
    | 'Blackheart Region';
  settlement: string;
  levelRange: string;
  landmark: string;
  locationHint: string;
  firstClearReward: string;
}

// All 46 Manibus Mystical Crates across the 6 regions:
// Dayton Wetlands (9), Broken Delta (8), Iron River (9), Chalk Peak (8), Red Sands (7), Blackheart Region (5) = 46 total
const MYSTICAL_CRATES: MysticalCrateLocation[] = [
  // 1. Dayton Wetlands (9) - Lv 1–10
  {
    id: 'dw-throughville',
    name: 'Throughville Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Throughville',
    levelRange: 'Lv. 2–5',
    landmark: 'Main settlement street houses',
    locationHint: 'Inside the central two-story brick house near the town crossroads; clear early Deviants inside.',
    firstClearReward: 'Early Weapon Blueprint Fragments (Rustic / Starter Tier)'
  },
  {
    id: 'dw-overlook-town',
    name: 'Overlook Town Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Overlook Town',
    levelRange: 'Lv. 3–6',
    landmark: 'Northern settlement building',
    locationHint: 'Enter the large building on the northern edge of town; look inside beside the overgrown indoor grass patch.',
    firstClearReward: 'KAM - Crank / Early Rifle Blueprint Fragments'
  },
  {
    id: 'dw-citrus-county',
    name: 'Citrus County Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Citrus County',
    levelRange: 'Lv. 4–7',
    landmark: 'Wooden outpost across from water tanker',
    locationHint: 'Spot the large water tanker near the center and climb onto the raised wooden outpost platform opposite it.',
    firstClearReward: 'Blast Armor Set Blueprint Fragments'
  },
  {
    id: 'dw-sutherland-orchard',
    name: 'Sutherland Family Orchard Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Sutherland Family Orchard',
    levelRange: 'Lv. 5–8',
    landmark: 'Southeastern underground bunker',
    locationHint: 'Take the concrete staircase down into the hidden underground cellar bunker on the southeastern side of the orchard.',
    firstClearReward: 'Blast Armor Set Blueprint Fragments'
  },
  {
    id: 'dw-coastside-plaza',
    name: 'Coastside Plaza Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Coastside Plaza',
    levelRange: 'Lv. 6–8',
    landmark: 'Central clinic / first-floor interior',
    locationHint: 'Enter the central hospital/commercial building at Coastside Plaza and check the ground-floor rooms.',
    firstClearReward: 'Rustic / Blast Set Blueprint Fragments'
  },
  {
    id: 'dw-brookham',
    name: 'Brookham Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Brookham',
    levelRange: 'Lv. 6–9',
    landmark: 'Local church steeple',
    locationHint: 'Head inside the town church and climb up the interior stairs toward the bell tower / steeple.',
    firstClearReward: 'Hunter 500 / Early Gear Blueprint Fragments'
  },
  {
    id: 'dw-rotten-manor',
    name: 'Rotten Manor Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Rotten Manor',
    levelRange: 'Lv. 7–10',
    landmark: 'Manor 3rd (top) floor',
    locationHint: 'Ascend through the main manor staircase all the way to the third floor attic gallery.',
    firstClearReward: 'Hunter 500 / Early Weapon Blueprint Fragments'
  },
  {
    id: 'dw-dayton-hospital',
    name: 'Dayton Hospital Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Dayton Hospital',
    levelRange: 'Lv. 8–10',
    landmark: 'Main hospital wing',
    locationHint: 'Follow the numbered ward corridors inside the main hospital building to reach the upper wing crate room.',
    firstClearReward: 'Early Armor & Weapon Blueprint Fragments'
  },
  {
    id: 'dw-monolith-of-greed',
    name: 'Monolith of Greed Mystical Crate',
    region: 'Dayton Wetlands',
    settlement: 'Monolith of Greed Exterior',
    levelRange: 'Lv. 10',
    landmark: 'Rosetta outer perimeter scaffolding',
    locationHint: 'Search the elevated military scaffolding near the Rift Anchor overlooking the Monolith of Greed entrance.',
    firstClearReward: 'Dayton Regional Blueprint Fragments'
  },

  // 2. Broken Delta (8) - Lv 10–20
  {
    id: 'bd-sunbury',
    name: 'Sunbury Mystical Crate',
    region: 'Broken Delta',
    settlement: 'Sunbury',
    levelRange: 'Lv. 11–14',
    landmark: 'Downtown commercial rooftop',
    locationHint: 'Climb the rear staircase of the main brick municipal/commercial structure in central Sunbury.',
    firstClearReward: 'Scout Armor Set Blueprint Fragments'
  },
  {
    id: 'bd-sunbury-school',
    name: 'Sunbury Middle School Mystical Crate',
    region: 'Broken Delta',
    settlement: 'Sunbury Middle School',
    levelRange: 'Lv. 12–15',
    landmark: 'School rooftop / upper wing',
    locationHint: 'Navigate through the school classrooms and stairs up to the gymnasium / upper roof section.',
    firstClearReward: 'Scout Armor Set Blueprint Fragments'
  },
  {
    id: 'bd-sutherland-chemical',
    name: 'Sutherland Chemical Plant Mystical Crate',
    region: 'Broken Delta',
    settlement: 'Sutherland Chemical Plant',
    levelRange: 'Lv. 14–17',
    landmark: 'Elevated distillation catwalks',
    locationHint: 'Take the steel exterior walkways up around the large chemical storage tanks; guard against heavy Gnawers.',
    firstClearReward: 'M870 / Mid-Early Weapon Blueprint Fragments'
  },
  {
    id: 'bd-gaia-research-ruins',
    name: 'Gaia Research Center Ruins Mystical Crate',
    region: 'Broken Delta',
    settlement: 'Gaia Research Center Ruins',
    levelRange: 'Lv. 15–18',
    landmark: 'Central courtyard security room',
    locationHint: 'Check the ruined administrative research block overlooking the central collapsed courtyard.',
    firstClearReward: 'Scout Set / Utility Blueprint Fragments'
  },
  {
    id: 'bd-harborside',
    name: 'Harborside Mystical Crate',
    region: 'Broken Delta',
    settlement: 'Harborside',
    levelRange: 'Lv. 15–18',
    landmark: 'Harbor crane & dockside warehouse',
    locationHint: 'Use the vertical ladders along the dockyard gantry / shipping crane overlooking the pier.',
    firstClearReward: 'Utility / Scout Armor Blueprint Fragments'
  },
  {
    id: 'bd-wild-dog-isle',
    name: 'Wild Dog Isle Outpost Mystical Crate',
    region: 'Broken Delta',
    settlement: 'Wild Dog Isle Outpost',
    levelRange: 'Lv. 16–19',
    landmark: 'V2 Access Card bunker room',
    locationHint: 'Defeat the elite guard for a V2 Access Card and unlock the fortified Rosetta command room.',
    firstClearReward: 'RPD - Icebreaker / Weapon Blueprint Fragments'
  },
  {
    id: 'bd-hearst-industries',
    name: 'Hearst Industries Mystical Crate',
    region: 'Broken Delta',
    settlement: 'Hearst Industries',
    levelRange: 'Lv. 17–20',
    landmark: 'Main factory processing hall',
    locationHint: 'Climb the interior catwalks above the main industrial assembly line inside Hearst Industries.',
    firstClearReward: 'AKM - Pioneer / Weapon Blueprint Fragments'
  },
  {
    id: 'bd-gaia-cliff-monolith',
    name: 'Gaia Cliff Monolith Mystical Crate',
    region: 'Broken Delta',
    settlement: 'Gaia Cliff Monolith Grounds',
    levelRange: 'Lv. 18–20',
    landmark: 'Cliffside monolith tower',
    locationHint: 'Located along the outer stone battlements and guard platforms surrounding the Gaia Cliff Monolith.',
    firstClearReward: 'Broken Delta Armor Blueprint Fragments'
  },

  // 3. Iron River (9) - Lv 20–30
  {
    id: 'ir-high-banks',
    name: 'High Banks Mystical Crate',
    region: 'Iron River',
    settlement: 'High Banks',
    levelRange: 'Lv. 21–24',
    landmark: 'Main town hall / rooftop balcony',
    locationHint: 'Clear the central High Banks stronghold and check the upper balcony overlooking the flooded street.',
    firstClearReward: 'M870 - Sandstorm / Heavy Armor Fragments'
  },
  {
    id: 'ir-east-blackfell-junction',
    name: 'East Blackfell Junction Mystical Crate',
    region: 'Iron River',
    settlement: 'East Blackfell Junction',
    levelRange: 'Lv. 22–25',
    landmark: 'Crashed helicopter roof',
    locationHint: 'Climb to the rooftop helipad next to the crashed chopper; check behind the helipad barrier.',
    firstClearReward: 'Mask / Tactical Armor Blueprint Fragments'
  },
  {
    id: 'ir-eastern-railway-junction',
    name: 'Eastern Railway Junction Mystical Crate',
    region: 'Iron River',
    settlement: 'Eastern Railway Junction',
    levelRange: 'Lv. 22–26',
    landmark: 'Largest train shed / red railcars',
    locationHint: 'Enter the largest locomotive repair shed and climb atop the red freight cars / overhead metal grating.',
    firstClearReward: 'Scout / Tactical Armor Blueprint Fragments'
  },
  {
    id: 'ir-alkirk',
    name: 'Alkirk Mystical Crate',
    region: 'Iron River',
    settlement: 'Alkirk',
    levelRange: 'Lv. 23–26',
    landmark: 'Glass pyramid roof',
    locationHint: 'Head up the cliff behind the playground and glide onto the roof featuring the glass pyramid.',
    firstClearReward: 'Falcon / Weapon Blueprint Fragments'
  },
  {
    id: 'ir-refinery-pollution',
    name: 'Refinery Pollution Point Mystical Crate',
    region: 'Iron River',
    settlement: 'Refinery Pollution Point',
    levelRange: 'Lv. 24–27',
    landmark: 'Ladder deck below Rift Anchor',
    locationHint: 'Climb the industrial ladders toward the Rift Anchor tower, then drop down one roof tier.',
    firstClearReward: 'Falcon / SMG Blueprint Fragments'
  },
  {
    id: 'ir-ricci-securement',
    name: 'Ricci Securement Point Mystical Crate',
    region: 'Iron River',
    settlement: 'Ricci Securement Point',
    levelRange: 'Lv. 25–28',
    landmark: 'Rosetta V2 secure room',
    locationHint: 'Loot the V2 Access Card near the Rosetta containment building and unlock the sealed terminal room.',
    firstClearReward: 'Mid-Tier Rifle / Armor Blueprint Fragments'
  },
  {
    id: 'ir-greywater-industrial',
    name: 'Greywater Industrial Zone Mystical Crate',
    region: 'Iron River',
    settlement: 'Greywater Industrial Zone',
    levelRange: 'Lv. 26–29',
    landmark: 'Subterranean elevator level',
    locationHint: 'Enter the upper factory floor and take the left-side cargo elevator down to the lower chamber.',
    firstClearReward: 'Falcon Jacket / Tactical Blueprint Fragments'
  },
  {
    id: 'ir-highland',
    name: 'Highland Mystical Crate',
    region: 'Iron River',
    settlement: 'Highland',
    levelRange: 'Lv. 27–30',
    landmark: 'Roof east of supermarket',
    locationHint: 'Enter the building immediately east of the supermarket and climb interior stairs up to the roof.',
    firstClearReward: 'Mid-Game Weapon Blueprint Fragments'
  },
  {
    id: 'ir-rippleby',
    name: 'Rippleby Mystical Crate',
    region: 'Iron River',
    settlement: 'Rippleby',
    levelRange: 'Lv. 28–30',
    landmark: 'Shipyard shipping containers',
    locationHint: 'Climb the shipyard warehouse roof ladders and jump across to the top stack of shipping containers.',
    firstClearReward: 'Mirage / Tactical Set Blueprint Fragments'
  },

  // 4. Chalk Peak (8) - Lv 30–40
  {
    id: 'cp-holt-town',
    name: 'Holt Town Mystical Crate',
    region: 'Chalk Peak',
    settlement: 'Holt Town',
    levelRange: 'Lv. 31–34',
    landmark: 'West glass-roofed building (V2 Room)',
    locationHint: 'Grab the V2 Access Card on the 2nd floor of the western glass-roofed hall to open the sealed room.',
    firstClearReward: 'Heavy Duty Armor Set Blueprint Fragments'
  },
  {
    id: 'cp-furnace-lair',
    name: 'Furnace Lair Mystical Crate',
    region: 'Chalk Peak',
    settlement: 'Furnace Lair',
    levelRange: 'Lv. 32–35',
    landmark: 'Ground-floor V2 security room',
    locationHint: 'Locate the V2 Access Card inside the mining smelter complex and open the ground-floor vault room.',
    firstClearReward: 'Heavy Duty Armor Set Blueprint Fragments'
  },
  {
    id: 'cp-rotten-saddle',
    name: 'Rotten Saddle Mystical Crate',
    region: 'Chalk Peak',
    settlement: 'Rotten Saddle',
    levelRange: 'Lv. 33–36',
    landmark: 'Red-tiled rooftop',
    locationHint: 'Climb the building just south of the settlement marker and glide/jump onto the red-tiled roof.',
    firstClearReward: 'Chalk Peak Weapon Blueprint Fragments'
  },
  {
    id: 'cp-greenlake-hill',
    name: 'Greenlake Hill Mystical Crate',
    region: 'Chalk Peak',
    settlement: 'Greenlake Hill',
    levelRange: 'Lv. 33–37',
    landmark: 'Rooftop left of weapon crate house',
    locationHint: 'Face the building holding the Weapon Crate in the SW quadrant, then climb the roof immediately to its left.',
    firstClearReward: 'Heavy Duty Armor Set Blueprint Fragments'
  },
  {
    id: 'cp-silvershore-resort',
    name: 'Silvershore Resort Mystical Crate',
    region: 'Chalk Peak',
    settlement: 'Silvershore Resort',
    levelRange: 'Lv. 35–38',
    landmark: '2nd-floor commercial balcony',
    locationHint: 'Go up the stairs inside the main commercial resort lodge and step onto the exterior 2nd-floor balcony.',
    firstClearReward: 'Chalk Peak Armor Blueprint Fragments'
  },
  {
    id: 'cp-gaia-military-base',
    name: 'Gaia Military Base Mystical Crate',
    region: 'Chalk Peak',
    settlement: 'Gaia Military Base',
    levelRange: 'Lv. 36–39',
    landmark: 'Ground-floor glass office (V2)',
    locationHint: 'Use a V2 Access Card at the ground-floor glass-door command office inside the base.',
    firstClearReward: 'Legendary / Epic Rifle Blueprint Fragments'
  },
  {
    id: 'cp-alpha-institute',
    name: 'Alpha Institute Mystical Crate',
    region: 'Chalk Peak',
    settlement: 'Alpha Institute',
    levelRange: 'Lv. 37–40',
    landmark: 'Research lab wing',
    locationHint: 'Clear the Rosetta elites guarding the upper laboratory annex to reach the secure crate terminal.',
    firstClearReward: 'Renegade / Tactical Set Blueprint Fragments'
  },
  {
    id: 'cp-monolith-of-thirst',
    name: 'Monolith of Thirst Mystical Crate',
    region: 'Chalk Peak',
    settlement: 'Monolith of Thirst Grounds',
    levelRange: 'Lv. 38–40',
    landmark: 'Monolith approach perimeter',
    locationHint: 'Check the elevated Rosetta observation deck overlooking the Monolith of Thirst.',
    firstClearReward: 'Chalk Peak Endgame Blueprint Fragments'
  },

  // 5. Red Sands (7) - Lv 40–50
  {
    id: 'rs-evergreen',
    name: 'Evergreen Mystical Crate',
    region: 'Red Sands',
    settlement: 'Evergreen',
    levelRange: 'Lv. 41–44',
    landmark: 'Northern building steeple',
    locationHint: 'Enter the northern church/tall hall and climb all the way to the top of the steeple.',
    firstClearReward: 'Desert / Endgame Armor Blueprint Fragments'
  },
  {
    id: 'rs-fort-eyrie',
    name: 'Fort Eyrie Mystical Crate',
    region: 'Red Sands',
    settlement: 'Fort Eyrie',
    levelRange: 'Lv. 42–45',
    landmark: 'Central wooden watchtower',
    locationHint: 'Fight into the central stronghold yard and climb up to the top of the tall wooden outpost tower.',
    firstClearReward: 'KAM / Tactical Armor Blueprint Fragments'
  },
  {
    id: 'rs-73-source-extraction',
    name: '73 Source Extraction Point Mystical Crate',
    region: 'Red Sands',
    settlement: '73 Source Extraction Point',
    levelRange: 'Lv. 43–46',
    landmark: 'Stardust pump rig platform',
    locationHint: 'Climb the high-pollution Stardust extraction scaffolding above the central sludge pipes (bring Sanity items).',
    firstClearReward: 'Endgame Weapon Blueprint Fragments'
  },
  {
    id: 'rs-alternate-reality-institute',
    name: 'Alternate Reality Research Institute Mystical Crate',
    region: 'Red Sands',
    settlement: 'Alternate Reality Research Institute',
    levelRange: 'Lv. 44–48',
    landmark: 'Sub-level laboratory compound',
    locationHint: 'Head into the underground laboratory floors and clear the elites guarding the locked cleanroom.',
    firstClearReward: 'Legendary Weapon Blueprint Fragments'
  },
  {
    id: 'rs-blackfell-oil-fields',
    name: 'Blackfell Oil Fields Mystical Crate',
    region: 'Red Sands',
    settlement: 'Blackfell Oil Fields',
    levelRange: 'Lv. 45–49',
    landmark: 'Elevated oil pump piping',
    locationHint: 'Navigate the elevated catwalks and refinery pipe platforms across the Blackfell oil rig yard.',
    firstClearReward: 'Falcon / Endgame Armor Blueprint Fragments'
  },
  {
    id: 'rs-blackfell-fallen-zone',
    name: 'Blackfell Fallen Zone Mystical Crate',
    region: 'Red Sands',
    settlement: 'Blackfell Fallen Zone',
    levelRange: 'Lv. 46–50',
    landmark: 'Multi-story commercial / hospital roof',
    locationHint: 'Push past the elite spawns in the contaminated urban center and climb to the upper commercial complex.',
    firstClearReward: 'Falcon Set / Legendary Blueprint Fragments'
  },
  {
    id: 'rs-forsaken-monolith',
    name: 'Forsaken Monolith Mystical Crate',
    region: 'Red Sands',
    settlement: 'Forsaken Monolith Perimeter',
    levelRange: 'Lv. 48–50',
    landmark: 'Tactical cliff perimeter near Monolith',
    locationHint: 'Inspect the outer fortification walkway guarding the entrance approach to Forsaken Monolith.',
    firstClearReward: 'Red Sands Endgame Blueprint Fragments'
  },

  // 6. Blackheart Region (5) - Lv 50+
  {
    id: 'bh-evergreen-vineyard',
    name: 'Evergreen Vineyard Mystical Crate',
    region: 'Blackheart Region',
    settlement: 'Evergreen Vineyard',
    levelRange: 'Lv. 50+',
    landmark: 'White multi-windowed bar building',
    locationHint: 'Near the Rift Anchor, enter the large white building with the interior bar, take the side stairs up, and loot the table.',
    firstClearReward: 'Heavy Duty / Endgame Armor Blueprint Fragments'
  },
  {
    id: 'bh-sunshine-farm',
    name: 'Sunshine Farm Mystical Crate',
    region: 'Blackheart Region',
    settlement: 'Sunshine Farm',
    levelRange: 'Lv. 50+',
    landmark: 'High tower scaffolding',
    locationHint: 'Scale the wooden and steel scaffolding wrapping all the way up the tallest silo/tower at Sunshine Farm.',
    firstClearReward: 'Endgame Weapon / Armor Blueprint Fragments'
  },
  {
    id: 'bh-white-cliff',
    name: 'White Cliff Mystical Crate',
    region: 'Blackheart Region',
    settlement: 'White Cliff',
    levelRange: 'Lv. 50+',
    landmark: 'Subterranean facility upper floor',
    locationHint: 'Take the subterranean elevator shaft downward and search the upper mezzanine of the underground bunker.',
    firstClearReward: 'Precise Shot Mask / Endgame Blueprint Fragments'
  },
  {
    id: 'bh-blackheart-stronghold',
    name: 'Blackheart Observation Tower Mystical Crate',
    region: 'Blackheart Region',
    settlement: 'Blackheart North Camp',
    levelRange: 'Lv. 50+',
    landmark: 'Corrupted northern tower',
    locationHint: 'Follow the purple-red beam along the northern fog ridge to the upper scaffold platform.',
    firstClearReward: 'Endgame Gear Blueprint Fragments'
  },
  {
    id: 'bh-mirage-overlook',
    name: 'Blackheart Southern Outpost Mystical Crate',
    region: 'Blackheart Region',
    settlement: 'Blackheart South Outpost',
    levelRange: 'Lv. 50+',
    landmark: 'Fortified rooftop relay',
    locationHint: 'Climb the exterior ladder behind the reinforced concrete communications bunker overlooking the Blackheart canyon.',
    firstClearReward: 'Endgame Weapon Blueprint Fragments'
  }
];

const REGION_LIST = [
  'All',
  'Dayton Wetlands',
  'Broken Delta',
  'Iron River',
  'Chalk Peak',
  'Red Sands',
  'Blackheart Region'
] as const;

export default function OnceHumanMysticalCrateMap() {
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('once_human_mystical_crates_46');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [hideCompleted, setHideCompleted] = useState(false);

  const toggleComplete = (id: string) => {
    setCompletedIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('once_human_mystical_crates_46', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const markAllRegion = (regionName: string) => {
    const regionCrates = MYSTICAL_CRATES.filter(
      (c) => regionName === 'All' || c.region === regionName
    ).map((c) => c.id);
    setCompletedIds((prev) => {
      const set = new Set([...prev, ...regionCrates]);
      const updated = Array.from(set);
      try {
        localStorage.setItem('once_human_mystical_crates_46', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const resetAllProgress = () => {
    setCompletedIds([]);
    try {
      localStorage.removeItem('once_human_mystical_crates_46');
    } catch (e) {
      console.error(e);
    }
  };

  const filteredCrates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return MYSTICAL_CRATES.filter((crate) => {
      const matchesRegion = selectedRegion === 'All' || crate.region === selectedRegion;
      const matchesSearch =
        q === '' ||
        crate.name.toLowerCase().includes(q) ||
        crate.settlement.toLowerCase().includes(q) ||
        crate.firstClearReward.toLowerCase().includes(q) ||
        crate.locationHint.toLowerCase().includes(q) ||
        crate.landmark.toLowerCase().includes(q);
      const matchesCompleted = hideCompleted ? !completedIds.includes(crate.id) : true;
      return matchesRegion && matchesSearch && matchesCompleted;
    });
  }, [selectedRegion, searchQuery, hideCompleted, completedIds]);

  const completionPercent = useMemo(() => {
    return Math.round((completedIds.length / MYSTICAL_CRATES.length) * 100);
  }, [completedIds]);

  const regionCounts = useMemo(() => {
    const map: Record<string, { total: number; done: number }> = {};
    for (const r of REGION_LIST) {
      if (r === 'All') continue;
      const items = MYSTICAL_CRATES.filter((c) => c.region === r);
      map[r] = {
        total: items.length,
        done: items.filter((c) => completedIds.includes(c.id)).length
      };
    }
    return map;
  }, [completedIds]);

  return (
    <div className="space-y-6">
      {/* Header and Progress Card */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 border border-purple-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-purple-400 font-mono text-xs uppercase tracking-wider">
              <Compass className="w-4 h-4 text-purple-400" />
              <span>Manibus 46 Mystical Crate Checklist</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Once Human 46 Mystical Crates Tracker
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
              Track all {MYSTICAL_CRATES.length} Manibus Mystical Crates across Dayton Wetlands (9), Broken Delta (8), Iron River (9), Chalk Peak (8), Red Sands (7), and Blackheart Region (5).
            </p>
          </div>

          <div className="w-full md:w-64 bg-slate-950/80 border border-purple-500/40 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-semibold">Total Crates Found</span>
              <span className="text-purple-300 font-black font-mono">
                {completedIds.length} / {MYSTICAL_CRATES.length} ({completionPercent}%)
              </span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-amber-400 rounded-full transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>{MYSTICAL_CRATES.length - completedIds.length} Remaining</span>
              <button
                onClick={resetAllProgress}
                className="text-rose-400 hover:text-rose-300 font-medium transition-colors"
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reward & Scenario Mechanic Note */}
      <div className="bg-slate-900/70 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-amber-300">Blueprint vs. Repeat Starchrom Rule:</strong> Opening a Mystical Crate for the first time grants Weapon/Armor Blueprint fragments (exact piece sets rotate slightly across scenario patches). Re-opening already unlocked Mystical Crates in repeat scenarios grants bonus <strong>Starchrom</strong> instead of duplicate blueprint unlocks.
        </p>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search settlements, blueprints, or hints (e.g. Rotten Manor, Falcon, V2 Card)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            onClick={() => setHideCompleted(!hideCompleted)}
            className={`px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              hideCompleted
                ? 'bg-purple-950/80 border-purple-500/60 text-purple-300'
                : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            {hideCompleted ? <EyeOff className="w-4 h-4 text-purple-400" /> : <Eye className="w-4 h-4" />}
            <span>{hideCompleted ? 'Hiding Found' : 'Show All'}</span>
          </button>

          <button
            onClick={() => markAllRegion(selectedRegion)}
            className="px-4 py-2.5 rounded-xl border border-purple-500/30 bg-purple-950/50 hover:bg-purple-900/60 text-purple-300 text-sm font-semibold flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Mark {selectedRegion === 'All' ? 'All 46' : selectedRegion} Found</span>
          </button>
        </div>

        {/* Region Pills */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Filter by Region ({MYSTICAL_CRATES.length} Total Mystical Crates):
          </span>
          <div className="flex flex-wrap gap-2">
            {REGION_LIST.map((region) => {
              const count =
                region === 'All'
                  ? `${completedIds.length}/${MYSTICAL_CRATES.length}`
                  : `${regionCounts[region]?.done ?? 0}/${regionCounts[region]?.total ?? 0}`;
              return (
                <button
                  key={region}
                  onClick={() => setSelectedRegion(region)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedRegion === region
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-900/50'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {region} <span className="font-mono opacity-80 ml-1">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Crates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCrates.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-slate-900/50 border border-slate-800 rounded-2xl space-y-3">
            <Box className="w-10 h-10 text-slate-500 mx-auto" />
            <div className="text-lg font-bold text-slate-300">No Mystical Crates Match Filter</div>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              No Mystical Crates match your current search or filters. Clear search or toggle "Show All".
            </p>
          </div>
        ) : (
          filteredCrates.map((crate) => {
            const isCompleted = completedIds.includes(crate.id);
            return (
              <div
                key={crate.id}
                onClick={() => toggleComplete(crate.id)}
                className={`cursor-pointer group relative border rounded-2xl p-5 transition-all duration-200 ${
                  isCompleted
                    ? 'bg-slate-950/60 border-emerald-900/40 opacity-70'
                    : 'bg-slate-900/90 hover:bg-slate-800/80 border-purple-500/20 hover:border-purple-500/50 shadow-lg'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-amber-950/80 text-amber-300 border border-amber-500/40">
                        Mystical Crate
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {crate.region} • <span className="text-slate-300">{crate.settlement}</span>
                      </span>
                      <span className="text-xs text-amber-400/80 font-mono">[{crate.levelRange}]</span>
                    </div>

                    <h3
                      className={`text-base font-bold transition-colors ${
                        isCompleted ? 'text-slate-400 line-through' : 'text-white group-hover:text-purple-300'
                      }`}
                    >
                      {crate.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleComplete(crate.id);
                    }}
                    className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                        : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span className="text-amber-300 font-semibold">{crate.landmark}</span>
                  </div>

                  <p className="text-slate-400 leading-relaxed pl-5">
                    <span className="text-slate-300 font-semibold">Location Hint:</span> {crate.locationHint}
                  </p>

                  <div className="flex items-center gap-2 pl-5 pt-1">
                    <Gift className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-slate-300 font-semibold">First Clear:</span>
                    <span className="text-emerald-400 font-semibold">{crate.firstClearReward}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
