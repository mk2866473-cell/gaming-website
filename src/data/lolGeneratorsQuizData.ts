// League of Legends Shared Champions Roster, Archetype Quiz & Summoner Name Data
// Roster format: Name + Role(s) + Difficulty + Playstyle Archetype tags ONLY.
// Strictly no statistics, win rates, tier list ranks, abilities, or prices.
// Strictly no hardcoded total champion counts in copy (Dec 2026 roster size is unverified).

export type LolChampionRole = 'top' | 'jungle' | 'mid' | 'bot' | 'support';

export type LolChampionDifficulty = 'easy' | 'medium' | 'hard';

export type LolPlaystyleArchetype =
  | 'assassin'
  | 'skirmisher'
  | 'diver'
  | 'juggernaut'
  | 'vanguard'
  | 'warden'
  | 'burst-mage'
  | 'battle-mage'
  | 'artillery-mage'
  | 'marksman'
  | 'enchanter'
  | 'catcher';

export interface LolChampionItem {
  id: string;
  name: string;
  roles: LolChampionRole[];
  difficulty: LolChampionDifficulty;
  archetypes: LolPlaystyleArchetype[];
  archetypeReason: string;
}

/**
 * Shared editable roster of League of Legends champions.
 * Designed with roles, difficulty, and archetype tags for filtering and recommendations.
 */
