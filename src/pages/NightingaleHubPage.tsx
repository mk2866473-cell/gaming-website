import React, { useState, useMemo } from 'react';
import {
  Compass,
  Sparkles,
  ShieldCheck,
  Boxes,
  Coins,
  HelpCircle,
  BookOpen,
  Check,
  Share2,
  ChevronDown,
  ChevronUp,
  Search,
  Layers,
  Scroll,
  Info,
  ShieldAlert
} from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { TOOLS } from '../data/gamesAndTools';
import { NightingaleIcon } from '../components/GameIcons';

interface NightingaleHubPageProps {
  onNavigate: (path: string) => void;
}

export default function NightingaleHubPage({ onNavigate }: NightingaleHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Filter tools for Nightingale
  const nightingaleTools = useMemo(() => {
    return TOOLS.filter(
      (t) => t.gameId === 'nightingale' || t.tags.includes('nightingale')
    );
  }, []);

  const filteredTools = useMemo(() => {
    return nightingaleTools.filter((tool) => {
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' || tool.categoryId === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [nightingaleTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Nightingale', path: '/games/nightingale' }
  ];

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const faqs = [
    {
      question: 'How do Realm Cards work in Nightingale?',
      answer: 'To open a Realm Portal, you combine a Biome Card (Forest, Swamp, Desert) with a Major Card (Abeyance, Antiquarian, Provisioner, Gloom, Hunt, Ascended Vaults). Biome Cards determine environment and flora/fauna, while Major Cards determine enemy difficulty, level scaling, boss encounters, and schematic traders.'
    },
    {
      question: 'What do Minor Realm Cards do?',
      answer: 'Minor Cards are played at Realmic Transmuters within an existing Realm to modify environmental weather, gravity, resource harvest yields (+50% to +100%), sprint stamina costs, and enemy aggro levels.'
    },
    {
      question: 'How is total Gear Score calculated in Nightingale?',
      answer: 'Your equipped Gear Score is the average across all 9 equipped equipment slots (Headgear, Top Coat, Leggings, Gloves, Boots, Cape, Mainhand Weapon, Offhand, Trinket). Upgrading items at workbenches (+1 to +3) and inserting Infusion slots raises item Gear Score.'
    },
    {
      question: 'What is Material Heritage in Nightingale crafting?',
      answer: 'Crafting materials (like Sun Giant Ingots vs Automaton Ingots, or Harpy Leather vs Carnute Hide) transfer their inherent stats directly into crafted weapons and armor. Choosing Sun Giant Ingots grants high Critical Damage (+25%), while Titan Ingots grant heavy Physical Damage.'
    }
  ];

  return (
    <div className="space-y-8 font-sans text-[var(--text)]">
      <SEOHead
        title="Nightingale Tools Hub 2026 – Realm Card Matrix, Minor Cards, Gear Score & Material Stats"
        description="Comprehensive suite of 5 Nightingale gaslamp survival tools: Realm Card Crafting Matrix, Minor Card Modifier Simulator, Gear Score Tier Calculator, Resource Inherent Stats Optimizer, and Essence Trader Planner."
        canonicalPath="/games/nightingale"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Unified Hub Header */}
      <div className="space-y-4">
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <NightingaleIcon className="w-7 h-7" />
              </div>
              <div className="space-y-2 max-w-2xl">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Nightingale Tools Hub
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed">
                  Master the Fae Realms: Realm Card portal crafting matrix, Realmic Transmuter minor cards, equipped Gear Score gating, material heritage stats, and Essence Trader schematics.
                </p>
                <div className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {nightingaleTools.length} tools
                </div>
              </div>
            </div>

            <button
              onClick={handleShare}
              className="self-start sm:self-auto px-4 py-2.5 bg-[var(--surface-raised)] hover:bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-xs font-medium text-[var(--text)] transition-all flex items-center space-x-2 shrink-0"
            >
              <Share2 className="w-4 h-4 text-[var(--primary-light)]" />
              <span>{copiedLink ? 'Link Copied!' : 'Share Hub'}</span>
            </button>
          </div>

          {/* Search & Category Filter Pills */}
          <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                aria-label="Search Nightingale tools"
                placeholder="Search Nightingale tools (e.g., realm cards, gear score, sun giant ingot)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[rgba(7,11,25,0.8)] border border-[var(--border)] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3.5" />
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
              {['all', 'calculators', 'simulators', 'optimizers', 'trackers'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all border ${
                    selectedCategory === cat
                      ? 'bg-[var(--primary)] text-white border-[var(--primary-light)] shadow-lg '
                      : 'bg-[rgba(7,11,25,0.6)] border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--primary)]'
                  }`}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Nightingale"
        paragraphs={[
          'Nightingale blends Victorian gaslamp survival with modular Realm Card portal crafting, Realmic Transmuter weather modifiers, and stat-driven Material Heritage smithing across the Fae Realms. Every portal expedition pairs a Biome Card (Forest, Swamp, or Desert) with a Major Card like Abeyance, Antiquarian, Provisioner, Hunt, or Ascended Vaults to set enemy power scaling, Fabled boss spawns, and unlockable crafting schematics. Players also time Minor Realm Cards at Transmuters to stack +50% to +100% ore yields, lower sprint stamina drain, or reshape gravity while harvesting high-tier realm nodes.',
          'Equipment progression revolves around raising average Gear Score across all 9 equipped gear slots—including Coat, Hat, Boots, Cape, Mainhand, Offhand, and Charm—through workbench upgrades and Infusion slots so Realmwalkers clear higher Ascended tier gates cleanly. At crafting benches, Material Heritage determines item power: selecting Sun Giant Ingots for +25% Critical Damage, Titan Ingots for raw Physical Damage, or Carnute Hide for specialized armor stats outperforms generic metals, while Essence Trader route planning ensures enough Tier 1 to Tier 3 Essence dust for every blueprint.',
        ]}
        guideItems={[
          {
            goal: 'Combine Biome and Major Realm Cards to unlock target difficulty tiers and portal modifiers:',
            toolName: 'Realm Card Crafting Matrix',
            path: '/tools/nightingale-realm-card-crafting-matrix',
          },
          {
            goal: 'Simulate Minor Realm Card harvest buffs, weather shifts, and Realmic Transmuter trade-offs:',
            toolName: 'Minor Card Modifier Simulator',
            path: '/tools/nightingale-minor-card-modifier-simulator',
          },
          {
            goal: 'Calculate your 9-slot average Gear Score, workbench upgrade tiers, and Infusion boosts:',
            toolName: 'Gear Score Tier & Leveling Calculator',
            path: '/tools/nightingale-gear-score-tier-calculator',
          },
          {
            goal: 'Compare Sun Giant, Titan, Automaton, and Hide Material Heritage bonuses before crafting gear:',
            toolName: 'Resource Inherent Stats Optimizer',
            path: '/tools/nightingale-resource-stats-optimizer',
          },
          {
            goal: 'Look up Realm Trader inventories and budget T1–T3 Essence currency for schematics:',
            toolName: 'Essence Trader Inventory & Currency Planner',
            path: '/tools/nightingale-essence-trader-planner',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={nightingaleTools}
        onNavigate={onNavigate}
      />

      {/* Tools Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-[var(--primary-light)]" /> Nightingale Gaslamp Survival Utilities
          </h2>
          <span className="text-xs text-[var(--muted)]">
            Showing {filteredTools.length} of {nightingaleTools.length} tools
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTools.map((tool, idx) => (
            <React.Fragment key={tool.id}>
              {idx === 3 && <div className="col-span-full"><AdLayout.HubInFeed /></div>}
              <ToolCard key={tool.id} tool={tool} onSelectTool={(slug) => onNavigate(`/tools/${slug}`)} />
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Realm Mechanics Guide Section */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center space-x-3 border-b border-[var(--border)] pb-4">
          <div className="p-2.5 bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] rounded-xl text-[var(--primary-light)]">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Nightingale Fae Realm & Crafting Guide</h3>
            <p className="text-xs text-[var(--muted)]">Key mechanics for surviving Fae portals and crafting high-tier gear score equipment</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-2xl border border-[var(--border)] space-y-3">
            <div className="flex items-center gap-2 text-[var(--primary-light)] font-bold">
              <Scroll className="w-5 h-5" /> Realm Cards & Portal Power
            </div>
            <p className="text-xs text-[var(--text-soft)] leading-relaxed">
              Realms are defined by combining <strong>Biome Cards</strong> (Forest, Swamp, Desert) with <strong>Major Cards</strong> (Antiquarian, Provisioner, Gloom, Hunt, Ascended Vaults). Major cards scale enemy level from Lv. 1 up to Lv. 160.
            </p>
          </div>

          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-2xl border border-[var(--border)] space-y-3">
            <div className="flex items-center gap-2 text-[var(--primary-light)] font-bold">
              <ShieldCheck className="w-5 h-5" /> Gear Score & Portal Gating
            </div>
            <p className="text-xs text-[var(--text-soft)] leading-relaxed">
              Portals enforce minimum Gear Score thresholds (e.g. GS 40+ for Provisioner, GS 100+ for Hunt, GS 180+ for Ascended Vaults). Upgrading items at workbenches (+1 to +3) and adding Infusions guarantees portal access.
            </p>
          </div>

          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-2xl border border-[var(--border)] space-y-3">
            <div className="flex items-center gap-2 text-[var(--primary-light)] font-bold">
              <Boxes className="w-5 h-5" /> Material Heritage Crafting
            </div>
            <p className="text-xs text-[var(--text-soft)] leading-relaxed">
              Crafting materials carry inherent stat traits into equipment. Using <strong>Sun Giant Ingots</strong> provides +25% Critical Damage, while <strong>Titan Bones</strong> provide +50 HP and +30% Melee Power.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center space-x-3 border-b border-[var(--border)] pb-4">
          <div className="p-2.5 bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] rounded-xl text-[var(--primary-light)]">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Frequently Asked Questions</h3>
            <p className="text-xs text-[var(--muted)]">Common questions about Nightingale mechanics & tools</p>
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full p-4 text-left font-semibold text-sm text-[var(--text)] flex items-center justify-between gap-4 hover:text-[var(--primary-light)]"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--muted)] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-[var(--muted)] border-t border-[var(--border)] leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hub Above Footer Banner Ad Slot */}
      <AdLayout.HubAboveFooter />
    </div>
  );
}
