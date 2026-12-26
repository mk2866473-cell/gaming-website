/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Code-split SearchModal so it only loads on demand when opened
const SearchModal = React.lazy(() => import('./components/SearchModal'));

// Code-split pages for instant initial page loads
const HomePage = React.lazy(() => import('./pages/HomePage'));
const MinecraftHubPage = React.lazy(() => import('./pages/MinecraftHubPage'));
const RobloxHubPage = React.lazy(() => import('./pages/RobloxHubPage'));
const FortniteHubPage = React.lazy(() => import('./pages/FortniteHubPage'));
const PokemonGoHubPage = React.lazy(() => import('./pages/PokemonGoHubPage'));
const PalworldHubPage = React.lazy(() => import('./pages/PalworldHubPage'));
const HelldiversHubPage = React.lazy(() => import('./pages/HelldiversHubPage'));
const Ps99HubPage = React.lazy(() => import('./pages/Ps99HubPage'));
const TheFirstDescendantHubPage = React.lazy(() => import('./pages/TheFirstDescendantHubPage'));
const OnceHumanHubPage = React.lazy(() => import('./pages/OnceHumanHubPage'));
const WutheringWavesHubPage = React.lazy(() => import('./pages/WutheringWavesHubPage'));
const ZenlessZoneZeroHubPage = React.lazy(() => import('./pages/ZenlessZoneZeroHubPage'));
const HsrHubPage = React.lazy(() => import('./pages/HsrHubPage'));
const PokemonHubPage = React.lazy(() => import('./pages/PokemonHubPage'));
const OsrsHubPage = React.lazy(() => import('./pages/OsrsHubPage'));
const PubgMobileHubPage = React.lazy(() => import('./pages/PubgMobileHubPage'));
const FreeFireHubPage = React.lazy(() => import('./pages/FreeFireHubPage'));
const LolHubPage = React.lazy(() => import('./pages/LolHubPage'));
const ValorantHubPage = React.lazy(() => import('./pages/ValorantHubPage'));
const Cs2HubPage = React.lazy(() => import('./pages/Cs2HubPage'));
const CodHubPage = React.lazy(() => import('./pages/CodHubPage'));
const EafcHubPage = React.lazy(() => import('./pages/EafcHubPage'));
const Dota2HubPage = React.lazy(() => import('./pages/Dota2HubPage'));
const ApexHubPage = React.lazy(() => import('./pages/ApexHubPage'));
const RocketLeagueHubPage = React.lazy(() => import('./pages/RocketLeagueHubPage'));
const BrawlStarsHubPage = React.lazy(() => import('./pages/BrawlStarsHubPage'));
const TypeSoulHubPage = React.lazy(() => import('./pages/TypeSoulHubPage'));
const Bg3HubPage = React.lazy(() => import('./pages/Bg3HubPage'));
const LethalCompanyHubPage = React.lazy(() => import('./pages/LethalCompanyHubPage'));
const StarfieldHubPage = React.lazy(() => import('./pages/StarfieldHubPage'));
const EnshroudedHubPage = React.lazy(() => import('./pages/EnshroudedHubPage'));
const NightingaleHubPage = React.lazy(() => import('./pages/NightingaleHubPage'));
const CrkHubPage = React.lazy(() => import('./pages/CrkHubPage'));
const AfkjHubPage = React.lazy(() => import('./pages/AfkjHubPage'));
const MonopolyGoHubPage = React.lazy(() => import('./pages/MonopolyGoHubPage'));
const SevenKnightsHubPage = React.lazy(() => import('./pages/SevenKnightsHubPage'));
const CoinMasterHubPage = React.lazy(() => import('./pages/CoinMasterHubPage'));
const GrowAGardenHubPage = React.lazy(() => import('./pages/GrowAGardenHubPage'));
const GtaOnlineHubPage = React.lazy(() => import('./pages/GtaOnlineHubPage'));
const Gta6HubPage = React.lazy(() => import('./pages/Gta6HubPage'));
const PcToolsHubPage = React.lazy(() => import('./pages/PcToolsHubPage'));
const DeviceTestersHubPage = React.lazy(() => import('./pages/DeviceTestersHubPage'));
const CreatorToolsHubPage = React.lazy(() => import('./pages/CreatorToolsHubPage'));
const ToolsDirectoryPage = React.lazy(() => import('./pages/ToolsDirectoryPage'));
const ToolDetailPage = React.lazy(() => import('./pages/ToolDetailPage'));
const GamesPage = React.lazy(() => import('./pages/GamesPage'));
const CategoriesPage = React.lazy(() => import('./pages/CategoriesPage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));
const PrivacyPolicyPage = React.lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = React.lazy(() => import('./pages/TermsPage'));
const DisclaimerPage = React.lazy(() => import('./pages/DisclaimerPage'));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));
const CodesIndexPage = React.lazy(() => import('./pages/CodesIndexPage'));
const CodesDetailPage = React.lazy(() => import('./pages/CodesDetailPage'));
const QaIndexPage = React.lazy(() => import('./pages/QaIndexPage'));
const QaGameHubPage = React.lazy(() => import('./pages/QaGameHubPage'));
const QaDetailPage = React.lazy(() => import('./pages/QaDetailPage'));
const ResetTimersPage = React.lazy(() => import('./pages/ResetTimersPage'));

