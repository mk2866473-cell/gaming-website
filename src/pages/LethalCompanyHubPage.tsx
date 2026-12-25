import React, { useState, useMemo } from 'react';
import {
  Boxes,
  Terminal,
  ShoppingCart,
  HelpCircle,
  BookOpen,
  AlertTriangle,
  Check,
  Share2,
  Star,
  ChevronDown,
  ChevronUp,
  Binary,
  Lightbulb,
  Compass,
  Info,
  ShieldCheck,
  Video,
  Film,
  Users,
  Search,
  TrendingUp,
  ShieldAlert,
  Rocket
} from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { TOOLS, ToolItem } from '../data/gamesAndTools';
import { LethalCompanyIcon } from '../components/GameIcons';

interface LethalCompanyHubPageProps {
  onNavigate: (path: string) => void;
}

export default function LethalCompanyHubPage({ onNavigate }: LethalCompanyHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Filter tools for Lethal Company & Content Warning
  const lethalTools = useMemo(() => {
    return TOOLS.filter(
      (t) => t.gameId === 'lethalcompany' || t.tags.includes('lethal company') || t.tags.includes('content warning')
    );
  }, []);

  const filteredTools = useMemo(() => {
    return lethalTools.filter((tool) => {
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' || tool.categoryId === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [lethalTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Lethal Company', path: '/games/lethal-company' }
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
      question: 'When is the best time to sell scrap in Lethal Company?',
      answer: 'Always wait until 0 Days Left (Deadline Day) when the Company Building pays 100% full buying rate. Selling on Days 1, 2, or 3 severely reduces scrap value (30% to 77%).'
    },
    {
      question: 'How is the overtime cash bonus calculated in Lethal Company?',
      answer: 'The Company awards an overtime cash bonus using the formula: Overtime Cash = Floor((Excess Scrap Sold) / 5) + (Days Remaining * $15). Selling surplus scrap above target grants 20% in direct shop credits.'
    },
    {
      question: 'What is the most cost-effective ship upgrade in Lethal Company?',
      answer: 'The Standard Teleporter ($375) provides the highest return on investment. It allows instant retrieval of deceased crew members back to the ship, completely eliminating the $20 corpse recovery penalty fee per player.'
    },
    {
      question: 'How do you maximize video views in Content Warning?',
      answer: 'Film at least 3 distinct monster species in a single video, record player screams and ragdoll falls, film face-to-camera intro/outro greetings (+1,200 views), and extract the camera safely.'
    }
  ];

  return (
    <div className="space-y-8 font-mono text-[var(--text)]">
      <SEOHead
        title="Lethal Company & Content Warning Tools Hub 2026 – Quota, Bestiary & SpookTube Calculators"
        description="Complete suite of 5 tools for Lethal Company and Content Warning: Quota Profit Margin Matrix, Monster Danger Rating, Store Item Budget Planner, Ship Upgrade ROI, and SpookTube Views Calculator."
        canonicalPath="/games/lethal-company"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Breadcrumb & Hero Header */}
      <div>
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-5 font-sans">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-3xl">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <LethalCompanyIcon className="w-7 h-7" />
              </div>
              <div className="space-y-2 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Lethal Company &amp; Content Warning Hub
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed">
                  Optimize company deadline sales, evaluate monster spawn weights across Titan and Artifice, plan terminal store purchases with daily discounts, calculate ship upgrade ROI, and boost SpookTube viral video views.
                </p>
                <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {lethalTools.length} tools
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3 shrink-0 font-mono">
              <div className="text-center px-3 py-1 border-r border-[var(--border)]">
                <div className="text-lg font-bold text-[var(--primary-light)]">100%</div>
                <div className="text-[11px] text-[var(--muted)] uppercase">Deadline Rate</div>
              </div>
              <div className="text-center px-3 py-1">
                <div className="text-lg font-bold text-[var(--primary-light)]">SpookTube</div>
                <div className="text-[11px] text-[var(--muted)] uppercase">Content Warning</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Lethal Company"
        paragraphs={[
          'Lethal Company turns every four-day Profit Quota cycle into high-pressure logistics math, Company Building payout timing, and moon risk-reward routing across Experimentation, Titan, and Artifice. Because the Company pays only 30% of scrap value on Day 1, 53% on Day 2, and 77% on Day 3 before jumping to the full 100% buying rate on 0 Days Left (Deadline Day), seasoned crews hoard loot inside the ship all week to maximize payout value and capture the 20% excess scrap overtime cash bonus on surplus hauls.',
          'Between moon runs, terminal operators compare Moon Indoor and Outdoor Power Caps (from 4 indoor power on Experimentation up to 18 on Titan and a massive 30 on Artifice) against entity spawn weights for Coil-Heads, Jesters, Nutcrackers, and Old Birds before risking heavy two-handed loot hauls. Crews also track daily terminal store item discounts, calculate Ship Upgrade ROI like the $375 Teleporter that eliminates $20 dead crew recovery penalties, predict escalating profit quota targets, and optimize SpookTube viral monster video footage revenue during Content Warning recording runs.',
        ]}
        guideItems={[
          {
            goal: 'Compute exact scrap to sell on Deadline Day for 100% payout and maximum Overtime Bonus:',
            toolName: 'Quota Profit Margin Matrix',
            path: '/tools/lethal-company-quota-margin-matrix',
          },
          {
            goal: 'Compare scrap hauling weights against crew survival odds and next quota escalation:',
            toolName: 'Scrap Value & Quota Survival Optimization Calculator',
            path: '/tools/scrap-value-quota-survival-optimization-calculator',
          },
          {
            goal: 'Check Indoor and Outdoor Power Caps plus monster spawn weights across Titan and Artifice:',
            toolName: 'Monster Spawn Weight & Danger Rating Tool',
            path: '/tools/lethal-company-monster-danger-rating',
          },
          {
            goal: 'Calculate break-even value for the $375 Teleporter, Loud Horn, and Inverse Teleporter:',
            toolName: 'Ship Upgrades Return-on-Investment (ROI) Tool',
            path: '/tools/lethal-company-ship-upgrade-roi',
          },
          {
            goal: 'Plan terminal store purchases around daily rotating item discounts without overspending:',
            toolName: 'Store Item Discount & Budget Planner',
            path: '/tools/lethal-company-store-budget-planner',
          },
          {
            goal: 'Estimate Content Warning SpookTube ad revenue and forecast your next Company Quota target:',
            toolName: 'Lethal Company Next Quota Predictor',
            path: '/tools/lethal-company-next-quota-predictor',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Filter and Search Bar */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search Lethal Company tools"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools (e.g., quota, monster, store, teleporter, spooktube)..."
              className="w-full pl-9 pr-4 py-2 bg-[var(--bg)] border border-[var(--border)] rounded-[12px] text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] font-sans"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `All ${lethalTools.length} Tools` },
              { id: 'calculators', label: 'Calculators' },
              { id: 'planners', label: 'Planners' },
              { id: 'trackers', label: 'Trackers & Bestiary' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                  selectedCategory === cat.id
                    ? 'bg-[var(--primary)] border-[var(--primary-light)] text-black font-bold'
                    : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={lethalTools}
        onNavigate={onNavigate}
      />

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTools.map((tool, idx) => (
          <React.Fragment key={tool.id}>
            {idx === 3 && <div className="col-span-full"><AdLayout.HubInFeed /></div>}
            <ToolCard tool={tool} onSelectTool={(slug) => onNavigate(`/tools/${slug}`)} />
          </React.Fragment>
        ))}
      </div>

      {/* Mechanics Guide Section */}
      <section className="bg-[rgba(12,18,46,0.9)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
          <BookOpen className="w-5 h-5 text-[var(--primary-light)]" />
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Lethal Company & Content Warning Mechanics Overview
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[var(--text-soft)] font-sans leading-relaxed">
          <div className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="font-bold text-[var(--primary-light)] text-sm flex items-center gap-2 font-mono">
              <TrendingUp className="w-4 h-4" /> 4-Day Quota Cycle Strategy
            </h3>
            <p>
              Scrap value at the Company Building scales exponentially based on the deadline countdown: <strong>Day 1 (30%)</strong>, <strong>Day 2 (53%)</strong>, <strong>Day 3 (77%)</strong>, and <strong>Deadline Day 0 (100%)</strong>. Selling early incurs a severe cash penalty. Always hoard scrap on the ship until 0 Days Left.
            </p>
          </div>

          <div className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="font-bold text-[var(--primary-light)] text-sm flex items-center gap-2 font-mono">
              <ShieldAlert className="w-4 h-4" /> Moon Power Caps & Monsters
            </h3>
            <p>
              Each moon limits entity counts using Indoor and Outdoor Power Caps. Early moons like Experimentation cap at 4 indoor power, whereas endgame moons like <strong>Titan (18 power)</strong> and <strong>Artifice (30 power)</strong> spawn Jesters, Coil-Heads, and Old Birds in swarms.
            </p>
          </div>

          <div className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="font-bold text-[var(--accent)] text-sm flex items-center gap-2 font-mono">
              <Rocket className="w-4 h-4" /> Corpse Recovery & Teleporter ROI
            </h3>
            <p>
              When crew members perish, the Company deducts a $20 body recovery penalty fee per lost corpse. Purchasing the <strong>Standard Teleporter ($375)</strong> allows instant body retrieval, paying for itself after recovering 18–19 corpses.
            </p>
          </div>

          <div className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="font-bold text-[var(--primary-light)] text-sm flex items-center gap-2 font-mono">
              <Video className="w-4 h-4" /> SpookTube Content Warning Virality
            </h3>
            <p>
              Content Warning requires meeting subscriber view thresholds across 3-day diving cycles. Filming multiple unique monster species, recording teammate screams/ragdolls, and using Reporter Microphones generates massive view multipliers.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-[rgba(12,18,46,0.9)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border)]">
          <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
          <h2 className="text-lg sm:text-xl font-bold text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3 pt-2">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={idx} className="border border-[var(--border)] rounded-xl overflow-hidden bg-[rgba(7,11,25,0.6)]">
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-[rgba(12,18,46,0.8)] transition"
                >
                  <span className="font-semibold text-xs sm:text-sm text-[var(--text)] flex items-center gap-2">
                    <span className="text-[var(--primary-light)] font-bold font-mono">Q{idx + 1}.</span>
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[var(--primary-light)] flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--muted)] flex-shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="p-4 pt-1 border-t border-[var(--border)] text-xs sm:text-sm text-[var(--muted)] leading-relaxed font-sans bg-[rgba(12,18,46,0.3)]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Hub Above Footer Banner Ad Slot */}
      <AdLayout.HubAboveFooter />
    </div>
  );
}
