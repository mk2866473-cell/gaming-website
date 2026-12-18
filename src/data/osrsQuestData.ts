/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface OsrsSkillRequirement {
  skill: string;
  level: number;
  boostable?: boolean;
}

export interface OsrsSpecialRequirement {
  type: 'qp' | 'combat' | 'kudos';
  value: number;
}

export interface OsrsPrerequisiteQuest {
  name: string;
  isStartedOnly: boolean; // e.g. ~Legends' Quest
  isMiniquest: boolean;   // e.g. Enter the Abyss†
}

export interface OsrsQuest {
  id: string;
  name: string;
  qp: number;
  isMembers: boolean;
  skills: OsrsSkillRequirement[];
  special: OsrsSpecialRequirement[];
  prerequisites: OsrsPrerequisiteQuest[];
  rawSkills: string;
  rawPrereqs: string;
}

/**
 * Skill code mapping from OSRS 3-letter codes to standard names.
 */
export const OSRS_SKILL_CODE_MAP: Record<string, string> = {
  Att: 'Attack',
  Str: 'Strength',
  Def: 'Defence',
  Ran: 'Ranged',
  Pra: 'Prayer',
  Mag: 'Magic',
  HP: 'Hitpoints',
  Agi: 'Agility',
  Her: 'Herblore',
  Thi: 'Thieving',
  Cra: 'Crafting',
  Fle: 'Fletching',
  Sla: 'Slayer',
  Hun: 'Hunter',
  Con: 'Construction',
  Fir: 'Firemaking',
  Coo: 'Cooking',
  Woo: 'Woodcutting',
  Fis: 'Fishing',
  Smi: 'Smithing',
  Min: 'Mining',
  Run: 'Runecraft',
  Far: 'Farming',
  Sai: 'Sailing'
};

/**
 * Unboostable quest skill requirements per OSRS Wiki specifications.
 * Additionally, Hitpoints, Sailing, and Prayer (stew-unboostable) are never granted a blanket +5 boost.
 */
export const UNBOOSTABLE_QUEST_SKILLS: Record<string, string[]> = {
  'A Kingdom Divided': ['Magic', 'Agility', 'Herblore', 'Thieving', 'Crafting', 'Woodcutting', 'Mining'],
  'A New Leaf': ['Farming'],
  'A Taste of Hope': ['Attack', 'Agility', 'Herblore', 'Crafting', 'Slayer'],
  'Animal Magnetism': ['Prayer'],
  'Another Slice of H.A.M.': ['Prayer'],
  'At First Light': ['Herblore', 'Hunter', 'Construction'],
  'Beneath Cursed Sands': ['Agility', 'Crafting', 'Firemaking'],
  'The Blood Moon Rises': ['Magic', 'Herblore', 'Crafting', 'Fletching', 'Slayer', 'Hunter', 'Cooking', 'Woodcutting', 'Smithing', 'Mining'],
  'Cabin Fever': ['Ranged', 'Agility', 'Crafting', 'Smithing'],
  'Crab Quest': ['Sailing'],
  'Current Affairs': ['Sailing'],
  'The Curse of Arrav': ['Strength', 'Ranged', 'Agility', 'Thieving', 'Slayer', 'Mining'],
  'Darkness of Hallowvale': ['Strength', 'Crafting', 'Thieving', 'Mining'],
  'Death on the Isle': ['Agility', 'Thieving'],
  'Defender of Varrock': ['Hunter', 'Smithing'],
  'Desert Treasure I': ['Magic', 'Thieving', 'Slayer'],
  'Desert Treasure II - The Fallen Empire': ['Firemaking', 'Magic', 'Thieving', 'Herblore', 'Runecraft', 'Construction'],
  'Devious Minds': ['Runecraft'],
  'Dragon Slayer II': ['Magic', 'Smithing', 'Mining', 'Crafting', 'Agility', 'Thieving', 'Construction', 'Hitpoints'],
  'Enakhra\'s Lament': ['Prayer'],
  'Fairytale II - Cure a Queen': ['Thieving'],
  'Fallen From Grace': ['Crafting', 'Mining', 'Runecraft', 'Sailing'],
  'The Final Dawn': ['Thieving', 'Fletching', 'Runecraft'],
  'The Fremennik Exiles': ['Crafting', 'Slayer', 'Fishing', 'Smithing', 'Runecraft', 'Mining'],
  'The Garden of Death': ['Farming'],
  'The Graveyard': ['Agility', 'Fletching', 'Woodcutting', 'Sailing'],
  'The Great Brain Robbery': ['Prayer'],
  'The Heart of Darkness': ['Agility', 'Thieving', 'Slayer', 'Mining'],
  'King\'s Ransom': ['Defence', 'Magic'],
  'Land of the Goblins': ['Agility', 'Herblore', 'Thieving', 'Fishing'],
  'Lunar Diplomacy': ['Defence', 'Magic', 'Herblore', 'Crafting', 'Firemaking', 'Woodcutting', 'Mining'],
  'Monkey Madness II': ['Crafting', 'Slayer', 'Hunter', 'Firemaking', 'Agility', 'Thieving'],
  'Mourning\'s End Part I': ['Ranged', 'Thieving'],
  'The Path of Glouphrie': ['Strength', 'Ranged', 'Agility', 'Thieving', 'Slayer'],
  'Perilous Moons': ['Slayer', 'Hunter', 'Construction', 'Fishing', 'Runecraft'],
  'Prying Times': ['Smithing', 'Sailing'],
  'Recipe for Disaster': ['Agility'],
  'The Red Reef': ['Smithing', 'Sailing'],
  'Scorpion Catcher': ['Prayer'],
  'Scrambled!': ['Construction', 'Cooking', 'Smithing'],
  'Secrets of the North': ['Agility', 'Thieving', 'Hunter'],
  'Shadows of Custodia': ['Slayer', 'Hunter', 'Construction', 'Fishing'],
  'Sins of the Father': ['Attack', 'Magic', 'Agility', 'Crafting', 'Fletching', 'Slayer', 'Woodcutting'],
  'Sleeping Giants': ['Smithing'],
  'Song of the Elves': ['Agility', 'Construction', 'Farming', 'Herblore', 'Hunter', 'Mining', 'Smithing', 'Woodcutting'],
  'Troubled Tortugans': ['Crafting', 'Slayer', 'Hunter', 'Construction', 'Woodcutting', 'Sailing'],
  'While Guthix Sleeps': ['Thieving', 'Magic', 'Agility', 'Farming', 'Herblore', 'Hunter', 'Firemaking'],
  'The Writing\'s on the Wall': ['Agility', 'Thieving']
};