import { getToolBySlug, resolveCanonicalGamePath } from './data/gamesAndTools';
import AdLayout from './components/ads/AdLayout';

const RETIRED_TOOL_REDIRECTS: Record<string, string> = {
  'robux-calculator': 'robux-to-usd-calculator',
  'roblox-tax-calculator': 'robux-tax-calculator',
  'blox-fruits-calculator': 'blox-fruits-trading-calculator',
  'blox-fruits-stat-reset-planner': 'blox-fruits-stat-calculator',
  'roblox-developer-earnings-calculator': 'roblox-group-payout-calculator'
};

const NON_GAME_TOP_LEVEL_ROUTES = new Set([
  '/',
  '/tools',
  '/games',
  '/categories',
  '/about',
  '/privacy',
  '/terms',
  '/disclaimer',
  '/reset-timers',
  '/codes',
  '/qa',
  '/pc-tools',
  '/device-testers',
  '/creator-tools'
]);

function resolveRedirectedRoute(path: string): string {
  const [pathname, query = ''] = path.split('?');
  const clean = (pathname === '/' ? '/' : pathname.replace(/\/+$/, '')) || '/';

  if (clean.startsWith('/tools/')) {
    const slug = clean.replace('/tools/', '');
    const targetSlug = RETIRED_TOOL_REDIRECTS[slug];
    if (targetSlug) {
      return `/tools/${targetSlug}${query ? `?${query}` : ''}`;
    }
  }

  // Redirect /games?game=<slug-or-alias> to canonical /games/<slug>
  if (clean === '/games' && query) {
    const params = new URLSearchParams(query);
    const gameParam = params.get('game');
    if (gameParam) {
      const canonicalHub = resolveCanonicalGamePath(gameParam);
      if (canonicalHub) {
        params.delete('game');
        const remaining = params.toString();
        return `${canonicalHub}${remaining ? `?${remaining}` : ''}`;
      }
    }
  }

  // Redirect /games/<alias> (e.g. /games/hsr, /games/pet-simulator-99, /games/pokemon-go) to canonical /games/<slug>
  if (clean.startsWith('/games/')) {
    const sub = clean.slice('/games/'.length);
    if (sub && !sub.includes('/')) {
      const canonicalHub = resolveCanonicalGamePath(sub);
      if (canonicalHub && canonicalHub !== clean) {
        return `${canonicalHub}${query ? `?${query}` : ''}`;
      }
    }
  }

  // Redirect legacy single-segment game hub paths (e.g. /minecraft, /roblox, /ps99, /helldivers-2) to /games/<slug>
  if (!NON_GAME_TOP_LEVEL_ROUTES.has(clean) && !clean.includes('/', 1)) {
    const seg = clean.slice(1);
    const canonicalHub = resolveCanonicalGamePath(seg);
    if (canonicalHub && canonicalHub !== clean) {
      return `${canonicalHub}${query ? `?${query}` : ''}`;
    }
  }

  return path;
}

