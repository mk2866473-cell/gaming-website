/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DotaAttribute = 'strength' | 'agility' | 'intelligence' | 'universal';
export type DotaRole = 'Carry' | 'Mid' | 'Offlane' | 'Support';

export interface DotaHero {
  id: string;
  name: string;
  attr: DotaAttribute;
  roles: DotaRole[];
  attackType: 'Melee' | 'Ranged';
  // Array of enemy hero IDs that this hero counters, with reasons
  counters: {
    enemyId: string;
    strength: 'hard' | 'strong' | 'moderate';
    reason: string;
  }[];
  // Key weaknesses / vulnerability keywords
  weaknesses: string[];
}

export const DOTA2_HEROES: DotaHero[] = [
  // --- STRENGTH ---
  {
    id: 'abaddon',
    name: 'Abaddon',
    attr: 'universal',
    roles: ['Offlane', 'Support', 'Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'bane', strength: 'hard', reason: 'Aphotic Shield strong dispels Fiend\'s Grip and Nightmare instantly.' },
      { enemyId: 'batrider', strength: 'hard', reason: 'Aphotic Shield cleanses Flaming Lasso and sticky napalm stacks.' },
      { enemyId: 'beastmaster', strength: 'strong', reason: 'Strong dispel cleanses Primal Roar stun from allies.' },
      { enemyId: 'mirana', strength: 'strong', reason: 'Dispels long Sacred Arrow stuns on reaction.' },
      { enemyId: 'pudge', strength: 'strong', reason: 'Borrowed Time activates during Dismember; Shield purges Dismember from teammates.' }
    ],
    weaknesses: ['Ancient Apparition Ice Blast stops Borrowed Time heal', 'Silver Edge break', 'Diffusal / Mana burn']
  },
  {
    id: 'alchemist',
    name: 'Alchemist',
    attr: 'strength',
    roles: ['Carry', 'Mid'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'spectre', strength: 'strong', reason: 'Outfarms Spectre drastically with Greevil\'s Greed and ends the game before her late game peak.' },
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Early Radiance and Battle Fury timings clear illusions before PL comes online.' },
      { enemyId: 'naga-siren', strength: 'moderate', reason: 'Rapid item timings allow early high-ground pushes against slow-ramping Naga.' }
    ],
    weaknesses: ['Ancient Apparition (Ice Blast stops Chemical Rage)', 'Ursa (Fury Swipes shreds high HP low armor)', 'Slardar (Corrosive Haze destroys low base armor)']
  },
  {
    id: 'ancient-apparition',
    name: 'Ancient Apparition',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'huskar', strength: 'hard', reason: 'Ice Blast completely halts Berserker\'s Blood and Inner Vitality healing, making Huskar fragile at low HP.' },
      { enemyId: 'morphling', strength: 'hard', reason: 'Ice Blast freezes Morphling\'s HP pool, preventing Attribute Shift (Strength) from saving him.' },
      { enemyId: 'slark', strength: 'hard', reason: 'Shadow Dance passive and active regeneration is completely disabled under Ice Blast.' },
      { enemyId: 'alchemist', strength: 'hard', reason: 'Chemical Rage regeneration is neutralized completely, making him an easy burst target.' },
      { enemyId: 'necrophos', strength: 'hard', reason: 'Disables Ghost Shroud amplified healing and Death Pulse sustain; forces instant shatter.' },
      { enemyId: 'lifestealer', strength: 'strong', reason: 'Feast and Open Wounds heal zero HP under Ice Blast effect.' },
      { enemyId: 'bristleback', strength: 'strong', reason: 'Stops Bloodstone and spell lifesteal sustain during Quill Spray spams.' }
    ],
    weaknesses: ['High mobility jump (Storm Spirit, Void Spirit)', 'Phantom Assassin dagger burst', 'Clockwerk Hookshot']
  },
  {
    id: 'anti-mage',
    name: 'Anti-Mage',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'medusa', strength: 'hard', reason: 'Mana Break and Mana Void completely eviscerate Mana Shield, destroying Medusa\'s only survival mechanism.' },
      { enemyId: 'storm-spirit', strength: 'hard', reason: 'Mana Break empties his mana pool instantly; Mana Void deals astronomical AoE damage to his team.' },
      { enemyId: 'zeus', strength: 'hard', reason: 'Counterspell deflects targeted spells while passive magic resistance negates Zeus\'s burst damage.' },
      { enemyId: 'tinker', strength: 'strong', reason: 'Blink allows AM to catch Tinker in the trees; Counterspell reflects laser and rockets.' },
      { enemyId: 'leshrac', strength: 'strong', reason: 'Counterspell blocks Lightning; Mana Void explodes Leshrac\'s massive depleted mana pool.' },
      { enemyId: 'pugna', strength: 'strong', reason: 'High magic resistance trivializes Nether Ward, and Mana Void punishes high mana pools.' }
    ],
    weaknesses: ['Legion Commander (Duel prevents Blink)', 'Meepo (Earthbind prevents Blink + physical burst)', 'Slardar / Axe (instant physical lockdown)']
  },
  {
    id: 'axe',
    name: 'Axe',
    attr: 'strength',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-assassin', strength: 'hard', reason: 'Berserker\'s Call pierces BKB and forces attacks triggering Counter Helix pure damage that ignores evasion.' },
      { enemyId: 'dazzle', strength: 'hard', reason: 'Culling Blade directly executes targets through Shallow Grave.' },
      { enemyId: 'phantom-lancer', strength: 'hard', reason: 'Every illusion attack triggers Counter Helix, instantly clearing illusion swarms with pure damage.' },
      { enemyId: 'slark', strength: 'strong', reason: 'Berserker\'s Call taunts Slark during Shadow Dance cloud, preventing him from hitting freely.' },
      { enemyId: 'troll-warlord', strength: 'strong', reason: 'High attack speed during Battle Trance rapidly procs Counter Helix spin damage.' },
      { enemyId: 'sniper', strength: 'strong', reason: 'Blink Dagger into Berserker\'s Call + Blade Mail eliminates Sniper with his own high damage.' }
    ],
    weaknesses: ['Venomancer (slows and cancels Blink Dagger continuously)', 'Timbersaw (pure damage shreds strength)', 'Outworld Destroyer (Astral saves Call victims)']
  },
  {
    id: 'bane',
    name: 'Bane',
    attr: 'universal',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'enigma', strength: 'hard', reason: 'Fiend\'s Grip reliably interrupts Black Hole through BKB from extreme range.' },
      { enemyId: 'storm-spirit', strength: 'strong', reason: 'Nightmare and Fiend\'s Grip completely disable high-mobility cores without cast time.' },
      { enemyId: 'legion-commander', strength: 'strong', reason: 'Nightmare or Fiend\'s Grip shuts down Legion Commander during Duel.' }
    ],
    weaknesses: ['Abaddon (Aphotic Shield purges Grip)', 'Illusion heroes (PL, Naga)', 'Silencer (Global Silence cancels Grip)']
  },
  {
    id: 'batrider',
    name: 'Batrider',
    attr: 'universal',
    roles: ['Mid', 'Offlane'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'templar-assassin', strength: 'hard', reason: 'Sticky Napalm and Firefly burn through Refraction charges in less than a second.' },
      { enemyId: 'treant-protector', strength: 'strong', reason: 'Firefly destroys trees and reveals Treant inside Nature\'s Guise.' },
      { enemyId: 'monkey-king', strength: 'strong', reason: 'Firefly knocks Monkey King down from trees, stunning him for 4 seconds.' }
    ],
    weaknesses: ['Abaddon / Legion Commander (strong dispel cancels Lasso)', 'Vengeful Spirit (Nether Swap interrupts Lasso)', 'Slark (Dark Pact purges Napalm)']
  },
  {
    id: 'beastmaster',
    name: 'Beastmaster',
    attr: 'universal',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'tinker', strength: 'hard', reason: 'Hawk grants unrestricted aerial vision over tree lines; Primal Roar pierces BKB.' },
      { enemyId: 'monkey-king', strength: 'strong', reason: 'Hawk vision spots MK perched in trees, and Wild Axes fell trees to stun him.' },
      { enemyId: 'anti-mage', strength: 'strong', reason: 'Primal Roar pierces Spell Shield / Counterspell and locks him down for Boar/Necro follow-up.' }
    ],
    weaknesses: ['Winter Wyvern (Curse against his minion army)', 'Sand King (Epicenter clears summons)', 'Rubick (steals Roar)']
  },
  {
    id: 'bloodseeker',
    name: 'Bloodseeker',
    attr: 'agility',
    roles: ['Carry', 'Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'slark', strength: 'hard', reason: 'Thirst provides true sight vision over Slark below 25% HP, preventing passive regen.' },
      { enemyId: 'clinkz', strength: 'hard', reason: 'Thirst reveals invisible low-HP Clinkz; Rupture prevents him from running during Skeleton Walk.' },
      { enemyId: 'weaver', strength: 'strong', reason: 'Rupture deals massive pure damage when Weaver uses Shukuchi or Time Lapse.' },
      { enemyId: 'puck', strength: 'strong', reason: 'Rupture punishes Illusory Orb and Phase Shift mobility; Blood Rite silences.' },
      { enemyId: 'riki', strength: 'strong', reason: 'Thirst reveals low-HP Riki in invisibility; Rupture heavily punishes Blink Strike.' }
    ],
    weaknesses: ['Town Portal Scroll / TP away during early game', 'Medusa (stands still and fires)', 'Omniknight (Guardian Angel negates Rupture)']
  },
  {
    id: 'bounty-hunter',
    name: 'Bounty Hunter',
    attr: 'agility',
    roles: ['Support'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'riki', strength: 'hard', reason: 'Track grants constant true sight and bonus movement speed against Riki.' },
      { enemyId: 'clinkz', strength: 'hard', reason: 'Track reveals Clinkz throughout stealth maneuvers and accelerates team gold.' },
      { enemyId: 'weaver', strength: 'strong', reason: 'Track maintains visibility during Shukuchi and grants movement speed to keep pace.' }
    ],
    weaknesses: ['Slark (Dark Pact dispels Track)', 'Lotus Orb / Manta Style dispels', 'Heavy AoE magic burst']
  },
  {
    id: 'brewmaster',
    name: 'Brewmaster',
    attr: 'universal',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'ursa', strength: 'strong', reason: 'Cyclone banishes Ursa for 6 seconds, wasting his Enrage and Overpower duration.' },
      { enemyId: 'sven', strength: 'strong', reason: 'Storm Panda Cyclone keeps Sven airborne throughout God\'s Strength.' },
      { enemyId: 'lifestealer', strength: 'strong', reason: 'Drunken Haze causes 70% miss chance and Storm Panda purges defensive buffs.' }
    ],
    weaknesses: ['Outworld Destroyer (Astral / pure damage)', 'Silencer (Global Silence cancels Primal Split)', 'Lion / Shadow Shaman (hexes before Split)']
  },
  {
    id: 'bristleback',
    name: 'Bristleback',
    attr: 'strength',
    roles: ['Offlane', 'Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Quill Spray spam scales against endless illusions, turning PL\'s army into self-damage.' },
      { enemyId: 'chaos-knight', strength: 'strong', reason: 'Phantasm illusions quickly trigger Quill Spray releases from behind, shredding the real CK.' },
      { enemyId: 'broodmother', strength: 'hard', reason: 'Quill Spray instantly wipes entire spiderling swarms, giving Bristleback massive gold.' }
    ],
    weaknesses: ['Viper (Nethertoxin break turns off passive completely)', 'Silver Edge carriers', 'Slark (Essence Shift steals stats through Bristleback)']
  },
  {
    id: 'broodmother',
    name: 'Broodmother',
    attr: 'universal',
    roles: ['Mid', 'Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'invoker', strength: 'strong', reason: 'Spiders overwhelm Invoker in the lane before he gets high levels in Exort or Forge Spirits.' },
      { enemyId: 'sniper', strength: 'strong', reason: 'Web mobility allows Broodmother to dive Sniper directly and devour him with spiders.' }
    ],
    weaknesses: ['Earthshaker (Echo Slam wipes spiders)', 'Sven (Great Cleave)', 'Bristleback (Quill Spray clears spiders instantly)', 'Axe (Counter Helix spin)']
  },
  {
    id: 'centaur-warrunner',
    name: 'Centaur Warrunner',
    attr: 'strength',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'windranger', strength: 'hard', reason: 'Retaliate returns massive physical damage on every Focus Fire arrow, shredding Windranger.' },
      { enemyId: 'sniper', strength: 'strong', reason: 'Stampede closes the distance instantly across the map, allowing team to collapse on Sniper.' },
      { enemyId: 'phantom-assassin', strength: 'moderate', reason: 'High health pool and Retaliate make PA hurt herself upon engaging.' }
    ],
    weaknesses: ['Lifestealer (Feast deals damage based on max HP)', 'Necrophos (Heartstopper & Reaper\'s Scythe scale with high HP)', 'Timbersaw (Pure damage)']
  },
  {
    id: 'chaos-knight',
    name: 'Chaos Knight',
    attr: 'strength',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'sniper', strength: 'hard', reason: 'Reality Rift pulls Sniper out of position into 100% damage Phantasm illusions with critical strikes.' },
      { enemyId: 'anti-mage', strength: 'strong', reason: 'Chaos Bolt stun and immense physical burst deletes AM before he can react or blink away.' },
      { enemyId: 'drow-ranger', strength: 'strong', reason: 'Reality Rift closes the gap and disables Marksmanship aura bonus instantly.' }
    ],
    weaknesses: ['Sven (God\'s Strength + Great Cleave destroys illusions)', 'Medusa (Stone Gaze petrifies illusions)', 'Earthshaker (Echo Slam)']
  },
  {
    id: 'clinkz',
    name: 'Clinkz',
    attr: 'agility',
    roles: ['Carry', 'Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'enchantress', strength: 'strong', reason: 'Tar Bomb and physical barrage from Skeleton Walk burst down low-armor Enchantress.' },
      { enemyId: 'drow-ranger', strength: 'strong', reason: 'Stealth flank closes gap and burst damage kills Drow before Gust can be cast.' }
    ],
    weaknesses: ['Bounty Hunter / Slardar (Track / Corrosive Haze reveals)', 'Bloodseeker (Thirst true sight)', 'Ghost Scepter / Ethereal Blade']
  },
  {
    id: 'clockwerk',
    name: 'Clockwerk',
    attr: 'universal',
    roles: ['Support', 'Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'sniper', strength: 'hard', reason: 'Hookshot gaps 3000 range and Battery Assault prevents Sniper from casting or auto-attacking.' },
      { enemyId: 'drow-ranger', strength: 'hard', reason: 'Power Cogs traps Drow and removes Marksmanship aura while Battery Assault interrupts animations.' },
      { enemyId: 'tinker', strength: 'strong', reason: 'Rocket Flare scouts tree positions; Hookshot catches him through fog.' },
      { enemyId: 'pudge', strength: 'strong', reason: 'Battery Assault constantly cancels Dismember channel and Pudge animation.' },
      { enemyId: 'earthshaker', strength: 'strong', reason: 'Battery Assault interrupts long cast animations, making Fissure/Echo impossible to chain.' }
    ],
    weaknesses: ['Force Staff / Hurricane Pike (escapes Cogs)', 'Lifestealer (Rage ignores Battery Assault)', 'Juggernaut (Blade Fury)']
  },
  {
    id: 'crystal-maiden',
    name: 'Crystal Maiden',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'phantom-assassin', strength: 'moderate', reason: 'Frostbite prevents PA from blinking away; Crystal Nova slows attack speed.' },
      { enemyId: 'slark', strength: 'moderate', reason: 'Frostbite roots Slark and disables Pounce mobility when timed after Dark Pact.' }
    ],
    weaknesses: ['BKB carriers', 'High mobility burst (Storm, PA, Clockwerk)', 'Silences (Global Silence, Doom)']
  },
  {
    id: 'dark-seer',
    name: 'Dark Seer',
    attr: 'universal',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'terrorblade', strength: 'hard', reason: 'Wall of Replica creates 100% damage illusions of high-agility Terrorblade with Metamorphosis.' },
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Wall of Replica copies PA\'s Coup de Grace crits and high physical damage against her team.' },
      { enemyId: 'morphling', strength: 'strong', reason: 'Replicas copy Morphling\'s shifted Agility pool, creating devastating physical illusions.' }
    ],
    weaknesses: ['Anti-Mage (Blinks out of Vacuum, burns mana)', 'Oracle (Fortune\'s End purges Ion Shell and Surge)', 'Disruptor (Kinetic Field halts Surge)']
  },
  {
    id: 'dazzle',
    name: 'Dazzle',
    attr: 'universal',
    roles: ['Support', 'Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'legion-commander', strength: 'strong', reason: 'Shallow Grave saves Duel targets, denying bonus damage and wasting Duel.' },
      { enemyId: 'necrophos', strength: 'strong', reason: 'Shallow Grave completely prevents Reaper\'s Scythe from killing allies.' },
      { enemyId: 'phantom-assassin', strength: 'moderate', reason: 'Shallow Grave protects high-priority allies from sudden Coup de Grace crits.' }
    ],
    weaknesses: ['Axe (Culling Blade executes directly through Shallow Grave)', 'Ancient Apparition (Ice Blast stops Grave recovery)', 'Silences']
  },
  {
    id: 'disruptor',
    name: 'Disruptor',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'storm-spirit', strength: 'hard', reason: 'Static Storm silences; Glimpse pulls Storm Spirit back after lengthy Ball Lightning zips.' },
      { enemyId: 'queen-of-pain', strength: 'hard', reason: 'Glimpse snaps QoP back after Blink; Kinetic Field + Static Storm traps her.' },
      { enemyId: 'weaver', strength: 'hard', reason: 'Glimpse resets Weaver\'s position even after Shukuchi; Static Storm silences Time Lapse.' },
      { enemyId: 'slark', strength: 'strong', reason: 'Kinetic Field traps Slark inside; Static Storm silences Shadow Dance.' },
      { enemyId: 'anti-mage', strength: 'strong', reason: 'Glimpse yanks AM back immediately following Blink away from fights.' }
    ],
    weaknesses: ['BKB / Juggernaut Blade Fury / Lifestealer Rage', 'Silencer Global Silence', 'Blink initiators (Axe, Centaur, Slardar)']
  },
  {
    id: 'doom',
    name: 'Doom',
    attr: 'strength',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'storm-spirit', strength: 'hard', reason: 'Doom completely silences Ball Lightning, preventing all escape and zip damage.' },
      { enemyId: 'tinker', strength: 'hard', reason: 'Doom silences Rearm and mutes all active items, turning Tinker completely useless.' },
      { enemyId: 'morphling', strength: 'hard', reason: 'Doom stops Attribute Shift from toggling, making Morphling trivial to burst.' },
      { enemyId: 'bristleback', strength: 'hard', reason: 'Aghanim\'s Scepter Doom applies Break, shutting down Bristleback and Warpath passives.' },
      { enemyId: 'spectre', strength: 'strong', reason: 'Silences Haunt mobility and Break disables Dispersion passive reflect.' },
      { enemyId: 'weaver', strength: 'strong', reason: 'Doom prevents Time Lapse and Shukuchi, leaving Weaver with low base health.' }
    ],
    weaknesses: ['Linken\'s Sphere', 'Illusion swarms (Phantom Lancer, Chaos Knight)', 'Rubick (steals Doom)']
  },
  {
    id: 'dragon-knight',
    name: 'Dragon Knight',
    attr: 'strength',
    roles: ['Mid', 'Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'templar-assassin', strength: 'strong', reason: 'Dragon Blood armor mitigates physical psi-blades; Corrosive Breath shreds Refraction.' },
      { enemyId: 'puck', strength: 'strong', reason: 'Dragon Tail instant cast stun prevents Puck from Phase Shifting or Jaunting away.' }
    ],
    weaknesses: ['Timbersaw (Pure damage bypasses high armor)', 'Necrophos (Reaper\'s Scythe executes high HP)', 'Slark (Essence Shift stat steal)']
  },
  {
    id: 'drow-ranger',
    name: 'Drow Ranger',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'terrorblade', strength: 'strong', reason: 'Marksmanship procs completely ignore base armor, shredding Terrorblade\'s high physical armor.' },
      { enemyId: 'morphling', strength: 'strong', reason: 'Marksmanship arrows bypass Morphling\'s 40+ armor, melting his shifted agility pool.' },
      { enemyId: 'timbersaw', strength: 'strong', reason: 'Pure Marksmanship procs bypass Reactive Armor stacks entirely.' },
      { enemyId: 'tidehunter', strength: 'strong', reason: 'Pierces Kraken Shell armor bonuses and Frost Arrows kite him indefinitely.' }
    ],
    weaknesses: ['Jumpers who close the gap (Clockwerk, Phantom Assassin, Spirit Breaker, Axe, Slardar)', 'Placer disables Marksmanship within 400 range']
  },
  {
    id: 'earthshaker',
    name: 'Earthshaker',
    attr: 'strength',
    roles: ['Support', 'Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'hard', reason: 'Echo Slam releases an echo wave for every illusion, dealing thousands of instant burst damage.' },
      { enemyId: 'meepo', strength: 'hard', reason: 'Echo Slam multiplies off all Meepo clones in proximity, instantly deleting all clones.' },
      { enemyId: 'broodmother', strength: 'hard', reason: 'Echo Slam calculates off spider swarms to deal cataclysmic lethal damage.' },
      { enemyId: 'naga-siren', strength: 'strong', reason: 'Echo Slam exploits Mirror Image clusters to decimate Naga and her illusions.' },
      { enemyId: 'chaos-knight', strength: 'strong', reason: 'Phantasm illusions exponentially increase Echo Slam\'s damage output.' }
    ],
    weaknesses: ['Silencer (Global Silence cancels initiation)', 'BKB carriers', 'Clockwerk (Battery Assault interrupts Fissure cast animation)']
  },
  {
    id: 'elder-titan',
    name: 'Elder Titan',
    attr: 'strength',
    roles: ['Support', 'Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'morphling', strength: 'hard', reason: 'Natural Order removes 100% of base armor and base magic resistance, making high-agility Morphling have 0 armor.' },
      { enemyId: 'terrorblade', strength: 'hard', reason: 'Natural Order strips Terrorblade\'s massive 30+ base armor down to zero.' },
      { enemyId: 'meepo', strength: 'strong', reason: 'Astral Spirit gains massive bonus attack damage from Meepo clones; Earth Splitter deals 50% max HP damage.' }
    ],
    weaknesses: ['High mobility heroes (Puck, Storm, AM)', 'Long-range snipers (Sniper, Drow)', 'Dispel abilities']
  },
  {
    id: 'ember-spirit',
    name: 'Ember Spirit',
    attr: 'agility',
    roles: ['Mid', 'Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Sleight of Fist + Battle Fury procs cleave through entire illusion waves instantly.' },
      { enemyId: 'broodmother', strength: 'strong', reason: 'Sleight of Fist and Flame Guard clear spiderling waves effortlessly.' },
      { enemyId: 'meepo', strength: 'strong', reason: 'Cleave and physical attack modifiers on Sleight hit every Meepo simultaneously.' }
    ],
    weaknesses: ['Instant silences (Orchid, Silencer, Disruptor)', 'Lion / Shadow Shaman (hex before Remnant escape)', 'Doom']
  },
  {
    id: 'enigma',
    name: 'Enigma',
    attr: 'universal',
    roles: ['Offlane', 'Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'medusa', strength: 'strong', reason: 'Midnight Pulse deals pure percentage-based health damage and Black Hole traps her team.' },
      { enemyId: 'spectre', strength: 'strong', reason: 'Midnight Pulse pure percentage damage shreds high-EHP Spectre regardless of items.' }
    ],
    weaknesses: ['Silencer (Global Silence cancels Black Hole through BKB)', 'Rubick (steals Black Hole)', 'Vengeful Spirit (Nether Swap interrupts Black Hole)']
  },
  {
    id: 'faceless-void',
    name: 'Faceless Void',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'anti-mage', strength: 'strong', reason: 'Chronosphere locks Anti-Mage down completely, preventing Blink and Counterspell.' },
      { enemyId: 'storm-spirit', strength: 'strong', reason: 'Chronosphere stops Storm Spirit from zipping; Time Dilation freezes cooldowns.' },
      { enemyId: 'queen-of-pain', strength: 'strong', reason: 'Time Dilation halts blink recovery; Chronosphere guarantees a pickoff.' }
    ],
    weaknesses: ['Outworld Destroyer (Astrals Chronosphere target)', 'Shadow Demon (Disruption saves allies inside Chrono)', 'Winter Wyvern (Cold Embrace / Curse)']
  },
  {
    id: 'grimstroke',
    name: 'Grimstroke',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Stroke of Fate gains +damage per unit hit, dealing massive AoE damage across illusion armies.' },
      { enemyId: 'broodmother', strength: 'strong', reason: 'Stroke of Fate one-shots full waves of spiders and deals astronomical damage to Brood.' }
    ],
    weaknesses: ['BKB carriers', 'Dispel items (Lotus, Manta)', 'High mobility jumpers']
  },
  {
    id: 'huskar',
    name: 'Huskar',
    attr: 'strength',
    roles: ['Carry', 'Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'zeus', strength: 'strong', reason: 'Berserker\'s Blood grants up to 80% magic resistance, making Zeus\'s magic burst negligible.' },
      { enemyId: 'leshrac', strength: 'strong', reason: 'Extreme magic resistance negates Diabolic Edict and Pulse Nova magic damage.' },
      { enemyId: 'templar-assassin', strength: 'strong', reason: 'Burning Spear damage over time rapidly removes all Refraction damage-block instances.' }
    ],
    weaknesses: ['Ancient Apparition (Ice Blast 100% counters heal)', 'Necrophos (Reaper\'s Scythe)', 'Viper (Nethertoxin break disables passive)']
  },
  {
    id: 'invoker',
    name: 'Invoker',
    attr: 'universal',
    roles: ['Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'medusa', strength: 'strong', reason: 'EMP burns massive amounts of mana, neutralizing Mana Shield and rendering Medusa fragile.' },
      { enemyId: 'wraith-king', strength: 'strong', reason: 'EMP burns mana to prevent Reincarnation from triggering.' }
    ],
    weaknesses: ['Silencer (Global Silence cancels combo)', 'Anti-Mage (Mana Void & Counterspell)', 'Pugna (Nether Ward damages every spell cast)']
  },
  {
    id: 'jakiro',
    name: 'Jakiro',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'templar-assassin', strength: 'strong', reason: 'Dual Breath and Liquid Fire apply continuous DoT ticks that instantly strip Refraction.' },
      { enemyId: 'treant-protector', strength: 'strong', reason: 'Macropyre and Dual Breath burn trees to reveal Treant Protector.' }
    ],
    weaknesses: ['BKB carriers', 'High mobility flankers', 'Silences']
  },
  {
    id: 'juggernaut',
    name: 'Juggernaut',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'necrophos', strength: 'strong', reason: 'Blade Fury grants spell immunity to negate Reaper\'s Scythe and Death Pulse damage.' },
      { enemyId: 'venomancer', strength: 'strong', reason: 'Blade Fury dispels and ignores all Venomancer damage-over-time poison debuffs.' },
      { enemyId: 'bloodseeker', strength: 'strong', reason: 'Blade Fury allows teleporting away safely under Rupture without taking damage.' }
    ],
    weaknesses: ['Axe (Berserker\'s Call taunts through Blade Fury)', 'Ursa (Fury Swipes out-trades in close range)', 'Ghost Scepter (wastes Omnislash)']
  },
  {
    id: 'keeper-of-the-light',
    name: 'Keeper of the Light',
    attr: 'intelligence',
    roles: ['Support', 'Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Solar Bind and Blinding Light cause up to 60% miss chance, countering PA physical focus.' },
      { enemyId: 'ursa', strength: 'strong', reason: 'Blinding Light knockback and miss chance prevent Ursa from landing Fury Swipes.' }
    ],
    weaknesses: ['High mobility gankers (Storm, Night Stalker)', 'BKB', 'Nyx Assassin']
  },
  {
    id: 'kunkka',
    name: 'Kunkka',
    attr: 'strength',
    roles: ['Mid', 'Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Tidebringer physical cleave obliterates illusion armies in one single strike.' },
      { enemyId: 'meepo', strength: 'strong', reason: 'Tidebringer cleave deals 100% damage across all clustered Meepo clones.' },
      { enemyId: 'sniper', strength: 'strong', reason: 'X Marks the Spot and Ghostship provide long-range initiation against backline snipers.' }
    ],
    weaknesses: ['Lifestealer (Rage ignores crowd control and cleave)', 'Slark (Dark Pact dispels X Marks the Spot)', 'Juggernaut (Blade Fury)']
  },
  {
    id: 'legion-commander',
    name: 'Legion Commander',
    attr: 'strength',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'anti-mage', strength: 'hard', reason: 'Duel locks Anti-Mage in place, completely disabling Blink and Counterspell.' },
      { enemyId: 'slark', strength: 'hard', reason: 'Duel cannot be purged by Dark Pact; Slark cannot cast Shadow Dance during Duel.' },
      { enemyId: 'weaver', strength: 'hard', reason: 'Duel prevents Shukuchi and Time Lapse, making Weaver easy to delete before escape.' },
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Overwhelming Odds deals massive bonus damage scaled by the number of PL illusions present.' },
      { enemyId: 'storm-spirit', strength: 'strong', reason: 'Duel catches Storm Spirit before Ball Lightning can be channeled.' }
    ],
    weaknesses: ['Dazzle (Shallow Grave denies Duel kill)', 'Oracle (False Promise / Fate\'s Edict)', 'Winter Wyvern (Cold Embrace)', 'Linken\'s Sphere']
  },
  {
    id: 'leshrac',
    name: 'Leshrac',
    attr: 'intelligence',
    roles: ['Mid', 'Carry'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'hard', reason: 'Pulse Nova and Diabolic Edict deliver non-stop 360-degree AoE damage that melts PL illusions.' },
      { enemyId: 'meepo', strength: 'strong', reason: 'Pulse Nova pulses hit every clone simultaneously; Bloodstone sustain scales with multiple targets.' }
    ],
    weaknesses: ['Anti-Mage (Mana Void & high magic resistance)', 'Pugna (Nether Ward zaps him on every spell)', 'BKB cores with physical burst (PA, Sven)']
  },
  {
    id: 'lich',
    name: 'Lich',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'meepo', strength: 'hard', reason: 'Chain Frost bounces continuously between clustered Meepo clones, dealing devastating damage.' },
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Frost Shield provides 60% physical damage reduction against PA right-clicks.' },
      { enemyId: 'ursa', strength: 'strong', reason: 'Frost Shield slows Ursa\'s attack speed and movement while absorbing physical blows.' }
    ],
    weaknesses: ['BKB', 'Silences', 'Rubick (steals Chain Frost)']
  },
  {
    id: 'lifestealer',
    name: 'Lifestealer',
    attr: 'strength',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'pudge', strength: 'hard', reason: 'Feast deals damage based on Pudge\'s massive max HP pool, melting him while Rage ignores rot/dismember.' },
      { enemyId: 'centaur-warrunner', strength: 'hard', reason: 'Feast scales directly off Centaur\'s huge health pool, turning Centaur into a healing fountain.' },
      { enemyId: 'tidehunter', strength: 'strong', reason: 'Feast bypasses Kraken Shell damage block with percentage HP damage.' },
      { enemyId: 'axe', strength: 'moderate', reason: 'Rage blocks Berserker\'s Call bonus armor and Feast heals off Axe\'s high HP pool.' }
    ],
    weaknesses: ['Ursa (Fury Swipes easily out-damages Feast)', 'Slardar (Corrosive Haze cuts base armor)', 'Ancient Apparition (Ice Blast stops Feast heal)']
  },
  {
    id: 'lina',
    name: 'Lina',
    attr: 'intelligence',
    roles: ['Mid', 'Carry', 'Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Laguna Blade pure damage and Dragon Slave magic burst obliterate PA before BKB.' },
      { enemyId: 'slark', strength: 'strong', reason: 'Extreme magic and pure burst kills Slark before he can react with Dark Pact or Shadow Dance.' }
    ],
    weaknesses: ['Anti-Mage (Counterspell reflects Laguna Blade)', 'Nyx Assassin (Spiked Carapace)', 'BKB carriers']
  },
  {
    id: 'lion',
    name: 'Lion',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'medusa', strength: 'strong', reason: 'Mana Drain rapidly saps Medusa\'s mana pool, disabling Mana Shield in seconds.' },
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Finger of Death magic burst deletes fragile PA; Hex prevents BKB activation.' },
      { enemyId: 'wraith-king', strength: 'strong', reason: 'Mana Drain removes WK\'s mana, disabling Reincarnation revive.' }
    ],
    weaknesses: ['BKB carriers', 'Lotus Orb (reflects Hex and Finger)', 'Long-range snipers']
  },
  {
    id: 'medusa',
    name: 'Medusa',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'hard', reason: 'Stone Gaze petrifies all illusions immediately, destroying them, while Split Shot clears swarms.' },
      { enemyId: 'chaos-knight', strength: 'hard', reason: 'Stone Gaze destroys Phantasm illusions instantly upon facing her.' },
      { enemyId: 'sven', strength: 'strong', reason: 'Stone Gaze halts Sven\'s melee rush; Split Shot kites him through God\'s Strength.' },
      { enemyId: 'meepo', strength: 'strong', reason: 'Stone Gaze turns all Meepo clones to stone; Split Shot attacks all clones at once.' }
    ],
    weaknesses: ['Anti-Mage (Mana Void & Mana Break destroys shield)', 'Invoker (EMP drains mana pool)', 'Diffusal Blade carriers', 'Slark (Essence Shift)']
  },
  {
    id: 'meepo',
    name: 'Meepo',
    attr: 'agility',
    roles: ['Carry', 'Mid'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'anti-mage', strength: 'hard', reason: 'Multiple Earthbind nets prevent Anti-Mage from ever blinking away, while Poof bursts him down.' },
      { enemyId: 'storm-spirit', strength: 'strong', reason: 'Chained Earthbind roots Storm Spirit, preventing Ball Lightning mobility.' },
      { enemyId: 'sniper', strength: 'strong', reason: 'Blink Dagger and Earthbind catch Sniper from across the screen with overwhelming physical DPS.' }
    ],
    weaknesses: ['Winter Wyvern (Winter\'s Curse forces clones to kill each other)', 'Earthshaker (Echo Slam wipes all clones)', 'Elder Titan (Earth Splitter)', 'Sven (Cleave)']
  },
  {
    id: 'monkey-king',
    name: 'Monkey King',
    attr: 'agility',
    roles: ['Carry', 'Mid'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'ursa', strength: 'strong', reason: 'Boundless Strike and Jingu Mastery allow MK to out-range and out-lifesteal Ursa in early trades.' },
      { enemyId: 'tidehunter', strength: 'moderate', reason: 'Jingu Mastery physical bonus damage shreds through Kraken Shell.' }
    ],
    weaknesses: ['Tree-cutting heroes (Timbersaw, Beastmaster, Batrider stun him for 4s when cutting tree)', 'Viper (Nethertoxin break disables Jingu)', 'Windranger']
  },
  {
    id: 'morphling',
    name: 'Morphling',
    attr: 'agility',
    roles: ['Carry', 'Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Massive agility armor mitigates Coup de Grace; Adaptive Strike magic burst deletes PA.' },
      { enemyId: 'lifestealer', strength: 'strong', reason: 'Morphling can shift low strength and high agility, rendering Feast negligible while kiting.' }
    ],
    weaknesses: ['Ancient Apparition (Ice Blast halts Attribute Shift healing)', 'Elder Titan (Natural Order strips 100% base agility armor)', 'Doom (stops morphing)']
  },
  {
    id: 'naga-siren',
    name: 'Naga Siren',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'spectre', strength: 'strong', reason: 'Ensnare roots Spectre through BKB; illusions easily out-farm and siege faster than Spectre.' },
      { enemyId: 'enigma', strength: 'strong', reason: 'Song of the Siren interrupts Black Hole from huge range through fog.' }
    ],
    weaknesses: ['Earthshaker (Echo Slam)', 'Leshrac (Pulse Nova)', 'Sand King (Epicenter)', 'Lion (Mana Drain kills illusions)']
  },
  {
    id: 'necrophos',
    name: 'Necrophos',
    attr: 'intelligence',
    roles: ['Mid', 'Offlane', 'Carry'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'huskar', strength: 'hard', reason: 'Reaper\'s Scythe executes Huskar whenever he drops to low HP to activate Berserker\'s Blood.' },
      { enemyId: 'pudge', strength: 'strong', reason: 'Heartstopper Aura deals percentage max HP damage; Reaper\'s Scythe shreds large HP pools.' },
      { enemyId: 'centaur-warrunner', strength: 'strong', reason: 'Reaper\'s Scythe scales directly with missing HP, making high-HP tanks easy execution targets.' }
    ],
    weaknesses: ['Ancient Apparition (Ice Blast stops Ghost Shroud heal)', 'Nullifier (dispels Ghost Shroud)', 'Dazzle / Oracle (Grave / False Promise saves Scythe)']
  },
  {
    id: 'night-stalker',
    name: 'Night Stalker',
    attr: 'strength',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'tinker', strength: 'hard', reason: 'Dark Ascension grants unobstructed flying vision over trees; Crippling Fear aura silences Tinker.' },
      { enemyId: 'keeper-of-the-light', strength: 'hard', reason: 'Crippling Fear silence and night vision dominance isolate KotL instantly.' },
      { enemyId: 'sniper', strength: 'strong', reason: 'Dark Ascension allows diving straight onto Sniper with silence and massive night movement speed.' },
      { enemyId: 'storm-spirit', strength: 'strong', reason: 'Crippling Fear prevents Storm Spirit from casting Ball Lightning.' }
    ],
    weaknesses: ['Daytime weaknesses', 'Razor (Static Link)', 'Dispel items']
  },
  {
    id: 'nyx-assassin',
    name: 'Nyx Assassin',
    attr: 'universal',
    roles: ['Support', 'Mid'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'medusa', strength: 'hard', reason: 'Mana Burn and Mind Flare deal massive burst scaled by Medusa\'s high intelligence and mana pool.' },
      { enemyId: 'tinker', strength: 'hard', reason: 'Spiked Carapace triggers off March of the Machines / Rockets; Vendetta burst deletes Tinker.' },
      { enemyId: 'invoker', strength: 'strong', reason: 'Mind Flare deals amplified damage against high-int Invoker; Carapace stuns during combos.' },
      { enemyId: 'leshrac', strength: 'strong', reason: 'Spiked Carapace triggers guaranteed stuns off Pulse Nova AoE damage.' }
    ],
    weaknesses: ['Sentry Wards / Gem of True Sight', 'Tanky strength heroes (Centaur, Tidehunter)', 'BKB']
  },
  {
    id: 'outworld-destroyer',
    name: 'Outworld Destroyer',
    attr: 'intelligence',
    roles: ['Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'axe', strength: 'hard', reason: 'Astral Imprisonment banishes Axe or his Call target, completely neutralizing Berserker\'s Call.' },
      { enemyId: 'legion-commander', strength: 'hard', reason: 'Astral Imprisonment saves allies from Duel, wasting Legion\'s ultimate completely.' },
      { enemyId: 'faceless-void', strength: 'strong', reason: 'Astral Imprisonment banishes Void or his target inside Chronosphere from long range.' },
      { enemyId: 'timbersaw', strength: 'strong', reason: 'Arcane Orb deals pure damage and steals mana, shutting down Timbersaw\'s spells.' }
    ],
    weaknesses: ['Silences (Global Silence, Orchid)', 'Pugna (Nether Ward triggers off Arcane Orb)', 'BKB carries with physical burst']
  },
  {
    id: 'phantom-assassin',
    name: 'Phantom Assassin',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'sniper', strength: 'hard', reason: 'Phantom Strike blinks 1000 range directly on top of Sniper; Coup de Grace crits delete him in one blow.' },
      { enemyId: 'drow-ranger', strength: 'hard', reason: 'Phantom Strike closes the gap and disables Marksmanship aura while evasion negates regular arrows.' },
      { enemyId: 'zeus', strength: 'strong', reason: 'With BKB, PA blinks on Zeus and eliminates him before he can cast a single spell.' }
    ],
    weaknesses: ['Axe (Call pierces BKB + Counter Helix pure damage)', 'Lion / Lina (magical burst before BKB)', 'Viper (Nethertoxin break disables Blur and Crits)', 'Monkey King (True strike)']
  },
  {
    id: 'phantom-lancer',
    name: 'Phantom Lancer',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'wraith-king', strength: 'hard', reason: 'Diffusal Blade burns WK\'s mana pool continuously, preventing Reincarnation from triggering.' },
      { enemyId: 'templar-assassin', strength: 'strong', reason: 'Illusion swarms instantly deplete Refraction instances, and TA lacks wide AoE damage.' },
      { enemyId: 'bane', strength: 'strong', reason: 'Illusion swarms prevent Bane from targeting the real PL with single-target disables.' }
    ],
    weaknesses: ['Earthshaker (Echo Slam multiplies off illusions)', 'Leshrac (Pulse Nova)', 'Axe (Counter Helix spin)', 'Sven (Great Cleave)', 'Medusa (Stone Gaze)']
  },
  {
    id: 'pudge',
    name: 'Pudge',
    attr: 'strength',
    roles: ['Support', 'Mid'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'enigma', strength: 'strong', reason: 'Meat Hook interrupts Black Hole through BKB from extreme 1300 range.' },
      { enemyId: 'crystal-maiden', strength: 'strong', reason: 'Meat Hook interrupts Freezing Field channel and deletes CM easily.' }
    ],
    weaknesses: ['Lifestealer (Feast destroys Pudge\'s huge HP pool)', 'Clockwerk (Battery Assault cancels Dismember)', 'Ursa (Fury Swipes)']
  },
  {
    id: 'pugna',
    name: 'Pugna',
    attr: 'intelligence',
    roles: ['Mid', 'Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'skywrath-mage', strength: 'hard', reason: 'Nether Ward deals astronomical damage when Skywrath casts Mystic Flare, instantly killing him.' },
      { enemyId: 'leshrac', strength: 'hard', reason: 'Nether Ward zaps Leshrac on every single pulse of Pulse Nova and Lightning Storm.' },
      { enemyId: 'timbersaw', strength: 'strong', reason: 'Nether Ward punishes Timber\'s low cooldown spams with high mana cost zaps.' },
      { enemyId: 'ursa', strength: 'strong', reason: 'Decrepify disarms Ursa and protects allies from physical Fury Swipes.' }
    ],
    weaknesses: ['Anti-Mage (high magic resistance + Mana Void)', 'BKB physical cores', 'Silences']
  },
  {
    id: 'razor',
    name: 'Razor',
    attr: 'agility',
    roles: ['Mid', 'Offlane', 'Carry'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'ursa', strength: 'hard', reason: 'Static Link steals all of Ursa\'s attack damage through BKB, making his Overpower useless.' },
      { enemyId: 'sven', strength: 'hard', reason: 'Static Link drains Sven\'s physical damage during God\'s Strength, leaving him with 0 attack.' },
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Static Link pierces BKB and saps PA\'s damage, nullifying her crits.' },
      { enemyId: 'lifestealer', strength: 'strong', reason: 'Static Link leeches damage through Rage, leaving Lifestealer unable to trade.' }
    ],
    weaknesses: ['Weaver (Time Lapse and Shukuchi break link)', 'Slark (Pounce escape)', 'High cast-range magic burst (Lina, Zeus)']
  },
  {
    id: 'riki',
    name: 'Riki',
    attr: 'agility',
    roles: ['Carry', 'Support'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'storm-spirit', strength: 'strong', reason: 'Smoke Screen silences Storm Spirit and prevents him from casting Ball Lightning.' },
      { enemyId: 'sniper', strength: 'strong', reason: 'Blink Strike closes the distance onto Sniper and Smoke Screen forces a 75% miss chance.' }
    ],
    weaknesses: ['Bounty Hunter / Slardar (Track / Corrosive Haze)', 'Bloodseeker (Thirst reveals at low HP)', 'Force Staff / Gem of True Sight']
  },
  {
    id: 'rubick',
    name: 'Rubick',
    attr: 'intelligence',
    roles: ['Support', 'Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'enigma', strength: 'hard', reason: 'Steals Black Hole with 0 cast point and casts it back on Enigma\'s team.' },
      { enemyId: 'tidehunter', strength: 'strong', reason: 'Ravage is easily stolen after cast and turned back on the enemy squad.' },
      { enemyId: 'magnus', strength: 'strong', reason: 'Reverse Polarity is easy to steal and cast with enhanced Rubick cast range and amplification.' }
    ],
    weaknesses: ['Silencer (Global Silence prevents spell stealing)', 'BKB carries', 'Assassins (PA, Clinkz)']
  },
  {
    id: 'sand-king',
    name: 'Sand King',
    attr: 'universal',
    roles: ['Offlane', 'Mid'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Caustic Finale and Epicenter deliver huge AoE damage that melts illusion waves.' },
      { enemyId: 'broodmother', strength: 'hard', reason: 'Caustic Finale causes spiderlings to explode in chains, instantly wiping the whole brood.' }
    ],
    weaknesses: ['True sight (Dust, Sentries negate Sand Storm)', 'Magic immunity / BKB', 'Zeus (Lightning Bolt grants true sight)']
  },
  {
    id: 'shadow-demon',
    name: 'Shadow Demon',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'terrorblade', strength: 'hard', reason: 'Disruption creates two 75% damage illusions of Terrorblade with high agility and Metamorphosis.' },
      { enemyId: 'faceless-void', strength: 'strong', reason: 'Disruption saves allies trapped inside Chronosphere from safe range outside.' },
      { enemyId: 'legion-commander', strength: 'strong', reason: 'Disruption banishes Duel target or Legion, denying Duel damage completely.' },
      { enemyId: 'omniknight', strength: 'strong', reason: 'Demonic Purge constantly dispels Guardian Angel and slows continuously through BKB.' }
    ],
    weaknesses: ['Silences', 'High mobility burst heroes', 'BKB carries']
  },
  {
    id: 'shadow-shaman',
    name: 'Shadow Shaman',
    attr: 'intelligence',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'storm-spirit', strength: 'strong', reason: 'Instant Hex gives zero reaction window for Ball Lightning escape.' },
      { enemyId: 'queen-of-pain', strength: 'strong', reason: 'Hex prevents Blink escape; Shackles locks her down for 5 full seconds.' }
    ],
    weaknesses: ['Lotus Orb', 'Abaddon / Legion (strong dispels remove Hex and Shackles)', 'BKB']
  },
  {
    id: 'silencer',
    name: 'Silencer',
    attr: 'intelligence',
    roles: ['Support', 'Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'enigma', strength: 'hard', reason: 'Global Silence cancels Black Hole immediately across the entire map, even through BKB.' },
      { enemyId: 'storm-spirit', strength: 'hard', reason: 'Global Silence halts Ball Lightning mid-flight or upon initiation, leaving Storm stranded.' },
      { enemyId: 'tinker', strength: 'hard', reason: 'Global Silence prevents Rearm and Blink combos anywhere on the map.' },
      { enemyId: 'puck', strength: 'strong', reason: 'Global Silence prevents Phase Shift, Waning Rift, and Illusory Orb escapes.' },
      { enemyId: 'earthshaker', strength: 'strong', reason: 'Global Silence interrupts Echo Slam and Fissure chain combos.' },
      { enemyId: 'rubick', strength: 'strong', reason: 'Global Silence prevents Rubick from stealing spells or counter-initiating.' }
    ],
    weaknesses: ['Dispel items (Eul\'s, Lotus Orb, Manta Style, BKB)', 'Phantom Assassin (blinks and crits)', 'Slark (Dark Pact dispels silence)']
  },
  {
    id: 'slardar',
    name: 'Slardar',
    attr: 'strength',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'riki', strength: 'hard', reason: 'Corrosive Haze provides true sight vision, completely disabling Riki\'s permanent invisibility.' },
      { enemyId: 'clinkz', strength: 'hard', reason: 'Corrosive Haze strips armor and reveals Clinkz throughout Skeleton Walk stealth.' },
      { enemyId: 'bounty-hunter', strength: 'strong', reason: 'Corrosive Haze prevents Shadow Walk stealth escape.' },
      { enemyId: 'alchemist', strength: 'strong', reason: 'Corrosive Haze reduces Alchemist\'s already low base armor into negative values.' }
    ],
    weaknesses: ['Slark (Dark Pact purges Corrosive Haze)', 'Lotus Orb / Manta Style dispels', 'Illusion swarms (PL, Naga)']
  },
  {
    id: 'slark',
    name: 'Slark',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'medusa', strength: 'hard', reason: 'Essence Shift permanently saps Medusa\'s stats and agility while she cannot burst Slark.' },
      { enemyId: 'spectre', strength: 'strong', reason: 'Silver Edge break disables Dispersion and Essence Shift stacks rapidly during extended fights.' },
      { enemyId: 'tidehunter', strength: 'strong', reason: 'Dark Pact purges Ravage and Gush; Essence Shift stacks off Tidehunter\'s high health.' },
      { enemyId: 'bristleback', strength: 'strong', reason: 'Essence Shift steals attributes while Bristleback lacks the burst to finish Slark.' }
    ],
    weaknesses: ['Bloodseeker (Thirst reveals below 25% HP)', 'Axe (Call pierces Shadow Dance)', 'Ancient Apparition (Ice Blast cancels regen)', 'Legion Commander (Duel cannot be purged)']
  },
  {
    id: 'sniper',
    name: 'Sniper',
    attr: 'agility',
    roles: ['Carry', 'Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'drow-ranger', strength: 'strong', reason: 'Take Aim grants greater attack range than Drow, allowing Sniper to poke and out-range her.' },
      { enemyId: 'medusa', strength: 'strong', reason: 'Sniper can safely attack Medusa from beyond Stone Gaze range and peel her down.' },
      { enemyId: 'viper', strength: 'strong', reason: 'Out-ranges Viper\'s short 575 attack range, kiting him easily with Headshot.' }
    ],
    weaknesses: ['Jumpers (Clockwerk Hookshot, Phantom Assassin Blink, Spirit Breaker Charge, Spectre Haunt, Storm Spirit)']
  },
  {
    id: 'spectre',
    name: 'Spectre',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'sniper', strength: 'hard', reason: 'Haunt / Shadow Step spawns an illusion directly on Sniper, isolating and deleting him instantly.' },
      { enemyId: 'drow-ranger', strength: 'hard', reason: 'Haunt jumps directly next to Drow, disabling Marksmanship bonus armor-piercing damage.' },
      { enemyId: 'tinker', strength: 'strong', reason: 'Haunt teleports onto Tinker in the trees, preventing him from blinking away or rearming safely.' }
    ],
    weaknesses: ['Silver Edge / Viper (Break disables Dispersion)', 'Slark (Essence Shift)', 'Alchemist (outfarms Spectre by 15,000 net worth)']
  },
  {
    id: 'spirit-breaker',
    name: 'Spirit Breaker',
    attr: 'strength',
    roles: ['Offlane', 'Support'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'sniper', strength: 'hard', reason: 'Charge of Darkness travels map-wide to stun Sniper, while Nether Strike pierces BKB.' },
      { enemyId: 'tinker', strength: 'hard', reason: 'Charge of Darkness provides vision over Tinker in the trees, preventing Blink dagger escapes.' },
      { enemyId: 'drow-ranger', strength: 'strong', reason: 'Charge closes distance and disables Marksmanship aura bonuses.' }
    ],
    weaknesses: ['Underlord (Pit of Malice stops Charge)', 'Eul\'s Scepter', 'Disruptor (Glimpse)']
  },
  {
    id: 'storm-spirit',
    name: 'Storm Spirit',
    attr: 'intelligence',
    roles: ['Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'sniper', strength: 'hard', reason: 'Ball Lightning zips over terrain directly onto Sniper, bursting him down with Orchid.' },
      { enemyId: 'tinker', strength: 'strong', reason: 'Ball Lightning can chase Tinker through trees and destroy him before Rearm.' },
      { enemyId: 'zeus', strength: 'strong', reason: 'Ball Lightning dodges Zeus spells and zips directly into his fragile melee range.' }
    ],
    weaknesses: ['Silencer (Global Silence cancels Ball Lightning)', 'Disruptor (Glimpse / Static Storm)', 'Anti-Mage (Mana Void)', 'Doom']
  },
  {
    id: 'sven',
    name: 'Sven',
    attr: 'strength',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'hard', reason: 'God\'s Strength + Great Cleave wipes hundreds of illusions in 1 or 2 right-clicks.' },
      { enemyId: 'chaos-knight', strength: 'hard', reason: 'Great Cleave cleaves through all Phantasm illusions simultaneously.' },
      { enemyId: 'meepo', strength: 'hard', reason: 'Storm Hammer stuns Meepo clones, and Cleave deals massive 100% damage to all clones.' },
      { enemyId: 'broodmother', strength: 'strong', reason: 'Great Cleave clears all spiderlings in a single attack.' }
    ],
    weaknesses: ['Razor (Static Link steals all bonus damage through BKB)', 'Ursa (Fury Swipes out-trades Sven in melee)', 'Ghost Scepter / Kite']
  },
  {
    id: 'templar-assassin',
    name: 'Templar Assassin',
    attr: 'agility',
    roles: ['Carry', 'Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'zeus', strength: 'strong', reason: 'Refraction blocks Zeus\'s high-damage single burst spells completely.' },
      { enemyId: 'lion', strength: 'strong', reason: 'Refraction absorbs entire Finger of Death damage with a single charge.' },
      { enemyId: 'lina', strength: 'strong', reason: 'Laguna Blade is 100% absorbed by a single Refraction instance.' }
    ],
    weaknesses: ['Damage-over-time (Venomancer, Viper, Jakiro, Batrider strip Refraction instantly)', 'Illusion heroes (PL)']
  },
  {
    id: 'terrorblade',
    name: 'Terrorblade',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'anti-mage', strength: 'strong', reason: 'Sunder swaps low HP onto AM; Metamorphosis illusions output devastating physical DPS.' },
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Huge base agility gives Terrorblade 30+ armor, rendering PA physical crits ineffective.' }
    ],
    weaknesses: ['Elder Titan (Natural Order removes 100% base agility armor)', 'Dark Seer (Wall of Replica)', 'Drow Ranger (Marksmanship ignores base armor)', 'Magic burst (Lina, Zeus)']
  },
  {
    id: 'tidehunter',
    name: 'Tidehunter',
    attr: 'strength',
    roles: ['Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Anchor Smash lowers PA attack damage by 60%, and Kraken Shell dispels stuns.' },
      { enemyId: 'windranger', strength: 'strong', reason: 'Kraken Shell flat damage block absorbs the low base damage of Focus Fire arrows.' }
    ],
    weaknesses: ['Rubick (steals Ravage easily)', 'Slark (Dark Pact dispels Ravage & Essence Shift stacks)', 'Ursa (Fury Swipes bypasses block)']
  },
  {
    id: 'timbersaw',
    name: 'Timbersaw',
    attr: 'universal',
    roles: ['Offlane', 'Mid'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Reactive Armor stacks to maximum off weak illusion hits; Chakram deals pure AoE damage.' },
      { enemyId: 'bristleback', strength: 'strong', reason: 'Whirling Death removes 13% of strength and pure damage bypasses Quill Spray armor.' },
      { enemyId: 'monkey-king', strength: 'strong', reason: 'Timbersaw cuts trees continuously with Timber Chain and Chakram, dropping MK for 4s stuns.' },
      { enemyId: 'treant-protector', strength: 'strong', reason: 'Destroys trees constantly, leaving Treant without camouflage.' }
    ],
    weaknesses: ['Outworld Destroyer (Arcane Orb pure damage + mana steal)', 'Silences', 'Magic burst (Zeus, Skywrath)']
  },
  {
    id: 'tinker',
    name: 'Tinker',
    attr: 'intelligence',
    roles: ['Mid'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Laser blinds PA for 100% miss chance, completely neutralizing her physical damage.' },
      { enemyId: 'ursa', strength: 'strong', reason: '100% laser blind prevents Ursa from landing Fury Swipes during his BKB downtime.' }
    ],
    weaknesses: ['Silencer (Global Silence cancels Rearm)', 'Night Stalker (flying night vision)', 'Anti-Mage (Blink + Mana Void)', 'Clockwerk (Rocket Flare + Hookshot)']
  },
  {
    id: 'treant-protector',
    name: 'Treant Protector',
    attr: 'strength',
    roles: ['Support'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'sniper', strength: 'strong', reason: 'Overgrowth roots Sniper through fog, while Living Armor mitigates his poke.' },
      { enemyId: 'weaver', strength: 'strong', reason: 'Overgrowth roots Weaver and prevents Shukuchi / Time Lapse cast.' }
    ],
    weaknesses: ['Tree destroyers (Timbersaw, Beastmaster, Batrider)', 'Dispel items (Lotus, Manta, BKB)']
  },
  {
    id: 'troll-warlord',
    name: 'Troll Warlord',
    attr: 'agility',
    roles: ['Carry'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'anti-mage', strength: 'strong', reason: 'Fervor attack speed and Whirling Axes blind allow Troll to man-fight AM effortlessly.' },
      { enemyId: 'lifestealer', strength: 'strong', reason: 'Whirling Axes 60% miss chance and high attack speed overwhelm Lifestealer.' }
    ],
    weaknesses: ['Axe (Call forces attacks during Battle Trance, triggering Counter Helix)', 'Winter Wyvern (Winter\'s Curse forces Troll to kill teammates)', 'Halberd / Disarm']
  },
  {
    id: 'undying',
    name: 'Undying',
    attr: 'strength',
    roles: ['Support'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'spectre', strength: 'strong', reason: 'Decay saps strength and Tombstone zombies swarm Spectre before she has radiance.' },
      { enemyId: 'phantom-assassin', strength: 'strong', reason: 'Decay reduces PA\'s low strength pool, making her susceptible to instant burst.' }
    ],
    weaknesses: ['High attack speed heroes that kill Tombstone (Sniper, Gyrocopter, Ursa, Troll)', 'Silences']
  },
  {
    id: 'ursa',
    name: 'Ursa',
    attr: 'agility',
    roles: ['Carry', 'Mid'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'lifestealer', strength: 'hard', reason: 'Fury Swipes damage outscales Lifestealer\'s Feast heal by thousands in close melee trades.' },
      { enemyId: 'pudge', strength: 'hard', reason: 'Fury Swipes melts Pudge\'s huge health pool within 4 or 5 hits.' },
      { enemyId: 'alchemist', strength: 'hard', reason: 'Fury Swipes ignores Alchemist\'s Chemical Rage regeneration and shreds his low armor.' },
      { enemyId: 'sven', strength: 'strong', reason: 'Enrage provides 80% damage reduction, allowing Ursa to absorb Sven\'s God\'s Strength burst.' },
      { enemyId: 'centaur-warrunner', strength: 'strong', reason: 'Quickly shreds high-health tanks with exponential Fury Swipes stacks.' }
    ],
    weaknesses: ['Razor (Static Link steals damage through BKB)', 'Viper (Corrosive Skin + Nethertoxin break)', 'Venomancer (kiting slows)', 'Ghost Scepter / Heaven\'s Halberd']
  },
  {
    id: 'venomancer',
    name: 'Venomancer',
    attr: 'universal',
    roles: ['Support', 'Offlane'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'axe', strength: 'hard', reason: 'Plague Wards and poison stings continuously cancel Axe\'s Blink Dagger from extreme range.' },
      { enemyId: 'templar-assassin', strength: 'hard', reason: 'Poison Nova and Poison Sting deliver non-stop damage ticks that wipe Refraction in 0.5s.' },
      { enemyId: 'ursa', strength: 'strong', reason: 'Venomous Gale 50% slow and Poison Sting kite Ursa relentlessly outside melee reach.' },
      { enemyId: 'tidehunter', strength: 'strong', reason: 'Constant poison ticks disable Blink Dagger and prevent initiation.' }
    ],
    weaknesses: ['Juggernaut (Blade Fury purges and ignores poison)', 'Lifestealer (Rage)', 'Pipe of Insight / BKB']
  },
  {
    id: 'viper',
    name: 'Viper',
    attr: 'agility',
    roles: ['Mid', 'Offlane'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'bristleback', strength: 'hard', reason: 'Nethertoxin applies Break, disabling Bristleback and Warpath passives and making him paper-thin.' },
      { enemyId: 'phantom-assassin', strength: 'hard', reason: 'Nethertoxin Break turns off Blur evasion and Coup de Grace crits; Corrosive Skin slows her.' },
      { enemyId: 'spectre', strength: 'hard', reason: 'Nethertoxin Break disables Dispersion damage reflect and Desolate bonus damage.' },
      { enemyId: 'huskar', strength: 'hard', reason: 'Nethertoxin Break disables Berserker\'s Blood attack speed and magic resistance.' },
      { enemyId: 'dragon-knight', strength: 'strong', reason: 'Break removes Dragon Blood armor and regeneration, making DK easy to kill.' },
      { enemyId: 'ursa', strength: 'strong', reason: 'Nethertoxin Break stops Fury Swipes from adding damage and Corrosive Skin slows Ursa.' }
    ],
    weaknesses: ['Long-range heroes that out-range Viper (Sniper, Drow)', 'Illusion heroes (PL, Naga)', 'Force Staff / mobility items']
  },
  {
    id: 'weaver',
    name: 'Weaver',
    attr: 'agility',
    roles: ['Carry', 'Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'razor', strength: 'strong', reason: 'Time Lapse resets Static Link immediately; Shukuchi breaks leash range.' },
      { enemyId: 'lifestealer', strength: 'strong', reason: 'Maximum Shukuchi movement speed prevents Lifestealer from ever closing the distance.' }
    ],
    weaknesses: ['Bloodseeker (Rupture deals lethal damage on Shukuchi / Time Lapse)', 'Silences (Orchid, Disruptor, Silencer)', 'Instant hard lockdown (Lion, LC Duel)']
  },
  {
    id: 'windranger',
    name: 'Windranger',
    attr: 'universal',
    roles: ['Mid', 'Offlane', 'Carry'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'ursa', strength: 'strong', reason: 'Windrun grants 100% physical evasion and movement speed, making Ursa unable to hit her.' },
      { enemyId: 'troll-warlord', strength: 'strong', reason: 'Windrun completely negates Troll\'s Battle Trance right-clicks with 100% evasion.' },
      { enemyId: 'lifestealer', strength: 'strong', reason: 'Windrun prevents Lifestealer from landing attacks and applying Feast.' }
    ],
    weaknesses: ['Centaur Warrunner (Retaliate deals damage back on every single Focus Fire arrow)', 'Blade Mail carriers', 'True Strike / Monkey King Bar']
  },
  {
    id: 'winter-wyvern',
    name: 'Winter Wyvern',
    attr: 'universal',
    roles: ['Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'meepo', strength: 'hard', reason: 'Winter\'s Curse targets one clone, forcing all other clones to attack and murder him in 1 second.' },
      { enemyId: 'troll-warlord', strength: 'hard', reason: 'Winter\'s Curse forces ultra-fast Battle Trance Troll to shred his own allied heroes.' },
      { enemyId: 'phantom-lancer', strength: 'strong', reason: 'Splinter Blast and Winter\'s Curse punish high-damage illusion swarms.' },
      { enemyId: 'legion-commander', strength: 'strong', reason: 'Cold Embrace grants 100% physical immunity to Duel targets, denying Duel bonus damage.' }
    ],
    weaknesses: ['High magic damage burst (Zeus, Lina, Skywrath)', 'Silences', 'Magic immunity']
  },
  {
    id: 'wraith-king',
    name: 'Wraith King',
    attr: 'strength',
    roles: ['Carry', 'Offlane'],
    attackType: 'Melee',
    counters: [
      { enemyId: 'legion-commander', strength: 'strong', reason: 'Reincarnation revives WK if he dies in Duel, denying bonus damage to Legion.' },
      { enemyId: 'faceless-void', strength: 'strong', reason: 'If Void kills WK inside Chronosphere, WK resurrects right after Chrono ends.' }
    ],
    weaknesses: ['Mana Burn (Anti-Mage, Lion, Invoker EMP, Diffusal Blade removes Reincarnation mana)', 'Phantom Lancer (burns mana with illusions)']
  },
  {
    id: 'zeus',
    name: 'Zeus',
    attr: 'intelligence',
    roles: ['Mid', 'Support'],
    attackType: 'Ranged',
    counters: [
      { enemyId: 'tinker', strength: 'strong', reason: 'Thundergod\'s Wrath and Lightning Bolt reveal Tinker in the trees anywhere on the map.' },
      { enemyId: 'sand-king', strength: 'strong', reason: 'Lightning Bolt grants true sight over Sand Storm, cancelling invisibility.' },
      { enemyId: 'terrorblade', strength: 'strong', reason: 'Static Field and magic burst melt low-HP, high-armor Terrorblade before he can Sunder.' }
    ],
    weaknesses: ['Anti-Mage (high magic resistance + Mana Void)', 'Huskar (up to 80% magic resistance)', 'Pugna (Nether Ward)', 'Jumpers (PA, Storm)']
  }
];