export const LOL_CHAMPIONS: readonly LolChampionItem[] = [
  // --- TOP LANE CHAMPIONS ---
  {
    id: 'aatrox',
    name: 'Aatrox',
    roles: ['top'],
    difficulty: 'hard',
    archetypes: ['juggernaut', 'skirmisher'],
    archetypeReason: 'Resilient drain-tank bruiser delivering spaced area-of-effect sweetspot strikes in extended skirmishes.'
  },
  {
    id: 'camille',
    name: 'Camille',
    roles: ['top'],
    difficulty: 'hard',
    archetypes: ['diver', 'skirmisher'],
    archetypeReason: 'High-mobility precision diver specialized in wall jumps, isolated dueling, and lockdown target isolation.'
  },
  {
    id: 'chogath',
    name: 'Cho\'Gath',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['warden', 'juggernaut'],
    archetypeReason: 'Colossal frontline tank scaling infinitely in size and durability with high area disruption and true-damage executions.'
  },
  {
    id: 'darius',
    name: 'Darius',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Lane-dominant bully excelling in extended melee trades, passive bleed stacking, and chain execute resets.'
  },
  {
    id: 'dr-mundo',
    name: 'Dr. Mundo',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Immense health-stacking juggernaut shrugging off crowd control and cleaving through lanes with high health regeneration.'
  },
  {
    id: 'fiora',
    name: 'Fiora',
    roles: ['top'],
    difficulty: 'hard',
    archetypes: ['skirmisher'],
    archetypeReason: 'Supreme 1v1 grand duelist relying on rapid vital procs, reactive spell parries, and relentless side-lane pressure.'
  },
  {
    id: 'gangplank',
    name: 'Gangplank',
    roles: ['top', 'mid'],
    difficulty: 'hard',
    archetypes: ['artillery-mage', 'skirmisher'],
    archetypeReason: 'High-skill powder keg tactician with global cannon barrage map presence and explosive late-game wave control.'
  },
  {
    id: 'garen',
    name: 'Garen',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Straightforward frontline brawler with high passive sustain, silencing burst, and decisive single-target executions.'
  },
  {
    id: 'gnar',
    name: 'Gnar',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['marksman', 'vanguard'],
    archetypeReason: 'Dual-stance transformer shifting between elusive ranged kiting and devastating wall-smashing frontline teamfight initiates.'
  },
  {
    id: 'gwen',
    name: 'Gwen',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['skirmisher'],
    archetypeReason: 'Magic-damage skirmisher cutting through heavy tanks inside an untargetable mist barrier with late-game needle bursts.'
  },
  {
    id: 'illaoi',
    name: 'Illaoi',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['juggernaut'],
    archetypeReason: 'Zone-control juggernaut turning ganks into multi-kill tentacle slams through spirit pulls and crowd-dense ultimates.'
  },
  {
    id: 'irelia',
    name: 'Irelia',
    roles: ['top', 'mid'],
    difficulty: 'hard',
    archetypes: ['diver', 'skirmisher'],
    archetypeReason: 'Hyper-mobile blade dancer resetting dashes across minion waves with high mechanical outplay and sustained duel power.'
  },
  {
    id: 'jax',
    name: 'Jax',
    roles: ['top', 'jungle'],
    difficulty: 'medium',
    archetypes: ['skirmisher', 'diver'],
    archetypeReason: 'Relentless late-game split-pusher dodging incoming auto-attacks while dishing out mixed sustained damage and stuns.'
  },
  {
    id: 'jayce',
    name: 'Jayce',
    roles: ['top', 'mid'],
    difficulty: 'hard',
    archetypes: ['artillery-mage', 'diver'],
    archetypeReason: 'Dual-stance fighter switching between long-range acceleration gate shock blasts and close-quarters hammer combos.'
  },
  {
    id: 'ksante',
    name: 'K\'Sante',
    roles: ['top'],
    difficulty: 'hard',
    archetypes: ['warden', 'skirmisher'],
    archetypeReason: 'Form-shifting warrior transitioning from an unyielding defensive guardian into an all-out offensive duelist.'
  },
  {
    id: 'kayle',
    name: 'Kayle',
    roles: ['top', 'mid'],
    difficulty: 'medium',
    archetypes: ['marksman'],
    archetypeReason: 'Hyper-scaling ascended carry evolving into an invincible ranged angelic hyper-carry in late-game teamfights.'
  },
  {
    id: 'kennen',
    name: 'Kennen',
    roles: ['top', 'mid'],
    difficulty: 'medium',
    archetypes: ['burst-mage', 'vanguard'],
    archetypeReason: 'Lightning-fast ninja initiating game-flipping 5v5 teamfights with swirling area-of-effect electrical storms.'
  },
  {
    id: 'kled',
    name: 'Kled',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['diver', 'skirmisher'],
    archetypeReason: 'Fearless charge initiator diving headfirst into skirmishes with dismount mechanics and high-speed team rallying.'
  },
  {
    id: 'malphite',
    name: 'Malphite',
    roles: ['top', 'mid'],
    difficulty: 'easy',
    archetypes: ['vanguard'],
    archetypeReason: 'Rock-solid anti-AD vanguard delivering one of the most reliable and iconic unstoppable teamfight knockup initiates.'
  },
  {
    id: 'mordekaiser',
    name: 'Mordekaiser',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Relentless iron juggernaut banishing high-priority targets into the Death Realm for an inescapable 1v1 duel.'
  },
  {
    id: 'nasus',
    name: 'Nasus',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Infinite-scaling stack farmer withering enemy marksmen while crushing structures and foes in late-game sieges.'
  },
  {
    id: 'olaf',
    name: 'Olaf',
    roles: ['top', 'jungle'],
    difficulty: 'easy',
    archetypes: ['diver', 'juggernaut'],
    archetypeReason: 'Berserker charging through crowd control immune to disabling effects to hunt down and slice through backline carries.'
  },
  {
    id: 'ornn',
    name: 'Ornn',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['vanguard', 'warden'],
    archetypeReason: 'Master craftsman forging item upgrades for allies from lane while slamming a giant ram elemental across teamfights.'
  },
  {
    id: 'pantheon',
    name: 'Pantheon',
    roles: ['top', 'mid', 'support'],
    difficulty: 'easy',
    archetypes: ['diver', 'assassin'],
    archetypeReason: 'Oppressive early-game warrior dropping across the map with Grand Starfall and point-and-click stun burst combos.'
  },
  {
    id: 'poppy',
    name: 'Poppy',
    roles: ['top', 'jungle', 'support'],
    difficulty: 'medium',
    archetypes: ['warden', 'vanguard'],
    archetypeReason: 'Anti-dash specialist anchoring the frontline, pinning enemies against walls, and hammering threats away from allies.'
  },
  {
    id: 'quinn',
    name: 'Quinn',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['marksman', 'assassin'],
    archetypeReason: 'Ranged lane harasser soaring across Summoner\'s Rift at supersonic speed to pick off isolated rotations.'
  },
  {
    id: 'renekton',
    name: 'Renekton',
    roles: ['top', 'mid'],
    difficulty: 'easy',
    archetypes: ['diver', 'juggernaut'],
    archetypeReason: 'Fierce early-game lane bully generating fury for burst healing, armor shred, and decisive point-and-click stuns.'
  },
  {
    id: 'riven',
    name: 'Riven',
    roles: ['top'],
    difficulty: 'hard',
    archetypes: ['skirmisher', 'assassin'],
    archetypeReason: 'High-APM combo brawler chaining broken wings animation cancels, shields, and wind slash executes.'
  },
  {
    id: 'rumble',
    name: 'Rumble',
    roles: ['top', 'mid'],
    difficulty: 'medium',
    archetypes: ['battle-mage'],
    archetypeReason: 'Heat-managing mech brawler blanketing entire river chokepoints with the devastating Equalizer rocket barrage.'
  },
  {
    id: 'sett',
    name: 'Sett',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Grit-fueled pit fighter soaking massive damage before retaliating with a devastating true-damage haymaker.'
  },
  {
    id: 'shen',
    name: 'Shen',
    roles: ['top', 'support'],
    difficulty: 'medium',
    archetypes: ['warden'],
    archetypeReason: 'Global protector channeling shields and teleporting onto vulnerable allies while taunting incoming attackers.'
  },
  {
    id: 'singed',
    name: 'Singed',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['battle-mage'],
    archetypeReason: 'Unorthodox proxy specialist spreading poison trails, flipping priority targets, and forcing chaotic map rotations.'
  },
  {
    id: 'sion',
    name: 'Sion',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['vanguard', 'warden'],
    archetypeReason: 'Unstoppable undead colossus charging down lanes with high-damage decimate slams and infinite health stacking.'
  },
  {
    id: 'tahm-kench',
    name: 'Tahm Kench',
    roles: ['top', 'support'],
    difficulty: 'medium',
    archetypes: ['warden'],
    archetypeReason: 'River king swallowing enemies to neutralize them or devouring allies to shield them from lethal damage.'
  },
  {
    id: 'teemo',
    name: 'Teemo',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['marksman', 'battle-mage'],
    archetypeReason: 'Elusive guerilla scout laying noxious mushroom minefields, blinding marksmen, and tormenting melee lane opponents.'
  },
  {
    id: 'trundle',
    name: 'Trundle',
    roles: ['top', 'jungle'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Troll king stealing enemy stats and armor while clubbing down towers and winning 1v1 melee slugfests.'
  },
  {
    id: 'urgot',
    name: 'Urgot',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Ranged dreadnought shredding targets with shotgun knees and executing low-health prey into his meat grinder.'
  },
  {
    id: 'volibear',
    name: 'Volibear',
    roles: ['top', 'jungle'],
    difficulty: 'easy',
    archetypes: ['juggernaut', 'diver'],
    archetypeReason: 'Frenzied demigod bear disabling enemy turrets with lightning leaps and dominating sustained skirmishes.'
  },
  {
    id: 'warwick',
    name: 'Warwick',
    roles: ['top', 'jungle'],
    difficulty: 'easy',
    archetypes: ['diver', 'juggernaut'],
    archetypeReason: 'Relentless blood-hunting tracker latching onto low-health prey with massive health restoration and long-range suppression.'
  },
  {
    id: 'wukong',
    name: 'Wukong',
    roles: ['top', 'jungle'],
    difficulty: 'medium',
    archetypes: ['diver', 'skirmisher'],
    archetypeReason: 'Tricky staff fighter deceiving foes with decoy clones and disrupting teamfights with double cyclone knockups.'
  },
  {
    id: 'yorick',
    name: 'Yorick',
    roles: ['top'],
    difficulty: 'medium',
    archetypes: ['juggernaut'],
    archetypeReason: 'Side-lane split-push necromancer tearing down turrets with mist walkers and the autonomous Maiden of the Mist.'
  },

  // --- JUNGLE CHAMPIONS ---
  {
    id: 'amumu',
    name: 'Amumu',
    roles: ['jungle', 'support'],
    difficulty: 'easy',
    archetypes: ['vanguard'],
    archetypeReason: 'Sorrowful mummy locking down entire enemy squads with bandage tosses and game-turning curse stuns.'
  },
  {
    id: 'belveth',
    name: 'Bel\'Veth',
    roles: ['jungle'],
    difficulty: 'hard',
    archetypes: ['skirmisher'],
    archetypeReason: 'Void empress scaling infinite attack speed with true-form dashes and void remora siege swarms.'
  },
  {
    id: 'briar',
    name: 'Briar',
    roles: ['jungle'],
    difficulty: 'medium',
    archetypes: ['diver', 'assassin'],
    archetypeReason: 'Blood-frenzied diver firing long-range sound blasts to sprint across the map and ravage priority targets.'
  },
  {
    id: 'diana',
    name: 'Diana',
    roles: ['jungle', 'mid'],
    difficulty: 'medium',
    archetypes: ['diver', 'assassin'],
    archetypeReason: 'Lunar assassin dashing onto moonlit targets and pulling enemies into a cataclysmic burst explosion.'
  },
  {
    id: 'ekko',
    name: 'Ekko',
    roles: ['jungle', 'mid'],
    difficulty: 'hard',
    archetypes: ['assassin', 'skirmisher'],
    archetypeReason: 'Time-bending assassin using holographic shields, three-hit passive velocity, and chronological rewinds.'
  },
  {
    id: 'elise',
    name: 'Elise',
    roles: ['jungle'],
    difficulty: 'hard',
    archetypes: ['assassin', 'diver'],
    archetypeReason: 'Early-game spider queen executing tower dives with cocoon stuns, volatile spiderlings, and rappel escapes.'
  },
  {
    id: 'evelynn',
    name: 'Evelynn',
    roles: ['jungle'],
    difficulty: 'medium',
    archetypes: ['assassin'],
    archetypeReason: 'Demon of stealth stalking enemies in permanent camouflage and executing isolated carries with Last Caress.'
  },
  {
    id: 'fiddlesticks',
    name: 'Fiddlesticks',
    roles: ['jungle'],
    difficulty: 'medium',
    archetypes: ['battle-mage', 'vanguard'],
    archetypeReason: 'Ambush terror channeling Crowstorm from unseen terrain to fear and drain entire grouped teams.'
  },
  {
    id: 'graves',
    name: 'Graves',
    roles: ['jungle', 'top'],
    difficulty: 'medium',
    archetypes: ['marksman', 'skirmisher'],
    archetypeReason: 'Grit-stacking shotgun carry controlling jungle tempo through smoke screens, knockbacks, and high burst rounds.'
  },
  {
    id: 'hecarim',
    name: 'Hecarim',
    roles: ['jungle'],
    difficulty: 'medium',
    archetypes: ['diver'],
    archetypeReason: 'High-speed spectral centaur converting movement speed into devastating charges and terrifying teamfight stampedes.'
  },
  {
    id: 'ivern',
    name: 'Ivern',
    roles: ['jungle', 'support'],
    difficulty: 'medium',
    archetypes: ['enchanter', 'catcher'],
    archetypeReason: 'Pacifist tree protector freeing jungle camps without damage and shielding allies with Daisy\'s frontline presence.'
  },
  {
    id: 'jarvan-iv',
    name: 'Jarvan IV',
    roles: ['jungle'],
    difficulty: 'easy',
    archetypes: ['diver', 'vanguard'],
    archetypeReason: 'Reliable flag-and-drag ganker trapping flashless carries inside impassable Cataclysm terrain rings.'
  },
  {
    id: 'karthus',
    name: 'Karthus',
    roles: ['jungle', 'bot'],
    difficulty: 'medium',
    archetypes: ['battle-mage'],
    archetypeReason: 'Power-farming death mage dropping global Requiem strikes from beyond the grave to finish low-health foes.'
  },
  {
    id: 'kayn',
    name: 'Kayn',
    roles: ['jungle'],
    difficulty: 'medium',
    archetypes: ['assassin', 'skirmisher'],
    archetypeReason: 'Adaptive stalker slipping through walls to transform into either a lethal Shadow Assassin or a drain-tank Rhaast.'
  },
  {
    id: 'khazix',
    name: 'Kha\'Zix',
    roles: ['jungle'],
    difficulty: 'medium',
    archetypes: ['assassin'],
    archetypeReason: 'Evolutionary predator isolating targets in fog of war and chaining leap resets across team cleanup fights.'
  },
  {
    id: 'kindred',
    name: 'Kindred',
    roles: ['jungle'],
    difficulty: 'hard',
    archetypes: ['marksman'],
    archetypeReason: 'Ranged mark hunter claiming jungle camps to scale range and turning teamfights with Lamb\'s death-defying respite.'
  },
  {
    id: 'lee-sin',
    name: 'Lee Sin',
    roles: ['jungle'],
    difficulty: 'hard',
    archetypes: ['skirmisher', 'diver'],
    archetypeReason: 'High-tempo blind monk orchestrating early ganks with sonic waves, ward hops, and game-flipping InSec kicks.'
  },
  {
    id: 'lillia',
    name: 'Lillia',
    roles: ['jungle', 'top'],
    difficulty: 'medium',
    archetypes: ['battle-mage', 'skirmisher'],
    archetypeReason: 'Nimble deer stacking galloping speed while applying dream dust to lull multiple enemies into slumber.'
  },
  {
    id: 'master-yi',
    name: 'Master Yi',
    roles: ['jungle'],
    difficulty: 'easy',
    archetypes: ['skirmisher', 'assassin'],
    archetypeReason: 'Hyper-scaling melee swordsman dodging abilities via Alpha Strike and cutting through teams with Highlander resets.'
  },
  {
    id: 'nidalee',
    name: 'Nidalee',
    roles: ['jungle'],
    difficulty: 'hard',
    archetypes: ['assassin', 'diver'],
    archetypeReason: 'High-speed tempo hunter sniping long-range javelins and pouncing in cougar form for early jungle dominance.'
  },
  {
    id: 'nocturne',
    name: 'Nocturne',
    roles: ['jungle'],
    difficulty: 'easy',
    archetypes: ['assassin', 'diver'],
    archetypeReason: 'Paranoia initiator plunging Summoner\'s Rift into darkness to fly directly into vulnerable backline targets.'
  },
  {
    id: 'nunu-willump',
    name: 'Nunu & Willump',
    roles: ['jungle'],
    difficulty: 'easy',
    archetypes: ['vanguard'],
    archetypeReason: 'Snowball-rolling ganker securing Epic Monsters with unmatched smite-bite true damage and area slow zones.'
  },
  {
    id: 'rammus',
    name: 'Rammus',
    roles: ['jungle'],
    difficulty: 'easy',
    archetypes: ['vanguard'],
    archetypeReason: 'High-speed armored armadillo rolling into lanes, taunting marksmen, and deflecting physical attacks.'
  },
  {
    id: 'reksai',
    name: 'Rek\'Sai',
    roles: ['jungle'],
    difficulty: 'hard',
    archetypes: ['diver', 'assassin'],
    archetypeReason: 'Burrowed apex predator sensing unseen footsteps through tremors and digging tunnel networks for early ganks.'
  },
  {
    id: 'rengar',
    name: 'Rengar',
    roles: ['jungle', 'top'],
    difficulty: 'hard',
    archetypes: ['assassin', 'diver'],
    archetypeReason: 'Trophy hunter leaping from brush with ferocious savagery to assassinate targets in fractions of a second.'
  },
  {
    id: 'sejuani',
    name: 'Sejuani',
    roles: ['jungle', 'top'],
    difficulty: 'easy',
    archetypes: ['vanguard'],
    archetypeReason: 'Sturdy boar-riding vanguard locking down priority targets with frost stacks and long-range glacial bolas.'
  },
  {
    id: 'shaco',
    name: 'Shaco',
    roles: ['jungle', 'support'],
    difficulty: 'hard',
    archetypes: ['assassin'],
    archetypeReason: 'Deceptive jester driving opponents insane with stealth backstabs, jack-in-the-box traps, and explosive clones.'
  },
  {
    id: 'shyvana',
    name: 'Shyvana',
    roles: ['jungle'],
    difficulty: 'easy',
    archetypes: ['juggernaut', 'diver'],
    archetypeReason: 'Dragon fury warrior claiming elemental drakes to transform into a fiery flying beast with massive flame blasts.'
  },
  {
    id: 'skarner',
    name: 'Skarner',
    roles: ['jungle', 'top'],
    difficulty: 'medium',
    archetypes: ['vanguard'],
    archetypeReason: 'Primordial sovereign tunneling through terrain to impale multiple enemies and drag them into allied ambushes.'
  },
  {
    id: 'udyr',
    name: 'Udyr',
    roles: ['jungle', 'top'],
    difficulty: 'easy',
    archetypes: ['juggernaut'],
    archetypeReason: 'Stance-weaving shaman adapting between blazing phoenix area storms and ferocious single-target claw shred.'
  },
  {
    id: 'vi',
    name: 'Vi',
    roles: ['jungle'],
    difficulty: 'easy',
    archetypes: ['diver'],
    archetypeReason: 'Unstoppable enforcer punching through armor and slamming high-priority carries with Cease and Desist.'
  },
  {
    id: 'viego',
    name: 'Viego',
    roles: ['jungle'],
    difficulty: 'hard',
    archetypes: ['skirmisher', 'assassin'],
    archetypeReason: 'Ruined King possessing fallen champion souls in teamfights to reset abilities, heal, and chain execute sweeps.'
  },
  {
    id: 'xin-zhao',
    name: 'Xin Zhao',
    roles: ['jungle'],
    difficulty: 'easy',
    archetypes: ['diver'],
    archetypeReason: 'Relentless spear duelist dominating early levels and deflecting all ranged projectiles inside Crescent Guard.'
  },
  {
    id: 'zac',
    name: 'Zac',
    roles: ['jungle', 'top'],
    difficulty: 'medium',
    archetypes: ['vanguard'],
    archetypeReason: 'Elastic frontline blob slinging across screens from unexpected angles to bounce and clump up enemy squads.'
  },

  // --- MID LANE CHAMPIONS ---
  {
    id: 'ahri',
    name: 'Ahri',
    roles: ['mid'],
    difficulty: 'medium',
    archetypes: ['burst-mage', 'assassin'],
    archetypeReason: 'Nimble nine-tailed fox landing high-priority Charms and slipping through teamfights with triple Spirit Rush dashes.'
  },
  {
    id: 'akali',
    name: 'Akali',
    roles: ['mid', 'top'],
    difficulty: 'hard',
    archetypes: ['assassin'],
    archetypeReason: 'High-skill ninja weaving in and out of Twilight Shrouds with shuriken flips and lethal execution strikes.'
  },
  {
    id: 'akshan',
    name: 'Akshan',
    roles: ['mid', 'top'],
    difficulty: 'hard',
    archetypes: ['marksman', 'assassin'],
    archetypeReason: 'Rogue marksman swinging around terrain on grappling hooks, hunting scoundrels, and reviving fallen teammates.'
  },
  {
    id: 'anivia',
    name: 'Anivia',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['battle-mage', 'artillery-mage'],
    archetypeReason: 'Cryophoenix creating impassable ice walls and persistent glacial storms that choke entire teamfight pathways.'
  },
  {
    id: 'annie',
    name: 'Annie',
    roles: ['mid', 'support'],
    difficulty: 'easy',
    archetypes: ['burst-mage'],
    archetypeReason: 'Straightforward burst pyromancer dropping Tibbers onto grouped enemies with reliable point-and-click stun bursts.'
  },
  {
    id: 'aurelion-sol',
    name: 'Aurelion Sol',
    roles: ['mid'],
    difficulty: 'medium',
    archetypes: ['battle-mage'],
    archetypeReason: 'Star-forging dragon harvesting cosmic stardust to breathe continuous starfire and crash skies in late game.'
  },
  {
    id: 'azir',
    name: 'Azir',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['battle-mage', 'artillery-mage'],
    archetypeReason: 'Emperor of Shurima commanding summoned sand soldiers and executing game-winning Emperor\'s Divide shurima shuffles.'
  },
  {
    id: 'cassiopeia',
    name: 'Cassiopeia',
    roles: ['mid', 'top'],
    difficulty: 'hard',
    archetypes: ['battle-mage'],
    archetypeReason: 'Boots-free serpent machine-gunning twin fangs onto poisoned targets and turning charging foes to stone.'
  },
  {
    id: 'corki',
    name: 'Corki',
    roles: ['mid', 'bot'],
    difficulty: 'medium',
    archetypes: ['marksman', 'artillery-mage'],
    archetypeReason: 'Daring bombardier delivering long-range missile poke and high true-damage Gatling gun rounds.'
  },
  {
    id: 'fizz',
    name: 'Fizz',
    roles: ['mid'],
    difficulty: 'medium',
    archetypes: ['assassin'],
    archetypeReason: 'Slippery trickster hopping onto his playful trident to avoid all damage before feeding squishies to his colossal shark.'
  },
  {
    id: 'galio',
    name: 'Galio',
    roles: ['mid', 'support'],
    difficulty: 'medium',
    archetypes: ['vanguard', 'warden'],
    archetypeReason: 'Anti-magic stone colossus soaring halfway across the map to shield allies and taunt clustered enemies.'
  },
  {
    id: 'hwei',
    name: 'Hwei',
    roles: ['mid', 'support'],
    difficulty: 'hard',
    archetypes: ['artillery-mage', 'burst-mage'],
    archetypeReason: 'Visionary painter commanding ten distinct spell subjects to paint dynamic destruction, control, and utility.'
  },
  {
    id: 'kassadin',
    name: 'Kassadin',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['assassin'],
    archetypeReason: 'Anti-mage hyper-scaler waiting for level 16 to riftwalk continuously across backlines and wipe teams.'
  },
  {
    id: 'katarina',
    name: 'Katarina',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['assassin'],
    archetypeReason: 'Resets-driven dagger spinner jumping between blades with lightning Shunpo and continuous Death Lotus daggers.'
  },
  {
    id: 'leblanc',
    name: 'LeBlanc',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['assassin', 'burst-mage'],
    archetypeReason: 'Deceptive illusionist darting forward with Distortion, deleting a carry in a flash, and snapping back safely.'
  },
  {
    id: 'lissandra',
    name: 'Lissandra',
    roles: ['mid'],
    difficulty: 'medium',
    archetypes: ['burst-mage', 'vanguard'],
    archetypeReason: 'Ice witch clawing into enemy teams to freeze threats in place and spawn freezing thrall chain reactions.'
  },
  {
    id: 'lux',
    name: 'Lux',
    roles: ['mid', 'support'],
    difficulty: 'easy',
    archetypes: ['artillery-mage', 'burst-mage'],
    archetypeReason: 'Long-range light mage snaring enemies from safety and incinerating entire minion waves and carries with Final Spark.'
  },
  {
    id: 'malzahar',
    name: 'Malzahar',
    roles: ['mid'],
    difficulty: 'easy',
    archetypes: ['battle-mage'],
    archetypeReason: 'Void prophet locking mobile assassins down with point-and-click Nether Grasp suppression and voidling swarms.'
  },
  {
    id: 'naafiri',
    name: 'Naafiri',
    roles: ['mid'],
    difficulty: 'easy',
    archetypes: ['assassin'],
    archetypeReason: 'Pack hound assassin commanding loyal packmates to swarm, bleed, and execute vulnerable prey.'
  },
  {
    id: 'neeko',
    name: 'Neeko',
    roles: ['mid', 'support'],
    difficulty: 'medium',
    archetypes: ['burst-mage', 'catcher'],
    archetypeReason: 'Curious chameleon disguising as minions or wards to stage surprise Pop Blossom area knockups.'
  },
  {
    id: 'orianna',
    name: 'Orianna',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['battle-mage', 'burst-mage'],
    archetypeReason: 'Clockwork tactician repositioning her ball to shield allies, poke through lane, and drop game-defining Shockwaves.'
  },
  {
    id: 'qiyana',
    name: 'Qiyana',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['assassin'],
    archetypeReason: 'High-tempo elemental empress drawing grass stealth, ice roots, and wall-exploding shockwaves in river fights.'
  },
  {
    id: 'ryze',
    name: 'Ryze',
    roles: ['mid', 'top'],
    difficulty: 'hard',
    archetypes: ['battle-mage'],
    archetypeReason: 'Rune mage slinging machine-gun spell flux overloads and teleporting whole minion waves or teams with Realm Warp.'
  },
  {
    id: 'swain',
    name: 'Swain',
    roles: ['mid', 'support', 'bot'],
    difficulty: 'medium',
    archetypes: ['battle-mage', 'catcher'],
    archetypeReason: 'Noxian grand general pulling rooted targets, scouting with the Eye of the Empire, and draining armies in Demonic Ascension.'
  },
  {
    id: 'sylas',
    name: 'Sylas',
    roles: ['mid', 'top'],
    difficulty: 'hard',
    archetypes: ['skirmisher', 'diver'],
    archetypeReason: 'Rebellious mage hijacking enemy ultimates and whipping petricite chains to heal through desperate skirmishes.'
  },
  {
    id: 'syndra',
    name: 'Syndra',
    roles: ['mid'],
    difficulty: 'medium',
    archetypes: ['burst-mage'],
    archetypeReason: 'Sovereign of dark orbs scattering spheres across screens for long-range stuns and unleashing point-and-click Unleashed Power.'
  },
  {
    id: 'taliyah',
    name: 'Taliyah',
    roles: ['mid', 'jungle'],
    difficulty: 'hard',
    archetypes: ['battle-mage', 'catcher'],
    archetypeReason: 'Stone weaver surfing worked ground, laying anti-dash unraveled earth, and dividing Summoner\'s Rift with Weaver\'s Wall.'
  },
  {
    id: 'talon',
    name: 'Talon',
    roles: ['mid', 'jungle'],
    difficulty: 'medium',
    archetypes: ['assassin'],
    archetypeReason: 'Parkour assassin vaulting over Summoner\'s Rift walls to ambush squishy carries and vanish in shadow daggers.'
  },
  {
    id: 'twisted-fate',
    name: 'Twisted Fate',
    roles: ['mid'],
    difficulty: 'medium',
    archetypes: ['burst-mage', 'catcher'],
    archetypeReason: 'Card master controlling map tempo with gold card point-and-click stuns and semi-global Destiny teleports.'
  },
  {
    id: 'veigar',
    name: 'Veigar',
    roles: ['mid', 'bot'],
    difficulty: 'easy',
    archetypes: ['burst-mage'],
    archetypeReason: 'Tiny evil sorcerer stacking infinite ability power to cage entire teams and delete carries with Primordial Burst.'
  },
  {
    id: 'vex',
    name: 'Vex',
    roles: ['mid'],
    difficulty: 'medium',
    archetypes: ['burst-mage'],
    archetypeReason: 'Gloomy yordle punishing dashing champions with fear procs and resetting Shadow Surges into team backlines.'
  },
  {
    id: 'viktor',
    name: 'Viktor',
    roles: ['mid'],
    difficulty: 'medium',
    archetypes: ['battle-mage'],
    archetypeReason: 'Machine herald augmenting his abilities to fire sweeping death rays and disrupt teamfights with Chaos Storm.'
  },
  {
    id: 'vladimir',
    name: 'Vladimir',
    roles: ['mid', 'top'],
    difficulty: 'medium',
    archetypes: ['battle-mage'],
    archetypeReason: 'Hemomancer pooling into untargetable blood to dodge lethal attacks and bursting entire squads in late-game teamfights.'
  },
  {
    id: 'xerath',
    name: 'Xerath',
    roles: ['mid', 'support'],
    difficulty: 'medium',
    archetypes: ['artillery-mage'],
    archetypeReason: 'Ascended energy being shelling enemies from screens away with high-precision long-range skillshots and orbital barrages.'
  },
  {
    id: 'yasuo',
    name: 'Yasuo',
    roles: ['mid', 'top'],
    difficulty: 'hard',
    archetypes: ['skirmisher'],
    archetypeReason: 'Wind walker blocking enemy projectiles with Wind Wall and dashing through minions to ult off airborne targets.'
  },
  {
    id: 'yone',
    name: 'Yone',
    roles: ['mid', 'top'],
    difficulty: 'medium',
    archetypes: ['skirmisher', 'assassin'],
    archetypeReason: 'Masked hunter projecting his spirit form forward to weave twin blades and gather entire clumps of enemies with Fate Sealed.'
  },
  {
    id: 'zed',
    name: 'Zed',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['assassin'],
    archetypeReason: 'Shadow master swapping between shadow clones to outplay opponents and detonate squishy carries with Death Mark.'
  },
  {
    id: 'ziggs',
    name: 'Ziggs',
    roles: ['mid', 'bot'],
    difficulty: 'medium',
    archetypes: ['artillery-mage'],
    archetypeReason: 'Hexplosives expert bouncing bombs from extreme range and executing low-health turrets with Satchel Charge.'
  },
  {
    id: 'zoe',
    name: 'Zoe',
    roles: ['mid'],
    difficulty: 'hard',
    archetypes: ['burst-mage', 'catcher'],
    archetypeReason: 'Cosmic trickster landing sleepy trouble bubbles through walls and jumping through portals to deliver cross-screen paddle stars.'
  },

  // --- BOT LANE (MARKSMEN / ADC) CHAMPIONS ---
  {
    id: 'aphelios',
    name: 'Aphelios',
    roles: ['bot'],
    difficulty: 'hard',
    archetypes: ['marksman'],
    archetypeReason: 'Weapon of the faithful cycling five lunari weapons with high tactical depth, sniper poke, and massive teamfight crescendos.'
  },
  {
    id: 'ashe',
    name: 'Ashe',
    roles: ['bot', 'support'],
    difficulty: 'easy',
    archetypes: ['marksman', 'catcher'],
    archetypeReason: 'Frost archer providing continuous kiting slows, hawkshot map vision, and cross-map Enchanted Crystal Arrow initiates.'
  },
  {
    id: 'caitlyn',
    name: 'Caitlyn',
    roles: ['bot'],
    difficulty: 'easy',
    archetypes: ['marksman'],
    archetypeReason: 'Sheriff of Piltover dominating lane phases with superior base attack range, snap traps, and headshot snipes.'
  },
  {
    id: 'draven',
    name: 'Draven',
    roles: ['bot'],
    difficulty: 'hard',
    archetypes: ['marksman'],
    archetypeReason: 'High-adrenaline juggler catching spinning axes to stack adoration and snowball games with huge early cash-ins.'
  },
  {
    id: 'ezreal',
    name: 'Ezreal',
    roles: ['bot', 'mid'],
    difficulty: 'medium',
    archetypes: ['marksman', 'artillery-mage'],
    archetypeReason: 'Prodigal explorer firing continuous mystic shots and repositioning instantly with Arcane Shift to stay safe.'
  },
  {
    id: 'jhin',
    name: 'Jhin',
    roles: ['bot'],
    difficulty: 'medium',
    archetypes: ['marksman', 'catcher'],
    archetypeReason: 'Virtuoso sniper crafting four-shot masterpieces with root traps, long-range curtains calls, and massive execution hits.'
  },
  {
    id: 'jinx',
    name: 'Jinx',
    roles: ['bot'],
    difficulty: 'medium',
    archetypes: ['marksman'],
    archetypeReason: 'Hyper-scaling loose cannon switching to long-range rockets and speeding across teamfights via Get Excited resets.'
  },
  {
    id: 'kaisa',
    name: 'Kai\'Sa',
    roles: ['bot'],
    difficulty: 'medium',
    archetypes: ['marksman', 'assassin'],
    archetypeReason: 'Daughter of the void diving into backlines with Killer Instinct shields and evolving her weapons for high mixed DPS.'
  },
  {
    id: 'kalista',
    name: 'Kalista',
    roles: ['bot'],
    difficulty: 'hard',
    archetypes: ['marksman'],
    archetypeReason: 'Spear of vengeance hopping with every auto-attack, stacking rend spears, and hurling her oathsworn ally into battle.'
  },
  {
    id: 'kogmaw',
    name: 'Kog\'Maw',
    roles: ['bot'],
    difficulty: 'medium',
    archetypes: ['marksman', 'artillery-mage'],
    archetypeReason: 'Mouth of the abyss melting the beefiest tanks from extreme range with percentage health bio-arcane barrage spit.'
  },
  {
    id: 'lucian',
    name: 'Lucian',
    roles: ['bot', 'mid'],
    difficulty: 'medium',
    archetypes: ['marksman'],
    archetypeReason: 'Relentless gunslinger weaving double-shot passive strikes with quick dashes and unleashing the Culling barrage.'
  },
  {
    id: 'miss-fortune',
    name: 'Miss Fortune',
    roles: ['bot'],
    difficulty: 'easy',
    archetypes: ['marksman'],
    archetypeReason: 'Bounty hunter dominating early lane trades with Double Up bounces and shredding grouped teams with Bullet Time.'
  },
  {
    id: 'nilah',
    name: 'Nilah',
    roles: ['bot'],
    difficulty: 'medium',
    archetypes: ['skirmisher', 'marksman'],
    archetypeReason: 'Joyful melee water whip duelist sharing bonus experience and pulling teamfights together with ocean whirlpools.'
  },
  {
    id: 'samira',
    name: 'Samira',
    roles: ['bot'],
    difficulty: 'hard',
    archetypes: ['marksman', 'assassin'],
    archetypeReason: 'Daredevil stylish carry building up to S-rank combos to spin through enemy teams with unstoppable Inferno Triggers.'
  },
  {
    id: 'sivir',
    name: 'Sivir',
    roles: ['bot'],
    difficulty: 'easy',
    archetypes: ['marksman'],
    archetypeReason: 'Battle mistress waveclearing with ricochet boomerangs, blocking spells, and speeding up her entire squad with On The Hunt.'
  },
  {
    id: 'smolder',
    name: 'Smolder',
    roles: ['bot', 'mid'],
    difficulty: 'easy',
    archetypes: ['marksman'],
    archetypeReason: 'Young dragon stacking dragon practice to evolve his flame breath into an execute-heavy late-game teamfight menace.'
  },
  {
    id: 'tristana',
    name: 'Tristana',
    roles: ['bot', 'mid'],
    difficulty: 'easy',
    archetypes: ['marksman', 'assassin'],
    archetypeReason: 'Rocket jumper bursting towers down with explosive charges and resetting rocket jumps on kills and fully stacked bombs.'
  },
  {
    id: 'twitch',
    name: 'Twitch',
    roles: ['bot'],
    difficulty: 'medium',
    archetypes: ['marksman', 'assassin'],
    archetypeReason: 'Stealth rat sneaking behind enemy lines to open up with Spray and Pray piercing poison bolts from unexpected angles.'
  },
  {
    id: 'varus',
    name: 'Varus',
    roles: ['bot', 'mid'],
    difficulty: 'medium',
    archetypes: ['marksman', 'artillery-mage'],
    archetypeReason: 'Versatile archer capable of long-range piercing arrow snipes or on-hit blight shredding alongside Chain of Corruption.'
  },
  {
    id: 'vayne',
    name: 'Vayne',
    roles: ['bot', 'top'],
    difficulty: 'hard',
    archetypes: ['marksman', 'skirmisher'],
    archetypeReason: 'Elite night hunter tumbling in stealth, condemning foes against terrain, and shredding armor with silver bolts true damage.'
  },
  {
    id: 'xayah',
    name: 'Xayah',
    roles: ['bot'],
    difficulty: 'medium',
    archetypes: ['marksman'],
    archetypeReason: 'Rebel marksman controlling ground with scattered feathers, dodging lethal threats via Featherstorm, and pulling blades back.'
  },

  // --- SUPPORT CHAMPIONS ---
  {
    id: 'alistar',
    name: 'Alistar',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['vanguard', 'warden'],
    archetypeReason: 'Mighty minotaur smashing into battle with headbutt-pulverize initiates and shrugging off damage with Unbreakable Will.'
  },
  {
    id: 'bard',
    name: 'Bard',
    roles: ['support'],
    difficulty: 'hard',
    archetypes: ['catcher', 'enchanter'],
    archetypeReason: 'Cosmic roamer collecting chimes, tunneling through terrain, and freezing objectives or teamfights with Tempered Fate.'
  },
  {
    id: 'blitzcrank',
    name: 'Blitzcrank',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['catcher'],
    archetypeReason: 'Great steam golem dictating lane terror with game-winning rocket grabs that drag priority targets directly into your team.'
  },
  {
    id: 'brand',
    name: 'Brand',
    roles: ['support', 'mid', 'jungle'],
    difficulty: 'easy',
    archetypes: ['burst-mage'],
    archetypeReason: 'Burning vengeance spreading explosive conflagration passives and bouncing Pyroclasm fireballs across clumped teams.'
  },
  {
    id: 'braum',
    name: 'Braum',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['warden'],
    archetypeReason: 'Warm-hearted guardian raising his unbreakable shield to intercept incoming projectiles and stunning with concussive blows.'
  },
  {
    id: 'janna',
    name: 'Janna',
    roles: ['support'],
    difficulty: 'medium',
    archetypes: ['enchanter'],
    archetypeReason: 'Wind spirit disengaging hostile dives with howling whirlwinds, shielding carries, and pushing threats away with Monsoon.'
  },
  {
    id: 'karma',
    name: 'Karma',
    roles: ['support', 'mid'],
    difficulty: 'easy',
    archetypes: ['enchanter', 'burst-mage'],
    archetypeReason: 'Enlightened leader bullying early lane with Soulflare blasts and shielding her entire team with Mantra Defiance.'
  },
  {
    id: 'leona',
    name: 'Leona',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['vanguard'],
    archetypeReason: 'Radiant dawn initiator locking down enemy carries with zenith blades, shield bashes, and solar flare stuns.'
  },
  {
    id: 'lulu',
    name: 'Lulu',
    roles: ['support'],
    difficulty: 'medium',
    archetypes: ['enchanter'],
    archetypeReason: 'Fae sorceress turning enemy divers into harmless critters and granting hyper-carries massive shields and Wild Growth.'
  },
  {
    id: 'milio',
    name: 'Milio',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['enchanter'],
    archetypeReason: 'Gentle flame child extending allied attack range, kicking comforting fire balls, and cleansing teamwide crowd control.'
  },
  {
    id: 'morgana',
    name: 'Morgana',
    roles: ['support', 'mid'],
    difficulty: 'easy',
    archetypes: ['catcher', 'warden'],
    archetypeReason: 'Fallen angel landing long-duration dark bindings and granting allies complete immunity to crowd control via Black Shield.'
  },
  {
    id: 'nami',
    name: 'Nami',
    roles: ['support'],
    difficulty: 'medium',
    archetypes: ['enchanter', 'catcher'],
    archetypeReason: 'Tidecaller landing suspension bubbles, bouncing healing waters, and sending colossal tidal waves across lanes.'
  },
  {
    id: 'nautilus',
    name: 'Nautilus',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['vanguard', 'catcher'],
    archetypeReason: 'Titan of the depths locking down targets with dredge lines, root-on-hit passive attacks, and point-and-click depth charges.'
  },
  {
    id: 'pyke',
    name: 'Pyke',
    roles: ['support', 'mid'],
    difficulty: 'hard',
    archetypes: ['assassin', 'catcher'],
    archetypeReason: 'Bloodharbor ripper hooking enemies from camouflage and executing low-health targets to share kill gold with his team.'
  },
  {
    id: 'rakan',
    name: 'Rakan',
    roles: ['support'],
    difficulty: 'hard',
    archetypes: ['vanguard', 'enchanter'],
    archetypeReason: 'Charming battle dancer dashing into teams at high velocity with Grand Entrance knockups and The Quickness charms.'
  },
  {
    id: 'rell',
    name: 'Rell',
    roles: ['support', 'jungle'],
    difficulty: 'medium',
    archetypes: ['vanguard'],
    archetypeReason: 'Iron maiden crashing down in heavy armor to magnetize, stun, and pull multiple grouped enemies together.'
  },
  {
    id: 'renata-glasc',
    name: 'Renata Glasc',
    roles: ['support'],
    difficulty: 'medium',
    archetypes: ['enchanter', 'catcher'],
    archetypeReason: 'Zaunite chem-baroness turning enemy teams against each other in berserk frenzies and granting allies bailout revives.'
  },
  {
    id: 'senna',
    name: 'Senna',
    roles: ['support', 'bot'],
    difficulty: 'medium',
    archetypes: ['marksman', 'enchanter'],
    archetypeReason: 'Relic cannon sniper collecting souls for infinite range and critical strike scaling while healing allies from afar.'
  },
  {
    id: 'seraphine',
    name: 'Seraphine',
    roles: ['support', 'mid', 'bot'],
    difficulty: 'easy',
    archetypes: ['enchanter', 'burst-mage'],
    archetypeReason: 'Pop idol echoing spells to heal, shield, and extend Encore charms indefinitely across grouped enemies.'
  },
  {
    id: 'sona',
    name: 'Sona',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['enchanter'],
    archetypeReason: 'Maven of the strings playing continuous power chords for team speed, shields, and five-man Crescendo dances.'
  },
  {
    id: 'soraka',
    name: 'Soraka',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['enchanter'],
    archetypeReason: 'Starchild sustaining teammates through intense sieges with constant health infusions and global Wish heals.'
  },
  {
    id: 'taric',
    name: 'Taric',
    roles: ['support'],
    difficulty: 'medium',
    archetypes: ['warden', 'enchanter'],
    archetypeReason: 'Shield of Valoran linking with a partner to mirror stuns, heal in melee combat, and grant teamwide invulnerability.'
  },
  {
    id: 'thresh',
    name: 'Thresh',
    roles: ['support'],
    difficulty: 'hard',
    archetypes: ['catcher', 'warden'],
    archetypeReason: 'Chain warden dictating teamfights with death sentences, flays, and the iconic dark passage lantern escape.'
  },
  {
    id: 'velkoz',
    name: 'Vel\'Koz',
    roles: ['support', 'mid'],
    difficulty: 'medium',
    archetypes: ['artillery-mage'],
    archetypeReason: 'Void geometer calculating geometric plasma fissures and melting enemies with a continuous true-damage disintegration ray.'
  },
  {
    id: 'yuumi',
    name: 'Yuumi',
    roles: ['support'],
    difficulty: 'easy',
    archetypes: ['enchanter'],
    archetypeReason: 'Magical cat attaching directly to an allied carry to provide untargetable shields, heals, and speeding buffs.'
  },
  {
    id: 'zilean',
    name: 'Zilean',
    roles: ['support', 'mid'],
    difficulty: 'medium',
    archetypes: ['enchanter', 'burst-mage'],
    archetypeReason: 'Time keeper speeding allies or crippling enemies with 99% slows, dropping time bombs, and reviving fallen teammates.'
  },
  {
    id: 'zyra',
    name: 'Zyra',
    roles: ['support', 'mid'],
    difficulty: 'easy',
    archetypes: ['catcher', 'burst-mage'],
    archetypeReason: 'Rise of the thorns trapping foes in root vines and sprouting deadly spitfire plants across team choke points.'
  },
  {
    id: 'ambessa',
    name: 'Ambessa',
    roles: ['top', 'jungle'],
    difficulty: 'hard',
    archetypes: ['diver', 'skirmisher'],
    archetypeReason: 'Relentless Noxian warrior who dashes on every ability cast, balancing energy and high mobility to dive and dismantle priority targets.'
  },
  {
    id: 'aurora',
    name: 'Aurora',
    roles: ['mid', 'top'],
    difficulty: 'medium',
    archetypes: ['battle-mage', 'assassin'],
    archetypeReason: 'Vastayan spirit-witch who hops between realms to reposition evasively, trap enemies in spirit arenas, and unleash sustained magic bursts.'
  },
  {
    id: 'gragas',
    name: 'Gragas',
    roles: ['top', 'jungle', 'mid'],
    difficulty: 'medium',
    archetypes: ['vanguard', 'burst-mage'],
    archetypeReason: 'Versatile brawler who disrupts teamfights with explosive cask displacement, sustain, and high-impact area-of-effect crowd control.'
  },
  {
    id: 'heimerdinger',
    name: 'Heimerdinger',
    roles: ['mid', 'top', 'support'],
    difficulty: 'medium',
    archetypes: ['battle-mage', 'artillery-mage'],
    archetypeReason: 'Yordle inventor who controls territory through strategic turret placement, long-range micro-rockets, and upgraded utility inventions.'
  },
  {
    id: 'maokai',
    name: 'Maokai',
    roles: ['support', 'top', 'jungle'],
    difficulty: 'easy',
    archetypes: ['vanguard', 'warden'],
    archetypeReason: 'Enduring treant tank providing massive teamfight initiation with creeping root waves, point-and-click lockdown, and passive healing.'
  },
  {
    id: 'mel',
    name: 'Mel',
    roles: ['mid', 'support'],
    difficulty: 'medium',
    archetypes: ['battle-mage', 'enchanter'],
    archetypeReason: 'Strategic Noxian councilor harnessing golden radiant magic to empower allies, protect zones, and punish overextended foes with tactical control.'
  },
  {
    id: 'tryndamere',
    name: 'Tryndamere',
    roles: ['top'],
    difficulty: 'easy',
    archetypes: ['skirmisher'],
    archetypeReason: 'Furious barbarian duelist fueled by critical strike fury and temporary undying rage to relentlessly split-push and dive turrets.'
  },
  {
    id: 'yunara',
    name: 'Yunara',
    roles: ['bot', 'mid'],
    difficulty: 'hard',
    archetypes: ['marksman', 'assassin'],
    archetypeReason: 'Swift Ionian marksman combining fluid positioning with lethal kinetic burst to outmaneuver threats and execute targets from the shadows.'
  },
  {
    id: 'zaahen',
    name: 'Zaahen',
    roles: ['jungle', 'top'],
    difficulty: 'hard',
    archetypes: ['diver', 'juggernaut'],
    archetypeReason: 'Shuriman sand-forged bruiser who commands crushing gravitational leaps to isolate backlines and survive prolonged frontline combat.'
  },
  {
    id: 'zeri',
    name: 'Zeri',
    roles: ['bot'],
    difficulty: 'hard',
    archetypes: ['marksman'],
    archetypeReason: 'High-octane Zaunite marksman firing skillshot basic attacks, vaulting over terrain, and ramping explosive electric movement speed.'
  },
  {
    id: 'locke',
    name: 'Locke',
    roles: ['mid', 'bot'],
    difficulty: 'medium',
    archetypes: ['burst-mage', 'artillery-mage'],
    archetypeReason: 'Piltover hextech gunslinger deploying long-range prismatic munitions to snipe targets and control sightlines with technical precision.'
  }
];

// ==========================================
// QUIZ QUESTIONS & ARCHETYPE WEIGHTING LOGIC
// ==========================================

export interface LolQuizQuestion {
  id: string;
  question: string;
  subtitle: string;
  options: {
    label: string;
    description: string;
    archetypeWeights: Partial<Record<LolPlaystyleArchetype, number>>;
    difficultyPreference?: LolChampionDifficulty;
    preferredRole?: LolChampionRole;
  }[];
}

export const LOL_QUIZ_QUESTIONS: readonly LolQuizQuestion[] = [
  {
    id: 'lane_preference',
    question: 'Which position or map territory calls to you most?',
    subtitle: 'This defines your home territory on Summoner’s Rift.',
    options: [
      {
        label: 'Mid Lane',
        description: 'Center of the action: solo duels, roaming flexibility, and high-impact burst.',
        archetypeWeights: { 'assassin': 3, 'burst-mage': 3, 'battle-mage': 2 },
        preferredRole: 'mid'
      },
      {
        label: 'Top Lane',
        description: 'The island: 1v1 brawling, grit, split-pushing, and frontline presence.',
        archetypeWeights: { 'juggernaut': 3, 'skirmisher': 3, 'vanguard': 2 },
        preferredRole: 'top'
      },
      {
        label: 'Jungle',
        description: 'The tactician: map tempo, neutral objective control, and ambushing lanes.',
        archetypeWeights: { 'diver': 3, 'assassin': 2, 'vanguard': 2 },
        preferredRole: 'jungle'
      },
      {
        label: 'Bot Lane (ADC / Marksman)',
        description: 'The ranged carry: precision positioning, continuous DPS, and late-game scaling.',
        archetypeWeights: { 'marksman': 4 },
        preferredRole: 'bot'
      },
      {
        label: 'Support',
        description: 'The playmaker: vision mastery, clutch peel, shields, or devastating engage.',
        archetypeWeights: { 'enchanter': 3, 'warden': 3, 'catcher': 3, 'vanguard': 2 },
        preferredRole: 'support'
      },
      {
        label: 'Flexible / Any Lane',
        description: 'I care more about how my champion fights than which specific lane I spawn in.',
        archetypeWeights: { 'skirmisher': 2, 'diver': 2, 'assassin': 2 }
      }
    ]
  },
  {
    id: 'combat_tempo',
    question: 'What is your natural combat temperament?',
    subtitle: 'How you choose to initiate and respond to conflict.',
    options: [
      {
        label: 'High Aggression & Bloodthirsty',
        description: 'I want to hunt early kills, force continuous trades, and press every lead.',
        archetypeWeights: { 'assassin': 4, 'skirmisher': 4, 'diver': 3 }
      },
      {
        label: 'Calculated & Opportunistic',
        description: 'I bait enemy cooldowns, wait for the positioning mistake, and punish hard.',
        archetypeWeights: { 'burst-mage': 3, 'catcher': 3, 'skirmisher': 2 }
      },
      {
        label: 'Patient & Late-Game Scaling',
        description: 'I prefer safe farming, dodging coin-flip skirmishes, and scaling into a monster.',
        archetypeWeights: { 'marksman': 4, 'battle-mage': 3, 'artillery-mage': 2 }
      },
      {
        label: 'Protective & Team-First',
        description: 'I watch over my allies, absorb hits, peel threats, and enable my teammates to shine.',
        archetypeWeights: { 'warden': 4, 'enchanter': 4, 'vanguard': 2 }
      }
    ]
  },
  {
    id: 'mechanical_complexity',
    question: 'How much mechanical execution do you enjoy?',
    subtitle: 'Balancing micro APM execution versus macro game focus.',
    options: [
      {
        label: 'High APM & Flashy Combos',
        description: 'I love animation cancels, dash resets, skillshots, and outplaying multiple opponents.',
        archetypeWeights: { 'assassin': 4, 'skirmisher': 4 },
        difficultyPreference: 'hard'
      },
      {
        label: 'Moderate Execution & Spacing',
        description: 'Solid skillshots and positioning combos without needing lightning-fast finger gymnastics.',
        archetypeWeights: { 'burst-mage': 2, 'diver': 2, 'marksman': 2 },
        difficultyPreference: 'medium'
      },
      {
        label: 'Straightforward & Reliable',
        description: 'Clear, direct abilities so I can direct 100% of my brainpower toward map strategy.',
        archetypeWeights: { 'juggernaut': 3, 'vanguard': 3, 'enchanter': 2 },
        difficultyPreference: 'easy'
      }
    ]
  },
  {
    id: 'power_curve',
    question: 'At which stage of the match do you want to feel unstoppable?',
    subtitle: 'Every champion’s power spike peaks at a different minute mark.',
    options: [
      {
        label: 'Early Game Snowball (Minutes 1–15)',
        description: 'Dominate lane from level 1–6, terrorize opponents early, and close games fast.',
        archetypeWeights: { 'assassin': 4, 'skirmisher': 3, 'diver': 3 }
      },
      {
        label: 'Mid Game Skirmishing (Minutes 15–25)',
        description: 'Shine during 2-item spikes around Dragon and Rift Herald skirmishes.',
        archetypeWeights: { 'diver': 3, 'burst-mage': 3, 'catcher': 2, 'juggernaut': 2 }
      },
      {
        label: 'Late Game Raid Boss (Minutes 25+)',
        description: 'Carry 5v5 teamfights at 4+ items and shred everything in sight.',
        archetypeWeights: { 'marksman': 4, 'battle-mage': 4, 'juggernaut': 2 }
      }
    ]
  },
  {
    id: 'damage_profile',
    question: 'How do you want your damage to feel to the enemy?',
    subtitle: 'From instantaneous deletes to endless attrition.',
    options: [
      {
        label: 'Instant 100-to-0 Lethal Burst',
        description: 'Before they can press Flash or Barrier, their health bar vanishes.',
        archetypeWeights: { 'assassin': 4, 'burst-mage': 4 }
      },
      {
        label: 'Relentless Sustained DPS',
        description: 'Continuous streams of physical or magical damage that melt frontline and backline.',
        archetypeWeights: { 'marksman': 4, 'battle-mage': 3, 'skirmisher': 3 }
      },
      {
        label: 'Heavy Melee Slugger / Bruiser',
        description: 'Trading heavy punches, soaking enemy hits, and never backing down.',
        archetypeWeights: { 'juggernaut': 4, 'diver': 3 }
      },
      {
        label: 'Crowd Control & Disruption Over Raw Damage',
        description: 'Chain stuns, knockups, and utility that guarantee kills for my team.',
        archetypeWeights: { 'vanguard': 4, 'warden': 3, 'catcher': 3, 'enchanter': 2 }
      }
    ]
  },
  {
    id: 'macro_focus',
    question: 'What is your preferred mid-to-late game macro role?',
    subtitle: 'Where you create game-winning map pressure.',
    options: [
      {
        label: 'Isolated Side-Lane Split-Pushing',
        description: 'Demolishing turrets on the side and winning 1v1 or 1v2 duels when enemies answer.',
        archetypeWeights: { 'skirmisher': 4, 'juggernaut': 3, 'assassin': 2 }
      },
      {
        label: '5v5 Front-to-Back Teamfighting',
        description: 'Clashing at Baron or Dragon pit in coordinated five-man teamfights.',
        archetypeWeights: { 'vanguard': 3, 'marksman': 3, 'battle-mage': 3, 'enchanter': 3 }
      },
      {
        label: 'Flanking & Backline Assassination',
        description: 'Waiting in the fog of war to pounce directly onto their unsuspecting carry.',
        archetypeWeights: { 'assassin': 4, 'diver': 3 }
      },
      {
        label: 'Vision Dominance & Pick Creation',
        description: 'Sweeping enemy vision and landing hooks or CC from unwarded brush.',
        archetypeWeights: { 'catcher': 4, 'burst-mage': 2, 'warden': 2 }
      }
    ]
  },
  {
    id: 'team_responsibility',
    question: 'What responsibility feels best when the match is on the line?',
    subtitle: 'How you want to carry your squad to victory.',
    options: [
      {
        label: 'The Primary Damage Dealer / Solo Carry',
        description: 'Put the match on my shoulders; if I play well, we win.',
        archetypeWeights: { 'marksman': 3, 'skirmisher': 3, 'assassin': 3, 'battle-mage': 2 }
      },
      {
        label: 'The Fearless Initiator',
        description: 'I pull the trigger on fights, absorb attention, and start the game-winning clash.',
        archetypeWeights: { 'vanguard': 4, 'diver': 3 }
      },
      {
        label: 'The Lifesaver & Enabler',
        description: 'I clutch out teamfights by keeping my carry alive and denying enemy plays.',
        archetypeWeights: { 'enchanter': 4, 'warden': 4 }
      },
      {
        label: 'The Tactical Executioner',
        description: 'I track enemy cooldowns, isolate their strongest player, and neutralize them.',
        archetypeWeights: { 'assassin': 4, 'burst-mage': 3, 'catcher': 2 }
      }
    ]
  },
  {
    id: 'clutch_fantasy',
    question: 'Which clutch highlight clip would you rather show your friends?',
    subtitle: 'The dream play that makes you queue up again.',
    options: [
      {
        label: 'A 1v3 mechanical outplay dodging everything',
        description: 'Zipping between enemies with millimeter spacing and high APM.',
        archetypeWeights: { 'skirmisher': 4, 'assassin': 4 }
      },
      {
        label: 'A five-man teamfight knockout initiation',
        description: 'Landing the game-defining ultimate that sets up an instant ace.',
        archetypeWeights: { 'vanguard': 4, 'burst-mage': 3, 'battle-mage': 2 }
      },
      {
        label: 'Flawlessly kiting a bruiser team with pure attack speed',
        description: 'Pixel-perfect orb-walking and melting an entire charging frontline.',
        archetypeWeights: { 'marksman': 4, 'battle-mage': 3 }
      },
      {
        label: 'A clutch shield or peel denying an enemy assassin',
        description: 'Turning an enemy\'s all-in into their own funeral while your teammate survives.',
        archetypeWeights: { 'enchanter': 4, 'warden': 4 }
      }
    ]
  }
];

export interface LolQuizResult {
  topArchetypes: { archetype: LolPlaystyleArchetype; score: number; label: string }[];
  primaryArchetype: LolPlaystyleArchetype;
  recommendedChampions: LolChampionItem[];
  preferredRole: LolChampionRole | 'any';
}

const ARCHETYPE_LABELS: Record<LolPlaystyleArchetype, string> = {
  'assassin': 'Lethal Burst Assassin',
  'skirmisher': 'High-APM Duelist & Skirmisher',
  'diver': 'Aggressive Backline Diver',
  'juggernaut': 'Unyielding Melee Juggernaut',
  'vanguard': 'Hard-Engage Vanguard Tank',
  'warden': 'Defensive Warden & Protector',
  'burst-mage': 'High-Impact Burst Mage',
  'battle-mage': 'Sustained Teamfight Battlemage',
  'artillery-mage': 'Long-Range Artillery Mage',
  'marksman': 'Sustained Ranged Marksman',
  'enchanter': 'Protective Utility Enchanter',
  'catcher': 'Vision & Pick Catcher'
};

/**
 * Evaluates quiz answers and scores playstyle archetypes.
 * Returns the top 3 recommended champions with archetype reasons.
 * Strictly no stats or tier claims.
 */
export function scoreLolQuiz(answers: Record<string, number>): LolQuizResult {
  const scores: Record<LolPlaystyleArchetype, number> = {
    'assassin': 0,
    'skirmisher': 0,
    'diver': 0,
    'juggernaut': 0,
    'vanguard': 0,
    'warden': 0,
    'burst-mage': 0,
    'battle-mage': 0,
    'artillery-mage': 0,
    'marksman': 0,
    'enchanter': 0,
    'catcher': 0
  };

  let chosenRole: LolChampionRole | 'any' = 'any';
  let difficultyPref: LolChampionDifficulty | null = null;

  for (const question of LOL_QUIZ_QUESTIONS) {
    const selectedIndex = answers[question.id];
    if (selectedIndex === undefined || selectedIndex < 0 || selectedIndex >= question.options.length) {
      continue;
    }
    const option = question.options[selectedIndex];

    if (option.preferredRole) {
      chosenRole = option.preferredRole;
    }
    if (option.difficultyPreference) {
      difficultyPref = option.difficultyPreference;
    }

    for (const [archetype, weight] of Object.entries(option.archetypeWeights)) {
      if (weight && archetype in scores) {
        scores[archetype as LolPlaystyleArchetype] += weight;
      }
    }
  }

  // Sort archetypes by score descending
  const sortedArchetypes = (Object.keys(scores) as LolPlaystyleArchetype[])
    .map((archetype) => ({
      archetype,
      score: scores[archetype],
      label: ARCHETYPE_LABELS[archetype]
    }))
    .sort((a, b) => b.score - a.score);

  const primaryArchetype = sortedArchetypes[0]?.archetype || 'skirmisher';
  const topTwoArchetypes = sortedArchetypes.slice(0, 2).map((a) => a.archetype);

  // Score each champion from the shared roster against user preferences
  const scoredChampions = LOL_CHAMPIONS.map((champ) => {
    let matchScore = 0;

    // Archetype alignment
    for (const arch of champ.archetypes) {
      if (arch === primaryArchetype) matchScore += 10;
      else if (topTwoArchetypes.includes(arch)) matchScore += 5;
      else matchScore += (scores[arch] || 0) * 0.5;
    }

    // Role alignment
    if (chosenRole !== 'any') {
      if (champ.roles.includes(chosenRole)) {
        matchScore += 12;
      } else {
        matchScore -= 15; // penalty if doesn't match chosen lane
      }
    }

    // Difficulty alignment
    if (difficultyPref && champ.difficulty === difficultyPref) {
      matchScore += 4;
    }

    return { champ, matchScore };
  });

  // Filter to matching role if specific role chosen and matches exist
  let eligible = scoredChampions;
  if (chosenRole !== 'any') {
    const roleMatches = scoredChampions.filter((item) => item.champ.roles.includes(chosenRole as LolChampionRole));
    if (roleMatches.length >= 3) {
      eligible = roleMatches;
    }
  }

  // Sort descending by match score and pick top 3 distinct champions
  eligible.sort((a, b) => b.matchScore - a.matchScore);
  const recommendedChampions = eligible.slice(0, 3).map((item) => item.champ);

  return {
    topArchetypes: sortedArchetypes.slice(0, 3),
    primaryArchetype,
    recommendedChampions,
    preferredRole: chosenRole
  };
}

// ==========================================
// SUMMONER NAME GENERATOR DATA & LOGIC
// ==========================================

export type LolNameStyle = 'dark' | 'funny' | 'one-word' | 'pro-style' | 'cute' | 'mythic';

export const LOL_NAME_STYLES: { id: LolNameStyle; label: string; description: string }[] = [
  { id: 'dark', label: 'Dark & Edgy', description: 'Shadows, void, grim reapers, and lethal night blades.' },
  { id: 'funny', label: 'Funny & Banter', description: 'Minion misses, missed smites, tilt-proof memes, and rift comedy.' },
  { id: 'one-word', label: 'One-Word Clean', description: 'Sleek, minimalist, high-impact single vocabulary words.' },
  { id: 'pro-style', label: 'Pro & Esports', description: 'Clean modern handles reminiscent of competitive circuit tags.' },
  { id: 'cute', label: 'Cute & Whimsical', description: 'Poros, boba, starlight, soft pastries, and wholesome charm.' },
  { id: 'mythic', label: 'Mythic & Celestial', description: 'Cosmic astral sovereigns, ancient runes, and divine titans.' }
];

export const LOL_NAME_WORDS: Record<LolNameStyle, { prefixes: string[]; roots: string[]; suffixes: string[] }> = {
  dark: {
    prefixes: ['Void', 'Shadow', 'Dread', 'Grim', 'Abyss', 'Night', 'Hex', 'Gloom', 'Cursed', 'Omen', 'Bleak', 'Spectral'],
    roots: ['Blade', 'Reaper', 'Wraith', 'Phantom', 'Venom', 'Eclipse', 'Scythe', 'Vengeance', 'Fang', 'Shroud', 'Crypt', 'Raven'],
    suffixes: ['Walker', 'Hunter', 'Fiend', 'Soul', 'Bane', 'Edge', 'Claw', 'Zero', 'Grave', 'Slayer']
  },
  funny: {
    prefixes: ['Lagging', 'Buff', 'Pro', 'Tactical', 'Iron', 'Bronze', 'Sneaky', 'Only', 'NoFlash', 'Captain', 'Dr', 'Accidental'],
    roots: ['Minion', 'Cannon', 'Smite', 'Poro', 'Tilt', 'Feed', 'Ward', 'Bush', 'Baron', 'Respawn', 'Turret', 'Potion'],
    suffixes: ['Diff', 'Misser', 'Snatcher', 'Pls', 'V2', 'Main', 'Enjoyer', 'Abuser', 'Gaming', 'GamingHub']
  },
  'one-word': {
    prefixes: [],
    roots: [
      'Solitude', 'Vesper', 'Cipher', 'Zenith', 'Apex', 'Vortex', 'Sunder', 'Rift', 'Zephyr', 'Cobalt',
      'Requiem', 'Paradox', 'Obsidian', 'Astral', 'Nexus', 'Horizon', 'Epoch', 'Mirage', 'Valence', 'Resonance',
      'Cascade', 'Halcyon', 'Oblivion', 'Genesis', 'Nocturne', 'Pulse', 'Aether', 'Chronos', 'Axiom', 'Luminance'
    ],
    suffixes: []
  },
  'pro-style': {
    prefixes: ['Apex', 'Prime', 'Hyper', 'Neo', 'Meta', 'Omni', 'Vanguard', 'Core', 'Pure', 'Zen', 'Syn'],
    roots: ['Resolve', 'Impulse', 'Caliber', 'Momentum', 'Kinetic', 'Defiance', 'Synergy', 'Tempo', 'Striker', 'Focus', 'Velocity', 'Apex'],
    suffixes: ['gg', 'lol', 'x', '7', '9', 'exe', 'io']
  },
  cute: {
    prefixes: ['Fluffy', 'Starlight', 'Boba', 'Honey', 'Cotton', 'Pixel', 'Berry', 'Sweet', 'Little', 'Tiny', 'Sugar', 'Cozy'],
    roots: ['Poro', 'Bao', 'Mochi', 'Whisker', 'Fruit', 'Puff', 'Sprout', 'Bunny', 'Peach', 'Cloud', 'Paw', 'Tea'],
    suffixes: ['Pop', 'Boba', 'Bao', 'Puff', 'Lover', 'Cake', 'Roll', 'Drop', 'Bean']
  },
  mythic: {
    prefixes: ['Celestial', 'Astral', 'Runeforged', 'Dawn', 'Sunforged', 'Solar', 'Lunar', 'Aether', 'Divine', 'Primordial', 'Eternal'],
    roots: ['Sovereign', 'Sentinel', 'Titan', 'Valkyrie', 'Ascendant', 'Gale', 'Aegis', 'Solstice', 'Arbiter', 'Bastion', 'Pantheon', 'Vow'],
    suffixes: ['Blade', 'Herald', 'Warden', 'Archon', 'Crown', 'Bearer', 'Born', 'Keeper']
  }
};

export interface GenerateLolNameOptions {
  style: LolNameStyle;
  keyword?: string;
  lengthFeel?: 'any' | 'short' | 'long';
  count?: number;
}

export interface GeneratedLolNameItem {
  name: string;
  characterCount: number;
  style: LolNameStyle;
}

/**
 * Generates batches of creative Summoner and Riot ID names.
 * Attaches plain character count (name.length).
 * Strictly contains NO claims or rules about official character limits.
 */
export function generateLolNames(options: GenerateLolNameOptions): GeneratedLolNameItem[] {
  const { style, keyword = '', lengthFeel = 'any', count = 12 } = options;
  const wordSet = LOL_NAME_WORDS[style];
  const cleanKeyword = keyword.trim().replace(/[^a-zA-Z0-9]/g, '');

  const namesSet = new Set<string>();
  let attempts = 0;
  const maxAttempts = count * 30;

  const pickRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

  while (namesSet.size < count && attempts < maxAttempts) {
    attempts++;
    let candidate = '';

    if (style === 'one-word') {
      const baseWord = pickRandom(wordSet.roots);
      if (cleanKeyword) {
        // Embed keyword cleanly if provided
        candidate = Math.random() > 0.5 ? `${cleanKeyword}${baseWord}` : `${baseWord}${cleanKeyword}`;
      } else {
        candidate = baseWord;
      }
    } else {
      const p = pickRandom(wordSet.prefixes);
      const r = pickRandom(wordSet.roots);
      const s = pickRandom(wordSet.suffixes);

      if (cleanKeyword) {
        const mode = Math.random();
        if (mode < 0.4) {
          candidate = `${cleanKeyword}${r}`;
        } else if (mode < 0.7) {
          candidate = `${p}${cleanKeyword}`;
        } else {
          candidate = `${cleanKeyword}${s}`;
        }
      } else {
        const structure = Math.random();
        if (structure < 0.45) {
          candidate = `${p}${r}`;
        } else if (structure < 0.75) {
          candidate = `${r}${s}`;
        } else {
          candidate = `${p}${r}${s}`;
        }
      }
    }

    if (!candidate) continue;

    // Cap generated names at 16 characters maximum (Riot ID name limit)
    if (candidate.length > 16) {
      candidate = candidate.slice(0, 16);
    }

    // Filter length feel if requested (user stylistic preference only, not a game rule)
    if (lengthFeel === 'short' && candidate.length > 10) continue;
    if (lengthFeel === 'long' && candidate.length < 11) continue;

    namesSet.add(candidate);
  }

  return Array.from(namesSet).map((name) => ({
    name,
    characterCount: name.length,
    style
  }));
}