const GLOBALLY_UNBOOSTABLE_SKILLS = new Set(['Hitpoints', 'Sailing', 'Prayer']);

/**
 * Raw TSV/Markdown table of the 192 OSRS quests verbatim from Prompt 7.
 */
export const RAW_QUEST_DATA_TABLE: Array<[string, number, 'M' | 'F', string, string]> = [
  ['A Kingdom Divided', 2, 'M', 'Mag35 Agi54 Her50 Thi52 Cra38 Woo52 Min42', 'Architectural Alliance†, The Ascent of Arceuus, The Depths of Despair, Druidic Ritual, The Forsaken Tower, The Queen of Thieves, Tale of the Righteous'],
  ['A New Leaf', 2, 'M', 'Her32 Coo35 Far45', 'Priest in Peril'],
  ['A Night at the Theatre', 2, 'M', '—', 'A Taste of Hope'],
  ['A Porcine of Interest', 1, 'M', '—', '—'],
  ['A Ruff Situation', 1, 'M', 'Cra15', '—'],
  ['A Shell of a Friend', 2, 'M', 'Her16 Con15', '—'],
  ['A Soul\'s Bane', 1, 'M', '—', '—'],
  ['A Tail of Two Cats', 2, 'M', '—', 'Icthlarin\'s Little Helper'],
  ['A Taste of Hope', 1, 'M', 'Att40 Agi45 Her40 Cra48 Sla38', 'Darkness of Hallowvale, Druidic Ritual'],
  ['Animal Magnetism', 1, 'M', 'Ran30 Pra31 Cra19 Sla18 Woo35', 'Ernest the Chicken, Priest in Peril, The Restless Ghost'],
  ['Another Slice of H.A.M.', 1, 'M', 'Att15 Pra25', 'Death to the Dorgeshuun, The Dig Site, The Giant Dwarf'],
  ['The Ascent of Arceuus', 1, 'M', 'Hun12', 'Client of Kourend'],
  ['At First Light', 1, 'M', 'Her30 Hun46 Con27', 'Children of the Sun, Eagles\' Peak'],
  ['Below Ice Mountain', 1, 'F', 'QP16', '—'],
  ['Beneath Cursed Sands', 2, 'M', 'Agi62 Cra55 Fir55', 'Contact!'],
  ['Between a Rock...', 2, 'M', 'Def30 Smi50 Min40', 'Dwarf Cannon, Fishing Contest'],
  ['Big Chompy Bird Hunting', 2, 'M', 'Ran30 Fle5 Coo30', '—'],
  ['Biohazard', 3, 'M', '—', 'Plague City'],
  ['The Birds and the Wasps', 1, 'M', '—', '—'],
  ['Black Knights\' Fortress', 3, 'F', 'QP12', '—'],
  ['The Blood Moon Rises', 4, 'M', 'Mag57 Her64 Cra64 Fle70 Sla74 Hun65 Coo72 Woo74 Smi72 Min66', 'A Night at the Theatre, Sins of the Father'],
  ['Bone Voyage', 1, 'M', 'Kud100', 'The Dig Site'],
  ['Cabin Fever', 2, 'M', 'Ran40 Agi42 Cra45 Smi50', 'Pirate\'s Treasure, Rum Deal'],
  ['Children of the Sun', 1, 'M', '—', '—'],
  ['Client of Kourend', 1, 'M', '—', 'X Marks the Spot'],
  ['Clock Tower', 1, 'M', '—', '—'],
  ['Cold War', 1, 'M', 'Agi30 Thi15 Cra30 Hun10 Con34 Woo50', '—'],
  ['Contact!', 1, 'M', '—', 'Prince Ali Rescue, Icthlarin\'s Little Helper'],
  ['Cook\'s Assistant', 1, 'F', '—', '—'],
  ['The Corsair Curse', 2, 'F', '—', '—'],
  ['Crab Quest', 1, 'M', 'Fis30 Sai40', '—'],
  ['Creature of Fenkenstrain', 2, 'M', 'Thi25 Cra20 Smi4', 'Priest in Peril, The Restless Ghost'],
  ['Current Affairs', 1, 'M', 'Fis10 Sai22', 'Pandemonium'],
  ['The Curse of Arrav', 2, 'M', 'Str58 Ran62 Agi61 Thi62 Sla37 Min64', 'Defender of Varrock, Troll Romance'],
  ['Daddy\'s Home', 1, 'M', '—', '—'],
  ['Darkness of Hallowvale', 2, 'M', 'Str40 Mag33 Agi26 Thi22 Cra32 Con5 Min20', 'In Aid of the Myreque'],
  ['Death on the Isle', 2, 'M', 'Agi32 Thi34', 'Children of the Sun'],
  ['Death Plateau', 1, 'M', '—', '—'],
  ['Death to the Dorgeshuun', 1, 'M', 'Agi23 Thi23', 'The Lost Tribe'],
  ['Defender of Varrock', 2, 'M', 'Hun52 Smi55', 'Shield of Arrav, Temple of Ikov, Below Ice Mountain, Family Crest, Garden of Tranquillity, What Lies Below, Romeo & Juliet, Demon Slayer'],
  ['Demon Slayer', 3, 'F', '—', '—'],
  ['The Depths of Despair', 1, 'M', 'Agi18', 'Client of Kourend'],
  ['Desert Treasure I', 3, 'M', 'Mag50 Thi53 Sla10 Fir50', 'The Dig Site, Temple of Ikov, The Tourist Trap, Troll Stronghold, Priest in Peril, Waterfall Quest'],
  ['Desert Treasure II - The Fallen Empire', 5, 'M', 'Mag75 Her62 Thi70 Con60 Fir75 Run60', 'Desert Treasure I, Secrets of the North, Enakhra\'s Lament, Temple of the Eye, The Garden of Death, Below Ice Mountain, His Faithful Servants†'],
  ['Devious Minds', 1, 'M', 'Fle50 Smi65 Run50', 'Doric\'s Quest, Enter the Abyss†, Troll Stronghold, Wanted!'],
  ['The Dig Site', 2, 'M', 'Agi10 Her10 Thi25', 'Druidic Ritual'],
  ['Doric\'s Quest', 1, 'F', 'Min15', '—'],
  ['Dragon Slayer I', 2, 'F', 'Cra8 QP32', '—'],
  ['Dragon Slayer II', 5, 'M', 'Mag75 HP50 Agi60 Thi60 Cra62 Con50 Smi70 Min68 QP200', 'Animal Magnetism, Barbarian Firemaking†, Bone Voyage, Client of Kourend, Dream Mentor, Ghosts Ahoy, Legends\' Quest, A Tail of Two Cats'],
  ['Dream Mentor', 2, 'M', 'Cbt85', 'Eadgar\'s Ruse, Lunar Diplomacy'],
  ['Druidic Ritual', 4, 'M', '—', '—'],
  ['Dwarf Cannon', 1, 'M', '—', '—'],
  ['Eadgar\'s Ruse', 1, 'M', 'Her31', 'Druidic Ritual, Troll Stronghold'],
  ['Eagles\' Peak', 2, 'M', 'Hun27', '—'],
  ['Elemental Workshop I', 1, 'M', 'Cra20 Smi20 Min30', '—'],
  ['Elemental Workshop II', 1, 'M', 'Mag20 Smi30', 'Elemental Workshop I'],
  ['Enakhra\'s Lament', 2, 'M', 'Pra43 Mag39 Cra50 Fir45 Min45', '—'],
  ['Enlightened Journey', 1, 'M', 'Cra36 Fir20 Far30 QP20', '—'],
  ['Ernest the Chicken', 4, 'F', '—', '—'],
  ['Ethically Acquired Antiquities', 1, 'M', 'Thi25', 'Children of the Sun, Shield of Arrav'],
  ['The Eyes of Glouphrie', 2, 'M', 'Mag46 Con5 Run13', 'The Grand Tree'],
  ['Fairytale I - Growing Pains', 2, 'M', '—', 'Lost City, Nature Spirit'],
  ['Fairytale II - Cure a Queen', 2, 'M', 'Her57 Thi40 Far49', 'Druidic Ritual, Fairytale I - Growing Pains'],
  ['Fallen From Grace', 2, 'M', 'Cra60 Min53 Run47 Sai62', 'Pandemonium'],
  ['Family Crest', 1, 'M', 'Mag59 Cra40 Smi40 Min40', '—'],
  ['The Feud', 1, 'M', 'Thi30', '—'],
  ['Fight Arena', 2, 'M', '—', '—'],
  ['The Final Dawn', 3, 'M', 'Thi66 Fle52 Run52', 'The Heart of Darkness, Perilous Moons'],
  ['Fishing Contest', 1, 'M', 'Fis10', '—'],
  ['Forgettable Tale...', 2, 'M', 'Coo22 Far17', 'The Giant Dwarf, Fishing Contest'],
  ['The Forsaken Tower', 1, 'M', '—', 'Client of Kourend'],
  ['The Fremennik Exiles', 2, 'M', 'Cra65 Sla60 Fis60 Smi60 Run55 Min60', 'The Fremennik Isles, Lunar Diplomacy, Mountain Daughter, Heroes\' Quest'],
  ['The Fremennik Isles', 1, 'M', 'Cra46 Con20 Woo56', 'The Fremennik Trials'],
  ['The Fremennik Trials', 3, 'M', '—', '—'],
  ['The Garden of Death', 1, 'M', 'Far20', '—'],
  ['Garden of Tranquillity', 2, 'M', 'Far25', 'Creature of Fenkenstrain'],
  ['Gertrude\'s Cat', 1, 'M', '—', '—'],
  ['Getting Ahead', 1, 'M', 'Cra30 Con26', '—'],
  ['Ghosts Ahoy', 2, 'M', 'Agi25 Coo20', 'Priest in Peril, The Restless Ghost'],
  ['The Giant Dwarf', 2, 'M', 'Mag33 Thi14 Cra12 Fir16', '—'],
  ['Goblin Diplomacy', 5, 'F', '—', '—'],
  ['The Golem', 1, 'M', 'Thi25 Cra20', '—'],
  ['The Grand Tree', 5, 'M', 'Agi25', '—'],
  ['The Graveyard', 3, 'M', 'Agi65 Fle54 Woo56 Sai65', 'The Fremennik Exiles, Olaf\'s Quest, Pandemonium'],
  ['The Great Brain Robbery', 2, 'M', 'Pra50 Cra16 Con30', 'Cabin Fever, Creature of Fenkenstrain, Recipe for Disaster'],
  ['Grim Tales', 1, 'M', 'Agi59 Her52 Thi58 Woo71 Far45', 'Druidic Ritual, Witch\'s House'],
  ['The Hand in the Sand', 1, 'M', 'Thi17 Cra49', '—'],
  ['Haunted Mine', 2, 'M', 'Cra35', 'Priest in Peril'],
  ['Hazeel Cult', 1, 'M', '—', '—'],
  ['The Heart of Darkness', 2, 'M', 'Agi46 Thi48 Sla48 Min55', 'Twilight\'s Promise'],
  ['Heroes\' Quest', 1, 'M', 'Her25 Coo53 Fis53 Min50 QP55', 'Dragon Slayer I, Druidic Ritual, Lost City, Merlin\'s Crystal, Shield of Arrav'],
  ['Holy Grail', 2, 'M', 'Att20', 'Merlin\'s Crystal'],
  ['Horror from the Deep', 2, 'M', 'Agi35', 'Alfred Grimhand\'s Barcrawl†'],
  ['Icthlarin\'s Little Helper', 2, 'M', '—', 'Gertrude\'s Cat'],
  ['The Ides of Milk', 1, 'F', '—', '—'],
  ['Imp Catcher', 1, 'F', '—', '—'],
  ['In Aid of the Myreque', 2, 'M', 'Mag7 Agi25 Cra25 Fis16 Smi50 Min15', 'In Search of the Myreque'],
  ['In Search of the Myreque', 2, 'M', 'Agi25', 'Nature Spirit'],
  ['Jungle Potion', 1, 'M', 'Her3', 'Druidic Ritual'],
  ['King\'s Ransom', 1, 'M', 'Def65 Mag45', 'Black Knights\' Fortress, Holy Grail, Murder Mystery, One Small Favour'],
  ['The Knight\'s Sword', 1, 'F', 'Coo10 Smi15 Min15', '—'],
  ['Land of the Goblins', 2, 'M', 'Agi38 Her48 Thi45 Fis40', 'Another Slice of H.A.M., Fishing Contest'],
  ['Learning the Ropes', 1, 'F', '—', '—'],
  ['Legends\' Quest', 4, 'M', 'Str50 Pra42 Mag56 Agi50 Her45 Thi50 Cra50 Woo50 Smi50 Min52 QP107', 'Family Crest, Heroes\' Quest, Shilo Village, Underground Pass, Waterfall Quest'],
  ['Lost City', 3, 'M', 'Cra31 Woo36', '—'],
  ['The Lost Tribe', 1, 'M', 'Agi13 Thi13 Min17', 'Goblin Diplomacy, Rune Mysteries'],
  ['Lunar Diplomacy', 2, 'M', 'Def40 Mag65 Her5 Cra61 Fir49 Woo55 Min60', 'The Fremennik Trials, Lost City, Rune Mysteries, Shilo Village'],
  ['Making Friends with My Arm', 2, 'M', 'Agi68 Con35 Fir66 Min72', 'Cold War, My Arm\'s Big Adventure, Romeo & Juliet, Swan Song'],
  ['Making History', 3, 'M', '—', 'Priest in Peril, The Restless Ghost'],
  ['Meat and Greet', 1, 'M', '—', 'Children of the Sun'],
  ['Merlin\'s Crystal', 6, 'M', '—', '—'],
  ['Misthalin Mystery', 1, 'F', '—', '—'],
  ['Monk\'s Friend', 1, 'M', '—', '—'],
  ['Monkey Madness I', 3, 'M', '—', 'The Grand Tree, Tree Gnome Village'],
  ['Monkey Madness II', 4, 'M', 'Agi55 Thi55 Cra70 Sla69 Hun60 Fir60', 'Enlightened Journey, The Eyes of Glouphrie, Recipe for Disaster, Troll Stronghold, Watchtower'],
  ['Mountain Daughter', 2, 'M', 'Agi20', '—'],
  ['Mourning\'s End Part I', 2, 'M', 'Ran60 Thi50', 'Big Chompy Bird Hunting, Roving Elves, Sheep Herder'],
  ['Mourning\'s End Part II', 2, 'M', '—', 'Mourning\'s End Part I'],
  ['Mudfoot\'s Big Adventure', 1, 'F', '—', '—'],
  ['Murder Mystery', 3, 'M', '—', '—'],
  ['My Arm\'s Big Adventure', 1, 'M', 'Woo10 Far29', 'Eadgar\'s Ruse, The Feud, Jungle Potion'],
  ['Nature Spirit', 2, 'M', 'Cra18', 'Priest in Peril, The Restless Ghost'],
  ['Observatory Quest', 2, 'M', '—', '—'],
  ['Olaf\'s Quest', 1, 'M', 'Fir40 Woo50', 'The Fremennik Trials'],
  ['One Small Favour', 2, 'M', 'Agi36 Her18 Cra25 Smi30', 'Rune Mysteries, Shilo Village'],
  ['Pandemonium', 1, 'M', '—', '—'],
  ['The Path of Glouphrie', 2, 'M', 'Str60 Ran47 Agi45 Thi56 Sla56', 'The Eyes of Glouphrie, Waterfall Quest, Tree Gnome Village'],
  ['Perilous Moons', 2, 'M', 'Sla48 Hun20 Con10 Fis20 Run20', 'Twilight\'s Promise'],
  ['Pirate\'s Treasure', 2, 'F', '—', '—'],
  ['Plague City', 1, 'M', '—', '—'],
  ['Priest in Peril', 1, 'M', '—', '—'],
  ['Prince Ali Rescue', 3, 'F', '—', '—'],
  ['Prying Times', 1, 'M', 'Smi30 Sai12', 'Pandemonium, The Knight\'s Sword'],
  ['The Queen of Thieves', 1, 'M', 'Thi20', 'Client of Kourend'],
  ['Rag and Bone Man I', 1, 'M', '—', '—'],
  ['Rag and Bone Man II', 1, 'M', 'Def20 Sla40', 'The Fremennik Trials, Horror from the Deep, Rag and Bone Man I, Skippy and the Mogres†, ~Creature of Fenkenstrain, ~Waterfall Quest, ~Zogre Flesh Eaters'],
  ['Rag and Bone Man III', 3, 'M', 'Sla58', 'Rag and Bone Man II, Dragon Slayer I, The Great Brain Robbery, Defender of Varrock, Tower of Life, A Soul\'s Bane'],
  ['Ratcatchers', 2, 'M', '—', 'Icthlarin\'s Little Helper, ~The Giant Dwarf'],
  ['Recipe for Disaster', 10, 'M', 'Agi48 Cra42 Fir20 Coo70 Smi31 Far20 QP175', 'Cook\'s Assistant, Fishing Contest, Goblin Diplomacy, Big Chompy Bird Hunting, Biohazard, Demon Slayer, Murder Mystery, Nature Spirit, Witch\'s House, Gertrude\'s Cat, Shadow of the Storm, ~Legends\' Quest, Monkey Madness I, Desert Treasure I, Horror from the Deep'],
  ['Recruitment Drive', 1, 'M', '—', 'Black Knights\' Fortress, Druidic Ritual'],
  ['The Red Reef', 2, 'M', 'Smi48 Sai52', 'Troubled Tortugans'],
  ['Regicide', 3, 'M', 'Agi56 Cra10', 'Underground Pass'],
  ['The Restless Ghost', 1, 'F', '—', '—'],
  ['The Ribbiting Tale of a Lily Pad Labour Dispute', 1, 'M', 'Woo15', 'Children of the Sun'],
  ['Romeo & Juliet', 5, 'F', '—', '—'],
  ['Roving Elves', 1, 'M', 'Agi56', 'Regicide, Waterfall Quest'],
  ['Royal Trouble', 1, 'M', 'Agi40 Sla40', 'Throne of Miscellania'],
  ['Rum Deal', 2, 'M', 'Pra47 Cra42 Sla42 Fis50 Far40', 'Priest in Peril, Zogre Flesh Eaters'],
  ['Rune Mysteries', 1, 'F', '—', '—'],
  ['Scorpion Catcher', 1, 'M', 'Pra31', 'Alfred Grimhand\'s Barcrawl†'],
  ['Scrambled!', 1, 'M', 'Con38 Coo36 Smi35', 'Children of the Sun'],
  ['Sea Slug', 1, 'M', 'Fir30', '—'],
  ['Secrets of the North', 2, 'M', 'Agi69 Thi64 Hun56', 'Making Friends with My Arm, The General\'s Shadow†, Devious Minds, Hazeel Cult'],
  ['Shades of Mort\'ton', 3, 'M', 'Her15 Cra20 Fir5', 'Druidic Ritual, Priest in Peril'],
  ['Shadow of the Storm', 1, 'M', 'Cra30', 'Demon Slayer, The Golem'],
  ['Shadows of Custodia', 2, 'M', 'Sla54 Hun36 Con41 Fis45', 'Children of the Sun'],
  ['Sheep Herder', 4, 'M', '—', '—'],
  ['Sheep Shearer', 1, 'F', '—', '—'],
  ['Shield of Arrav', 1, 'F', '—', '—'],
  ['Shilo Village', 2, 'M', 'Agi32 Cra20 Smi4', 'Jungle Potion'],
  ['Sins of the Father', 2, 'M', 'Att50 Mag49 Agi52 Cra56 Fle60 Sla50 Woo62', 'A Taste of Hope, Vampyre Slayer'],
  ['Sleeping Giants', 1, 'M', 'Smi15', '—'],
  ['The Slug Menace', 1, 'M', 'Thi30 Cra30 Sla30 Run30', 'Sea Slug, Wanted!'],
  ['Song of the Elves', 4, 'M', 'Agi70 Her70 Hun70 Con70 Woo70 Smi70 Min70 Far70', 'Druidic Ritual, Making History, Mourning\'s End Part II'],
  ['Spirits of the Elid', 2, 'M', 'Ran37 Mag33 Thi37 Min37', '—'],
  ['Swan Song', 2, 'M', 'Mag66 Cra40 Fir42 Coo62 Fis62 Smi45 QP100', 'Garden of Tranquillity, One Small Favour'],
  ['Tai Bwo Wannai Trio', 2, 'M', 'Agi15 Her34 Coo30 Fis65', 'Jungle Potion'],
  ['Tale of the Righteous', 1, 'M', 'Str16 Min10', 'Client of Kourend'],
  ['Tears of Guthix', 1, 'M', 'Cra20 Fir49 Min20 QP43', '—'],
  ['Temple of Ikov', 1, 'M', 'Ran40 Thi42', '—'],
  ['Temple of the Eye', 1, 'M', 'Run10', 'Enter the Abyss†'],
  ['Throne of Miscellania', 1, 'M', '—', 'The Fremennik Trials, Heroes\' Quest'],
  ['The Tourist Trap', 2, 'M', 'Fle10 Smi20', '—'],
  ['Tower of Life', 2, 'M', 'Con10', '—'],
  ['Tree Gnome Village', 2, 'M', '—', '—'],
  ['Tribal Totem', 1, 'M', 'Thi21', '—'],
  ['Troll Romance', 2, 'M', 'Agi28 Woo45', 'Troll Stronghold'],
  ['Troll Stronghold', 1, 'M', 'Agi15', 'Death Plateau'],
  ['Troubled Tortugans', 1, 'M', 'Cra34 Sla51 Hun45 Con48 Woo40 Sai45', 'Pandemonium'],
  ['Twilight\'s Promise', 1, 'M', '—', 'Children of the Sun'],
  ['Underground Pass', 5, 'M', 'Ran25', 'Biohazard'],
  ['Vampyre Slayer', 3, 'F', '—', '—'],
  ['Wanted!', 1, 'M', 'QP32', 'The Lost Tribe, Priest in Peril, Recruitment Drive, ~Enter the Abyss†'],
  ['Watchtower', 4, 'M', 'Mag15 Agi25 Her14 Thi15 Min40', 'Druidic Ritual'],
  ['Waterfall Quest', 1, 'M', '—', '—'],
  ['What Lies Below', 1, 'M', 'Run35', 'Rune Mysteries'],
  ['While Guthix Sleeps', 5, 'M', 'Mag67 Agi66 Her65 Thi72 Hun62 Far65 QP180 Fir49', 'Defender of Varrock, The Path of Glouphrie, Fight Arena, Dream Mentor, The Hand in the Sand, Wanted!, Temple of the Eye, Tears of Guthix, Nature Spirit, A Tail of Two Cats'],
  ['Witch\'s House', 4, 'M', '—', '—'],
  ['Witch\'s Potion', 1, 'F', '—', '—'],
  ['The Writing\'s on the Wall', 1, 'M', 'Agi22 Thi20', '—'],
  ['X Marks the Spot', 1, 'F', '—', '—'],
  ['Zogre Flesh Eaters', 1, 'M', 'Ran30 Her8 Smi4', 'Big Chompy Bird Hunting, Jungle Potion']
];