export interface CounterScoreResult {
  hero: DotaHero;
  totalScore: number;
  reasons: {
    enemyName: string;
    strength: 'hard' | 'strong' | 'moderate';
    reason: string;
  }[];
  drawbacks: string[];
}

export function calculateCounterPicks(selectedEnemyIds: string[]): CounterScoreResult[] {
  if (selectedEnemyIds.length === 0) return [];

  const results: CounterScoreResult[] = [];
  const strengthWeights = { hard: 4, strong: 2.5, moderate: 1 };

  for (const hero of DOTA2_HEROES) {
    // Skip if hero is one of the selected enemies
    if (selectedEnemyIds.includes(hero.id)) continue;

    let score = 0;
    const reasons: CounterScoreResult['reasons'] = [];
    const drawbacks: string[] = [];

    // Check advantages against selected enemies
    for (const counter of hero.counters) {
      if (selectedEnemyIds.includes(counter.enemyId)) {
        score += strengthWeights[counter.strength];
        const enemyObj = DOTA2_HEROES.find((h) => h.id === counter.enemyId);
        reasons.push({
          enemyName: enemyObj ? enemyObj.name : counter.enemyId,
          strength: counter.strength,
          reason: counter.reason,
        });
      }
    }

    // Check if any selected enemy counters this hero (drawbacks)
    for (const enemyId of selectedEnemyIds) {
      const enemyObj = DOTA2_HEROES.find((h) => h.id === enemyId);
      if (!enemyObj) continue;
      const enemyCounter = enemyObj.counters.find((c) => c.enemyId === hero.id);
      if (enemyCounter) {
        score -= strengthWeights[enemyCounter.strength] * 0.8;
        drawbacks.push(`Countered by ${enemyObj.name}: ${enemyCounter.reason}`);
      }
    }

    if (reasons.length > 0) {
      results.push({
        hero,
        totalScore: Number(score.toFixed(1)),
        reasons,
        drawbacks,
      });
    }
  }

  // Sort descending by total score, then by number of countered enemies
  results.sort((a, b) => b.totalScore - a.totalScore || b.reasons.length - a.reasons.length);
  return results;
}
