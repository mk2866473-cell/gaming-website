/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Gift,
  Shield,
  Layers,
  Calculator,
  Clock,
  HelpCircle,
  BookOpen,
  Check,
  Share2,
  ChevronDown,
  ChevronUp,
  Search,
  Award,
  Info
} from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import AdLayout from '../components/ads/AdLayout';
import ToolCard from '../components/ToolCard';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';
import { TOOLS } from '../data/gamesAndTools';
import { MonopolyGoIcon } from '../components/GameIcons';
import HubCodesBanner from '../components/HubCodesBanner';

interface MonopolyGoHubPageProps {
  onNavigate: (path: string) => void;
}

export default function MonopolyGoHubPage({ onNavigate }: MonopolyGoHubPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Filter tools for Monopoly GO
  const mogoTools = useMemo(() => {
    return TOOLS.filter(
      (t) => t.gameId === 'mogo' || t.tags.includes('monopoly go') || t.tags.includes('mogo')
    );
  }, []);

  const filteredTools = useMemo(() => {
    return mogoTools.filter((tool) => {
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' || tool.categoryId === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [mogoTools, searchQuery, selectedCategory]);

  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    { name: 'Monopoly GO!', path: '/games/monopoly-go' }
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
      question: 'When is the best time to open the 800-Star Vault in Monopoly GO?',
      answer: 'Always open the 800-Star Vault during a Sticker Boom flash event (+50% extra stickers per pack) to maximize new 4-star and 5-star cards along with the Wild Sticker.'
    },
    {
      question: 'How do Safe Exchange sticker trades work?',
      answer: 'When sending a sticker trade, toggle "Make an exchange!" in-game so both players must accept the trade proposal before stickers leave your inventory, protecting against sticker scams.'
    },
    {
      question: 'How often are new free dice links released?',
      answer: 'Scopely releases 2 to 4 official free dice links daily via social channels, yielding 50 to 100 extra free dice rolls per day.'
    },
    {
      question: 'What is Builder\'s Bash and how much cash does it save?',
      answer: 'Builder\'s Bash is a daily flash event that reduces landmark upgrade cash costs by 30% to 50%, allowing you to clear full boards for significantly less cash.'
    }
  ];

  return (
    <div className="space-y-8 font-sans text-[var(--text)]">
      <SEOHead
        title="Monopoly GO Tools Hub 2026 – Free Dice Links, Sticker Tracker & Trade Matcher"
        description="Comprehensive suite of 6 Monopoly GO tools: Album Sticker & Duplicate Vault Tracker, Safe Exchange Trade Matcher, Verified Daily Free Dice Links, Flash Event Timers, Shield Finder, and Board Upgrade Cost Planner."
        canonicalPath="/games/monopoly-go"
      />

      {/* Hub Top Banner Ad Slot */}
      <AdLayout.HubTop />

      {/* Dynamic Game Codes Banner */}
      <HubCodesBanner hubPath="/games/monopoly-go" onNavigate={onNavigate} />

      {/* Unified Hub Header */}
      <div className="space-y-4">
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <MonopolyGoIcon className="w-7 h-7" />
              </div>
              <div className="space-y-2 max-w-2xl">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  Monopoly GO! Toolkit & Strategy Hub
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed">
                  Claim verified daily free dice rolls, track sticker album vault stars, evaluate safe exchange trade ratios, and calculate Builder's Bash board upgrades.
                </p>
                <div className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {mogoTools.length} tools
                </div>
              </div>
            </div>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 self-start md:self-center px-4 py-2.5 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text)] font-medium text-xs transition-colors border border-[var(--border)] shrink-0"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[var(--primary-light)]" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Link Copied!' : 'Share Hub'}</span>
            </button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--border)]">
            <div className="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Daily Free Dice</div>
              <div className="text-lg font-bold text-[var(--primary-light)]">50–100 Rolls</div>
            </div>
            <div className="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Wild Sticker Vault</div>
              <div className="text-lg font-bold text-[var(--primary-light)]">800 Stars</div>
            </div>
            <div className="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Trade Security</div>
              <div className="text-lg font-bold text-[var(--primary-light)]">Safe Exchange</div>
            </div>
            <div className="bg-[var(--surface-raised)] p-3 rounded-xl border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Update Status</div>
              <div className="text-lg font-bold text-[var(--primary-light)]">Live & Tested</div>
            </div>
          </div>
        </div>
      </div>

      {/* Hub Intro & Tool Selection Guide */}
      <HubIntroAndGuide
        gameName="Monopoly GO!"
        paragraphs={[
          'Monopoly GO! turns fast-paced board rolls into tightly timed resource management across daily free dice links, 800-Star Wild Sticker vaults, and flash event windows. Because rolling recklessly at high multipliers between tournaments wastes thousands of dice, veteran tycoons synchronize Sticker Boom (+50% extra stickers per pack), Wheel Boost, Mega Heist, and High Roller (+500x multiplier) schedules before burning dice reserves or opening saved vaults. On the trading side, fair Safe Exchange ratios prevent duplicate losses while tracking 4-star, 5-star, and time-limited Golden Blitz stickers needed to close album sets cleanly.',
          "Every landmark upgrade also forces careful cash math. Leaving large Bank Heist balances idle risks heavy raids, while waiting for Builder's Bash discounts slashes 25-house board completion costs by 30% to 50% and unlocks steady Net Worth milestone rewards. Whether you are claiming verified daily Scopely free dice links, weighing Shutdown shield upkeep against rebuild fees, or budgeting dice needed for solo event milestone tiers and Partner Event token milestones, these Monopoly GO calculators keep every roll and sticker trade working toward full album completion.",
        ]}
        guideItems={[
          {
            goal: 'Plan dice rolls needed to clear Solo Milestone tiers and Partner Event token checkpoints:',
            toolName: 'Monopoly GO Dice Goal Calculator',
            path: '/tools/monopoly-go-dice-goal-calculator',
          },
          {
            goal: 'Claim verified daily Scopely free dice links and track redeemed Partner Event rewards:',
            toolName: 'Monopoly GO Verified Free Dice Links & Daily Claim Tracker',
            path: '/tools/mogo-free-dice-links',
          },
          {
            goal: 'Track missing album stickers and time your 800-Star Vault opening with Sticker Boom:',
            toolName: 'Monopoly GO Album Sticker & Duplicate Vault Tracker',
            path: '/tools/mogo-sticker-tracker',
          },
          {
            goal: 'Verify 4-star, 5-star, and Golden Blitz star ratios for Safe Exchange sticker trades:',
            toolName: 'Monopoly GO Safe Exchange Trade Matcher & Value Calculator',
            path: '/tools/mogo-trade-matching',
          },
          {
            goal: 'Follow live countdowns for High Roller, Wheel Boost, Sticker Boom, and Mega Heist windows:',
            toolName: 'Monopoly GO Flash Event Timers & Schedule Clock',
            path: '/tools/mogo-event-timers',
          },
          {
            goal: "Estimate 25-house board cash costs, Builder's Bash discounts, and landmark shield risk:",
            toolName: 'Monopoly GO Board Upgrade & Net Worth Cost Planner',
            path: '/tools/mogo-upgrade-cost-planner',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Filter and Search Bar */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search Monopoly GO tools"
              placeholder="Search Monopoly GO tools (e.g. Free Dice, Sticker Tracker, Trade Matcher, High Roller)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[var(--primary)] text-white font-bold'
                  : 'bg-[var(--bg)] text-[var(--muted)] hover:text-white border border-[var(--border)]'
              }`}
            >
              All Tools ({mogoTools.length})
            </button>
            <button
              onClick={() => setSelectedCategory('trackers')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'trackers'
                  ? 'bg-[var(--primary)] text-white font-bold'
                  : 'bg-[var(--bg)] text-[var(--muted)] hover:text-white border border-[var(--border)]'
              }`}
            >
              Trackers & Links
            </button>
            <button
              onClick={() => setSelectedCategory('calculators')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'calculators'
                  ? 'bg-[var(--primary)] text-white font-bold'
                  : 'bg-[var(--bg)] text-[var(--muted)] hover:text-white border border-[var(--border)]'
              }`}
            >
              Calculators
            </button>
          </div>
        </div>
      </div>

      {/* Popular Tools Section */}
      <PopularToolsSection
        tools={mogoTools}
        onNavigate={onNavigate}
      />

      {/* Tools Grid */}
      <div>
        <div className="flex items-stretch gap-3 mb-4">
          <span aria-hidden="true" className="w-1 rounded-full bg-[var(--primary)] shrink-0" />
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--primary-light)]" />
            Monopoly GO Tools ({filteredTools.length})
          </h2>
        </div>

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 3 && <div className="col-span-full"><AdLayout.HubInFeed /></div>}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate('/tools/' + slug)}
                />
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-[rgba(12,18,46,0.4)] border border-[var(--border)] rounded-2xl">
            <Info className="w-8 h-8 text-[var(--muted)] mx-auto mb-3" />
            <p className="text-[var(--muted)] text-sm">No Monopoly GO tools match your search filter.</p>
          </div>
        )}
      </div>

      {/* Strategy Guide */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--primary-light)]" />
          Monopoly GO High-Multiplier Strategy Guide
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[var(--text-soft)] leading-relaxed">
          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-[var(--primary-light)]" />
              1. Daily Free Dice Link Redemption
            </h3>
            <p>
              Claim official reward links daily to collect 50 to 100 bonus dice rolls. Links expire after a few days, so redeem them regularly.
            </p>
          </div>

          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[var(--primary-light)]" />
              2. Flash Event Stacking (Wheel Boost + High Roller)
            </h3>
            <p>
              Log into the game during overlapping flash event windows. Stacking Wheel Boost (2x spins) with Sticker Boom (+50% cards) yields quadruple sticker rewards.
            </p>
          </div>

          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-[var(--primary-light)]" />
              3. Builder's Bash & Board Upgrades
            </h3>
            <p>
              Avoid spending cash on individual landmark upgrades throughout the day. Save cash and upgrade full boards exclusively during Builder's Bash (-30% / -50% cash cost).
            </p>
          </div>

          <div className="bg-[rgba(7,11,25,0.6)] p-5 rounded-xl border border-[var(--border)] space-y-2">
            <h3 className="text-sm font-bold text-[var(--primary-light)] flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[var(--primary-light)]" />
              4. Safe Exchange Sticker Trading
            </h3>
            <p>
              Never trade valuable 5-star cards without activating in-game Safe Exchange. This forces both players to confirm the trade proposal before cards transfer.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="bg-[rgba(12,18,46,0.6)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[var(--primary-light)]" />
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-[rgba(7,11,25,0.6)] border border-[var(--border)] rounded-xl overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                className="w-full text-left p-4 text-xs sm:text-sm font-bold text-white flex items-center justify-between gap-4"
              >
                <span>{faq.question}</span>
                {openFaqIndex === idx ? (
                  <ChevronUp className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--muted)] shrink-0" />
                )}
              </button>
              {openFaqIndex === idx && (
                <div className="px-4 pb-4 pt-1 text-xs text-[var(--text-soft)] border-t border-[var(--border)] leading-relaxed">
                  {faq.answer}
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