/**
 * Parses raw skill tokens (e.g. "Mag75 HP50 Agi60 QP200 Cbt85 Kud100") into structured records.
 */
export function parseQuestSkills(raw: string, questName: string): {
  skills: OsrsSkillRequirement[];
  special: OsrsSpecialRequirement[];
} {
  const skills: OsrsSkillRequirement[] = [];
  const special: OsrsSpecialRequirement[] = [];
  if (!raw || raw === '—') return { skills, special };

  const tokens = raw.trim().split(/\s+/);
  const unboostableList = UNBOOSTABLE_QUEST_SKILLS[questName] || [];

  for (const token of tokens) {
    if (token.startsWith('QP')) {
      const qpVal = parseInt(token.replace('QP', ''), 10);
      if (!isNaN(qpVal)) special.push({ type: 'qp', value: qpVal });
    } else if (token.startsWith('Cbt')) {
      const cbtVal = parseInt(token.replace('Cbt', ''), 10);
      if (!isNaN(cbtVal)) special.push({ type: 'combat', value: cbtVal });
    } else if (token.startsWith('Kud')) {
      const kudVal = parseInt(token.replace('Kud', ''), 10);
      if (!isNaN(kudVal)) special.push({ type: 'kudos', value: kudVal });
    } else {
      // 2- or 3-letter skill code followed by level number (e.g. HP50, Mag75)
      const match = /^([A-Za-z]+)(\d+)$/.exec(token);
      if (match) {
        const [, code, levelStr] = match;
        const level = parseInt(levelStr, 10);
        const skillName = OSRS_SKILL_CODE_MAP[code];
        if (skillName && !isNaN(level)) {
          const isUnboostable =
            GLOBALLY_UNBOOSTABLE_SKILLS.has(skillName) ||
            unboostableList.includes(skillName);
          skills.push({
            skill: skillName,
            level,
            boostable: !isUnboostable
          });
        }
      }
    }
  }

  return { skills, special };
}

