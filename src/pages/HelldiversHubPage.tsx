/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Crosshair, Shield, Award, Sparkles, Target, Zap, 
  Search, Sliders, ChevronRight, CheckCircle2, Flame,
  Compass, Radio, Ship, Trophy, ArrowRight, Check, Share2,
  Star, ChevronDown, ChevronUp, Binary, Lightbulb, Info,
  ShieldCheck, Layers, BookOpen
} from 'lucide-react';
import { TOOLS, ToolItem } from '../data/gamesAndTools';
import ToolCard from '../components/ToolCard';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import { getGameIcon } from '../components/GameIcons';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';

interface HelldiversHubPageProps {
  onNavigate: (path: string) => void;
}

const HELLDIVERS_FAQS = [
  {
    question: "How does Armor Penetration (AP) work against Terminids and Automatons in Helldivers 2?",
    answer: "Every enemy limb has an armor rating from 1 (unarmored) to 6 (heavy vehicle armor). If your weapon AP equals the enemy armor, you deal 50% damage with white hitmarkers. If weapon AP exceeds enemy armor, you deal 100% full damage with red hitmarkers. If weapon AP is lower, bullets ricochet dealing 0% damage."
  },
  {
    question: "What is the fastest way to farm Super Credits for free Warbonds in 2026?",
    answer: "Run Trivial (Difficulty 1) missions on open flat planets like Crimsica or Estanu. Bring light armor and a Jump Pack or Jetpack, sprint between Points of Interest (POIs), open cargo containers with grenades, and grab the 10-100 Super Credit piles. Force abandon without extracting to keep all collected credits instantly."
  },
  {
    question: "What are the caps on Medals, Samples, and Requisition Slips?",
    answer: "The hard caps are: 250 Warbond Medals, 50,000 Requisition Slips, 500 Common Samples, 250 Rare Samples, and 100 Super Uranium Samples. Once capped, any additional rewards are forfeited until spent."
  },
  {
    question: "How do Planet Liberation rates work during Major Orders?",
    answer: "Planetary liberation uses a decay mechanic where enemies inflict an hourly resistance percentage (typically 1.0% to 2.5%/hr). Helldivers gain liberation by completing 3-mission operations. Winning operations on Level 9 Helldive yields the highest squad impact multiplier."
  }
];

