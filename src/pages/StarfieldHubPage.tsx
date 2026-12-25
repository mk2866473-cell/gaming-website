/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Rocket, Search, Award, ShieldCheck, Layers, TrendingUp, 
  Trophy, HelpCircle, ChevronDown, ChevronUp, Lightbulb, 
  Binary, Compass, Sparkles, Target, Flame, GitMerge, 
  Shield, Crosshair, Users, Eye, BookOpen, AlertTriangle, 
  CheckCircle2, ArrowRight
} from 'lucide-react';
import { TOOLS } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import { AdLayout } from '../components/ads/AdLayout';
import { StarfieldIcon } from '../components/GameIcons';

interface StarfieldHubPageProps {
  onNavigate: (path: string) => void;
}

export default function StarfieldHubPage({ onNavigate }: StarfieldHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const starfieldTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'starfield');
  }, []);

  const categories = [
    { id: 'all', name: `All Starfield Tools (${starfieldTools.length || 7})` },
    { id: 'ships', name: 'Ships & Logistics (Shipbuilder, Cargo Links, Manufacturing)' },
    { id: 'character', name: 'Builds & Crew (Skill Allocator, Crew Buffs)' },
    { id: 'combat', name: 'Combat & Survey (Weapon Mods, Planet Survey)' },
  ];

  const filteredTools = useMemo(() => {
    return starfieldTools.filter(tool => {
      const matchQuery =
        searchQuery.trim() === '' ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchCategory = true;
      if (selectedCategory === 'ships') {
        matchCategory = ['starfield-ship-builder-calculator', 'starfield-outpost-supply-planner', 'starfield-outpost-calculator', 'starfield-outpost-manufacturing-calculator'].includes(tool.id);
      } else if (selectedCategory === 'character') {
        matchCategory = ['starfield-skill-tree-allocator', 'starfield-crew-buff-calculator'].includes(tool.id);
      } else if (selectedCategory === 'combat') {
        matchCategory = ['starfield-weapon-mod-calculator', 'starfield-planet-survey-checklist'].includes(tool.id);
      }

      return matchQuery && matchCategory;
    });
  }, [starfieldTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Starfield', path: '/games/starfield' }
  ];

  const faqs = [
    {
      q: 'How do ship classes (Class A, B, and C) work in Starfield?',
      a: 'Ships in Starfield are categorized by reactor class: Class A ships are light fighters with highest base top speed (150 m/s), low reactor power (up to 29), and smaller mass. Class B ships balance speed (140 m/s) with medium reactors (up to 39 power). Class C vessels are heavy dreadnoughts and freight haulers with 40 base reactor power, massive deflector shields, 4,000+ cargo hold capacity, but capped at 130 m/s base speed. Flying Class B requires Piloting Rank 3, while Class C requires Piloting Rank 4.'
    },
    {
      q: 'Why is Bessel III-b considered the most valuable outpost moon in the galaxy?',
      a: 'Bessel III-b (in the Bessel System) possesses an extraordinary local-to-Universal Time (UT) ratio of 1:57 (1 hour resting on Bessel III-b advances 57 hours of Universal Time!). Furthermore, landing precisely on the intersection of Mountain, Desert, and Hills biomes allows you to extract Iron, Aluminum, Nickel, and Cobalt within a single outpost radius. Crafting Adaptive Frames here generates tens of thousands of XP and millions in vendor credits in minutes.'
    },
    {
      q: 'Do crew member skills stack with other crew members or player perks?',
      a: 'Crew skills do NOT stack with other crew members sharing the exact same skill (the highest rank applies; for example, Omari Hassan\'s Shield Systems 3 overrides Vasco\'s Shield Systems 2). However, crew skills DO stack additively with the player\'s personal skill perks! For instance, Sam Coe\'s Piloting 4 (+1 Engine Power) and Vasco\'s Aneutronic Fusion 1 (+1 Reactor Power) grant 2 free auxiliary power pips to your ship.'
    },
    {
      q: 'How does the Bethesda weapon damage and armor mitigation formula operate?',
      a: 'Armor in Starfield uses a diminishing returns mitigation curve: Damage Mitigation % = TargetArmor / (TargetArmor + 100). For example, 100 armor mitigates 50% damage; 200 armor mitigates 66.7% damage. Equipping Armor-Piercing rounds and maxing the Armor Penetration perk ignores up to 75% of enemy armor, dramatically amplifying true DPS against level 80+ pirate bosses.'
    },
    {
      q: 'How do you find 100% missing marine creatures on ocean-covered planets like Jemison?',
      a: 'If your hand scanner displays "Biome Complete (0%)" on Jemison, you have completed all terrestrial flora and fauna in that region. The remaining un-scanned wildlife are aquatic species located in the ocean! Fast-travel or land your ship in a biome marked "(Coast)", such as "Coniferous Forest (Coast)", and walk directly to the shoreline to scan aquatic creatures swimming in the ocean water.'
    },
    {
      q: 'Who pays the most credits for completed 100% Planet Survey Slates?',
      a: 'Vladimir Sall on The Eye space station (in orbit above Jemison) pays exactly 2.0x (double) the credit payout offered by any Trade Authority or standard vendor across the Settled Systems for 100% surveyed planet slates.'
    }
  ];

  return (
    <div className="space-y-8">
      <SEOHead
        title="Starfield Tools & Calculators 2026 – Shipbuilder, Outpost Supply, Skills & Survey Suite"
        description="Official suite of 6 Starfield tools: Ship Modules Cost & Cargo Weight Calculator, Outpost Resource Supply Line Planner, 82-Skill Tree Allocator, Planet Scan Flora/Fauna Checklist, Weapon Modding Damage Multiplier, and Crew Assignment Buff Calculator."
        canonicalPath="/games/starfield"
        breadcrumbs={breadcrumbs}
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Breadcrumb & Hero Header */}
      <div>
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-3xl">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <StarfieldIcon className="w-7 h-7" />
              </div>
              <div className="space-y-2 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Starfield Tools &amp; Calculators
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-2xl">
                  Official theorycrafting suite for Constellation captains and outpost industrialists. Calculate Class A/B/C starship builds, mobility ratings, inter-system Helium-3 freight logistics, 82-skill tree tier allocation, 100% planetary survey slates, 10× sneak attack weapon engineering, and 8-officer crew synergy buffs.
                </p>
                <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {starfieldTools.length} tools · Shattered Space Ready
                </p>
              </div>
            </div>
          </div>

          {/* Quick Jump Bar */}
          <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-soft)] font-medium flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" /> Featured Tools:
            </span>
            {starfieldTools.map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => onNavigate(`/tools/${t.slug}`)}
                className="px-2.5 py-1 bg-[var(--bg)] hover:border-[var(--primary)] text-[var(--text-soft)] hover:text-[var(--text)] rounded-lg border border-[var(--border)] transition-colors"
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Starfield"
        paragraphs={[
          "Starfield challenges Settled Systems captains to balance Class A, B, and C starship engineering, Bessel III-b outpost manufacturing chains, and an 82-perk Skill Tree across Shattered Space and New Game+ Unity jumps. Because hitting 100 Mobility alongside 3,500+ Cargo Hold capacity and 40-power reactors (like the Pinch 8Z or SF40 Sheared Flow) requires matching engine maneuvering thrust to ship hull mass, builders verify reactor output, grav jump reach, and 8-officer non-overlapping crew buffs—like Sam Coe's Piloting bonus and Vasco's extra reactor pip—before spending hundreds of thousands of credits at shipyards.",
          "Down on planetary surfaces, industrialists exploit Bessel III-b's 1:57 Universal Time wait ratio and quad-biome resource intersections to mass-craft Adaptive Frames, Aldumite Drilling Rigs, and Vytinium Fuel Rods using Helium-3 inter-system cargo links. Meanwhile, explorers track biome coastline scans so missing marine fauna never stalls 100% Planet Survey Slates sold for double payout to Vladimir Sall on The Eye, and stealth rifle builds calculate armor penetration against Bethesda's diminishing armor mitigation curve plus sneak-attack weapon mod multipliers before raiding high-level crimson fleet bosses.",
        ]}
        guideItems={[
          {
            goal: 'Balance reactor class power, engine maneuvering thrust, 100 Mobility, and Cargo Hold mass:',
            toolName: 'Ship Modules Cost & Cargo Weight Calculator',
            path: '/tools/starfield-ship-builder-calculator',
          },
          {
            goal: 'Map inter-system Helium-3 freight routes and raw extractor output across planetary outposts:',
            toolName: 'Outpost Resource Supply Line Planner',
            path: '/tools/starfield-outpost-supply-planner',
          },
          {
            goal: 'Calculate multi-tier raw materials needed for Adaptive Frames and Vytinium Fuel Rod crafting:',
            toolName: 'Starfield Outpost Manufacturing Chain Calculator',
            path: '/tools/starfield-outpost-manufacturing-calculator',
          },
          {
            goal: 'Plan Physical, Social, Combat, Science, and Tech tier unlocks across all 82 Skill Tree nodes:',
            toolName: 'Skill Tree Allocation Tool',
            path: '/tools/starfield-skill-tree-allocator',
          },
          {
            goal: 'Model Armor-Piercing rounds, suppressor sneak multipliers, and target armor damage mitigation:',
            toolName: 'Weapon Modding Damage Multiplier',
            path: '/tools/starfield-weapon-mod-calculator',
          },
          {
            goal: 'Assign non-overlapping Ship Crew buffs or check coastline flora and fauna for 100% Planet Surveys:',
            toolName: 'Planet Scan Flora/Fauna Completeness Checklist',
            path: '/tools/starfield-planet-survey-checklist',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Search and Category Filter Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search Starfield tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Starfield tools (Shipbuilder, Cargo Links, Skill Tree, Flora/Fauna, Weapon Mods, Crew)..."
              className="w-full pl-10 pr-4 py-2.5 bg-[var(--surface)] border border-[var(--border)] rounded-[12px] text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-[var(--accent)] text-white shadow-md '
                    : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Popular Tools Section */}
        <PopularToolsSection
          tools={starfieldTools}
          onNavigate={onNavigate}
        />

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTools.map((tool, idx) => (
            <React.Fragment key={tool.id}>
              {idx === 3 && <div className="col-span-full"><AdLayout.HubInFeed /></div>}
              <ToolCard
                tool={tool}
                onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
              />
            </React.Fragment>
          ))}
        </div>

        {filteredTools.length === 0 && (
          <div className="text-center py-12 bg-[var(--surface)] border border-[var(--border)] rounded-2xl text-[var(--muted)]">
            <Compass className="w-10 h-10 text-[var(--muted)] mx-auto mb-2" />
            <p className="font-medium">No tools found matching "{searchQuery}".</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
              className="mt-3 px-4 py-1.5 text-xs font-semibold bg-[var(--accent)] text-white rounded-lg hover:bg-[var(--accent)] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Deep-Dive Mechanics & Endgame Strategy Guide */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[rgba(12,18,46,0.8)] border border-[rgba(34,211,238,0.3)] flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Starfield Master Strategy & Endgame Systems Guide
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Advanced theorycrafting on ship design, outpost network fabrication, and stealth sniper damage curves
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[var(--text-soft)] leading-relaxed">
          <div className="space-y-4">
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl p-4 space-y-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Rocket className="w-4 h-4 text-[var(--accent)]" /> 1. The Class C Dreadnought & 100 Mobility Golden Ratio
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                A common misconception in Starfield ship design is that heavy Class C dreadnoughts must sacrifice turning agility. By combining a 40-power reactor (e.g. Pinch 8Z or SF40 Sheared Flow) with 4x SAL-6830 or Poseidon DT230 engines, you generate over 35,000 Maneuvering Thrust.
              </p>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                This allows maintaining a perfect <strong className="text-[var(--accent)]">100 Mobility rating</strong> even while carrying 3,500+ cargo and 1,600 shield health! Adding 6x Vanguard Obliterator particle projectors (which deal equal damage to shields and hull) destroys enemy fleets in seconds while evading incoming missile locks.
              </p>
            </div>

            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl p-4 space-y-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <GitMerge className="w-4 h-4 text-[var(--primary-light)]" /> 2. Bessel III-b Quad-Deposit Frame Automation
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Bessel III-b is universally acclaimed as the single greatest outpost location in the galaxy. Its 1:57 local-to-UT hour time ratio means waiting 24 local hours on a stool advances over 1,300 hours of galaxy simulation time, immediately filling hundreds of Solid Storage Containers with hundreds of thousands of Iron, Aluminum, Nickel, and Cobalt.
              </p>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Routing these into Simple Fabricators to mass-produce Adaptive Frames and Iso-Centric Magnets provides infinite crafting XP, propelling characters from level 20 to level 100 in under an hour without cheats or mods.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl p-4 space-y-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-[var(--primary-light)]" /> 3. The 10× Sneak Attack Concealment Sniper Meta
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Starfield's physical combat ceiling is reached through suppressed ballistic rifles. Equipping an <strong className="text-white">Advanced Hard Target (.50 Cal)</strong> with Long Barrel, High Powered receiver, and Depleted Uranium ammo achieves 520+ base damage per bullet.
              </p>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                When paired with Rank 4 Stealth (+3.0x sneak) and Rank 4 Concealment (+4.0x ranged sneak), suppressed sniper headshots achieve a staggering <strong className="text-[var(--primary-light)]">10.0× damage multiplier</strong>, hitting for over 5,200 damage in a single trigger pull—one-shotting Terrormorphs and level 98 Starborn guardians instantly.
              </p>
            </div>

            <div className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl p-4 space-y-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--primary-light)]" /> 4. The Supreme 8-Officer Fleet Crew Roster
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                By investing into Rank 4 Ship Command (Social Tree), your ship supports 8 active crew members. The optimal combat and exploration crew synergy is:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-[var(--muted)] text-xs">
                <li><strong className="text-[var(--accent)]">Sam Coe:</strong> Piloting 4 (+1 Engine Power, +30% top speed) & Payloads 2 (+20% cargo capacity).</li>
                <li><strong className="text-[var(--accent)]">Vasco:</strong> Aneutronic Fusion 1 (+1 permanent Reactor Power pip).</li>
                <li><strong className="text-[var(--accent)]">Omari Hassan:</strong> Shield Systems 3 (+60% max shield health and rapid recharge).</li>
                <li><strong className="text-[var(--accent)]">Barrett:</strong> Starship Engineering 4 (+25% system repair speed) & Particle Beams 3 (+15% damage).</li>
                <li><strong className="text-[var(--accent)]">Sarah Morgan:</strong> Astrodynamics 4 (-50% grav jump fuel).</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions Accordion */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[rgba(12,18,46,0.8)] border border-[rgba(34,211,238,0.3)] flex items-center justify-center">
            <HelpCircle className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Starfield Frequently Asked Questions
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Everything you need to know about ship design, outpost cargo lines, skill allocation, and survey slates
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 text-white hover:text-[var(--accent)] transition-colors"
              >
                <span className="font-bold text-sm sm:text-base">{faq.q}</span>
                {openFaqIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-[var(--accent)] shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[var(--muted)] shrink-0" />
                )}
              </button>

              {openFaqIndex === index && (
                <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 text-xs sm:text-sm text-[var(--text-soft)] leading-relaxed border-t border-[var(--border)] mt-1">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Hub Above Footer Banner Ad Slot */}
      <AdLayout.HubAboveFooter />
    </div>
  );
}