/**
 * Parses raw prerequisite string into structured prerequisites.
 */
export function parseQuestPrerequisites(raw: string): OsrsPrerequisiteQuest[] {
  if (!raw || raw === '—') return [];
  const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);

  return parts.map((part) => {
    const isStartedOnly = part.startsWith('~');
    let clean = isStartedOnly ? part.slice(1).trim() : part;
    const isMiniquest = clean.endsWith('†');
    clean = isMiniquest ? clean.slice(0, -1).trim() : clean;

    return {
      name: clean,
      isStartedOnly,
      isMiniquest
    };
  });
}

/**
 * Builds the full array of parsed OSRS quests.
 */
export const OSRS_QUESTS: OsrsQuest[] = RAW_QUEST_DATA_TABLE.map(([name, qp, mf, rawSkills, rawPrereqs]) => {
  const { skills, special } = parseQuestSkills(rawSkills, name);
  const prerequisites = parseQuestPrerequisites(rawPrereqs);
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return {
    id,
    name,
    qp,
    isMembers: mf === 'M',
    skills,
    special,
    prerequisites,
    rawSkills,
    rawPrereqs
  };
});

/**
 * Separate list of notable miniquests referenced in prerequisites.
 * Maintained strictly as a separate group per prompt instructions.
 */
export const OSRS_MINIQUESTS: ReadonlyArray<{ name: string; qp: number; note: string }> = [
  { name: 'Architectural Alliance', qp: 0, note: 'Prerequisite for A Kingdom Divided (100% favour across Kourend).' },
  { name: 'Enter the Abyss', qp: 0, note: 'Abyss runecrafting access; prereq for Devious Minds & Temple of the Eye.' },
  { name: 'Alfred Grimhand\'s Barcrawl', qp: 0, note: 'Barbarian training; prereq for Horror from the Deep & Scorpion Catcher.' },
  { name: 'Barbarian Firemaking', qp: 0, note: 'Otto Godblessed firemaking; prereq for Dragon Slayer II.' },
  { name: 'Skippy and the Mogres', qp: 0, note: 'Mogre explosive fishing; prereq for Rag and Bone Man II.' },
  { name: 'The General\'s Shadow', qp: 0, note: 'Ghostly robes / Shadow sword; prereq for Secrets of the North.' },
  { name: 'His Faithful Servants', qp: 0, note: 'Barrows lore; prereq for Desert Treasure II.' },
  { name: 'Bear Your Soul', qp: 0, note: 'Soul bearer miniquest.' },
  { name: 'Curse of the Empty Lord', qp: 0, note: 'Ghostly robes miniquest.' },
  { name: 'Hopespear\'s Will', qp: 0, note: 'Goblin high priest miniquest.' }
];