export default function App() {
  // Parse current route from window.location (clean HTML5 pathname) without any page-load history rewrites
  const getInitialPath = (): string => {
    // 1. Handle GitHub Pages 404 SPA redirect stored in sessionStorage (if any)
    if (typeof window !== 'undefined' && window.sessionStorage?.redirect) {
      const redirectUrl = window.sessionStorage.redirect;
      delete window.sessionStorage.redirect;
      try {
        const url = new URL(redirectUrl);
        return (url.pathname + url.search) || '/';
      } catch {
        // ignore and fallback
      }
    }

    // 2. Handle GitHub Pages query parameter (?p=/tools/slug or ?/tools/slug)
    const search = typeof window !== 'undefined' ? window.location.search : '';
    if (search && search.startsWith('?/')) {
      const decoded = decodeURIComponent(search.slice(1).replace(/~and~/g, '&'));
      return decoded || '/';
    }
    const searchParams = new URLSearchParams(search);
    if (searchParams.has('p')) {
      return searchParams.get('p') || '/';
    }

    // 3. Backward compatibility: if user hits a legacy hash URL (#/tools/slug)
    if (typeof window !== 'undefined' && window.location.hash && window.location.hash.startsWith('#')) {
      const hashPath = window.location.hash.replace(/^#\/?/, '/');
      if (hashPath && hashPath !== '/') {
        return hashPath;
      }
    }

    // 4. Standard clean URL pathname + search query
    const path = typeof window !== 'undefined' ? window.location.pathname : '/';
    return `${path}${search}` || '/';
  };

  const [currentRoute, setCurrentRoute] = useState<string>(getInitialPath());
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  // Sync route on popstate and hashchange
  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentRoute(getInitialPath());
      window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Global hotkey: Cmd+K / Ctrl+K to toggle instant search modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Track page views in Google Analytics on route change
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'page_view', {
        page_path: currentRoute,
        page_title: document.title,
        page_location: window.location.href,
      });
    }
  }, [currentRoute]);

  // If user lands on or navigates to a retired tool URL, rewrite URL cleanly to the surviving tool URL
  useEffect(() => {
    const redirected = resolveRedirectedRoute(currentRoute);
    if (redirected !== currentRoute && typeof window !== 'undefined') {
      window.history.replaceState(null, '', redirected);
      setCurrentRoute(redirected);
    }
  }, [currentRoute]);

  // Programmatic navigate function using HTML5 clean URLs (No hash!)
  const navigate = (path: string) => {
    const rawCleanPath = path.startsWith('/') ? path : `/${path}`;
    const cleanPath = resolveRedirectedRoute(rawCleanPath);
    if (window.location.pathname + window.location.search !== cleanPath) {
      window.history.pushState(null, '', cleanPath);
    }
    setCurrentRoute(cleanPath);
    window.scrollTo(0, 0);
  };

  // Route resolver
  const renderCurrentPage = () => {
    const rawPath = currentRoute.split('?')[0];
    const cleanRoute = (rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '')) || '/';
    const queryString = currentRoute.includes('?') ? currentRoute.split('?')[1] : '';
    const queryParams = new URLSearchParams(queryString);

    // 1. Home
    if (cleanRoute === '/' || cleanRoute === '') {
      return (
        <HomePage
          onNavigate={navigate}
          onOpenSearch={() => setIsSearchOpen(true)}
        />
      );
    }

    // 2. Dedicated Minecraft Hub
    if (cleanRoute === '/minecraft' || cleanRoute === '/games/minecraft') {
      return <MinecraftHubPage onNavigate={navigate} />;
    }

    // 3. Dedicated Roblox Hub
    if (cleanRoute === '/roblox' || cleanRoute === '/games/roblox') {
      return <RobloxHubPage onNavigate={navigate} />;
    }

    // 4. Dedicated Fortnite Hub
    if (cleanRoute === '/fortnite' || cleanRoute === '/games/fortnite') {
      return <FortniteHubPage onNavigate={navigate} />;
    }

    // 5. Dedicated Pokémon GO Hub
    if (cleanRoute === '/pokemongo' || cleanRoute === '/games/pokemongo') {
      return <PokemonGoHubPage onNavigate={navigate} />;
    }

    // 5.1 Dedicated Pokémon (Mainline) Hub
    if (cleanRoute === '/pokemon' || cleanRoute === '/games/pokemon') {
      return <PokemonHubPage onNavigate={navigate} />;
    }

    // 5.2 Dedicated Old School RuneScape Hub
    if (cleanRoute === '/osrs' || cleanRoute === '/games/osrs' || cleanRoute === '/old-school-runescape' || cleanRoute === '/games/old-school-runescape') {
      return <OsrsHubPage onNavigate={navigate} />;
    }

    // 5.3 Dedicated PUBG Mobile & BGMI Hub
    if (cleanRoute === '/pubg-mobile' || cleanRoute === '/games/pubg-mobile' || cleanRoute === '/bgmi' || cleanRoute === '/games/bgmi') {
      return <PubgMobileHubPage onNavigate={navigate} />;
    }

    // 5.4 Dedicated Free Fire & Free Fire MAX Hub
    if (cleanRoute === '/free-fire' || cleanRoute === '/games/free-fire' || cleanRoute === '/free-fire-max' || cleanRoute === '/games/free-fire-max') {
      return <FreeFireHubPage onNavigate={navigate} />;
    }

    // 5.5 Dedicated League of Legends Hub
    if (cleanRoute === '/league-of-legends' || cleanRoute === '/games/league-of-legends' || cleanRoute === '/lol' || cleanRoute === '/games/lol') {
      return <LolHubPage onNavigate={navigate} />;
    }

    // 5.6 Dedicated Valorant Hub
    if (cleanRoute === '/valorant' || cleanRoute === '/games/valorant') {
      return <ValorantHubPage onNavigate={navigate} />;
    }

    // 5.7 Dedicated Counter-Strike 2 Hub
    if (cleanRoute === '/cs2' || cleanRoute === '/games/cs2' || cleanRoute === '/counter-strike-2' || cleanRoute === '/games/counter-strike-2') {
      return <Cs2HubPage onNavigate={navigate} />;
    }

    // 5.8 Dedicated Call of Duty Hub
    if (cleanRoute === '/cod' || cleanRoute === '/games/cod' || cleanRoute === '/call-of-duty' || cleanRoute === '/games/call-of-duty') {
      return <CodHubPage onNavigate={navigate} />;
    }

    // 5.9 Dedicated EA FC Hub
    if (cleanRoute === '/eafc' || cleanRoute === '/games/eafc' || cleanRoute === '/ea-fc' || cleanRoute === '/games/ea-fc') {
      return <EafcHubPage onNavigate={navigate} />;
    }

    // 5.10 Dedicated Dota 2 Hub
    if (cleanRoute === '/dota2' || cleanRoute === '/dota-2' || cleanRoute === '/games/dota2' || cleanRoute === '/games/dota-2') {
      return <Dota2HubPage onNavigate={navigate} />;
    }

    // 5.11 Dedicated Apex Legends Hub
    if (cleanRoute === '/apex' || cleanRoute === '/apex-legends' || cleanRoute === '/games/apex' || cleanRoute === '/games/apex-legends') {
      return <ApexHubPage onNavigate={navigate} />;
    }

    // 5.12 Dedicated Rocket League Hub
    if (cleanRoute === '/rl' || cleanRoute === '/rocket-league' || cleanRoute === '/games/rl' || cleanRoute === '/games/rocket-league') {
      return <RocketLeagueHubPage onNavigate={navigate} />;
    }

    // 5.13 Dedicated Brawl Stars Hub
    if (cleanRoute === '/brawl-stars' || cleanRoute === '/brawlstars' || cleanRoute === '/games/brawlstars' || cleanRoute === '/games/brawl-stars') {
      return <BrawlStarsHubPage onNavigate={navigate} />;
    }

    // 6. Dedicated Palworld Hub
    if (cleanRoute === '/games/palworld' || cleanRoute === '/palworld' || cleanRoute === '/games/palworld/') {
      return <PalworldHubPage onNavigate={navigate} />;
    }

    // 7. Dedicated Genshin Impact Hub / Filter
    if (cleanRoute === '/genshin' || cleanRoute === '/games/genshin') {
      return <GamesPage selectedGameSlug="genshin" onNavigate={navigate} />;
    }

    // 7.0 Dedicated FPS & Aim Esports, Esports & Competitive, and Gaming Utilities Hubs
    if (cleanRoute === '/fps' || cleanRoute === '/games/fps') {
      return <GamesPage selectedGameSlug="fps" onNavigate={navigate} />;
    }
    if (cleanRoute === '/esports' || cleanRoute === '/games/esports') {
      return <GamesPage selectedGameSlug="esports" onNavigate={navigate} />;
    }
    if (cleanRoute === '/general' || cleanRoute === '/games/general') {
      return <GamesPage selectedGameSlug="general" onNavigate={navigate} />;
    }

    // 7.1 Dedicated Helldivers 2 Hub / Filter
    if (cleanRoute === '/helldivers-2' || cleanRoute === '/games/helldivers-2' || cleanRoute === '/helldivers2') {
      return <HelldiversHubPage onNavigate={navigate} />;
    }

    // 7.2 Dedicated Pet Simulator 99 Hub
    if (cleanRoute === '/ps99' || cleanRoute === '/pet-simulator-99' || cleanRoute === '/games/ps99' || cleanRoute === '/games/pet-simulator-99') {
      return <Ps99HubPage onNavigate={navigate} />;
    }

    // 7.3 Dedicated The First Descendant Hub
    if (cleanRoute === '/tfd' || cleanRoute === '/the-first-descendant' || cleanRoute === '/games/tfd' || cleanRoute === '/games/the-first-descendant') {
      return <TheFirstDescendantHubPage onNavigate={navigate} />;
    }

    // 7.4 Dedicated Once Human Hub
    if (cleanRoute === '/once-human' || cleanRoute === '/oncehuman' || cleanRoute === '/games/once-human' || cleanRoute === '/games/oncehuman') {
      return <OnceHumanHubPage onNavigate={navigate} />;
    }

    // 7.5 Dedicated Wuthering Waves Hub
    if (cleanRoute === '/wuthering-waves' || cleanRoute === '/wuwa' || cleanRoute === '/games/wuthering-waves' || cleanRoute === '/games/wuwa') {
      return <WutheringWavesHubPage onNavigate={navigate} />;
    }

    // 7.6 Dedicated Zenless Zone Zero Hub
    if (cleanRoute === '/zenless-zone-zero' || cleanRoute === '/zzz' || cleanRoute === '/games/zenless-zone-zero' || cleanRoute === '/games/zzz') {
      return <ZenlessZoneZeroHubPage onNavigate={navigate} />;
    }

    // 7.6.1 Dedicated Honkai: Star Rail Hub
    if (cleanRoute === '/honkai-star-rail' || cleanRoute === '/hsr' || cleanRoute === '/games/honkai-star-rail' || cleanRoute === '/games/hsr') {
      return <HsrHubPage onNavigate={navigate} />;
    }

    // 7.7 Dedicated Roblox Type Soul Hub
    if (cleanRoute === '/type-soul' || cleanRoute === '/typesoul' || cleanRoute === '/roblox-type-soul' || cleanRoute === '/games/type-soul' || cleanRoute === '/games/typesoul') {
      return <TypeSoulHubPage onNavigate={navigate} />;
    }

    // 7.8 Dedicated Baldur's Gate 3 Hub
    if (cleanRoute === '/baldurs-gate-3' || cleanRoute === '/bg3' || cleanRoute === '/games/baldurs-gate-3' || cleanRoute === '/games/bg3') {
      return <Bg3HubPage onNavigate={navigate} />;
    }

    // 7.9 Dedicated Lethal Company & Content Warning Hub
    if (cleanRoute === '/lethal-company' || cleanRoute === '/lethalcompany' || cleanRoute === '/content-warning' || cleanRoute === '/contentwarning' || cleanRoute === '/games/lethal-company' || cleanRoute === '/games/lethalcompany' || cleanRoute === '/games/content-warning') {
      return <LethalCompanyHubPage onNavigate={navigate} />;
    }

    // 7.10 Dedicated Starfield Hub
    if (cleanRoute === '/starfield' || cleanRoute === '/games/starfield') {
      return <StarfieldHubPage onNavigate={navigate} />;
    }

    // 7.11 Dedicated Enshrouded Hub
    if (cleanRoute === '/enshrouded' || cleanRoute === '/games/enshrouded') {
      return <EnshroudedHubPage onNavigate={navigate} />;
    }

    // 7.12 Dedicated Nightingale Hub
    if (cleanRoute === '/nightingale' || cleanRoute === '/games/nightingale') {
      return <NightingaleHubPage onNavigate={navigate} />;
    }

    // 7.13 Dedicated Cookie Run: Kingdom Hub
    if (cleanRoute === '/cookie-run-kingdom' || cleanRoute === '/crk' || cleanRoute === '/games/cookie-run-kingdom' || cleanRoute === '/games/crk') {
      return <CrkHubPage onNavigate={navigate} />;
    }

    // 7.14 Dedicated AFK Journey Hub
    if (cleanRoute === '/afk-journey' || cleanRoute === '/afkj' || cleanRoute === '/games/afk-journey' || cleanRoute === '/games/afkj') {
      return <AfkjHubPage onNavigate={navigate} />;
    }

    // 7.15 Dedicated Monopoly GO Hub
    if (cleanRoute === '/monopoly-go' || cleanRoute === '/mogo' || cleanRoute === '/monopolygo' || cleanRoute === '/games/monopoly-go' || cleanRoute === '/games/mogo') {
      return <MonopolyGoHubPage onNavigate={navigate} />;
    }

    // 7.16 Dedicated Seven Knights Re:BIRTH Hub
    if (cleanRoute === '/seven-knights-rebirth' || cleanRoute === '/sk' || cleanRoute === '/games/seven-knights-rebirth' || cleanRoute === '/games/sk') {
      return <SevenKnightsHubPage onNavigate={navigate} />;
    }

    // 7.17 Dedicated Coin Master Hub
    if (cleanRoute === '/coin-master' || cleanRoute === '/cm' || cleanRoute === '/games/coin-master' || cleanRoute === '/games/cm') {
      return <CoinMasterHubPage onNavigate={navigate} />;
    }

    // 7.18 Dedicated Grow a Garden Hub
    if (cleanRoute === '/grow-a-garden' || cleanRoute === '/games/grow-a-garden' || cleanRoute === '/growagarden') {
      return <GrowAGardenHubPage onNavigate={navigate} />;
    }

    // 7.19 Dedicated GTA Online Hub
    if (cleanRoute === '/gta-online' || cleanRoute === '/games/gta-online' || cleanRoute === '/gtaonline' || cleanRoute === '/games/gtaonline') {
      return <GtaOnlineHubPage onNavigate={navigate} />;
    }

    // 7.20 Dedicated Grand Theft Auto VI (GTA 6) Hub
    if (cleanRoute === '/gta-6' || cleanRoute === '/games/gta-6' || cleanRoute === '/gta6' || cleanRoute === '/games/gta6') {
      return <Gta6HubPage onNavigate={navigate} />;
    }

    // 7.21 Dedicated PC Tools Hub
    if (cleanRoute === '/pc-tools') {
      return <PcToolsHubPage onNavigate={navigate} />;
    }

    // 7.22 Dedicated Device Testers Hub
    if (cleanRoute === '/device-testers') {
      return <DeviceTestersHubPage onNavigate={navigate} />;
    }

    // 7.23 Dedicated Creator Tools Hub
    if (cleanRoute === '/creator-tools') {
      return <CreatorToolsHubPage onNavigate={navigate} />;
    }

    // 8. Individual Tool Page (/tools/:slug)
    if (cleanRoute.startsWith('/tools/')) {
      const rawSlug = cleanRoute.replace('/tools/', '').replace(/\/$/, '');
      const slug = RETIRED_TOOL_REDIRECTS[rawSlug] || rawSlug;
      const tool = getToolBySlug(slug);
      if (tool) {
        return <ToolDetailPage tool={tool} onNavigate={navigate} />;
      }
      return <NotFoundPage onNavigate={navigate} onOpenSearch={() => setIsSearchOpen(true)} />;
    }

    // 9. Tools Directory (/tools)
    if (cleanRoute === '/tools') {
      return <ToolsDirectoryPage onNavigate={navigate} />;
    }

    // 10. Games Page (/games)
    if (cleanRoute === '/games') {
      const gameSlug = queryParams.get('game');
      if (gameSlug === 'minecraft') {
        return <MinecraftHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'roblox') {
        return <RobloxHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'fortnite') {
        return <FortniteHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'pokemongo') {
        return <PokemonGoHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'pokemon') {
        return <PokemonHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'osrs' || gameSlug === 'old-school-runescape') {
        return <OsrsHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'pubg-mobile' || gameSlug === 'pubgmobile' || gameSlug === 'bgmi') {
        return <PubgMobileHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'free-fire' || gameSlug === 'freefire' || gameSlug === 'free-fire-max') {
        return <FreeFireHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'league-of-legends' || gameSlug === 'lol') {
        return <LolHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'valorant') {
        return <ValorantHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'cs2' || gameSlug === 'counter-strike-2') {
        return <Cs2HubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'cod' || gameSlug === 'call-of-duty' || gameSlug === 'warzone') {
        return <CodHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'eafc' || gameSlug === 'ea-fc' || gameSlug === 'ea-sports-fc') {
        return <EafcHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'dota2' || gameSlug === 'dota-2') {
        return <Dota2HubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'apex' || gameSlug === 'apex-legends') {
        return <ApexHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'rocket-league' || gameSlug === 'rocketleague' || gameSlug === 'rl') {
        return <RocketLeagueHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'brawl-stars' || gameSlug === 'brawlstars') {
        return <BrawlStarsHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'palworld') {
        return <PalworldHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'ps99' || gameSlug === 'pet-simulator-99') {
        return <Ps99HubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'tfd' || gameSlug === 'the-first-descendant') {
        return <TheFirstDescendantHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'oncehuman' || gameSlug === 'once-human') {
        return <OnceHumanHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'wuwa' || gameSlug === 'wuthering-waves') {
        return <WutheringWavesHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'zzz' || gameSlug === 'zenless-zone-zero') {
        return <ZenlessZoneZeroHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'hsr' || gameSlug === 'honkai-star-rail') {
        return <HsrHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'typesoul' || gameSlug === 'type-soul' || gameSlug === 'roblox-type-soul') {
        return <TypeSoulHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'bg3' || gameSlug === 'baldurs-gate-3') {
        return <Bg3HubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'lethalcompany' || gameSlug === 'lethal-company') {
        return <LethalCompanyHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'starfield') {
        return <StarfieldHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'enshrouded') {
        return <EnshroudedHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'nightingale') {
        return <NightingaleHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'crk' || gameSlug === 'cookie-run-kingdom') {
        return <CrkHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'afkj' || gameSlug === 'afk-journey') {
        return <AfkjHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'mogo' || gameSlug === 'monopoly-go' || gameSlug === 'monopolygo') {
        return <MonopolyGoHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'sk' || gameSlug === 'seven-knights-rebirth') {
        return <SevenKnightsHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'cm' || gameSlug === 'coin-master') {
        return <CoinMasterHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'gtaonline' || gameSlug === 'gta-online') {
        return <GtaOnlineHubPage onNavigate={navigate} />;
      }
      if (gameSlug === 'gta6' || gameSlug === 'gta-6') {
        return <Gta6HubPage onNavigate={navigate} />;
      }
      return <GamesPage selectedGameSlug={gameSlug} onNavigate={navigate} />;
    }

    // 6. Categories Page (/categories)
    if (cleanRoute === '/categories') {
      const catId = queryParams.get('cat');
      return <CategoriesPage selectedCategoryId={catId} onNavigate={navigate} />;
    }

    // 7. Informational pages
    if (cleanRoute === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }
    if (cleanRoute === '/privacy') {
      return <PrivacyPolicyPage onNavigate={navigate} />;
    }
    if (cleanRoute === '/terms') {
      return <TermsPage onNavigate={navigate} />;
    }
    if (cleanRoute === '/disclaimer') {
      return <DisclaimerPage onNavigate={navigate} />;
    }
    if (cleanRoute === '/reset-timers') {
      return <ResetTimersPage onNavigate={navigate} />;
    }

    // 7.17 Game Codes (/codes and /codes/:slug)
    if (cleanRoute === '/codes') {
      return <CodesIndexPage onNavigate={navigate} />;
    }
    if (cleanRoute.startsWith('/codes/')) {
      const slug = cleanRoute.replace('/codes/', '').replace(/\/$/, '');
      if (slug) {
        return <CodesDetailPage slug={slug} onNavigate={navigate} onOpenSearch={() => setIsSearchOpen(true)} />;
      }
      return <NotFoundPage onNavigate={navigate} onOpenSearch={() => setIsSearchOpen(true)} />;
    }

    // 7.18 Game Q&A (/qa, /qa/:gameSlug, /qa/:gameSlug/:questionSlug)
    if (cleanRoute === '/qa') {
      return <QaIndexPage onNavigate={navigate} />;
    }
    if (cleanRoute.startsWith('/qa/')) {
      const parts = cleanRoute.replace('/qa/', '').split('/').filter(Boolean);
      if (parts.length === 1) {
        const gameSlug = parts[0];
        return <QaGameHubPage gameSlug={gameSlug} onNavigate={navigate} />;
      }
      if (parts.length === 2) {
        const [gameSlug, questionSlug] = parts;
        return <QaDetailPage gameSlug={gameSlug} questionSlug={questionSlug} onNavigate={navigate} onOpenSearch={() => setIsSearchOpen(true)} />;
      }
      return <NotFoundPage onNavigate={navigate} onOpenSearch={() => setIsSearchOpen(true)} />;
    }

    // 8. 404
    return <NotFoundPage onNavigate={navigate} onOpenSearch={() => setIsSearchOpen(true)} />;
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 flex flex-col justify-between selection:bg-violet-600 selection:text-white">
      <div>
        <Navbar
          currentPath={currentRoute}
          onNavigate={navigate}
          onOpenSearch={() => setIsSearchOpen(true)}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <React.Suspense fallback={
            <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
              <div className="w-7 h-7 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-slate-400 font-mono">Loading...</span>
            </div>
          }>
            {renderCurrentPage()}
          </React.Suspense>
        </main>
      </div>

      <Footer onNavigate={navigate} />

      {/* Global Mobile Sticky Anchor Ad */}
      <AdLayout.MobileAnchor currentPath={currentRoute} />

      {/* Global Instant Search Modal (lazy-loaded on demand) */}
      {isSearchOpen && (
        <React.Suspense fallback={null}>
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectTool={(slug) => navigate(`/tools/${slug}`)}
            onNavigate={navigate}
          />
        </React.Suspense>
      )}
    </div>
  );
}