export default function HelldiversHubPage({ onNavigate }: HelldiversHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Filter Helldivers 2 tools
  const helldiversTools = useMemo(() => {
    return TOOLS.filter(t => t.gameId === 'helldivers2' || t.gameId === 'helldivers-2' || t.slug.startsWith('helldivers-2'));
  }, []);

  const tagsList = useMemo(() => {
    return [
      { id: 'all', label: 'All 16 Tools' },
      { id: 'combat', label: 'Combat & Damage' },
      { id: 'armory', label: 'Armor & Recoil' },
      { id: 'logistics', label: 'Medals & Super Credits' },
      { id: 'stratagems', label: 'Stratagems & War Map' }
    ];
  }, []);

  const filteredTools = useMemo(() => {
    return helldiversTools.filter(tool => {
      const matchesSearch = 
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (selectedTag === 'combat') {
        return tool.id.includes('damage') || tool.id.includes('dps') || tool.id.includes('ttk') || tool.id.includes('enemy');
      }
      if (selectedTag === 'armory') {
        return tool.id.includes('armor') || tool.id.includes('recoil');
      }
      if (selectedTag === 'logistics') {
        return tool.id.includes('super-credits') || tool.id.includes('warbond') || tool.id.includes('sample') || tool.id.includes('ship') || tool.id.includes('xp');
      }
      if (selectedTag === 'stratagems') {
        return tool.id.includes('stratagem') || tool.id.includes('major-order');
      }

      return true;
    });
  }, [helldiversTools, searchQuery, selectedTag]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Helldivers 2 Utilities', path: '/games/helldivers-2' }
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans pb-16">
      <SEOHead
        title="Helldivers 2 Utilities Hub - 16 Free Calculators, Recoil & War Maps 2026"
        description="Official Helldivers 2 Utilities Hub 2026. 16 free calculators: Recoil Pattern Visualizer, Enemy Weakness Matrix, Armor Tier List, Super Credits Farm, Warbond Medals, and Galactic War Map."
        canonicalPath="/games/helldivers-2"
        breadcrumbs={breadcrumbs}
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop currentPath="/games/helldivers-2" />

      {/* Hero Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  {getGameIcon('helldivers-2', 'w-7 h-7')}
                </div>
                <div className="space-y-2 min-w-0">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                    Helldivers 2 Utilities & Calculators
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed">
                    All {helldiversTools.length} official Helldivers 2 tactical calculators: Recoil pattern visualizers, enemy weakness counter matrix, armor tier lists, super credits farm planners, and live galactic war map trackers.
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {helldiversTools.length} tools
                  </p>
                </div>
              </div>
            </div>

            {/* Search & Tag Filter Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  aria-label="Search Helldivers 2 tools"
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search Helldivers 2 tools (e.g. Recoil, Armor, Super Credits, Enemies)..."
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-[12px] pl-10 pr-4 py-2.5 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                {tagsList.map(tag => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => setSelectedTag(tag.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold whitespace-nowrap cursor-pointer transition border ${
                      selectedTag === tag.id
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow'
                        : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <HubIntroAndGuide
          gameName="Helldivers 2"
          paragraphs={[
            'Helldivers 2 pits four-player squads against escalating Terminid swarms, Automaton armor columns, and Illuminate threats where Armor Penetration (AP) rules dictate every loadout choice. Because enemy limbs and chassis carry armor ratings from 1 to 6—dealing 0% ricochet damage if weapon AP falls short, 50% white-hitmarker damage when matched, and 100% full red-hitmarker damage when exceeding target armor—divers carefully match primary weapons, support stratagems, and weakspot aim against Chargers, Bile Titans, Hulks, and Factory Striders while managing horizontal recoil patterns and Light, Medium, or Heavy armor passives.',
            'Between galactic campaigns, Helldivers optimize logistics around strict resource inventory caps of 250 Warbond Medals, 50,000 Requisition Slips, and tiered Common, Rare, and Super Uranium Samples needed for Super Destroyer Ship Module upgrades. Free-to-play divers also map Trivial difficulty Point-of-Interest loops to farm Super Credits toward new Warbonds without spending real money, time Stratagem call-in cooldowns around mission modifiers, and track hourly enemy decay rates during live Major Order planet liberations so completed three-mission squad operations deliver maximum galactic war liberation impact across active frontlines.',
          ]}
          guideItems={[
            {
              goal: 'Check enemy armor ratings, weakspot multipliers, and weapon Armor Penetration matchups:',
              toolName: 'Helldivers 2 Enemy Weakness & Counter Matrix Calculator',
              path: '/tools/helldivers-2-enemy-weakness-calculator',
            },
            {
              goal: 'Calculate exact shots-to-kill and TTK breakpoints against Terminid and Automaton targets:',
              toolName: 'Helldivers 2 Time to Kill (TTK) Calculator',
              path: '/tools/helldivers-2-ttk-calculator',
            },
            {
              goal: 'Compare armor ratings, speed, stamina regen, and passives like Democracy Protects:',
              toolName: 'Helldivers 2 Armor Comparison & Passive Tier List Tool',
              path: '/tools/helldivers-2-armor-tier-list',
            },
            {
              goal: 'Plan Common, Rare, and Super Sample farming runs for your next Ship Module upgrades:',
              toolName: 'Helldivers 2 Sample Calculator & Farm Optimizer',
              path: '/tools/helldivers-2-sample-calculator',
            },
            {
              goal: 'Estimate Super Credits per hour across Difficulty 1 POI routes for Warbond unlocks:',
              toolName: 'Helldivers 2 Super Credits Farm Calculator & Optimizer',
              path: '/tools/helldivers-2-super-credits-calculator',
            },
            {
              goal: 'Inspect bullet spread, kick patterns, and recoil compensation across primary weapons:',
              toolName: 'Helldivers 2 Recoil Pattern Visualizer & Control Guide',
              path: '/tools/helldivers-2-recoil-visualizer',
            },
          ]}
          onNavigate={onNavigate}
        />
      </div>

      {/* Popular Tools Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <PopularToolsSection
          tools={helldiversTools}
          onNavigate={onNavigate}
        />
      </div>

      {/* Main 2-Column Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main 8-Col Column */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <h2 className="text-base font-black uppercase text-white tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--primary-light)]" />
                Helldivers 2 Tactical Tools ({filteredTools.length})
              </h2>
              <span className="text-xs font-mono text-[var(--muted)]">
                Click any tool to open instantly
              </span>
            </div>

            {filteredTools.length === 0 ? (
              <div className="p-12 text-center bg-[rgba(7,11,25,0.6)] rounded-2xl border border-[var(--border)] space-y-3">
                <p className="text-sm font-bold text-[var(--muted)]">No Helldivers 2 tools matching "{searchQuery}"</p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedTag('all'); }}
                  className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white font-black uppercase text-xs cursor-pointer"
                >
                  Reset Search & Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredTools.map((tool, idx) => (
                  <React.Fragment key={tool.id}>
                    {idx === 9 && <AdLayout.HubInFeed />}
                    <ToolCard 
                      tool={tool} 
                      onSelectTool={(slug) => onNavigate(`/tools/${slug}`)} 
                    />
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Helldivers 2 Tactical Guide */}
            <section className="bg-[rgba(7,11,25,0.8)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
                <BookOpen className="w-5 h-5 text-[var(--primary-light)]" />
                <h2 className="text-lg sm:text-xl font-bold text-white uppercase tracking-wider">
                  Super Earth Combat Mechanics & Armor Penetration
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-black/60 border border-[var(--border)] rounded-xl p-4 flex gap-3.5">
                  <span className="w-7 h-7 rounded-lg bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] text-[var(--primary-light)] font-mono font-bold text-xs flex items-center justify-center flex-shrink-0">
                    AP
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-[var(--text)] mb-1">Armor Penetration Match</h3>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">
                      White hitmarkers indicate glancing hits dealing 50% damage. Red hitmarkers indicate full overmatching penetration (100% damage).
                    </p>
                  </div>
                </div>

                <div className="bg-black/60 border border-[var(--border)] rounded-xl p-4 flex gap-3.5">
                  <span className="w-7 h-7 rounded-lg bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.3)] text-[var(--primary-light)] font-mono font-bold text-xs flex items-center justify-center flex-shrink-0">
                    RC
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-[var(--text)] mb-1">Recoil & Ergonomics</h3>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">
                      Crouching reduces weapon spread by 30%. Prone reduces recoil by 50%. The Engineering Kit armor passive grants an additional 30% reduction.
                    </p>
                  </div>
                </div>
              </div>
            </section>



            {/* Pro Tips Section */}
            <section className="bg-[rgba(7,11,25,0.8)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border)]">
                <Lightbulb className="w-5 h-5 text-[var(--primary-light)]" />
                <h2 className="text-lg sm:text-xl font-bold text-white uppercase tracking-wider">
                  Tactical Operational Tips
                </h2>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-[var(--text-soft)]">
                <li className="flex items-start gap-2.5">
                  <span className="text-[var(--primary-light)] font-bold mt-0.5">•</span>
                  <span><strong>Hulk eye slit vulnerability:</strong> Hulks have Armor 4 on the visor eye slit. Two direct shots from an Anti-Materiel Rifle (AMR) or Autocannon will destroy them instantly.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[var(--primary-light)] font-bold mt-0.5">•</span>
                  <span><strong>Charger leg strip tactic:</strong> Heavy anti-tank weapons (Quasar, EAT, Recoilless) strip Charger front leg armor with one direct hit, exposing weak flesh to primary fire.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[var(--primary-light)] font-bold mt-0.5">•</span>
                  <span><strong>Spend before hitting caps:</strong> Medals stop accumulating once you hit the 250 cap. Spend them across any available Warbond pages immediately.</span>
                </li>
              </ul>
            </section>



            {/* Click-to-Expand Interactive FAQs Accordion */}
            <section className="bg-[rgba(7,11,25,0.8)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border)]">
                <Info className="w-5 h-5 text-[var(--primary-light)]" />
                <h2 className="text-lg sm:text-xl font-bold text-white uppercase tracking-wider">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="space-y-3 pt-2">
                {HELLDIVERS_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="border border-[var(--border)] rounded-xl overflow-hidden bg-black/60 transition"
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-[rgba(12,18,46,0.8)] transition"
                      >
                        <span className="font-semibold text-xs sm:text-sm text-[var(--text)] flex items-center gap-2">
                          <span className="text-[var(--primary-light)] font-bold">Q{idx + 1}.</span>
                          {faq.question}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[var(--primary-light)] flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[var(--muted)] flex-shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="p-4 pt-1 border-t border-[var(--border)] text-xs sm:text-sm text-[var(--muted)] leading-relaxed bg-[rgba(12,18,46,0.3)]">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right 4-Col Sticky Desktop Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="lg:sticky lg:top-24 space-y-4">
              
              {/* Tool / Game Overview Card */}
              <div className="bg-[rgba(7,11,25,0.9)] border-2 border-[rgba(139,92,246,0.3)] rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[var(--primary-light)]" />
                    <span className="font-bold text-sm text-white uppercase tracking-wider">Super Earth Command</span>
                  </div>
                  <button
                    onClick={handleShare}
                    className="px-2.5 py-1 text-xs rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] flex items-center gap-1 transition cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-[var(--primary-light)]" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Share'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-black p-2.5 rounded-xl border border-[var(--border)]">
                    <span className="text-[10px] text-[var(--muted)] block">Game</span>
                    <span className="font-bold text-[var(--primary-light)]">Helldivers 2</span>
                  </div>
                  <div className="bg-black p-2.5 rounded-xl border border-[var(--border)]">
                    <span className="text-[10px] text-[var(--muted)] block">Tools</span>
                    <span className="font-bold text-white">{helldiversTools.length} Utilities</span>
                  </div>
                  <div className="bg-black p-2.5 rounded-xl border border-[var(--border)]">
                    <span className="text-[10px] text-[var(--muted)] block">Rating</span>
                    <span className="font-bold text-[var(--primary-light)] flex items-center gap-1">
                      <Star className="w-3 h-3 fill-current" /> 4.98 / 5.0
                    </span>
                  </div>
                  <div className="bg-black p-2.5 rounded-xl border border-[var(--border)]">
                    <span className="text-[10px] text-[var(--muted)] block">Active Divers</span>
                    <span className="font-mono font-bold text-[var(--primary-light)]">180k+ Squads</span>
                  </div>
                </div>
              </div>

              {/* Placement: Desktop Sidebar Ad Banner */}
              <AdLayout.Sidebar />

              {/* Armor Penetration Benchmarks Card */}
              <div className="bg-[rgba(7,11,25,0.9)] border border-[var(--border)] rounded-2xl p-5 shadow-xl space-y-3 text-xs">
                <h3 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[var(--border)]">
                  <Shield className="w-4 h-4 text-[var(--primary-light)]" />
                  Armor Penetration (AP) Tiers
                </h3>

                <div className="space-y-2 font-mono">
                  <div className="flex justify-between p-2 rounded-lg bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">AP 1 (Unarmored)</span>
                    <span className="text-[var(--muted)] font-bold">Scavengers / Troopers</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">AP 2 (Light Armor)</span>
                    <span className="text-[var(--muted)] font-bold">Warriors / Hunters</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">AP 3 (Medium Armor)</span>
                    <span className="text-[var(--accent)] font-bold">Hive Guards / Devastators</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">AP 4 (Heavy Armor)</span>
                    <span className="text-[var(--primary-light)] font-bold">Hulk Visor / Bile Titan Body</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">AP 5–6 (Tank Armor)</span>
                    <span className="text-[var(--primary-light)] font-bold">Charger Behemoth / Factory Strider</span>
                  </div>
                </div>
              </div>

              {/* Resource Caps Quick Card */}
              <div className="bg-[rgba(7,11,25,0.9)] border border-[var(--border)] rounded-2xl p-5 shadow-xl space-y-3 text-xs">
                <h3 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[var(--border)]">
                  <Trophy className="w-4 h-4 text-[var(--primary-light)]" />
                  Maximum Resource Caps
                </h3>
                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between p-1.5 rounded bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">Warbond Medals</span>
                    <span className="text-[var(--primary-light)] font-bold">250 Medals</span>
                  </div>
                  <div className="flex justify-between p-1.5 rounded bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">Requisition Slips</span>
                    <span className="text-[var(--primary-light)] font-bold">50,000 Slips</span>
                  </div>
                  <div className="flex justify-between p-1.5 rounded bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">Super Uranium Samples</span>
                    <span className="text-[var(--primary-light)] font-bold">100 Samples</span>
                  </div>
                  <div className="flex justify-between p-1.5 rounded bg-black border border-[var(--border)]">
                    <span className="text-[var(--text-soft)]">Common / Rare Samples</span>
                    <span className="text-[var(--primary-light)] font-bold">500 / 250</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </div>
  );
}