/**
 * Integrity check validator.
 * Must match:
 * - Total Quests: 192 (25 F2P + 167 Members)
 * - Total QP: 357 (47 F2P + 310 Members)
 * - Miniquests are strictly separate (not counted in main totals).
 */
export function validateQuestDatasetIntegrity(): {
  isValid: boolean;
  totalQuests: number;
  f2pQuests: number;
  membersQuests: number;
  totalQp: number;
  f2pQp: number;
  membersQp: number;
  miniquestCount: number;
} {
  const totalQuests = OSRS_QUESTS.length;
  const f2p = OSRS_QUESTS.filter((q) => !q.isMembers);
  const members = OSRS_QUESTS.filter((q) => q.isMembers);

  const f2pQuests = f2p.length;
  const membersQuests = members.length;

  const f2pQp = f2p.reduce((acc, q) => acc + q.qp, 0);
  const membersQp = members.reduce((acc, q) => acc + q.qp, 0);
  const totalQp = f2pQp + membersQp;

  const isValid =
    totalQuests === 192 &&
    f2pQuests === 25 &&
    membersQuests === 167 &&
    totalQp === 357 &&
    f2pQp === 47 &&
    membersQp === 310;

  return {
    isValid,
    totalQuests,
    f2pQuests,
    membersQuests,
    totalQp,
    f2pQp,
    membersQp,
    miniquestCount: OSRS_MINIQUESTS.length
  };
}

