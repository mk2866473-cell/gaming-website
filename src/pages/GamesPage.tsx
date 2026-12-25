/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Gamepad2, ArrowRight, Box, Crosshair, Swords, Compass } from 'lucide-react';
import { GAMES, TOOLS, getGamePath } from '../data/gamesAndTools';
import Breadcrumbs from '../components/Breadcrumbs';
import SEOHead from '../components/SEOHead';
import ToolCard from '../components/ToolCard';
import { getGameIcon } from '../components/GameIcons';
import BrandLogo from '../components/BrandLogo';
import AdLayout from '../components/ads/AdLayout';
import HubCodesBanner from '../components/HubCodesBanner';
import PopularToolsSection from '../components/PopularToolsSection';
import HubIntroAndGuide from '../components/HubIntroAndGuide';

interface GamesPageProps {
  selectedGameSlug?: string | null;
  onNavigate: (path: string) => void;
}

export default function GamesPage({ selectedGameSlug, onNavigate }: GamesPageProps) {
  const activeGame = GAMES.find(g => g.slug === selectedGameSlug || g.id === selectedGameSlug);
  const displayedTools = TOOLS.filter(t => !activeGame || t.gameId === activeGame.id);
  const breadcrumbs = [
    { name: 'Games', path: '/games' },
    ...(activeGame ? [{ name: activeGame.name, path: getGamePath(activeGame.id) }] : [])
  ];

  return (
    <>
      <SEOHead
        title={activeGame ? `${activeGame.name} Calculators & Tools` : 'Browse Gaming Tools by Game'}
        description={activeGame ? activeGame.description : 'Find calculators, generators, and tools sorted by game: Minecraft, FPS esports, RPGs, and party games.'}
        canonicalPath={activeGame ? getGamePath(activeGame.id) : '/games'}
        breadcrumbs={breadcrumbs}
      />

      <div className="space-y-8">
        {/* Hub Top Banner Ad Slot */}
        <AdLayout.HubTop />

        {/* Dynamic Game Codes Banner if viewing a specific game like Genshin Impact */}
        {activeGame && (
          <HubCodesBanner hubPath={getGamePath(activeGame.id)} onNavigate={onNavigate} />
        )}

        <div>
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              {activeGame ? (
                <div className="w-12 h-12 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  {getGameIcon(activeGame.id, 'w-7 h-7')}
                </div>
              ) : (
                <BrandLogo size="lg" className="!rounded-[12px] shrink-0" />
              )}
              <div className="space-y-2 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight leading-tight">
                  {activeGame ? `${activeGame.name} Calculators & Tools` : 'Browse Calculators by Game'}
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-soft)] leading-relaxed max-w-3xl">
                  {activeGame ? activeGame.description : 'Select your favorite game to find tailored calculators and utilities.'}
                </p>
                <p className="text-xs font-mono text-[var(--muted)] tabular-nums">
                  {activeGame ? `${displayedTools.length} tools` : `${displayedTools.length} tools across ${GAMES.length} games`}
                </p>
              </div>
            </div>
            {activeGame && (
              <button
                type="button"
                onClick={() => onNavigate('/games')}
                className="text-xs font-semibold text-[var(--primary-light)] hover:text-[var(--accent)] self-start transition-colors shrink-0"
              >
                ← View All Games
              </button>
            )}
          </div>
        </div>

        {/* Game selection cards if no game selected */}
        {!activeGame && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GAMES.map((game) => {
              const count = TOOLS.filter(t => t.gameId === game.id).length;
              const gameHubPath = getGamePath(game.id);
              return (
                <a
                  key={game.id}
                  href={gameHubPath}
                  onClick={(e) => {
                    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                      onNavigate(gameHubPath);
                    }
                  }}
                  className="group bg-[#0c122e] hover:bg-[#121c45] border border-indigo-900/60 hover:border-violet-500/50 rounded-xl p-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-950/20 flex flex-col justify-between no-underline"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-lg bg-[#070b19] border border-indigo-950 flex items-center justify-center group-hover:border-violet-500/50 transition-colors">
                        {getGameIcon(game.id, 'w-5 h-5')}
                      </div>
                      <span className="text-xs font-mono font-medium text-slate-300 bg-[#070b19] px-2 py-0.5 rounded border border-indigo-950">
                        {count} {count === 1 ? 'Tool' : 'Tools'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {game.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {game.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-indigo-950/80 flex items-center justify-between text-xs font-semibold text-violet-400 group-hover:text-cyan-300 transition-colors">
                    <span>View {game.name} Tools</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </a>
              );
            })}
          </div>
        )}

        {/* Bespoke Intro & Guide for Genshin Impact Hub */}
        {activeGame?.id === 'genshin' && (
          <HubIntroAndGuide
            gameName="Genshin Impact"
            paragraphs={[
              'Genshin Impact progression rewards disciplined Primogem budgeting and Resin planning across multi-patch banner cycles. Limited Character Event Wishes run on a 90-pull hard pity with soft pity escalating sharply from pull 74 onward, layered with the 50/50 coin toss (or guaranteed featured 5-star after a standard-pool loss) and Capturing Radiance protection. Modeling your pull odds and upcoming patch income tells you realistically whether saved Primogems, Intertwined Fates, Welkin Moon, and Spiral Abyss clears will secure a target C0, signature weapon, or constellation before a banner ends.',
              'Once a unit is on your account, the 200 Original Resin cap forces constant trade-offs between World Boss ascension drops, Weekly Boss billets, Talent books, Mora Ley Lines, and Artifact domains. Travelers routinely score Artifact Crit Value (Crit Rate × 2 + Crit DMG) before feeding Level 20 fodder, verify Energy Recharge (ER%) breakpoints so Bursts stay off cooldown, and check Vaporize, Melt, or Quicken reaction multipliers to maximize every resin refresh.',
            ]}
            guideItems={[
              {
                goal: 'Calculate 5-star pull odds using current pity, 50/50 status, and saved wishes:',
                toolName: 'Genshin Impact Wish & Pity Calculator',
                path: '/tools/genshin-pity-calculator',
              },
              {
                goal: 'Project total Primogems and Fates earned before a featured banner closes:',
                toolName: 'Genshin Primogem & Wish Income Planner',
                path: '/tools/genshin-primogem-wish-income-planner',
              },
              {
                goal: 'Score artifacts by Crit Value (CR × 2 + CD) to filter strongbox fodder:',
                toolName: 'Genshin Artifact Crit Value (CV) Calculator',
                path: '/tools/genshin-artifact-cv-calculator',
              },
              {
                goal: 'Track exact local refill times up to the 200 Original Resin cap:',
                toolName: 'Genshin Impact Resin Refill & Cap Timer',
                path: '/tools/genshin-resin-calculator',
              },
              {
                goal: 'Count World Boss mats, Hero’s Wit, and Mora needed from Level 1 to 90:',
                toolName: 'Genshin Character Ascension & Mora Planner',
                path: '/tools/genshin-ascension-calculator',
              },
              {
                goal: 'Check Energy Recharge (ER%) targets for consistent team Burst rotations:',
                toolName: 'Genshin Energy Recharge & Burst Calculator',
                path: '/tools/genshin-energy-recharge-calculator',
              },
            ]}
            onNavigate={onNavigate}
          />
        )}

        {/* Bespoke Intro & Guide for Esports & Competitive Hub */}
        {activeGame?.id === 'esports' && (
          <HubIntroAndGuide
            gameName="Esports & Competitive"
            paragraphs={[
              'Esports & Competitive organizers and LAN squads spend just as much time balancing pickup lobbies and verifying payout splits as practicing in-game mechanics. In five-on-five custom scrims or collegiate leagues across shooters and MOBAs, uneven average team MMR turns best-of-one matches into quick blowouts unless captains group players fairly by rating, role coverage, and recent win strength. Fair automated squad balancing also speeds up community custom nights where rotating ten players manually between voice channels otherwise wastes valuable match time.',
              'Once rosters are set, tournament admins need clean Single Elimination or Double Elimination bracket seeding so top-ranked seeds avoid early round collisions and Grand Finals losers-bracket resets stay clearly structured. After championships wrap up, team captains, coaches, and prize coordinators calculate exact prize pool payouts across organization cuts, coach percentages, player splits, and platform or processing fees to eliminate post-event disputes. These three dedicated competitive organizers cover custom team drafting, seeded brackets, and tournament payout math from lobby setup through final prize distribution.',
            ]}
            guideItems={[
              {
                goal: 'Balance custom 5v5 scrims and Discord pickup lobbies by player MMR and rating tiers:',
                toolName: 'Esports Team Generator & MMR Balancer',
                path: '/tools/team-generator',
              },
              {
                goal: 'Generate seeded Single Elimination or Double Elimination brackets with automatic bye handling:',
                toolName: 'Esports Tournament Bracket & Seed Generator',
                path: '/tools/tournament-bracket-generator',
              },
              {
                goal: 'Calculate exact tournament winnings after org cuts, coach shares, and equal player splits:',
                toolName: 'Esports Prize Pool Split Calculator',
                path: '/tools/esports-prize-pool-split-calculator',
              },
            ]}
            onNavigate={onNavigate}
          />
        )}

        {/* Bespoke Intro & Guide for Gaming Utilities (General) Hub */}
        {activeGame?.id === 'general' && (
          <HubIntroAndGuide
            gameName="Gaming Utilities"
            paragraphs={[
              "General Gaming Utilities solve the everyday table, party-lobby, and decision bottlenecks that span nearly every multiplayer squad night and tabletop RPG session. Whether a four-player squad spends ten minutes arguing over which Battle Royale map POI to land at, a group of friends cannot pick tonight's co-op game mode, or a streamer wants fast viewer challenges, objective randomizers break decision paralysis cleanly without bias or repetitive host picks. Keeping probability math visible also ensures custom challenges and house rules stay genuinely fair.",
              'For Dungeons & Dragons, Pathfinder, and campaign tabletop players without physical dice handy—or anyone rolling multi-dice damage formulas like 8d6 Fireball or Advantage d20 checks—a polyhedral probability dice roller tracks exact sums, critical rolls, and statistical odds in seconds. Pairing weighted spin wheels for game-night choices with unbiased battle royale landing-zone and loadout challenges turns indecisive lobbies into instant action across shooters, survival co-op runs, and Friday RPG campaigns.',
            ]}
            guideItems={[
              {
                goal: 'Spin a weighted custom decision wheel to pick co-op games, penalties, or party challenges:',
                toolName: 'Gaming Decision Wheel & Drop Picker',
                path: '/tools/gaming-decision-wheel',
              },
              {
                goal: 'Roll multi-dice d4 through d100 tabletop formulas and view exact Advantage odds:',
                toolName: 'RPG Polyhedral Dice Roller & Probabilities',
                path: '/tools/gaming-coin-flip-dice-roller',
              },
              {
                goal: 'Roll random Battle Royale landing POIs and fun weapon loadout constraints for squad matches:',
                toolName: 'Battle Royale Drop Spot & Loadout Randomizer',
                path: '/tools/gaming-drop-spot-randomizer',
              },
            ]}
            onNavigate={onNavigate}
          />
        )}

        {/* Bespoke Intro & Guide for FPS & Aim Esports Hub */}
        {activeGame?.id === 'fps' && (
          <HubIntroAndGuide
            gameName="FPS & Aim Esports"
            paragraphs={[
              'FPS & Aim Esports competitors obsess over consistent 1:1 muscle memory, clean visual clarity, and hardware responsiveness across Valorant, Counter-Strike 2, Apex Legends, Call of Duty, and Overwatch 2. Because every game engine uses different yaw scaling factors and field-of-view math, players match physical mouse travel in cm/360 and effective DPI (DPI × in-game sensitivity) before switching titles or tuning zoomed ADS multipliers. Benchmarking raw reaction time milliseconds, 1000Hz–8000Hz mouse polling stability, and true DPI sensor accuracy ensures aim inconsistencies come from practice rather than hidden hardware drift.',
              'Beyond sensitivity conversion, tactical FPS players compare weapon Time-To-Kill curves across chest, headshot, and body-armor breakpoints, stretch 4:3 or 16:10 resolutions cleanly without distorting crosshair thickness, track match headshot percentages, and check round-by-round buy economy margins. Whether you are copying a pro Valorant crosshair code, converting CS2 sensitivity to Apex Legends at exact 1:1 turn distance, or diagnosing ping and input delay latency spikes before tournament matches, these fifteen utilities put calibrated competitive FPS math in one hub.',
            ]}
            guideItems={[
              {
                goal: 'Convert mouse sensitivity 1:1 between Valorant, CS2, Apex Legends, Overwatch 2, and Call of Duty:',
                toolName: 'Universal Mouse Sensitivity & 1:1 Aim Converter',
                path: '/tools/universal-mouse-sensitivity-converter',
              },
              {
                goal: 'Calculate exact physical cm/360 and inches/360 turn distance from DPI and sensitivity:',
                toolName: 'Mouse DPI to cm/360 Turn Distance Calculator',
                path: '/tools/dpi-cm-360-calculator',
              },
              {
                goal: 'Compare your Valorant or tac-shooter eDPI against pro tier averages and low/medium/high ranges:',
                toolName: 'Valorant eDPI & Pro Sensitivity Benchmark',
                path: '/tools/fps-valorant-edpi-benchmark',
              },
              {
                goal: 'Design custom static or dynamic FPS crosshairs and export ready-to-import game codes:',
                toolName: 'Crosshair Generator & Live Code Previewer',
                path: '/tools/crosshair-generator',
              },
              {
                goal: 'Compare raw Time-To-Kill (TTK) milliseconds across RPM, damage drop-off, and headshot multipliers:',
                toolName: 'Weapon Time-To-Kill (TTK) Comparison',
                path: '/tools/ttk-time-to-kill-calculator',
              },
              {
                goal: 'Convert horizontal/vertical FOV and stretched 4:3 or 16:10 aspect ratios across shooters:',
                toolName: 'FOV & Aspect Ratio Stretched Converter',
                path: '/tools/fov-aspect-ratio-calculator',
              },
            ]}
            onNavigate={onNavigate}
          />
        )}

        {/* Popular Tools Section (when viewing a specific game hub) */}
        {activeGame && (
          <PopularToolsSection
            tools={displayedTools}
            onNavigate={onNavigate}
          />
        )}

        {/* Tools belonging to active game (or all tools) */}
        <div>
          <h2 className="text-lg font-bold text-white mb-4">
            {activeGame ? `${activeGame.name} Utilities (${displayedTools.length})` : 'All Available Game Tools'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TOOLS.filter(t => !activeGame || t.gameId === activeGame.id).map((tool, idx) => (
              <React.Fragment key={tool.id}>
                {idx === 9 && <AdLayout.HubInFeed />}
                <ToolCard
                  tool={tool}
                  onSelectTool={(slug) => onNavigate(`/tools/${slug}`)}
                />
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Hub Above Footer Banner Ad Slot */}
        <AdLayout.HubAboveFooter />
      </div>
    </>
  );
}