/**
 * Evaluates quest completion eligibility for a player.
 */
export interface PlayerQuestEvaluation {
  quest: OsrsQuest;
  canComplete: boolean;
  canStart: boolean;
  skillGaps: Array<{ skill: string; required: number; current: number; boostable: boolean; gap: number }>;
  specialGaps: Array<{ type: string; required: number; current: number; gap: number }>;
  missingPrereqs: Array<{ name: string; isMiniquest: boolean; isStartedOnly: boolean }>;
  recursivePrereqs: string[];
}

/**
 * Computes recursive / transitive prerequisite quest names for a given quest.
 */
export function getRecursiveQuestPrerequisites(questName: string, visited = new Set<string>()): string[] {
  if (visited.has(questName)) return [];
  visited.add(questName);

  const quest = OSRS_QUESTS.find((q) => q.name.toLowerCase() === questName.toLowerCase());
  if (!quest) return [];

  const result: string[] = [];
  for (const prereq of quest.prerequisites) {
    if (!result.includes(prereq.name)) result.push(prereq.name);
    if (!prereq.isMiniquest) {
      const deeper = getRecursiveQuestPrerequisites(prereq.name, visited);
      for (const d of deeper) {
        if (!result.includes(d)) result.push(d);
      }
    }
  }

  return result;
}

/**
 * Evaluates whether a player meets all requirements for a quest.
 */
export function evaluateQuestEligibility(
  quest: OsrsQuest,
  playerLevels: Record<string, number>,
  playerQp: number,
  playerCombatLevel: number,
  playerKudos: number,
  completedQuests: Set<string>,
  allowBoosts = false
): PlayerQuestEvaluation {
  const skillGaps: PlayerQuestEvaluation['skillGaps'] = [];
  const specialGaps: PlayerQuestEvaluation['specialGaps'] = [];
  const missingPrereqs: PlayerQuestEvaluation['missingPrereqs'] = [];

  // Check Skills
  for (const req of quest.skills) {
    const current = playerLevels[req.skill] || 1;
    // Standard max skill boost in OSRS is up to +5 (stew/pies) if boostable
    const effectiveCurrent = allowBoosts && req.boostable ? current + 5 : current;

    if (effectiveCurrent < req.level) {
      skillGaps.push({
        skill: req.skill,
        required: req.level,
        current,
        boostable: !!req.boostable,
        gap: req.level - current
      });
    }
  }

  // Check Special requirements (QP, Combat, Kudos)
  for (const sp of quest.special) {
    if (sp.type === 'qp') {
      if (playerQp < sp.value) {
        specialGaps.push({ type: 'Quest Points', required: sp.value, current: playerQp, gap: sp.value - playerQp });
      }
    } else if (sp.type === 'combat') {
      if (playerCombatLevel < sp.value) {
        specialGaps.push({ type: 'Combat Level', required: sp.value, current: playerCombatLevel, gap: sp.value - playerCombatLevel });
      }
    } else if (sp.type === 'kudos') {
      if (playerKudos < sp.value) {
        specialGaps.push({ type: 'Museum Kudos', required: sp.value, current: playerKudos, gap: sp.value - playerKudos });
      }
    }
  }

  // Check Prerequisites (both main quests and miniquests count toward eligibility)
  for (const pr of quest.prerequisites) {
    if (!completedQuests.has(pr.name.toLowerCase())) {
      missingPrereqs.push(pr);
    }
  }

  const canComplete = skillGaps.length === 0 && specialGaps.length === 0 && missingPrereqs.length === 0;
  const canStart = skillGaps.length === 0 && specialGaps.length === 0;
  const recursivePrereqs = getRecursiveQuestPrerequisites(quest.name);

  return {
    quest,
    canComplete,
    canStart,
    skillGaps,
    specialGaps,
    missingPrereqs,
    recursivePrereqs
  };
}
