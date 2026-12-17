/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { TOOLS, GAMES, CATEGORIES, getGameById, getCategoryById, getGamePath } from '../src/data/gamesAndTools';
import { 
  getToolWorkedExamples, 
  getToolDeepDive, 
  getEnhancedToolFaqs, 
  getEnhancedToolSeoTitle 
} from '../src/utils/toolSeoContent';
import { CODES_PAGES, CodesPageData } from '../src/data/codesData';
import { QA_ENTRIES, getQaGames, getQaEntriesByGame, QaEntry } from '../src/data/qaData';
import { RESET_TIMER_GAMES, RELATED_RESET_HUBS, RESET_TIMER_FAQS } from '../src/data/resetTimers';
import { buildPageKeywords } from '../src/components/SEOHead';

const DIST_DIR = path.resolve('dist');
const BASE_TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');
const DOMAIN = 'https://gamingtoolshub.com';

if (!fs.existsSync(BASE_TEMPLATE_PATH)) {
  console.error('Error: dist/index.html does not exist. Run vite build first!');
  process.exit(1);
}

const baseTemplate = fs.readFileSync(BASE_TEMPLATE_PATH, 'utf-8');

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Clean up any legacy directory-based tool folders so only clean .html files exist
function cleanSubdirectories(parentDirPath: string) {
  if (!fs.existsSync(parentDirPath)) return;
  const entries = fs.readdirSync(parentDirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      fs.rmSync(path.join(parentDirPath, entry.name), { recursive: true, force: true });
    }
  }
}

cleanSubdirectories(path.join(DIST_DIR, 'tools'));
cleanSubdirectories(path.join(DIST_DIR, 'games'));

function writeHtmlForRoute(routePath: string, htmlContent: string) {
  const cleanPath = routePath.replace(/^\//, '').replace(/\/$/, '');

  if (cleanPath === '') {
    // Write pre-rendered homepage directly into dist/index.html with data-prerendered="true"
    // Visitors from Google Search or direct URL see the full homepage INSTANTLY with 0ms blank screen!
    const targetHtmlFile = path.join(DIST_DIR, 'index.html');
    fs.writeFileSync(targetHtmlFile, htmlContent, 'utf-8');
    return;
  }

  // 1. Write the clean URL static HTML file: dist/cleanPath.html
  // (e.g. dist/tools/robux-tax-calculator.html or dist/about.html)
  // GitHub Pages natively serves /tools/robux-tax-calculator via /tools/robux-tax-calculator.html
  // with HTTP 200 and WITHOUT any trailing slash 301 redirect!
  const targetHtmlFile = path.join(DIST_DIR, `${cleanPath}.html`);
  const parentDir = path.dirname(targetHtmlFile);
  if (!fs.existsSync(parentDir)) {
    fs.mkdirSync(parentDir, { recursive: true });
  }
  fs.writeFileSync(targetHtmlFile, htmlContent, 'utf-8');

  // 2. For directory hub routes like /tools, /games, /categories, ALSO write index.html inside the directory
  // so that if someone visits with a trailing slash (e.g. /tools/), it also resolves directly!
  if (['tools', 'games', 'categories'].includes(cleanPath)) {
    const dirPath = path.join(DIST_DIR, cleanPath);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    fs.writeFileSync(path.join(dirPath, 'index.html'), htmlContent, 'utf-8');
  }
}

function renderNavHeader(activePath: string = ''): string {
  return `
    <header class="sticky top-0 z-50 w-full border-b border-indigo-900/60 bg-[#070b19]/95 backdrop-blur-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 gap-4">
          <a href="/" class="flex items-center gap-2.5 group">
            <img src="/logo.svg" alt="GamingToolsHub" class="w-9 h-9 rounded-xl" />
            <span class="font-extrabold text-base tracking-tight text-white">GamingTools<span class="text-violet-400">Hub</span></span>
          </a>
          <nav class="hidden md:flex items-center gap-6 text-xs text-slate-300">
            <a href="/tools" class="hover:text-violet-400 transition-colors ${activePath === '/tools' ? 'text-violet-400 font-bold' : ''}">All Tools</a>
            <a href="/games" class="hover:text-violet-400 transition-colors ${activePath === '/games' ? 'text-violet-400 font-bold' : ''}">Games</a>
            <a href="/categories" class="hover:text-violet-400 transition-colors ${activePath === '/categories' ? 'text-violet-400 font-bold' : ''}">Categories</a>
            <a href="/games/minecraft" class="hover:text-violet-400 transition-colors ${activePath.includes('minecraft') ? 'text-violet-400 font-bold' : ''}">Minecraft</a>
            <a href="/games/roblox" class="hover:text-violet-400 transition-colors ${activePath.includes('roblox') ? 'text-violet-400 font-bold' : ''}">Roblox</a>
            <a href="/games/fortnite" class="hover:text-violet-400 transition-colors ${activePath.includes('fortnite') ? 'text-violet-400 font-bold' : ''}">Fortnite</a>
            <a href="/games/pokemongo" class="hover:text-violet-400 transition-colors ${activePath.includes('pokemongo') ? 'text-violet-400 font-bold' : ''}">Pokémon GO</a>
            <a href="/games/palworld" class="hover:text-violet-400 transition-colors ${activePath.includes('palworld') ? 'text-violet-400 font-bold' : ''}">Palworld</a>
          </nav>
        </div>
      </div>
    </header>
  `;
}

function renderFooter(): string {
  return `
    <footer class="border-t border-slate-800/80 bg-[#060910] py-12 text-xs text-slate-400">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <div class="flex items-center gap-2 mb-3">
            <img src="/logo.svg" alt="GamingToolsHub" class="w-7 h-7 rounded-lg" />
            <span class="font-bold text-white text-sm">GamingTools<span class="text-[var(--primary-light)]">Hub</span></span>
          </div>
          <p class="text-slate-500 leading-relaxed text-xs">High-performance gaming calculators, circle generators, nether portal math, and conversion engines built for precision gameplay with zero server lag.</p>
          <div class="flex items-center gap-3 mt-3">
            <a href="https://www.pinterest.com/mehrankhan1213" target="_blank" rel="noopener noreferrer" aria-label="GamingToolsHub on Pinterest" class="text-[var(--muted)] hover:text-[var(--primary-light)] transition-colors inline-flex items-center justify-center p-1">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
              </svg>
            </a>
            <a href="https://www.instagram.com/mehrankhan121314" target="_blank" rel="noopener noreferrer" aria-label="GamingToolsHub on Instagram" class="text-[var(--muted)] hover:text-[var(--primary-light)] transition-colors inline-flex items-center justify-center p-1">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
          </div>
        </div>
        <div>
          <h4 class="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3">Game Hubs</h4>
          <ul class="space-y-2">
            <li><a href="/games/minecraft" class="hover:text-violet-400 transition-colors">Minecraft Tools & Circle Generator</a></li>
            <li><a href="/games/roblox" class="hover:text-violet-400 transition-colors">Roblox Robux Tax & DevEx</a></li>
            <li><a href="/games/fortnite" class="hover:text-violet-400 transition-colors">Fortnite Battle Pass XP & Sens</a></li>
            <li><a href="/games/pokemongo" class="hover:text-violet-400 transition-colors">Pokémon GO CP, IV & Evolutions</a></li>
            <li><a href="/games/palworld" class="hover:text-violet-400 transition-colors">Palworld Breeding & Stats</a></li>
            <li><a href="/games/genshin" class="hover:text-violet-400 transition-colors">Genshin Impact Wish Pity & Resin</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3">Popular Calculators</h4>
          <ul class="space-y-2">
            <li><a href="/tools/minecraft-circle-generator" class="hover:text-violet-400 transition-colors">Minecraft Circle Generator</a></li>
            <li><a href="/tools/minecraft-3d-portal-linker" class="hover:text-violet-400 transition-colors">Nether Portal 3D Linker</a></li>
            <li><a href="/tools/roblox-tax-calculator" class="hover:text-violet-400 transition-colors">Robux 30% Tax Calculator</a></li>
            <li><a href="/tools/robux-to-usd-calculator" class="hover:text-violet-400 transition-colors">DevEx USD Cashout Calculator</a></li>
            <li><a href="/tools/pokemon-go-cp-calculator" class="hover:text-violet-400 transition-colors">Pokémon GO CP Calculator</a></li>
            <li><a href="/tools/palworld-breeding-calculator" class="hover:text-violet-400 transition-colors">Palworld Breeding Calculator</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3">Information & Legal</h4>
          <ul class="space-y-2">
            <li><a href="/about" class="hover:text-violet-400 transition-colors">About Us</a></li>
            <li><a href="/privacy" class="hover:text-violet-400 transition-colors">Privacy Policy</a></li>
            <li><a href="/terms" class="hover:text-violet-400 transition-colors">Terms of Service</a></li>
            <li><a href="/disclaimer" class="hover:text-violet-400 transition-colors">Disclaimer & Trademark Notices</a></li>
          </ul>
        </div>
      </div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/60 pt-6 text-center text-slate-500">
        <p>© 2026 GamingToolsHub. All rights reserved. Gaming tools engineered for speed and accuracy.</p>
      </div>
    </footer>
  `;
}

function applyOgImageTags(html: string, ogImagePath: string = '/og-image.png'): string {
  const imageUrl = ogImagePath.startsWith('http') ? ogImagePath : `${DOMAIN}${ogImagePath}`;
  let out = html;

  if (/<meta property="og:image" content=".*?" \/>/i.test(out)) {
    out = out.replace(
      /<meta property="og:image" content=".*?" \/>/i,
      `<meta property="og:image" content="${imageUrl}" />`
    );
  } else {
    out = out.replace('</head>', `<meta property="og:image" content="${imageUrl}" />\n</head>`);
  }

  if (/<meta name="twitter:image" content=".*?" \/>/i.test(out)) {
    out = out.replace(
      /<meta name="twitter:image" content=".*?" \/>/i,
      `<meta name="twitter:image" content="${imageUrl}" />`
    );
  } else {
    out = out.replace('</head>', `<meta name="twitter:image" content="${imageUrl}" />\n</head>`);
  }

  return out;
}

function renderPageTemplate(
  routePath: string,
  title: string,
  description: string,
  bodyContent: string,
  jsonLd?: any,
  overrideCanonicalPath?: string,
  ogImagePath: string = '/og-image.png'
) {
  let pageHtml = baseTemplate;
  const canonicalPath = overrideCanonicalPath !== undefined ? overrideCanonicalPath : (routePath === '/' ? '/' : routePath);
  const canonicalUrl = `${DOMAIN}${canonicalPath}`;

  pageHtml = pageHtml.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  pageHtml = pageHtml.replace(
    /<meta name="description" content=".*?" \/>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  const pageKeywords = buildPageKeywords(title, canonicalPath);
  pageHtml = pageHtml.replace(
    /<meta name="keywords" content=".*?" \/>/i,
    `<meta name="keywords" content="${escapeHtml(pageKeywords)}" />`
  );
  pageHtml = pageHtml.replace(
    /<link rel="canonical" href=".*?" \/>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta property="og:title" content=".*?" \/>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta property="og:description" content=".*?" \/>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta property="og:url" content=".*?" \/>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta name="twitter:title" content=".*?" \/>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta name="twitter:description" content=".*?" \/>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );

  pageHtml = applyOgImageTags(pageHtml, ogImagePath);

  if (jsonLd) {
    const jsonLdScript = `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n</script>`;
    pageHtml = pageHtml.replace('</head>', `${jsonLdScript}\n</head>`);
  }

  // Inject Pre-rendered Content into <div id="root"></div>
  pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root" data-prerendered="true">${bodyContent}</div>`);

  writeHtmlForRoute(routePath, pageHtml);
}

/**
 * 1. Pre-render All Tool Pages (Keep exactly as already working)
 */
let renderedCount = 0;

TOOLS.forEach(tool => {
  const enhancedTitle = getEnhancedToolSeoTitle(tool);
  const fullTitle = `${enhancedTitle} | GamingToolsHub`;
  const canonicalUrl = `${DOMAIN}/tools/${tool.slug}`;
  const game = getGameById(tool.gameId);
  const isPcTools = tool.gameId === 'pc-tools';
  const isDeviceTesters = tool.gameId === 'device-testers';
  const isCreatorTools = tool.gameId === 'creator-tools';

  const hubName = isPcTools
    ? 'PC Tools'
    : isDeviceTesters
    ? 'Device Testers'
    : isCreatorTools
    ? 'Creator Tools'
    : (game?.name || 'Gaming');

  const hubCanonicalPath = isPcTools
    ? '/pc-tools'
    : isDeviceTesters
    ? '/device-testers'
    : isCreatorTools
    ? '/creator-tools'
    : `/games/${game?.slug || tool.gameId}`;

  const hubVisiblePath = isPcTools
    ? '/pc-tools'
    : isDeviceTesters
    ? '/device-testers'
    : isCreatorTools
    ? '/creator-tools'
    : getGamePath(tool.gameId);

  const hubUrl = `${DOMAIN}${hubCanonicalPath}`;
  const toolOgImagePath = isPcTools
    ? '/og/pc-tools.png'
    : isDeviceTesters
    ? '/og/device-testers.png'
    : isCreatorTools
    ? '/og-image.png'
    : game?.slug
    ? `/og/${game.slug}.png`
    : '/og-image.png';

  const workedExamples = getToolWorkedExamples(tool);
  const deepDive = getToolDeepDive(tool);
  const enhancedFaqs = getEnhancedToolFaqs(tool);

  const allowCrossHub = isCreatorTools;
  const specificSameHub = tool.relatedToolIds
    .map(id => TOOLS.find(t => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t && t.id !== tool.id && (allowCrossHub || t.gameId === tool.gameId)));
  const remainingSameHub = TOOLS.filter(
    t =>
      t.id !== tool.id &&
      !specificSameHub.some(s => s.id === t.id) &&
      (allowCrossHub ? (t.creatorHub === true || t.gameId === 'creator-tools') : t.gameId === tool.gameId)
  );
  const sameHubTools = [...specificSameHub, ...remainingSameHub];
  let relatedSiblingTools = sameHubTools.slice(0, 6);
  if (sameHubTools.length < 4) {
    const fallbackHubMap: Record<string, string[]> = {
      gta6: ['gtaonline'],
      esports: ['general', 'fps'],
      general: ['esports', 'fps'],
      'pc-tools': ['device-testers'],
    };
    const specificCrossHub = tool.relatedToolIds
      .map(id => TOOLS.find(t => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t && t.id !== tool.id && !sameHubTools.some(s => s.id === t.id)));
    const fallbackHubIds = fallbackHubMap[tool.gameId] || ['general', 'esports', 'fps'];
    const fallbackPool = TOOLS.filter(
      t =>
        t.id !== tool.id &&
        !sameHubTools.some(s => s.id === t.id) &&
        !specificCrossHub.some(s => s.id === t.id) &&
        fallbackHubIds.includes(t.gameId)
    );
    relatedSiblingTools = [...sameHubTools, ...specificCrossHub, ...fallbackPool].slice(0, 4);
  }
  const gameCodesEntry = game
    ? CODES_PAGES.find(c => c.gameHubPath === `/games/${game.slug}`)
    : undefined;
  const gameQaHub = game
    ? getQaGames().find(q => q.slug === game.slug)
    : undefined;

  const appCategory =
    tool.gameId === 'creator-tools' || tool.id === 'perler-bead-pattern-maker'
      ? 'UtilitiesApplication'
      : 'GameApplication';

  // Construct JSON-LD Structured Data
  const jsonLdSchemas: any[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      '@id': `${canonicalUrl}#webapplication`,
      name: tool.name,
      url: canonicalUrl,
      applicationCategory: appCategory,
      operatingSystem: 'All Modern Browsers',
      browserRequirements: 'Requires JavaScript, HTML5',
      inLanguage: 'en',
      description: tool.metaDescription,
      isPartOf: {
        '@id': `${DOMAIN}/#website`
      },
      author: {
        '@id': `${DOMAIN}/#organization`
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: DOMAIN
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: hubName,
          item: hubUrl
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: tool.name,
          item: canonicalUrl
        }
      ]
    }
  ];

  if (enhancedFaqs.length > 0) {
    jsonLdSchemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: enhancedFaqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer
        }
      }))
    });
  }

  const jsonLdScript = `<script type="application/ld+json">\n${JSON.stringify(jsonLdSchemas, null, 2)}\n</script>`;

  // Build rich pre-rendered HTML body content
  const prerenderedBody = `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        <!-- Static Top Navigation Header -->
        <header class="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-[#080c14]/95 backdrop-blur-md">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-16 gap-4">
              <a href="/" class="flex items-center gap-2.5 group">
                <img src="/logo.svg" alt="GamingToolsHub" class="w-8 h-8 rounded-lg" />
                <span class="font-extrabold text-base tracking-tight text-white">GamingTools<span class="text-violet-400">Hub</span></span>
              </a>
              <nav class="hidden md:flex items-center gap-6 text-xs text-slate-300">
                <a href="/tools" class="hover:text-violet-400">All Tools</a>
                <a href="/games/minecraft" class="hover:text-violet-400">Minecraft</a>
                <a href="/games/roblox" class="hover:text-violet-400">Roblox</a>
                <a href="/games/fortnite" class="hover:text-violet-400">Fortnite</a>
                <a href="/games/pokemongo" class="hover:text-violet-400">Pokémon GO</a>
                <a href="/games/palworld" class="hover:text-violet-400">Palworld</a>
              </nav>
            </div>
          </div>
        </header>

        <!-- Main Tool Content -->
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div class="space-y-10">
            <!-- Breadcrumbs -->
            <nav aria-label="Breadcrumb" class="mb-4">
              <ol class="flex items-center flex-wrap gap-1.5 text-xs text-zinc-400">
                <li><a href="/" class="hover:text-violet-400 transition-colors py-1">Home</a></li>
                <li class="text-zinc-600">/</li>
                <li><a href="${hubVisiblePath}" class="hover:text-violet-400 transition-colors py-1">${escapeHtml(hubName)}</a></li>
                <li class="text-zinc-600">/</li>
                <li><span class="text-zinc-200 font-medium">${escapeHtml(tool.name)}</span></li>
              </ol>
            </nav>

            <!-- H1 & Description -->
            <div class="pb-4 border-b border-zinc-800">
              <div class="flex items-center gap-2 mb-2 text-xs font-mono">
                <a href="${hubVisiblePath}" class="text-slate-300 hover:text-violet-400 font-semibold">${escapeHtml(hubName)}</a>
                <span class="text-slate-600">·</span>
                <span class="text-violet-400">${escapeHtml(tool.badge || 'Universal')}</span>
              </div>
              <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">${escapeHtml(tool.name)}</h1>
              <p class="text-xs sm:text-sm text-zinc-400 mt-2 max-w-3xl leading-relaxed">${escapeHtml(tool.description)}</p>
            </div>

            <!-- Interactive Tool Launchpad -->
            <div id="interactive-tool-launcher" class="bg-[#0c122e] border border-indigo-900/60 rounded-2xl p-6 sm:p-8 space-y-4">
              <div class="flex items-center border-b border-indigo-900/40 pb-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400 font-bold">
                    ⚡
                  </div>
                  <div>
                    <h2 class="text-base sm:text-lg font-bold text-white">${escapeHtml(tool.name)} Engine</h2>
                    <p class="text-xs text-slate-400">${escapeHtml(hubName)} • ${escapeHtml(tool.formulaExplained.title)}</p>
                  </div>
                </div>
              </div>
              <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                ${escapeHtml(tool.shortDescription || tool.howToGuide.overview)}
              </p>
              <div class="pt-2">
                <div class="w-full sm:w-auto inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-violet-600/20 border border-violet-500/40 text-violet-300 text-xs sm:text-sm font-semibold">
                  <span class="inline-block w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse"></span>
                  <span>Interactive Engine Ready</span>
                </div>
              </div>
            </div>

            <!-- How to Use Step-by-Step Guide -->
            <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <h2 class="text-lg sm:text-xl font-bold text-white">How to Use the ${escapeHtml(tool.name)}</h2>
              <p class="text-xs sm:text-sm text-slate-400 leading-relaxed">${escapeHtml(tool.howToGuide.overview)}</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                ${tool.howToGuide.steps.map((step, idx) => `
                  <div class="bg-[#090d16] border border-slate-800/90 rounded-xl p-4 flex gap-3.5">
                    <span class="w-7 h-7 rounded-lg bg-violet-500/10 border border-violet-500/30 text-violet-400 font-mono font-bold text-xs flex items-center justify-center flex-shrink-0">${idx + 1}</span>
                    <div>
                      <h3 class="text-xs font-bold text-slate-200 mb-1">${escapeHtml(step.title)}</h3>
                      <p class="text-xs text-slate-400 leading-relaxed">${escapeHtml(step.description)}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </section>

            <!-- Formula & Algorithm Explained -->
            <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 class="text-lg sm:text-xl font-bold text-white">${escapeHtml(tool.formulaExplained.title)}</h2>
              <p class="text-xs sm:text-sm text-slate-400 leading-relaxed whitespace-pre-line">${escapeHtml(tool.formulaExplained.details)}</p>
              ${tool.formulaExplained.mathSnippet ? `
                <div class="bg-[#090d16] border border-slate-800 rounded-xl p-3.5 font-mono text-xs text-cyan-300 overflow-x-auto">
                  <code>${escapeHtml(tool.formulaExplained.mathSnippet)}</code>
                </div>
              ` : ''}
            </section>

            <!-- 3 to 5 Worked Real-World Examples & Scenarios -->
            <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <h2 class="text-lg sm:text-xl font-bold text-white">Worked Real-World Examples & Scenarios (${workedExamples.length})</h2>
              <div class="space-y-5">
                ${workedExamples.map((ex, idx) => `
                  <div class="bg-[#090d16] border border-slate-800/90 rounded-xl p-5 space-y-3.5">
                    <h3 class="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <span class="w-5 h-5 rounded-md bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs flex items-center justify-center font-mono">${idx + 1}</span>
                      ${escapeHtml(ex.title)}
                    </h3>
                    <p class="text-xs text-slate-400 leading-relaxed"><strong class="text-slate-300">Scenario: </strong>${escapeHtml(ex.scenario)}</p>
                    <div class="text-xs font-mono text-cyan-300/90 bg-cyan-950/20 border border-cyan-800/30 rounded-lg p-3">
                      <span class="text-[10px] text-cyan-400 uppercase tracking-wider block mb-1 font-sans font-semibold">Calculation:</span>
                      <code>${escapeHtml(ex.calculation)}</code>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div class="bg-violet-950/20 border border-violet-500/30 rounded-lg p-3">
                        <span class="text-[10px] uppercase font-bold text-violet-400 tracking-wider block mb-0.5">In-Game Result</span>
                        <span class="text-xs text-slate-200 font-semibold">${escapeHtml(ex.result)}</span>
                      </div>
                      <div class="bg-amber-950/20 border border-amber-500/30 rounded-lg p-3">
                        <span class="text-[10px] uppercase font-bold text-amber-400 tracking-wider block mb-0.5">Pro Strategy</span>
                        <span class="text-xs text-slate-300">${escapeHtml(ex.takeaway)}</span>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </section>

            <!-- Technical Mechanics Deep Dive -->
            <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
              <h2 class="text-lg sm:text-xl font-bold text-white">${escapeHtml(deepDive.title)}</h2>
              <div class="bg-indigo-950/20 border border-indigo-500/30 rounded-xl p-4 text-xs sm:text-sm text-indigo-200 leading-relaxed font-medium">
                ${escapeHtml(deepDive.summary)}
              </div>
              <div class="space-y-3.5 text-xs sm:text-sm text-slate-300/90 leading-relaxed">
                ${deepDive.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
              </div>
            </section>

            <!-- Frequently Asked Questions -->
            <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 class="text-lg sm:text-xl font-bold text-white">Frequently Asked Questions (${enhancedFaqs.length})</h2>
              <div class="space-y-3">
                ${enhancedFaqs.map(faq => `
                  <div class="bg-[#090d16] border border-slate-800 rounded-xl p-4">
                    <h3 class="text-xs sm:text-sm font-semibold text-slate-200">${escapeHtml(faq.question)}</h3>
                    <div class="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">${escapeHtml(faq.answer)}</div>
                  </div>
                `).join('')}
              </div>
            </section>

            <!-- Game Knowledge Hub Linking Card -->
            <section class="bg-gradient-to-r from-[#0d1627] to-[#0a101d] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 class="text-lg sm:text-xl font-bold text-white">Explore all ${escapeHtml(hubName)} Calculators & Tools</h2>
              <p class="text-xs text-slate-400 max-w-xl">Access the full suite of ${escapeHtml(hubName)} utilities, builders, conversion charts, and calculators in our dedicated hub.</p>
              <a href="${hubVisiblePath}" class="inline-block px-4 py-2 bg-violet-500 text-black font-semibold text-xs rounded-xl hover:bg-violet-400 transition-all">Visit ${escapeHtml(hubName)} Hub →</a>
            </section>

            ${(relatedSiblingTools.length > 0 || gameCodesEntry || gameQaHub) ? `
            <!-- Related Tools Block -->
            <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span class="text-[10px] font-mono uppercase tracking-widest text-violet-400 block mb-1">Keep Exploring</span>
                  <h2 class="text-lg sm:text-xl font-bold text-white">Related ${escapeHtml(hubName)} Tools</h2>
                </div>
                <div class="flex flex-wrap gap-2">
                  <a href="${hubVisiblePath}" class="px-3.5 py-2 rounded-xl bg-violet-500/10 border border-violet-500/30 hover:border-violet-400 text-xs font-semibold text-violet-300 transition-all">
                    All ${escapeHtml(hubName)} Tools →
                  </a>
                  ${gameCodesEntry ? `
                    <a href="/codes/${gameCodesEntry.slug}" class="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:border-amber-400 text-xs font-semibold text-amber-300 transition-all">
                      ${escapeHtml(gameCodesEntry.gameName)} Codes →
                    </a>
                  ` : ''}
                  ${gameQaHub ? `
                    <a href="/qa/${gameQaHub.slug}" class="px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:border-cyan-400 text-xs font-semibold text-cyan-300 transition-all">
                      ${escapeHtml(gameQaHub.name)} Q&amp;A Hub →
                    </a>
                  ` : ''}
                </div>
              </div>
              ${relatedSiblingTools.length > 0 ? `
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                ${relatedSiblingTools.map(sib => {
                  const sibGame = getGameById(sib.gameId);
                  const sibGameLabel =
                    sib.gameId === 'pc-tools'
                      ? 'PC Tools'
                      : sib.gameId === 'device-testers'
                      ? 'Device Testers'
                      : sib.gameId === 'creator-tools'
                      ? 'Creator Tools'
                      : sibGame?.name || hubName;
                  return `
                  <a href="/tools/${sib.slug}" class="group bg-[#090d16] border border-slate-800/90 hover:border-violet-500/50 rounded-xl p-4 transition-all flex flex-col justify-between gap-2">
                    <div>
                      <span class="text-[11px] font-mono font-semibold text-cyan-400 block mb-1">${escapeHtml(sibGameLabel)}</span>
                      <h3 class="text-sm font-bold text-white group-hover:text-violet-400 transition-colors mb-1">${escapeHtml(sib.name)}</h3>
                      <p class="text-xs text-slate-400 line-clamp-2 leading-relaxed">${escapeHtml(sib.shortDescription || sib.description)}</p>
                    </div>
                    <span class="text-xs font-semibold text-violet-400">Open ${escapeHtml(sibGameLabel)} Tool →</span>
                  </a>
                `;
                }).join('')}
              </div>
              ` : ''}
            </section>
            ` : ''}
          </div>
        </main>

        <!-- Static Footer -->
        ${renderFooter()}
      </div>
    </div>
  `;

  // Inject meta tags and prerendered body into base template
  let pageHtml = baseTemplate;

  // Replace Title
  pageHtml = pageHtml.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(fullTitle)}</title>`);

  // Replace Meta Description
  pageHtml = pageHtml.replace(
    /<meta name="description" content=".*?" \/>/i,
    `<meta name="description" content="${escapeHtml(tool.metaDescription)}" />`
  );

  // Replace Meta Keywords
  const toolKeywords = buildPageKeywords(fullTitle, `/tools/${tool.slug}`, tool);
  pageHtml = pageHtml.replace(
    /<meta name="keywords" content=".*?" \/>/i,
    `<meta name="keywords" content="${escapeHtml(toolKeywords)}" />`
  );

  // Replace Canonical Link
  pageHtml = pageHtml.replace(
    /<link rel="canonical" href=".*?" \/>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );

  // Replace OpenGraph Title & Description & URL
  pageHtml = pageHtml.replace(
    /<meta property="og:title" content=".*?" \/>/i,
    `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta property="og:description" content=".*?" \/>/i,
    `<meta property="og:description" content="${escapeHtml(tool.metaDescription)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta property="og:url" content=".*?" \/>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );

  // Replace Twitter Title & Description
  pageHtml = pageHtml.replace(
    /<meta name="twitter:title" content=".*?" \/>/i,
    `<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta name="twitter:description" content=".*?" \/>/i,
    `<meta name="twitter:description" content="${escapeHtml(tool.metaDescription)}" />`
  );

  pageHtml = applyOgImageTags(pageHtml, toolOgImagePath);

  // Inject JSON-LD Schema before </head>
  pageHtml = pageHtml.replace('</head>', `${jsonLdScript}\n</head>`);

  // Inject Pre-rendered Content into <div id="root"></div>
  pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root" data-prerendered="true">${prerenderedBody}</div>`);

  writeHtmlForRoute(`/tools/${tool.slug}`, pageHtml);
  renderedCount++;
});

console.log(`Successfully pre-rendered ${renderedCount} tool pages with clean URLs and rich SEO content!`);

/**
 * 2. Pre-render Listing and Static Pages with Full Content
 */

// 2.1 Pre-render /tools (All Tools Directory)
function generateToolsDirectoryHtml(): string {
  let sectionsHtml = '';
  GAMES.forEach(game => {
    const gameTools = TOOLS.filter(t => t.gameId === game.id);
    if (gameTools.length === 0) return;
    
    sectionsHtml += `
      <section class="space-y-4">
        <div class="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
              <span>${escapeHtml(game.name)}</span>
              <span class="text-xs font-mono font-medium text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md border border-violet-500/20">${gameTools.length} Tools</span>
            </h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-0.5">${escapeHtml(game.description)}</p>
          </div>
          <a href="/games/${game.slug}" class="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1">Hub Page →</a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${gameTools.map(tool => `
            <a href="/tools/${tool.slug}" class="group bg-[#0e1422] border border-slate-800 hover:border-violet-500/50 rounded-xl p-4 transition-all duration-200 flex flex-col justify-between">
              <div>
                <div class="flex items-center gap-2 mb-2">
                  <span class="text-xs font-mono font-semibold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">${escapeHtml(tool.badge || 'Tool')}</span>
                </div>
                <h3 class="text-sm font-bold text-white group-hover:text-violet-400 transition-colors mb-1.5">${escapeHtml(tool.name)}</h3>
                <p class="text-xs text-slate-400 leading-relaxed line-clamp-2">${escapeHtml(tool.shortDescription || tool.description)}</p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-violet-400">
                <span>Launch Calculator</span>
                <span>→</span>
              </div>
            </a>
          `).join('')}
        </div>
      </section>
    `;
  });

  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader('/tools')}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">All Tools</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <span class="text-xs font-mono text-violet-400 uppercase tracking-widest font-semibold block mb-2">Comprehensive Directory</span>
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">All Gaming Calculators, Generators & Precision Tools</h1>
            <p class="text-sm sm:text-base text-zinc-400 mt-3 max-w-3xl leading-relaxed">
              Explore our complete library of over ${TOOLS.length} specialized gaming calculators, voxel circle generators, nether portal 3D coordinate translators, XP pacers, and economic converters. Engineered with client-side computation for instantaneous results, zero latency, and 100% data privacy.
            </p>
            <div class="flex flex-wrap gap-2 pt-4">
              <a href="/games/minecraft" class="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200">Minecraft (${TOOLS.filter(t => t.gameId === 'minecraft').length})</a>
              <a href="/games/roblox" class="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200">Roblox (${TOOLS.filter(t => t.gameId === 'roblox').length})</a>
              <a href="/games/fortnite" class="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200">Fortnite (${TOOLS.filter(t => t.gameId === 'fortnite').length})</a>
              <a href="/games/pokemongo" class="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200">Pokémon GO (${TOOLS.filter(t => t.gameId === 'pokemongo').length})</a>
              <a href="/games/palworld" class="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200">Palworld (${TOOLS.filter(t => t.gameId === 'palworld').length})</a>
              <a href="/games/genshin" class="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200">Genshin Impact (${TOOLS.filter(t => t.gameId === 'genshin').length})</a>
            </div>
          </div>
          ${sectionsHtml}
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

const toolsInDisplayOrder = GAMES.flatMap(g => TOOLS.filter(t => t.gameId === g.id));
const toolsDirectoryJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': `${DOMAIN}/tools`,
  name: 'All Gaming Calculators, Generators & Precision Tools',
  description: 'Browse 100+ precision gaming calculators, circle generators, XP estimators, and converters for Minecraft, Roblox, Fortnite, Pokémon GO, and Palworld.',
  url: `${DOMAIN}/tools`,
  isPartOf: { '@id': `${DOMAIN}/#website` },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: toolsInDisplayOrder.length,
    itemListElement: toolsInDisplayOrder.map((tool, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: tool.name,
      url: `${DOMAIN}/tools/${tool.slug}`
    }))
  }
};

renderPageTemplate(
  '/tools',
  'All Gaming Calculators, Generators & Precision Utilities | GamingToolsHub',
  'Browse 100+ precision gaming calculators, circle generators, XP estimators, and converters for Minecraft, Roblox, Fortnite, Pokémon GO, and Palworld.',
  generateToolsDirectoryHtml(),
  toolsDirectoryJsonLd
);

// 2.2 Pre-render /games (Games Hubs Directory)
function generateGamesHubPageHtml(): string {
  const gamesCardsHtml = GAMES.map(game => {
    const gameTools = TOOLS.filter(t => t.gameId === game.id);
    const topTools = gameTools.slice(0, 4);
    return `
      <div class="bg-[#0e1422] border border-slate-800 hover:border-violet-500/40 rounded-2xl p-6 transition-all flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-mono font-bold text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded-lg border border-violet-500/30">${gameTools.length} Calculators</span>
            <span class="text-xs font-mono text-slate-500 uppercase tracking-widest">${escapeHtml(game.shortName)}</span>
          </div>
          <h2 class="text-xl font-bold text-white mb-2">${escapeHtml(game.name)}</h2>
          <p class="text-xs text-slate-400 leading-relaxed mb-4">${escapeHtml(game.description)}</p>
          <div class="space-y-2 pt-2 border-t border-slate-800/70">
            <span class="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Featured Tools:</span>
            ${topTools.map(tool => `
              <a href="/tools/${tool.slug}" class="block text-xs font-medium text-slate-300 hover:text-violet-400 transition-colors py-0.5 truncate">
                • ${escapeHtml(tool.name)}
              </a>
            `).join('')}
          </div>
        </div>
        <div class="mt-6 pt-4 border-t border-slate-800/80">
          <a href="/games/${game.slug}" class="w-full text-center block px-4 py-2 bg-violet-500/10 hover:bg-violet-500 text-violet-400 hover:text-black font-semibold text-xs rounded-xl transition-all">
            Open ${escapeHtml(game.name)} Hub (${gameTools.length} Tools) →
          </a>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader('/games')}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">Games</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <span class="text-xs font-mono text-violet-400 uppercase tracking-widest font-semibold block mb-2">Game Knowledge Centers</span>
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">Gaming Hubs & Tool Suites by Game</h1>
            <p class="text-sm sm:text-base text-zinc-400 mt-3 max-w-3xl leading-relaxed">
              Access comprehensive toolkits and math engines organized by game. Whether you are calculating 8:1 nether portal coordinates in Minecraft, calculating the 30% developer tax in Roblox, planning season Battle Pass XP in Fortnite, evaluating Pokémon GO PvP IV stat products, or finding Palworld CombiRank breeding combos.
            </p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${gamesCardsHtml}
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

const gamesDirectoryJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': `${DOMAIN}/games`,
  name: 'Gaming Hubs & Tool Suites by Game',
  description: 'Explore comprehensive toolkits, math engines, and converters organized by game: Minecraft, Roblox, Fortnite, Pokémon GO, and Palworld.',
  url: `${DOMAIN}/games`,
  isPartOf: { '@id': `${DOMAIN}/#website` },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: GAMES.length,
    itemListElement: GAMES.map((game, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: game.name,
      url: `${DOMAIN}/games/${game.slug}`
    }))
  }
};

renderPageTemplate(
  '/games',
  'Gaming Hubs & Tools by Game | GamingToolsHub',
  'Explore comprehensive toolkits, math engines, and converters organized by game: Minecraft, Roblox, Fortnite, Pokémon GO, and Palworld.',
  generateGamesHubPageHtml(),
  gamesDirectoryJsonLd
);

// 2.3 Pre-render /categories (Tools by Category)
function generateCategoriesPageHtml(): string {
  const categoriesHtml = CATEGORIES.map(category => {
    const categoryTools = TOOLS.filter(t => t.categoryId === category.id);
    return `
      <section class="space-y-4">
        <div class="border-b border-slate-800 pb-3">
          <div class="flex items-center gap-3">
            <h2 class="text-xl sm:text-2xl font-bold text-white">${escapeHtml(category.name)}</h2>
            <span class="text-xs font-mono font-medium text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md border border-violet-500/20">${categoryTools.length} Utilities</span>
          </div>
          <p class="text-xs sm:text-sm text-slate-400 mt-1">${escapeHtml(category.description)}</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${categoryTools.map(tool => {
            const game = getGameById(tool.gameId);
            return `
              <a href="/tools/${tool.slug}" class="group bg-[#0e1422] border border-slate-800 hover:border-violet-500/50 rounded-xl p-4 transition-all flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <span class="text-[11px] font-mono text-slate-400">${escapeHtml(game?.name || 'Universal')}</span>
                    <span class="text-xs font-mono text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">${escapeHtml(tool.badge || 'Tool')}</span>
                  </div>
                  <h3 class="text-sm font-bold text-white group-hover:text-violet-400 transition-colors mb-1.5">${escapeHtml(tool.name)}</h3>
                  <p class="text-xs text-slate-400 leading-relaxed line-clamp-2">${escapeHtml(tool.shortDescription || tool.description)}</p>
                </div>
                <div class="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-violet-400">
                  <span>Open Tool</span>
                  <span>→</span>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }).join('');

  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader('/categories')}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">Categories</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <span class="text-xs font-mono text-violet-400 uppercase tracking-widest font-semibold block mb-2">Functionality Directory</span>
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">Gaming Tools by Category – Calculators, Generators & Planners</h1>
            <p class="text-sm sm:text-base text-zinc-400 mt-3 max-w-3xl leading-relaxed">
              Browse precision gaming tools organized by operational function. Whether you need mathematical calculators for in-game economy, voxel blueprint generators for architectural projects, coordinate converters, progression planners, or randomized decision wheels, find the exact utility for your gaming session below.
            </p>
          </div>
          ${categoriesHtml}
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

renderPageTemplate(
  '/categories',
  'Gaming Tools by Category – Calculators, Generators & Planners | GamingToolsHub',
  'Filter gaming tools by category: Calculators, Generators, Converters, Planners, and Trackers.',
  generateCategoriesPageHtml()
);

// 2.4 Pre-render Individual Game Hub Pages
function generateSingleGameHubHtml(gameId: string): string {
  const game = getGameById(gameId);
  if (!game) return '';
  const gameTools = TOOLS.filter(t => t.gameId === gameId);

  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader(game.slug)}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><a href="/games" class="hover:text-violet-400 transition-colors">Games</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">${escapeHtml(game.name)}</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <div class="flex items-center gap-2 mb-2 text-xs font-mono">
              <span class="text-violet-400 font-bold bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">${gameTools.length} Tools</span>
              <span class="text-slate-600">·</span>
              <span class="text-slate-400">Zero Server Lag</span>
              <span class="text-slate-600">·</span>
              <span class="text-slate-400">100% Free Client-Side</span>
            </div>
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">${escapeHtml(game.name)} Calculators, Generators & Blueprint Tools</h1>
            <p class="text-sm sm:text-base text-zinc-400 mt-3 max-w-3xl leading-relaxed">${escapeHtml(game.description)}</p>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <div class="bg-[#0e1422] border border-slate-800 rounded-xl p-3 text-center">
                <span class="text-[10px] text-slate-500 uppercase tracking-wider block font-mono">Calculators</span>
                <span class="text-lg font-bold text-white font-mono">${gameTools.length}</span>
              </div>
              <div class="bg-[#0e1422] border border-slate-800 rounded-xl p-3 text-center">
                <span class="text-[10px] text-slate-500 uppercase tracking-wider block font-mono">Accuracy</span>
                <span class="text-lg font-bold text-violet-400 font-mono">100% Exact</span>
              </div>
              <div class="bg-[#0e1422] border border-slate-800 rounded-xl p-3 text-center">
                <span class="text-[10px] text-slate-500 uppercase tracking-wider block font-mono">Execution</span>
                <span class="text-lg font-bold text-cyan-400 font-mono">Client-Side</span>
              </div>
              <div class="bg-[#0e1422] border border-slate-800 rounded-xl p-3 text-center">
                <span class="text-[10px] text-slate-500 uppercase tracking-wider block font-mono">Platform</span>
                <span class="text-lg font-bold text-indigo-400 font-mono">All Devices</span>
              </div>
            </div>
          </div>

          <!-- Tools Grid -->
          <section class="space-y-4">
            <h2 class="text-xl font-bold text-white">All ${escapeHtml(game.name)} Calculators & Utilities (${gameTools.length})</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              ${gameTools.map(tool => `
                <a href="/tools/${tool.slug}" class="group bg-[#0e1422] border border-slate-800 hover:border-violet-500/50 rounded-xl p-5 transition-all flex flex-col justify-between">
                  <div>
                    <div class="flex items-center gap-2 mb-2">
                      <span class="text-xs font-mono font-semibold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">${escapeHtml(tool.badge || 'Tool')}</span>
                    </div>
                    <h3 class="text-base font-bold text-white group-hover:text-violet-400 transition-colors mb-2">${escapeHtml(tool.name)}</h3>
                    <p class="text-xs text-slate-400 leading-relaxed line-clamp-3">${escapeHtml(tool.shortDescription || tool.description)}</p>
                  </div>
                  <div class="mt-5 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-violet-400">
                    <span>Use ${escapeHtml(tool.name)}</span>
                    <span>→</span>
                  </div>
                </a>
              `).join('')}
            </div>
          </section>

          <!-- Hub Informative Section -->
          <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 class="text-lg sm:text-xl font-bold text-white">Why Use GamingToolsHub for ${escapeHtml(game.name)}?</h2>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Our ${escapeHtml(game.name)} tool suite is designed from the ground up for technical players, survival builders, competitive gamers, and theorycrafters. Unlike slow ad-bloated sites, GamingToolsHub runs entirely inside your browser. No server requests, no tracking of personal coordinates or private calculation variables, and instant reactivity on desktop and mobile.
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div class="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                <h3 class="text-xs font-bold text-slate-200 mb-1">Instant Computation</h3>
                <p class="text-xs text-slate-400">Zero wait times. Formulas compute dynamically as you type with zero network lag.</p>
              </div>
              <div class="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                <h3 class="text-xs font-bold text-slate-200 mb-1">Verified Game Math</h3>
                <p class="text-xs text-slate-400">Formulas cross-referenced against official patch notes and decompiled mechanics.</p>
              </div>
              <div class="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                <h3 class="text-xs font-bold text-slate-200 mb-1">100% Free Forever</h3>
                <p class="text-xs text-slate-400">No paywalls, subscriptions, or feature locks. Free access for every gamer.</p>
              </div>
            </div>
          </section>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

const gameHubConfigs: {
  id: string;
  slug: string;
  aliases: string[];
  title?: string;
  description?: string;
}[] = [
  {
    id: 'minecraft',
    slug: 'minecraft',
    aliases: ['/minecraft'],
    title: 'Minecraft Calculators, Generators & Blueprint Tools | GamingToolsHub',
    description: 'Pixel-perfect circle generators, 3D sphere planners, nether portal 8:1 linkers, XP formulas, and anvil cost calculators for Minecraft.',
  },
  {
    id: 'roblox',
    slug: 'roblox',
    aliases: ['/roblox'],
    title: 'Roblox Calculators – Robux Tax, DevEx & Blox Fruits Tools | GamingToolsHub',
    description: '30% Robux tax calculators, official DevEx cashout estimators, developer earnings, and Blox Fruits trading calculators.',
  },
  {
    id: 'fortnite',
    slug: 'fortnite',
    aliases: ['/fortnite'],
    title: 'Fortnite Battle Pass XP & Sensitivity Calculators | GamingToolsHub',
    description: 'Season level pacers, 80k XP Battle Pass target calculators, mouse sensitivity converters, and eDPI estimators for Fortnite.',
  },
  {
    id: 'pokemongo',
    slug: 'pokemongo',
    aliases: ['/pokemongo'],
    title: 'Pokémon GO CP, IV & Evolution Calculators | GamingToolsHub',
    description: 'Accurate CP multipliers, raid catch IV appraisals, Great League PvP stat product optimizers, and Stardust powerup cost planners.',
  },
  {
    id: 'palworld',
    slug: 'palworld',
    aliases: ['/palworld'],
    title: 'Palworld Breeding & Stat Calculators | GamingToolsHub',
    description: 'Breeding combination calculators, reverse lineage search, IV calculators, and condensation requirements for Palworld.',
  },
  {
    id: 'genshin',
    slug: 'genshin',
    aliases: ['/genshin'],
    title: 'Genshin Impact Calculators & Pity Planners | GamingToolsHub',
    description: 'Wish pity estimators, Primogem planners, resin refill timers, and artifact crit value calculators for Genshin Impact.',
  },
  {
    id: 'helldivers2',
    slug: 'helldivers-2',
    aliases: ['/helldivers-2', '/helldivers2'],
    title: 'Helldivers 2 Damage & Breakpoint Calculators | GamingToolsHub',
    description: 'Precision ballistics, weapon TTK, shots-to-kill breakpoints, and enemy weak spot multipliers for Helldivers 2.',
  },
  {
    id: 'ps99',
    slug: 'ps99',
    aliases: ['/ps99', '/pet-simulator-99'],
    title: 'Pet Simulator 99 Calculators & Tools | GamingToolsHub',
    description: 'Verified Pet Simulator 99 trading calculators: WFL trade calculators, Exclusive Daycare earnings, and RAP price alerts.',
  },
  {
    id: 'fps',
    slug: 'fps',
    aliases: ['/fps'],
    title: 'FPS & Aim Esports Calculators & Tools | GamingToolsHub',
    description: 'Universal mouse sensitivity converter, eDPI rankings, crosshair code generators, and reaction benchmarks.',
  },
  {
    id: 'esports',
    slug: 'esports',
    aliases: ['/esports'],
    title: 'Esports & Competitive Gaming Tools | GamingToolsHub',
    description: 'Team generators, MMR balancers, and scrim roster organizers for competitive FPS and MOBA games.',
  },
  {
    id: 'tfd',
    slug: 'the-first-descendant',
    aliases: ['/the-first-descendant', '/tfd'],
    title: 'The First Descendant Calculators & Tools | GamingToolsHub',
    description: 'Weapon DPS calculators, Descendant skill damage simulators, reactor checkers, and module capacity optimizers for The First Descendant.',
  },
  {
    id: 'oncehuman',
    slug: 'once-human',
    aliases: ['/once-human', '/oncehuman'],
    title: 'Once Human Calculators & Build Tools | GamingToolsHub',
    description: 'Blueprint star upgrades, acid farm calculators, weapon calibration tuning, and cradle override planners for Once Human.',
  },
  {
    id: 'wuwa',
    slug: 'wuthering-waves',
    aliases: ['/wuthering-waves', '/wuwa'],
    title: 'Wuthering Waves Calculators & Build Tools | GamingToolsHub',
    description: 'Echo tuning evaluator, 80 pity Astrite planner, resonance chain multipliers, and resonator ascension material calculators for Wuthering Waves.',
  },
  {
    id: 'zzz',
    slug: 'zenless-zone-zero',
    aliases: ['/zenless-zone-zero', '/zzz'],
    title: 'Zenless Zone Zero Calculators & Build Tools | GamingToolsHub',
    description: 'Drive disc build optimizer, polychrome banner pity planner, daze stun multiplier calculator, and W-engine comparison for Zenless Zone Zero.',
  },
  {
    id: 'hsr',
    slug: 'honkai-star-rail',
    aliases: ['/honkai-star-rail', '/hsr', '/games/hsr'],
    title: 'Honkai: Star Rail Calculators & Simulators | GamingToolsHub',
    description: 'Interactive Honkai: Star Rail Character Event (50/50) and Light Cone Event (75/25) Warp simulator with exact soft pity curves and Stellar Jade tracking.',
  },
  {
    id: 'pokemon',
    slug: 'pokemon',
    aliases: ['/pokemon'],
    title: 'Pokémon Calculators & Tools – Catch Rate, Damage, Stats & EVs | GamingToolsHub',
    description: 'Mainline Pokémon calculators for Gen 5–9 catch rates, damage rolls, stats, type effectiveness, team type coverage, shiny odds, EVs, and EXP.',
  },
  {
    id: 'osrs',
    slug: 'osrs',
    aliases: ['/osrs', '/old-school-runescape'],
    title: 'Old School RuneScape Calculators & Tools – Skill XP, Combat & Drop Rates | GamingToolsHub',
    description: 'Old School RuneScape calculators starting with the 23-skill 1–99 Skill XP Calculator (Level 99 = 13,034,431 XP, cap 200,000,000 XP) and the OSRS hub directory.',
  },
  {
    id: 'pubg-mobile',
    slug: 'pubg-mobile',
    aliases: ['/pubg-mobile', '/bgmi', '/games/bgmi'],
    title: 'PUBG Mobile & BGMI Calculators & Tools – 5-Group Sensitivity Generator & Hub | GamingToolsHub',
    description: 'PUBG Mobile & BGMI tools featuring the 5-group Sensitivity Generator (Free Look, Camera, ADS, Gyroscope, ADS Gyroscope with §1b sanity bounds and 6x-to-3x zoom awareness) and 13 registered suite utilities.',
  },
  {
    id: 'free-fire',
    slug: 'free-fire',
    aliases: ['/free-fire', '/free-fire-max', '/games/free-fire-max'],
    title: 'Free Fire & Free Fire MAX Calculators & Tools – 0–200 Sensitivity Generator & Hub | GamingToolsHub',
    description: 'Free Fire & Free Fire MAX hub featuring the live OB44 0–200 Sensitivity Generator & Headshot Tuner with §1a/§1c Community Presets and §1b sanity bounds, plus 15 registered suite tools.',
  },
  {
    id: 'league-of-legends',
    slug: 'league-of-legends',
    aliases: ['/league-of-legends', '/lol', '/games/lol'],
    title: 'League of Legends Calculators & Tools – NA RP to USD Converter & 22-Tool Hub | GamingToolsHub',
    description: 'League of Legends hub featuring the live NA RP to USD Converter & Cheapest Bundle Calculator (§1 reference prices set 19 Aug 2022, unchanged through 2026) and 22 registered Summoner’s Rift utilities.',
  },
  {
    id: 'valorant',
    slug: 'valorant',
    aliases: ['/valorant'],
    title: 'Valorant Calculators & Tools – VP to USD Converter & 17-Tool Hub | GamingToolsHub',
    description: 'Valorant hub featuring the live VP to USD & EUR Converter + Night Market Calculator (§1 packs checked 1 Dec 2026) and 17 registered tactical utilities.',
  },
  {
    id: 'cs2',
    slug: 'cs2',
    aliases: ['/cs2', '/counter-strike-2', '/games/counter-strike-2'],
    title: 'Counter-Strike 2 Calculators & Tools – 17 Free Tools | GamingToolsHub',
    description: 'Counter-Strike 2 hub featuring the live Crosshair Builder & share-code generator (current 44-character base-57 format) and 17 free tools for CS2.',
  },
  {
    id: 'cod',
    slug: 'cod',
    aliases: ['/cod', '/call-of-duty', '/games/call-of-duty'],
    title: 'Call of Duty Calculators & Tools – 15 Free Tools | GamingToolsHub',
    description: 'Call of Duty hub covering BO7, MW4, and Warzone with the live Sensitivity Converter (0.0066° yaw) and 15 free tools for Call of Duty.',
  },
  {
    id: 'eafc',
    slug: 'eafc',
    aliases: ['/eafc', '/ea-fc', '/games/ea-fc'],
    title: 'EA FC Calculators & Tools – 13 Free Tools | GamingToolsHub',
    description: 'EA FC hub featuring the live EA FC 27 Ultimate Team Chemistry Calculator (0–33, ICON, Hero & Hall of FUT rules verified Dec 2026) and 13 free tools.',
  },
  {
    id: 'dota2',
    slug: 'dota-2',
    aliases: ['/dota-2', '/dota2', '/games/dota2'],
    title: 'Dota 2 Calculators & Tools – Economy, Armor & Match Utilities | GamingToolsHub',
    description: 'Dedicated Dota 2 hub for hero armor & physical effective HP math, passive gold & GPM/XPM economy pacing, buyback thresholds, and match timers.',
  },
  {
    id: 'apex',
    slug: 'apex-legends',
    aliases: ['/apex-legends', '/apex', '/games/apex'],
    title: 'Apex Legends Calculators & Tools – TTK, Sens, Evo EHP & Ranked RP | GamingToolsHub',
    description: 'Dedicated Apex Legends hub for weapon TTK & Evo Shield EHP math, 0.022° sensitivity & FOV scaling, Ranked RP progression, and Heirloom pack pity trackers.',
  },
  {
    id: 'rocket-league',
    slug: 'rocket-league',
    aliases: ['/rocket-league', '/rl', '/games/rl'],
    title: 'Rocket League Calculators & Tools – MMR, Hitboxes & Mechanics | GamingToolsHub',
    description: 'Dedicated Rocket League hub for competitive MMR & rank thresholds, standardized car hitbox presets, camera & sensitivity converters, and training utilities.',
  },
  {
    id: 'brawl-stars',
    slug: 'brawl-stars',
    aliases: ['/brawl-stars', '/brawlstars', '/games/brawlstars'],
    title: 'Brawl Stars Calculators & Tools – Upgrade Costs, Ranked & Builds | GamingToolsHub',
    description: 'Dedicated Brawl Stars hub for Power Level 1–11 coin & Power Point budgets, trophy & Ranked progression planners, and brawler matchup calculators.',
  },
  {
    id: 'typesoul',
    slug: 'type-soul',
    aliases: ['/type-soul', '/typesoul', '/roblox-type-soul'],
    title: 'Roblox Type Soul Calculators & Build Tools | GamingToolsHub',
    description: 'Stat skill tree allocator, grade requirements, Bankai/Resurrección trackers, raid drop checkers, and clan simulators for Roblox Type Soul.',
  },
  {
    id: 'bg3',
    slug: 'baldurs-gate-3',
    aliases: ['/baldurs-gate-3', '/bg3'],
    title: 'Baldur\'s Gate 3 Tools & Calculators | GamingToolsHub',
    description: 'Multiclass spell builder, d20 dice roll probability calculator, 3:1 alchemy recipe finder, and AC tank optimizer for Baldur\'s Gate 3.',
  },
  {
    id: 'lethalcompany',
    slug: 'lethal-company',
    aliases: ['/lethal-company', '/lethalcompany', '/content-warning', '/contentwarning'],
    title: 'Lethal Company & Content Warning Tools Hub | GamingToolsHub',
    description: 'Quota profit margin matrix, scrap value calculators, monster danger rating, and SpookTube views calculator for Lethal Company.',
  },
  {
    id: 'starfield',
    slug: 'starfield',
    aliases: ['/starfield'],
    title: 'Starfield Tools & Calculators | GamingToolsHub',
    description: 'Shipbuilder cost & cargo weight calculator, outpost supply line planner, 82-skill tree allocator, and planet scan checklist for Starfield.',
  },
  {
    id: 'enshrouded',
    slug: 'enshrouded',
    aliases: ['/enshrouded'],
    title: 'Enshrouded Tools & Calculators | GamingToolsHub',
    description: 'Flame altar upgrade costs, building block material requirements, survivor recipe finder, and comfort rested buff timer for Enshrouded.',
  },
  {
    id: 'nightingale',
    slug: 'nightingale',
    aliases: ['/nightingale'],
    title: 'Nightingale Tools & Calculators | GamingToolsHub',
    description: 'Realm card crafting matrix, minor card modifier simulator, gear score calculator, and material stats optimizer for Nightingale.',
  },
  {
    id: 'crk',
    slug: 'cookie-run-kingdom',
    aliases: ['/cookie-run-kingdom', '/crk'],
    title: 'Cookie Run: Kingdom Tools Hub | GamingToolsHub',
    description: 'Team builder, topping optimizer, production chain planner, cookie skill upgrade calculator, and gacha pity planner for Cookie Run: Kingdom.',
  },
  {
    id: 'afkj',
    slug: 'afk-journey',
    aliases: ['/afk-journey', '/afkj'],
    title: 'AFK Journey Tools Hub | GamingToolsHub',
    description: 'Dream realm daily boss planner, hero ascension & acorn calculator, hero essence dust planner, and wishlist summon calculator for AFK Journey.',
  },
  {
    id: 'mogo',
    slug: 'monopoly-go',
    aliases: ['/monopoly-go', '/mogo', '/monopolygo'],
    title: 'Monopoly GO Tools Hub | GamingToolsHub',
    description: 'Sticker tracker, trade matcher, verified daily free dice links, flash event schedule timers, and board upgrade cost planner for Monopoly GO.',
  },
  {
    id: 'sk',
    slug: 'seven-knights-rebirth',
    aliases: ['/seven-knights-rebirth', '/sk'],
    title: 'Seven Knights Re:BIRTH Tools Hub | GamingToolsHub',
    description: 'Damage calculator, gear sell/keep valuator, 5v5 team builder, ruby income planner, shop bundle optimizer, and gacha pity simulator.',
  },
  {
    id: 'cm',
    slug: 'coin-master',
    aliases: ['/coin-master', '/cm'],
    title: 'Coin Master Tools Hub | GamingToolsHub',
    description: 'Village cost calculator, verified free spin links, card set tracker, event timer planner, and companion pet timer for Coin Master.',
  },
  {
    id: 'growagarden',
    slug: 'grow-a-garden',
    aliases: ['/grow-a-garden', '/growagarden'],
    title: 'Grow a Garden Calculators & Tools | GamingToolsHub',
    description: 'Calculate crop Sheckle sell values, weight scaling factors, variant multipliers, environmental mutation brackets, and friend boost bonuses in Roblox Grow a Garden.',
  },
  {
    id: 'gtaonline',
    slug: 'gta-online',
    aliases: ['/gta-online', '/gtaonline'],
    title: 'GTA Online Calculators & Tools – Nightclub, Acid Lab, Cayo Perico & Heists | GamingToolsHub',
    description: 'Verified Title Update 1.73 GTA Online calculators and utilities: Nightclub Warehouse, Acid Lab profit, Cayo Perico payouts, Heist Splits, Business ROI / Payback, and Cooldown Planner.',
  },
  {
    id: 'gta6',
    slug: 'gta-6',
    aliases: ['/gta-6', '/gta6'],
    title: 'Grand Theft Auto VI (GTA 6) Tools & Cheat Code Finder | GamingToolsHub',
    description: 'Verified Grand Theft Auto VI (GTA 6) cheat codes and utilities for PS5 and Xbox Series X|S: search all 61 cheats, filter by category, check unlock conditions, and copy verified D-pad inputs.',
  },
  {
    id: 'general',
    slug: 'general',
    aliases: ['/general'],
    title: 'Gaming Utilities & Decision Wheels | GamingToolsHub',
    description: 'Random decision makers, challenge pickers, drop spot randomizers, and team draft wheels for gaming nights.',
  }
];

gameHubConfigs.forEach(cfg => {
  const game = getGameById(cfg.id);
  const title = cfg.title || `${game?.name || cfg.id} Calculators & Tools | GamingToolsHub`;
  const description = cfg.description || game?.description || '';
  const canonicalPath = `/games/${cfg.slug}`;
  const html = generateSingleGameHubHtml(cfg.id);
  const gameTools = TOOLS.filter(t => t.gameId === cfg.id);
  const gameHubUrl = `${DOMAIN}${canonicalPath}`;
  const hubName = game?.name || cfg.id;
  const gameHubJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': gameHubUrl,
    name: hubName,
    description,
    url: gameHubUrl,
    isPartOf: { '@id': `${DOMAIN}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: gameTools.length,
      itemListElement: gameTools.map((tool, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: tool.name,
        url: `${DOMAIN}/tools/${tool.slug}`
      }))
    }
  };

  const hubOgImagePath = `/og/${game?.slug || cfg.slug}.png`;

  // 1. Render primary game hub path at /games/<slug>
  renderPageTemplate(`/games/${cfg.slug}`, title, description, html, gameHubJsonLd, canonicalPath, hubOgImagePath);

  // 2. Render all alias paths with canonicalPath forced to /games/<slug>
  cfg.aliases.forEach(alias => {
    if (alias !== `/games/${cfg.slug}`) {
      renderPageTemplate(alias, title, description, html, gameHubJsonLd, canonicalPath, hubOgImagePath);
    }
  });
});

// 2.4.1 Pre-render /pc-tools, /device-testers, and /creator-tools hubs
const NON_GAME_HUBS = [
  {
    path: '/pc-tools',
    id: 'pc-tools',
    name: 'PC Tools',
    title: 'PC Gaming Tools – 4 Free Tools | GamingToolsHub',
    description: 'Explore 4 free PC gaming tools: Game Compatibility Checker, Game Storage Planner, Download Time Calculator, and Universal FOV Converter.',
    badge: '4 free tools',
    ogImage: '/og/pc-tools.png',
    includeBreadcrumbSchema: false
  },
  {
    path: '/device-testers',
    id: 'device-testers',
    name: 'Device Testers',
    title: 'Device Testers & Hardware Diagnostics – 17 Free Tools | GamingToolsHub',
    description: 'Benchmark and diagnose your gaming peripherals with 17 free tools: Mouse DPI Analyzer, CPS Test, Polling Rate, Keyboard Ghosting, Stick Drift, and Monitor Hz.',
    badge: '17 free tools',
    ogImage: '/og/device-testers.png',
    includeBreadcrumbSchema: false
  },
  {
    path: '/creator-tools',
    id: 'creator-tools',
    name: 'Creator Tools',
    title: 'Creator Tools – Free Browser-Based Editors & File Makers | GamingToolsHub',
    description: 'Free browser-based editors and makers where you design something and download the finished file — everything runs in the browser, nothing is uploaded.',
    badge: 'Browser-Based Makers',
    ogImage: '/og-image.png',
    includeBreadcrumbSchema: true
  }
];

NON_GAME_HUBS.forEach(hub => {
  const hubTools = TOOLS.filter(
    t => t.gameId === hub.id || (hub.id === 'creator-tools' && t.creatorHub === true)
  );
  const hubUrl = `${DOMAIN}${hub.path}`;
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': hubUrl,
    name: hub.name,
    description: hub.description,
    url: hubUrl,
    isPartOf: { '@id': `${DOMAIN}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: hubTools.length,
      itemListElement: hubTools.map((tool, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: tool.name,
        url: `${DOMAIN}/tools/${tool.slug}`
      }))
    }
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: DOMAIN
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: hub.name,
        item: hubUrl
      }
    ]
  };
  const hubJsonLd = hub.includeBreadcrumbSchema
    ? [collectionSchema, breadcrumbSchema]
    : collectionSchema;

  const badgeText = hub.id === 'creator-tools'
    ? `${hubTools.length} ${hubTools.length === 1 ? 'free tool' : 'free tools'}`
    : hub.badge;

  const toolsGridContent = hubTools.length > 0
    ? `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              ${hubTools.map(tool => `
                <a href="/tools/${tool.slug}" class="group bg-[#0e1422] border border-slate-800 hover:border-emerald-500/50 rounded-xl p-5 transition-all flex flex-col justify-between">
                  <div>
                    <div class="flex items-center gap-2 mb-2">
                      <span class="text-xs font-mono font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">${escapeHtml(tool.badge || 'Tool')}</span>
                    </div>
                    <h3 class="text-base font-bold text-white group-hover:text-emerald-400 transition-colors mb-1.5">${escapeHtml(tool.name)}</h3>
                    <p class="text-xs text-slate-400 leading-relaxed mb-4">${escapeHtml(tool.shortDescription)}</p>
                  </div>
                  <div class="pt-3 border-t border-slate-850 flex items-center text-xs font-semibold text-emerald-400 group-hover:translate-x-0.5 transition-transform">
                    <span>Open Tool →</span>
                  </div>
                </a>
              `).join('')}
            </div>
    `
    : `
            <div class="bg-[#0e1422] border border-slate-800 rounded-2xl p-8 text-center space-y-2">
              <p class="text-base font-semibold text-slate-200">Creator Tools are arriving soon.</p>
              <p class="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">This hub will host free browser-based editors and file makers that run entirely on your device — design right in your browser and download the finished file with zero server uploads.</p>
            </div>
    `;

  const html = `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader(hub.path)}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">${escapeHtml(hub.name)}</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <div class="flex items-center gap-2 mb-2 text-xs font-mono">
              <span class="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">${escapeHtml(badgeText)}</span>
              <span class="text-slate-600">·</span>
              <span class="text-slate-400">Zero Server Lag</span>
              <span class="text-slate-600">·</span>
              <span class="text-slate-400">100% Free Client-Side</span>
            </div>
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">${escapeHtml(hub.name)}</h1>
            <p class="text-sm sm:text-base text-zinc-400 mt-3 max-w-3xl leading-relaxed">${escapeHtml(hub.description)}</p>
          </div>

          <!-- Tools Grid -->
          <section class="space-y-4">
            <h2 class="text-xl font-bold text-white">All ${escapeHtml(hub.name)} (${hubTools.length})</h2>
            ${toolsGridContent}
          </section>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;

  renderPageTemplate(hub.path, hub.title, hub.description, html, hubJsonLd, undefined, hub.ogImage);
});

// 2.5 Pre-render /about
function generateAboutPageHtml(): string {
  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader()}
        <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">About Us</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <span class="text-xs font-mono text-violet-400 uppercase tracking-widest font-semibold block mb-2">Our Mission</span>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">About GamingToolsHub</h1>
            <p class="text-sm sm:text-base text-zinc-400 mt-3 leading-relaxed">
              GamingToolsHub is an open, independent digital utility hub created for competitive players, survival architects, speedrunners, and developers who need instant, mathematically precise gaming calculations without the intrusive clutter of traditional gaming blogs.
            </p>
          </div>

          <div class="space-y-6 text-sm text-slate-300 leading-relaxed">
            <div class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-3">
              <h2 class="text-xl font-bold text-white">Why GamingToolsHub Exists</h2>
              <p>For years, gamers looking for simple calculators—like a Minecraft circle template, a 30% Robux tax calculation, or a Fortnite mouse sensitivity converter—have been subjected to slow-loading websites buried under endless clickbait text, intrusive popups, and broken math formulas.</p>
              <p>We built GamingToolsHub to change that standard: clean, modern interfaces, dark-mode by default, instant responsive calculations, and deep-dive technical documentation for players who want to understand the exact mathematical formulas driving their gameplay.</p>
            </div>

            <div class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 class="text-xl font-bold text-white">Core Architectural Principles</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div class="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                  <h3 class="text-sm font-bold text-violet-400 mb-1">1. Client-Side Speed</h3>
                  <p class="text-xs text-slate-400">Every single calculator runs entirely in your browser using optimized JavaScript algorithms. There are no server roundtrips, meaning zero lag even on high-latency mobile connections.</p>
                </div>
                <div class="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                  <h3 class="text-sm font-bold text-violet-400 mb-1">2. Absolute Data Privacy</h3>
                  <p class="text-xs text-slate-400">We do not store your private base coordinates, breeding combinations, user inputs, or inventory data on any database. Your game data remains strictly on your device.</p>
                </div>
                <div class="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                  <h3 class="text-sm font-bold text-violet-400 mb-1">3. Verified Mathematical Accuracy</h3>
                  <p class="text-xs text-slate-400">All algorithms are verified against official game APIs, datamined files, and decompiled source code across Minecraft, Roblox, Fortnite, Pokémon GO, and Palworld.</p>
                </div>
                <div class="bg-[#090d16] border border-slate-800/80 rounded-xl p-4">
                  <h3 class="text-sm font-bold text-violet-400 mb-1">4. Community-First Development</h3>
                  <p class="text-xs text-slate-400">Every calculator is updated rapidly when new game patches release, ensuring our formulas reflect the latest meta, balance changes, and game versions.</p>
                </div>
              </div>
            </div>

            <div class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-3">
              <h2 class="text-xl font-bold text-white">Explore Our Gaming Centers</h2>
              <p>Jump directly into our specialized game centers to find the tools you need:</p>
              <div class="flex flex-wrap gap-2 pt-2">
                <a href="/games/minecraft" class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold">Minecraft Hub →</a>
                <a href="/games/roblox" class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold">Roblox Hub →</a>
                <a href="/games/fortnite" class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold">Fortnite Hub →</a>
                <a href="/games/pokemongo" class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold">Pokémon GO Hub →</a>
                <a href="/games/palworld" class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold">Palworld Hub →</a>
                <a href="/tools" class="px-3.5 py-1.5 bg-violet-500/20 text-violet-400 border border-violet-500/30 rounded-lg text-xs font-semibold hover:bg-violet-500 hover:text-black">All Tools Directory →</a>
              </div>
            </div>
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

renderPageTemplate(
  '/about',
  'About GamingToolsHub – Precision Gaming Utilities',
  'Learn about GamingToolsHub: fast, accurate, client-side gaming calculators built by passionate gamers.',
  generateAboutPageHtml()
);

// 2.6 Pre-render /privacy
function generatePrivacyPolicyHtml(): string {
  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader()}
        <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">Privacy Policy</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <span class="text-xs font-mono text-violet-400 uppercase tracking-widest font-semibold block mb-2">Legal Compliance</span>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Privacy Policy</h1>
            <p class="text-xs text-slate-500 mt-2 font-mono">Last updated: January 2026 • Effective Date: January 1, 2026</p>
          </div>

          <div class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">1. Commitment to Privacy</h2>
              <p>At GamingToolsHub (accessible at https://gamingtoolshub.com), the privacy of our visitors is of paramount importance. This Privacy Policy document outlines the types of information that is collected and recorded by GamingToolsHub and how we use it.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">2. Information We Do NOT Collect</h2>
              <p>GamingToolsHub is built on a client-side architecture. When you enter coordinates in our Nether Portal Linker, input Robux amounts into our Tax Calculator, configure mouse sensitivity, or search Palworld breeding lineages, that data is processed solely within your browser's local memory (RAM). We do NOT transmit, log, store, or sell your calculation inputs or game data.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">3. Cookies and Web Beacons</h2>
              <p>Like any other website, GamingToolsHub uses cookies to store information including visitors' preferences and the pages on the website that the visitor accessed or visited. The information is used to optimize user experience by customizing our web page content based on visitors' browser type and device configuration.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">4. Google Analytics & Log Files</h2>
              <p>GamingToolsHub follows a standard procedure of using log files and Google Analytics 4 (GA4). These files log visitors when they visit websites. The information collected by log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not linked to any information that is personally identifiable.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">5. Advertising Partners</h2>
              <p>Third-party ad servers or ad networks use technologies like cookies, JavaScript, or Web Beacons that are used in their respective advertisements and links that appear on GamingToolsHub. They automatically receive your IP address when this occurs. These technologies are used to measure the effectiveness of their advertising campaigns and/or to personalize the advertising content that you see on websites that you visit.</p>
              <p>GamingToolsHub has no access to or control over these cookies that are used by third-party advertisers.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">6. Children's Information</h2>
              <p>Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity. GamingToolsHub does not knowingly collect any Personal Identifiable Information from children under the age of 13.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">7. Consent</h2>
              <p>By using our website, you hereby consent to our Privacy Policy and agree to its Terms and Conditions.</p>
            </section>
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

renderPageTemplate(
  '/privacy',
  'Privacy Policy | GamingToolsHub',
  'Privacy policy for GamingToolsHub. We do not store or sell your personal gaming calculations.',
  generatePrivacyPolicyHtml()
);

// 2.7 Pre-render /terms
function generateTermsPageHtml(): string {
  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader()}
        <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">Terms of Service</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <span class="text-xs font-mono text-violet-400 uppercase tracking-widest font-semibold block mb-2">Terms & Conditions</span>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Terms of Service</h1>
            <p class="text-xs text-slate-500 mt-2 font-mono">Last updated: January 2026 • Effective Date: January 1, 2026</p>
          </div>

          <div class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">1. Agreement to Terms</h2>
              <p>By accessing or using GamingToolsHub (https://gamingtoolshub.com), you agree to be bound by these Terms of Service. If you do not agree to all terms and conditions of this agreement, you must discontinue using our tools and services immediately.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">2. Free & Permitted Personal Use</h2>
              <p>GamingToolsHub grants you a personal, non-exclusive, non-transferable, revocable license to access and use our calculators, circle generators, and utilities for personal, recreational, educational, and non-commercial purposes. You may use our tools during live gameplay, streaming broadcasts, or esports competitions.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">3. Accuracy of Calculations & Disclaimers</h2>
              <p>While we exert every reasonable effort to ensure mathematical accuracy, game formulas may be altered by game developers during software updates, balance patches, or network adjustments without prior notice. The tools and information on GamingToolsHub are provided on an "as is" and "as available" basis without warranties of any kind.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">4. Intellectual Property Rights</h2>
              <p>The code, design system, layouts, graphics, and original educational articles on GamingToolsHub are the intellectual property of GamingToolsHub. All third-party video game titles, characters, logos, and registered trademarks belong to their respective copyright and trademark owners.</p>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">5. Limitation of Liability</h2>
              <p>Under no circumstances shall GamingToolsHub, its operators, or contributors be held liable for any direct, indirect, incidental, consequential, or punitive damages arising from the use or inability to use our tools, including in-game asset loss or calculation discrepancies.</p>
            </section>
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

renderPageTemplate(
  '/terms',
  'Terms of Service | GamingToolsHub',
  'Terms of service and acceptable usage guidelines for GamingToolsHub.',
  generateTermsPageHtml()
);

// 2.8 Pre-render /disclaimer
function generateDisclaimerPageHtml(): string {
  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader()}
        <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-zinc-400">
              <li><a href="/" class="hover:text-violet-400 transition-colors">Home</a></li>
              <li class="text-zinc-600">/</li>
              <li><span class="text-zinc-200 font-medium">Disclaimer & Trademarks</span></li>
            </ol>
          </nav>
          <div class="pb-6 border-b border-zinc-800">
            <span class="text-xs font-mono text-violet-400 uppercase tracking-widest font-semibold block mb-2">Legal Notices</span>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Disclaimer & Trademark Notices</h1>
            <p class="text-xs text-slate-500 mt-2 font-mono">Last updated: January 2026</p>
          </div>

          <div class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">Independent Fan & Community Resource</h2>
              <p>GamingToolsHub is an independent gaming resource created for informational, educational, and computational assistance. GamingToolsHub is NOT affiliated with, sponsored by, endorsed by, or approved by any video game developer or publisher mentioned on this site.</p>
            </section>

            <section class="space-y-3">
              <h2 class="text-lg font-bold text-white">Trademark Disclosures</h2>
              <ul class="space-y-2 list-disc list-inside text-slate-400">
                <li><strong class="text-slate-200">Minecraft:</strong> Minecraft is a registered trademark of Mojang AB and Microsoft Corporation. GamingToolsHub is not an official Minecraft product and is not approved by or associated with Mojang or Microsoft.</li>
                <li><strong class="text-slate-200">Roblox:</strong> Roblox, Robux, and the Roblox logo are registered trademarks of Roblox Corporation. GamingToolsHub is not associated with or endorsed by Roblox Corporation.</li>
                <li><strong class="text-slate-200">Fortnite:</strong> Fortnite and Unreal Engine are registered trademarks of Epic Games, Inc. in the United States and elsewhere.</li>
                <li><strong class="text-slate-200">Pokémon GO:</strong> Pokémon and Pokémon character names are trademarks of Nintendo, Creatures Inc., and GAME FREAK inc. Pokémon GO is developed and published by Niantic, Inc.</li>
                <li><strong class="text-slate-200">Palworld:</strong> Palworld is developed and published by Pocketpair, Inc. All game assets and character names are trademarks of Pocketpair, Inc.</li>
                <li><strong class="text-slate-200">Genshin Impact:</strong> Genshin Impact is a registered trademark of HoYoverse / Cognosphere Pte. Ltd.</li>
              </ul>
            </section>

            <section class="space-y-2">
              <h2 class="text-lg font-bold text-white">Fair Use Statement</h2>
              <p>The use of game titles, character names, and gameplay terminology on GamingToolsHub is strictly for descriptive, identificatory, and educational reference under the doctrine of Fair Use (17 U.S. Code § 107).</p>
            </section>
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

renderPageTemplate(
  '/disclaimer',
  'Disclaimer | GamingToolsHub',
  'Legal disclaimer and trademark notices for GamingToolsHub.',
  generateDisclaimerPageHtml()
);

// 2.8.5 Pre-render /reset-timers
function generateResetTimersPageHtml(): string {
  const gameCardsHtml = RESET_TIMER_GAMES.map(game => {
    const timerRowsHtml = game.timers.map(timer => {
      const isWeekly = timer.frequency === 'weekly';
      return `
        <div data-timer-row="true" class="bg-[#070b19] border border-slate-800 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-bold text-white">${escapeHtml(timer.label)}</span>
              <span class="text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded border ${
                isWeekly
                  ? 'bg-violet-500/15 text-violet-300 border-violet-500/40'
                  : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/35'
              }">${isWeekly ? 'Weekly' : 'Daily'}</span>
            </div>
            <div class="text-xs text-slate-400 font-mono">${escapeHtml(timer.scheduleText)}</div>
          </div>
          <div class="sm:text-right shrink-0 space-y-0.5">
            <div class="text-lg sm:text-xl font-extrabold font-mono text-white tabular-nums tracking-tight">Live Timer</div>
            <div class="text-xs font-medium text-cyan-400">${escapeHtml(timer.serverLabel)}</div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <article class="bg-[#0e1422] border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
            <div class="min-w-0">
              <h2 class="text-lg sm:text-xl font-bold text-white tracking-tight">${escapeHtml(game.name)}</h2>
              <p class="text-xs text-slate-400 mt-0.5 leading-relaxed">${escapeHtml(game.summary)}</p>
            </div>
            <a href="${game.hubPath}" class="text-xs font-semibold text-violet-400 hover:text-cyan-400 shrink-0">Hub →</a>
          </div>
          <div class="space-y-3">
            ${timerRowsHtml}
          </div>
        </div>
      </article>
    `;
  }).join('');

  const relatedHubsHtml = RELATED_RESET_HUBS.map(hub => `
    <a href="${hub.path}" class="group bg-[#070b19] border border-slate-800 hover:border-violet-500/50 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors">
      <div class="space-y-1.5">
        <div class="text-sm font-bold text-white group-hover:text-violet-400 transition-colors">${escapeHtml(hub.name)}</div>
        <p class="text-xs text-slate-400 leading-relaxed">${escapeHtml(hub.tagline)}</p>
      </div>
      <span class="text-xs font-semibold text-violet-400">Open Hub →</span>
    </a>
  `).join('');

  const faqsHtml = RESET_TIMER_FAQS.map((faq, idx) => `
    <div class="border border-slate-800 rounded-xl bg-[#070b19] p-4 space-y-1.5">
      <div class="font-semibold text-xs sm:text-sm text-white">Q${idx + 1}. ${escapeHtml(faq.question)}</div>
      <p class="text-xs sm:text-sm text-slate-400 leading-relaxed">${escapeHtml(faq.answer)}</p>
    </div>
  `).join('');

  return `
    <div class="min-h-screen bg-[#070b19] text-slate-100 flex flex-col justify-between">
      <div>
        ${renderNavHeader('/reset-timers')}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-slate-400">
              <li><a href="/" class="hover:text-white transition-colors">Home</a></li>
              <li class="text-slate-600">/</li>
              <li><span class="text-slate-200 font-medium">Reset Timers</span></li>
            </ol>
          </nav>

          <div class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-3">
            <div class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">Live UTC Server Countdowns</div>
            <h1 class="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">Game Reset Countdown Timers</h1>
            <p class="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              Track every upcoming daily and weekly reset across Genshin Impact, Wuthering Waves, Zenless Zone Zero, Fortnite, and GTA Online in real time. Every countdown calculates directly in your browser from fixed UTC server rules that never shift for daylight saving time, alongside the exact reset instant converted to your local timezone.
            </p>
          </div>

          <section aria-label="Live game reset countdowns" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            ${gameCardsHtml}
          </section>

          <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 class="text-lg sm:text-xl font-bold text-white">Explore Related Game Hubs</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              ${relatedHubsHtml}
            </div>
          </section>

          <section class="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 class="text-lg sm:text-xl font-bold text-white">Reset Timer Frequently Asked Questions</h2>
            <div class="space-y-3">
              ${faqsHtml}
            </div>
          </section>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

const resetTimersJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Game Reset Countdown Timers',
    url: `${DOMAIN}/reset-timers`,
    applicationCategory: 'GameApplication',
    operatingSystem: 'All Modern Browsers',
    description: 'Live countdown timers to the next daily and weekly resets for Genshin Impact, Wuthering Waves, Zenless Zone Zero, Fortnite Item Shop, and GTA Online converted into your local time.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: RESET_TIMER_FAQS.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer }
    }))
  }
];

renderPageTemplate(
  '/reset-timers',
  'Game Reset Countdown Timers – Daily & Weekly Reset Times | GamingToolsHub',
  'Live countdown timers to the next daily and weekly resets for Genshin Impact, Wuthering Waves, Zenless Zone Zero, Fortnite Item Shop, and GTA Online converted into your local time.',
  generateResetTimersPageHtml(),
  resetTimersJsonLd
);

// 2.9 Pre-render / (Homepage)
function generateHomePageHtml(): string {
  const featuredTools = TOOLS.filter(t => t.featured || ['minecraft-circle-generator', 'minecraft-3d-portal-linker', 'roblox-tax-calculator', 'palworld-breeding-calculator', 'pokemon-go-cp-calculator', 'universal-mouse-sensitivity-converter'].includes(t.slug)).slice(0, 6);

  const gameHubsCards = GAMES.map(g => {
    const count = TOOLS.filter(t => t.gameId === g.id).length;
    return `
      <a href="/games/${g.slug}" class="group bg-[#0e1422] border border-slate-800 hover:border-violet-500/50 rounded-xl p-4 transition-all">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-mono font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">${count} Tools</span>
          <span class="text-xs text-slate-500">→</span>
        </div>
        <h3 class="text-sm font-bold text-white group-hover:text-violet-400 transition-colors">${escapeHtml(g.name)}</h3>
        <p class="text-xs text-slate-400 mt-1 line-clamp-2">${escapeHtml(g.tagline)}</p>
      </a>
    `;
  }).join('');

  return `
    <div class="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-between selection:bg-violet-500 selection:text-black">
      <div>
        ${renderNavHeader('/')}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12">
          <!-- Hero Section -->
          <div class="text-center max-w-3xl mx-auto pt-4 sm:pt-8 space-y-4">
            <div class="inline-flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 text-center sm:text-left">
              <img src="/logo.svg" alt="GamingToolsHub" class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shrink-0" />
              <div>
                <h1 class="text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight leading-none">GamingTools<span class="text-[var(--primary-light)]">Hub</span></h1>
                <p class="text-sm sm:text-lg font-medium text-[var(--text-soft)] mt-1.5">Free Gaming Calculators &amp; Tools</p>
              </div>
            </div>
            <p class="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              Fast, browser-based gaming tools with instant client-side calculation. Pixel-perfect Minecraft circle builders, 8:1 nether portal linkers, 30% Robux tax models, Pokémon GO PvP rankings, and Palworld breeding calculators.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a href="/tools" class="px-5 py-2.5 bg-violet-500 hover:bg-violet-400 text-black font-bold text-xs sm:text-sm rounded-xl transition-all shadow-lg shadow-violet-500/20">Explore All 500+ Tools →</a>
              <a href="/games" class="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all border border-slate-700">Browse by Game</a>
            </div>
          </div>

          <!-- Featured Tools -->
          <section class="space-y-4">
            <div class="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 class="text-xl font-bold text-white flex items-center gap-2">
                <span>Featured Gaming Utilities</span>
                <span class="text-xs font-mono font-medium text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md border border-violet-500/20">Popular</span>
              </h2>
              <a href="/tools" class="text-xs font-semibold text-violet-400 hover:text-violet-300">View All →</a>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              ${featuredTools.map(tool => `
                <a href="/tools/${tool.slug}" class="group bg-[#0e1422] border border-slate-800 hover:border-violet-500/50 rounded-xl p-5 transition-all flex flex-col justify-between">
                  <div>
                    <div class="flex items-center gap-2 mb-2">
                      <span class="text-xs font-mono font-semibold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">${escapeHtml(tool.badge || 'Popular')}</span>
                    </div>
                    <h3 class="text-base font-bold text-white group-hover:text-violet-400 transition-colors mb-2">${escapeHtml(tool.name)}</h3>
                    <p class="text-xs text-slate-400 leading-relaxed line-clamp-3">${escapeHtml(tool.shortDescription || tool.description)}</p>
                  </div>
                  <div class="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-violet-400">
                    <span>Launch Calculator</span>
                    <span>→</span>
                  </div>
                </a>
              `).join('')}
            </div>
          </section>

          <!-- Game Hubs Grid -->
          <section class="space-y-4">
            <div class="border-b border-slate-800 pb-3">
              <h2 class="text-xl font-bold text-white">All Game Centers (${GAMES.length})</h2>
              <p class="text-xs sm:text-sm text-slate-400 mt-0.5">Explore full tool suites organized by your favorite games.</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${gameHubsCards}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <a href="/pc-tools" class="group bg-[#0e1422] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4 transition-all">
                <h3 class="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">PC Tools (${TOOLS.filter(t => t.gameId === 'pc-tools').length} Tools)</h3>
                <p class="text-xs text-slate-400 mt-1">Game compatibility, storage planner, download time &amp; FOV converter.</p>
              </a>
              <a href="/device-testers" class="group bg-[#0e1422] border border-slate-800 hover:border-emerald-500/50 rounded-xl p-4 transition-all">
                <h3 class="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Device Testers (${TOOLS.filter(t => t.gameId === 'device-testers').length} Tools)</h3>
                <p class="text-xs text-slate-400 mt-1">Mouse DPI, CPS, polling rate, keyboard ghosting &amp; monitor Hz diagnostics.</p>
              </a>
              <a href="/creator-tools" class="group bg-[#0e1422] border border-slate-800 hover:border-violet-500/50 rounded-xl p-4 transition-all">
                <h3 class="text-sm font-bold text-white group-hover:text-violet-400 transition-colors">Creator Tools (${TOOLS.filter(t => t.gameId === 'creator-tools' || t.creatorHub === true).length} Tools)</h3>
                <p class="text-xs text-slate-400 mt-1">Client-side editors and makers where you design and download finished files.</p>
              </a>
            </div>
          </section>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

const homeDescription = 'Fast gaming calculators and blueprint generators for Minecraft, Roblox, Fortnite, Pokémon GO, and Palworld. Instant math, zero server lag, and 100% free.';
const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@id': 'https://gamingtoolshub.com/#website',
      '@type': 'WebSite',
      'description': 'Fast gaming calculators and blueprint generators for Minecraft, Roblox, Fortnite, Pokémon GO, and Palworld.',
      'inLanguage': 'en',
      'name': 'GamingToolsHub',
      'publisher': {
        '@id': 'https://gamingtoolshub.com/#organization'
      },
      'url': 'https://gamingtoolshub.com/'
    },
    {
      '@id': 'https://gamingtoolshub.com/#organization',
      '@type': 'Organization',
      'logo': 'https://gamingtoolshub.com/logo.png',
      'name': 'GamingToolsHub',
      'url': 'https://gamingtoolshub.com/'
    }
  ]
};

renderPageTemplate(
  '/',
  'GamingToolsHub - Precision Gaming Calculators, Generators & Utilities',
  homeDescription,
  generateHomePageHtml(),
  homeJsonLd
);

/**
 * 2.5 Pre-render Game Codes Directory (/codes) & Detail Pages (/codes/:slug)
 */
const CODES_MONTH_MAP: Record<string, string> = {
  january: '01',
  february: '02',
  march: '03',
  april: '04',
  may: '05',
  june: '06',
  july: '07',
  august: '08',
  september: '09',
  october: '10',
  november: '11',
  december: '12'
};

function parseCodesDateToIso(dateStr: string): string {
  const match = dateStr.trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (!match) return dateStr;
  const day = match[1].padStart(2, '0');
  const month = CODES_MONTH_MAP[match[2].toLowerCase()];
  if (!month) return dateStr;
  return `${match[3]}-${month}-${day}`;
}

function getSortedCodesPages(): CodesPageData[] {
  return [...CODES_PAGES].sort((a, b) => {
    const kindOrder = { codes: 0, links: 1, status: 2 };
    if (kindOrder[a.kind] !== kindOrder[b.kind]) {
      return kindOrder[a.kind] - kindOrder[b.kind];
    }
    if (a.kind === 'codes' && b.kind === 'codes') {
      return b.codes.length - a.codes.length;
    }
    return a.gameName.localeCompare(b.gameName);
  });
}

function generateCodesIndexHtml(): string {
  const sorted = getSortedCodesPages();

  const cardsHtml = sorted.map(entry => {
    let badgeText = '';
    let badgeClass = '';
    if (entry.kind === 'codes') {
      badgeText = `${entry.codes.length} active codes`;
      badgeClass = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
    } else if (entry.kind === 'links') {
      badgeText = 'Free daily links';
      badgeClass = 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30';
    } else {
      badgeText = 'Codes status';
      badgeClass = 'bg-amber-500/10 text-amber-300 border-amber-500/30';
    }

    return `
      <a href="/codes/${entry.slug}" class="block p-5 rounded-2xl bg-[#0c122e] border border-indigo-900/60 hover:border-violet-500/50 transition-all group">
        <div class="flex items-center justify-between gap-3 mb-3">
          <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${badgeClass}">
            ${badgeText}
          </span>
          <span class="text-[11px] font-mono text-slate-400">
            Checked ${escapeHtml(entry.lastChecked)}
          </span>
        </div>
        <h2 class="text-lg font-bold text-white group-hover:text-amber-300 transition-colors mb-2">
          ${escapeHtml(entry.gameName)}
        </h2>
        <p class="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-4">
          ${escapeHtml(entry.intro)}
        </p>
        <div class="pt-3 border-t border-indigo-950/80 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-amber-300">
          <span>View Codes & Guides</span>
          <span>→</span>
        </div>
      </a>
    `;
  }).join('');

  return `
    <div class="min-h-screen bg-[#070b19] text-slate-100 flex flex-col justify-between selection:bg-amber-500 selection:text-slate-950">
      <div>
        ${renderNavHeader('/codes')}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-slate-400">
              <li><a href="/" class="hover:text-white transition-colors">Home</a></li>
              <li class="text-slate-600">/</li>
              <li><span class="text-slate-200 font-medium">Game Codes</span></li>
            </ol>
          </nav>
          <div class="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 via-[#0c122e] to-[#070b19] border border-amber-500/30">
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Game Codes — Free Redeem Codes & Daily Links
            </h1>
            <p class="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Verified working redeem codes, 2x EXP boosts, stat resets and daily free reward links. Tested and checked daily with zero clickbait.
            </p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            ${cardsHtml}
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

const sortedCodesPages = getSortedCodesPages();
const codesHubJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${DOMAIN}/codes`,
      name: 'Game Codes — Free Redeem Codes & Daily Links',
      description: 'Active redeem codes and free daily links for Blox Fruits, Type Soul, Monopoly GO and more. Verified and checked daily with zero spam.',
      url: `${DOMAIN}/codes`,
      isPartOf: { '@id': `${DOMAIN}/#website` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: sortedCodesPages.length,
        itemListElement: sortedCodesPages.map((entry, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: entry.gameName,
          url: `${DOMAIN}/codes/${entry.slug}`
        }))
      }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: DOMAIN
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Codes',
          item: `${DOMAIN}/codes`
        }
      ]
    }
  ]
};

renderPageTemplate(
  '/codes',
  'Game Codes — Free Redeem Codes & Daily Links (November 2026) | GamingToolsHub',
  'Active redeem codes and free daily links for Blox Fruits, Type Soul, Monopoly GO and more. Verified and checked daily with zero spam.',
  generateCodesIndexHtml(),
  codesHubJsonLd
);

// Detail pages for each CODES_PAGES entry
CODES_PAGES.forEach(entry => {
  let pageTitle = `${entry.gameName} Codes — All Active Codes (November 2026) | GamingToolsHub`;
  let pageH1 = `${entry.gameName} Codes (November 2026)`;
  if (entry.kind === 'links') {
    let suffix = 'Free Links Today';
    if (entry.slug === 'monopoly-go') suffix = 'Free Dice Links Today';
    if (entry.slug === 'coin-master') suffix = 'Free Spins Links Today';
    pageH1 = `${entry.gameName} ${suffix}`;
    pageTitle = `${pageH1} (November 2026) | GamingToolsHub`;
  }

  const codesRowsHtml = entry.codes.map((c, i) => `
    <div class="p-3 sm:p-4 rounded-xl bg-[#080d22] border border-indigo-950/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <span class="text-xs font-mono text-slate-500 w-5">${i + 1}</span>
        <code class="px-2.5 py-1 rounded-lg bg-[#070b19] border border-indigo-900/60 font-mono text-xs sm:text-sm font-bold text-amber-300 tracking-wider">
          ${escapeHtml(c.code)}
        </code>
        <span class="text-xs sm:text-sm text-slate-200">
          ${escapeHtml(c.reward)}
        </span>
      </div>
      <span class="text-[11px] font-mono text-slate-400">Verified Active</span>
    </div>
  `).join('');

  const stepsHtml = entry.redeemSteps.map((step, idx) => `
    <li class="flex items-start gap-3">
      <span class="w-6 h-6 rounded-lg bg-[#080d22] border border-indigo-900/70 text-amber-400 font-mono font-bold text-xs flex items-center justify-center shrink-0">
        ${idx + 1}
      </span>
      <span class="text-xs sm:text-sm text-slate-300 leading-relaxed pt-0.5">
        ${escapeHtml(step)}
      </span>
    </li>
  `).join('');

  const detailBodyHtml = `
    <div class="min-h-screen bg-[#070b19] text-slate-100 flex flex-col justify-between selection:bg-amber-500 selection:text-slate-950">
      <div>
        ${renderNavHeader('/codes')}
        <main class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-slate-400">
              <li><a href="/" class="hover:text-white transition-colors">Home</a></li>
              <li class="text-slate-600">/</li>
              <li><a href="/codes" class="hover:text-white transition-colors">Codes</a></li>
              <li class="text-slate-600">/</li>
              <li><span class="text-slate-200 font-medium">${escapeHtml(entry.gameName)}</span></li>
            </ol>
          </nav>
          <div class="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 via-[#0c122e] to-[#070b19] border border-amber-500/30">
            <div class="flex items-center gap-2 text-xs font-mono text-amber-300 mb-2">
              <span>● Last checked: ${escapeHtml(entry.lastChecked)}</span>
              <span>·</span>
              <span>${entry.codes.length} active codes</span>
            </div>
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              ${escapeHtml(pageH1)}
            </h1>
            <p class="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              ${escapeHtml(entry.intro)}
            </p>
          </div>
          <div class="space-y-3">
            <h2 class="text-lg font-bold text-white">Active Codes (${entry.codes.length})</h2>
            <div class="space-y-2">
              ${codesRowsHtml}
            </div>
          </div>
          <div class="p-6 rounded-2xl bg-[#0c122e] border border-indigo-900/60 space-y-4">
            <h2 class="text-lg font-bold text-white">How to Redeem Codes</h2>
            <ol class="space-y-2.5">
              ${stepsHtml}
            </ol>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-indigo-950">
            <a href="${escapeHtml(entry.relatedToolPath)}" class="p-4 rounded-xl bg-[#0c122e] border border-indigo-900/60 hover:border-violet-500/50 block text-xs">
              <span class="text-slate-400 block mb-1">Related Tool</span>
              <strong class="text-white hover:text-amber-300">${escapeHtml(entry.relatedToolLabel)} →</strong>
            </a>
            <a href="${escapeHtml(entry.gameHubPath)}" class="p-4 rounded-xl bg-[#0c122e] border border-indigo-900/60 hover:border-violet-500/50 block text-xs">
              <span class="text-slate-400 block mb-1">Game Center</span>
              <strong class="text-white hover:text-amber-300">${escapeHtml(entry.gameName)} Hub →</strong>
            </a>
            <a href="/codes" class="p-4 rounded-xl bg-[#0c122e] border border-indigo-900/60 hover:border-violet-500/50 block text-xs">
              <span class="text-slate-400 block mb-1">Directory</span>
              <strong class="text-white hover:text-amber-300">All Game Codes →</strong>
            </a>
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;

  const codesDescription = `${entry.gameName} redeem codes (November 2026). ${entry.intro}`;
  const codesUrl = `${DOMAIN}/codes/${entry.slug}`;
  const activeCodesList = entry.codes.length > 0
    ? entry.codes.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${c.code} — ${c.reward}`
      }))
    : (entry.links || []).map((l, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${l.label} (${l.date})`,
        url: l.url
      }));

  const codesDetailJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': codesUrl,
        url: codesUrl,
        name: pageH1,
        description: codesDescription,
        dateModified: parseCodesDateToIso(entry.lastChecked),
        inLanguage: 'en',
        isPartOf: { '@id': `${DOMAIN}/#website` }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: DOMAIN
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Codes',
            item: `${DOMAIN}/codes`
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: entry.gameName,
            item: codesUrl
          }
        ]
      },
      {
        '@type': 'ItemList',
        name: `${entry.gameName} ${entry.kind === 'links' ? 'Active Free Reward Links' : 'Active Codes'}`,
        numberOfItems: activeCodesList.length,
        itemListElement: activeCodesList
      }
    ]
  };

  renderPageTemplate(
    `/codes/${entry.slug}`,
    pageTitle,
    codesDescription,
    detailBodyHtml,
    codesDetailJsonLd
  );
});

/**
 * 2.6 Pre-render Game Q&A Directory (/qa), Game Hubs (/qa/:gameSlug), and Detail Pages (/qa/:gameSlug/:questionSlug)
 */
function generateQaIndexHtml(): string {
  const games = getQaGames();
  const cardsHtml = QA_ENTRIES.map(entry => `
    <a href="/qa/${entry.gameSlug}/${entry.slug}" class="block p-5 rounded-2xl bg-[#0c122e] border border-indigo-900/60 hover:border-violet-500/50 transition-all group">
      <div class="flex items-center gap-2 mb-2 text-xs font-mono text-violet-400 font-bold uppercase">
        <span>${escapeHtml(entry.gameName)} Q&A</span>
      </div>
      <h2 class="text-base font-bold text-white group-hover:text-violet-300 transition-colors mb-2">
        ${escapeHtml(entry.question)}
      </h2>
      <p class="text-xs text-slate-300 line-clamp-2 leading-relaxed bg-[#070b19] p-3 rounded-xl border border-indigo-950">
        ${escapeHtml(entry.shortAnswer)}
      </p>
      <div class="mt-4 pt-3 border-t border-indigo-950 flex items-center justify-between text-xs font-semibold text-violet-400 group-hover:text-cyan-300">
        <span>Read Answer & Example</span>
        <span>→</span>
      </div>
    </a>
  `).join('');

  return `
    <div class="min-h-screen bg-[#070b19] text-slate-100 flex flex-col justify-between selection:bg-violet-600 selection:text-white">
      <div>
        ${renderNavHeader('/qa')}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-slate-400">
              <li><a href="/" class="hover:text-white transition-colors">Home</a></li>
              <li class="text-slate-600">/</li>
              <li><span class="text-slate-200 font-medium">Q&A</span></li>
            </ol>
          </nav>
          <div class="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-violet-950/70 via-indigo-950/60 to-[#0c122e] border border-violet-500/40">
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Game Q&A — Quick Answers to Gaming Questions
            </h1>
            <p class="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Clear, calculated answers to common gaming questions, rates, and mechanics across major games.
            </p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            ${cardsHtml}
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;
}

const qaGamesList = getQaGames();
const qaHubJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': `${DOMAIN}/qa`,
  name: 'Game Q&A — Quick Answers to Gaming Questions',
  description: 'Clear, calculated answers to common gaming questions, exchange rates, currency values, and mechanics across major games.',
  url: `${DOMAIN}/qa`,
  isPartOf: { '@id': `${DOMAIN}/#website` },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: qaGamesList.length,
    itemListElement: qaGamesList.map((game, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: `${game.name} Q&A`,
      url: `${DOMAIN}/qa/${game.slug}`
    }))
  }
};

renderPageTemplate(
  '/qa',
  'Game Q&A — Quick Answers to Gaming Questions | GamingToolsHub',
  'Clear, calculated answers to common gaming questions, exchange rates, currency values, and mechanics across major games.',
  generateQaIndexHtml(),
  qaHubJsonLd
);

// Pre-render each game Q&A hub (/qa/:gameSlug)
qaGamesList.forEach(game => {
  const gameEntries = getQaEntriesByGame(game.slug);
  const gameCardsHtml = gameEntries.map(entry => `
    <a href="/qa/${entry.gameSlug}/${entry.slug}" class="block p-5 rounded-2xl bg-[#0c122e] border border-indigo-900/60 hover:border-violet-500/50 transition-all group">
      <h2 class="text-base font-bold text-white group-hover:text-violet-300 transition-colors mb-2">
        ${escapeHtml(entry.question)}
      </h2>
      <p class="text-xs text-slate-300 line-clamp-2 leading-relaxed bg-[#070b19] p-3 rounded-xl border border-indigo-950">
        ${escapeHtml(entry.shortAnswer)}
      </p>
      <div class="mt-4 pt-3 border-t border-indigo-950 flex items-center justify-between text-xs font-semibold text-violet-400 group-hover:text-cyan-300">
        <span>Read Full Explanation</span>
        <span>→</span>
      </div>
    </a>
  `).join('');

  const hubHtml = `
    <div class="min-h-screen bg-[#070b19] text-slate-100 flex flex-col justify-between selection:bg-violet-600 selection:text-white">
      <div>
        ${renderNavHeader('/qa')}
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-slate-400">
              <li><a href="/" class="hover:text-white transition-colors">Home</a></li>
              <li class="text-slate-600">/</li>
              <li><a href="/qa" class="hover:text-white transition-colors">Q&A</a></li>
              <li class="text-slate-600">/</li>
              <li><span class="text-slate-200 font-medium">${escapeHtml(game.name)} Q&A</span></li>
            </ol>
          </nav>
          <div class="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-violet-950/70 via-indigo-950/60 to-[#0c122e] border border-violet-500/40">
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              ${escapeHtml(game.name)} Questions & Answers
            </h1>
            <p class="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Quick, accurate answers to top ${escapeHtml(game.name)} questions, currency calculations, and game mechanics.
            </p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${gameCardsHtml}
          </div>
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;

  const qaGameHubUrl = `${DOMAIN}/qa/${game.slug}`;
  const qaGameDescription = `Get fast, verified answers to top ${game.name} questions, currency calculations, exchange rates, and game mechanics.`;
  const qaGameJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': qaGameHubUrl,
    name: `${game.name} Questions & Answers`,
    description: qaGameDescription,
    url: qaGameHubUrl,
    isPartOf: { '@id': `${DOMAIN}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: gameEntries.length,
      itemListElement: gameEntries.map((entry, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: entry.question,
        url: `${DOMAIN}/qa/${entry.gameSlug}/${entry.slug}`
      }))
    }
  };

  renderPageTemplate(
    `/qa/${game.slug}`,
    `${game.name} Questions & Answers | GamingToolsHub`,
    qaGameDescription,
    hubHtml,
    qaGameJsonLd
  );
});

// Detail pages for each QA_ENTRIES entry (/qa/:gameSlug/:questionSlug)
QA_ENTRIES.forEach(entry => {
  const detailBodyHtml = `
    <div class="min-h-screen bg-[#070b19] text-slate-100 flex flex-col justify-between selection:bg-violet-600 selection:text-white">
      <div>
        ${renderNavHeader('/qa')}
        <main class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          <nav aria-label="Breadcrumb" class="mb-4">
            <ol class="flex items-center gap-1.5 text-xs text-slate-400">
              <li><a href="/" class="hover:text-white transition-colors">Home</a></li>
              <li class="text-slate-600">/</li>
              <li><a href="/qa" class="hover:text-white transition-colors">Q&A</a></li>
              <li class="text-slate-600">/</li>
              <li><a href="/qa/${entry.gameSlug}" class="hover:text-white transition-colors">${escapeHtml(entry.gameName)} Q&A</a></li>
              <li class="text-slate-600">/</li>
              <li><span class="text-slate-200 font-medium">${escapeHtml(entry.question)}</span></li>
            </ol>
          </nav>

          <div class="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-violet-950/70 via-indigo-950/60 to-[#0c122e] border border-violet-500/40">
            <span class="text-xs font-mono font-bold text-violet-400 uppercase tracking-wider block mb-2">${escapeHtml(entry.gameName)} Question</span>
            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              ${escapeHtml(entry.question)}
            </h1>
          </div>

          <div class="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-teal-950/40 to-[#0c122e] border border-emerald-500/50 space-y-2">
            <span class="text-xs font-mono font-extrabold text-emerald-400 uppercase tracking-wider block">Quick Answer</span>
            <p class="text-base sm:text-lg font-bold text-white leading-relaxed">
              ${escapeHtml(entry.shortAnswer)}
            </p>
          </div>

          <div class="p-6 sm:p-8 rounded-2xl bg-[#0c122e] border border-indigo-900/60 space-y-4">
            <h2 class="text-xl font-bold text-white">Detailed Explanation</h2>
            <div class="space-y-4 text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              ${escapeHtml(entry.explanation)}
            </div>
          </div>

          ${entry.workedExample ? `
          <div class="p-6 rounded-2xl bg-violet-950/30 border border-violet-500/40 space-y-3">
            <h2 class="text-lg font-bold text-white">Worked Example</h2>
            <div class="p-4 rounded-xl bg-[#070b19] border border-violet-500/30 font-mono text-sm text-slate-200">
              ${escapeHtml(entry.workedExample)}
            </div>
          </div>` : ''}

          ${(() => {
            const relatedTool = TOOLS.find(t => t.id === entry.relatedToolId);
            const relatedPath = relatedTool ? (relatedTool.canonicalPath || `/tools/${relatedTool.slug}`) : '/tools/robux-to-usd-calculator';
            const relatedLabel = relatedTool ? relatedTool.name : `${entry.gameName} Calculator`;
            return `
          <div class="p-6 rounded-2xl bg-[#0c122e] border border-indigo-900/60 flex items-center justify-between gap-4">
            <div>
              <h3 class="text-base font-bold text-white">Interactive Precision Tool</h3>
              <p class="text-xs text-slate-400">Calculate custom amounts with live rates in our calculator tool.</p>
            </div>
            <a href="${relatedPath}" class="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all shrink-0">
              Try the ${escapeHtml(relatedLabel)} →
            </a>
          </div>`;
          })()}
        </main>
      </div>
      ${renderFooter()}
    </div>
  `;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'QAPage',
    mainEntity: {
      '@type': 'Question',
      name: entry.question,
      text: entry.question,
      answerCount: 1,
      author: {
        '@type': 'Organization',
        '@id': `${DOMAIN}/#organization`
      },
      acceptedAnswer: {
        '@type': 'Answer',
        text: entry.workedExample
          ? `${entry.shortAnswer}\n\n${entry.explanation}\n\nWorked Example: ${entry.workedExample}`
          : `${entry.shortAnswer}\n\n${entry.explanation}`,
        author: {
          '@type': 'Organization',
          '@id': `${DOMAIN}/#organization`
        }
      }
    }
  };

  renderPageTemplate(
    `/qa/${entry.gameSlug}/${entry.slug}`,
    `${entry.question} | ${entry.gameName} Q&A | GamingToolsHub`,
    entry.shortAnswer,
    detailBodyHtml,
    jsonLd
  );
});

console.log('Successfully pre-rendered all listing, codes, and Q&A pages with rich content!');

/**
 * 3. Generate Clean GitHub Pages 404.html (No Meta Refresh, No Redirect Loop)
 */
const clean404Html = `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>404 - Page Not Found | GamingToolsHub</title>
    <meta name="robots" content="noindex, follow" />
    <meta property="og:image" content="${DOMAIN}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${DOMAIN}/og-image.png" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet" />
    <style>
      body {
        margin: 0;
        background-color: #080c14;
        color: #f1f5f9;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        justify-content: space-between;
      }
      header {
        border-bottom: 1px solid rgba(51, 65, 85, 0.8);
        background: rgba(8, 12, 20, 0.95);
        padding: 0 1.5rem;
        height: 4rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        text-decoration: none;
        color: #fff;
        font-weight: 800;
        font-size: 1rem;
      }
      .brand-badge {
        width: 2rem;
        height: 2rem;
        border-radius: 0.5rem;
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid rgba(16, 185, 129, 0.3);
        color: #34d399;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        font-size: 0.875rem;
      }
      .brand-highlight {
        color: #34d399;
      }
      nav a {
        color: #cbd5e1;
        text-decoration: none;
        font-size: 0.875rem;
        margin-left: 1.25rem;
        transition: color 0.2s;
      }
      nav a:hover {
        color: #34d399;
      }
      main {
        max-width: 36rem;
        margin: 4rem auto;
        padding: 0 1.5rem;
        text-align: center;
      }
      .error-code {
        display: inline-block;
        padding: 0.5rem 1rem;
        border-radius: 0.75rem;
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid rgba(16, 185, 129, 0.3);
        color: #34d399;
        font-family: 'JetBrains Mono', monospace;
        font-weight: 700;
        font-size: 1.125rem;
        margin-bottom: 1.5rem;
      }
      h1 {
        font-size: 2.25rem;
        font-weight: 800;
        color: #ffffff;
        margin: 0 0 1rem 0;
        letter-spacing: -0.025em;
      }
      p {
        font-size: 0.95rem;
        color: #94a3b8;
        line-height: 1.6;
        margin: 0 0 2rem 0;
      }
      .btn-group {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        justify-content: center;
      }
      .btn-primary {
        background: #10b981;
        color: #000000;
        font-weight: 700;
        padding: 0.75rem 1.5rem;
        border-radius: 0.75rem;
        text-decoration: none;
        font-size: 0.875rem;
        transition: background 0.2s;
      }
      .btn-primary:hover {
        background: #34d399;
      }
      .btn-secondary {
        background: #1e293b;
        color: #ffffff;
        font-weight: 600;
        padding: 0.75rem 1.5rem;
        border-radius: 0.75rem;
        text-decoration: none;
        font-size: 0.875rem;
        border: 1px solid #334155;
        transition: background 0.2s;
      }
      .btn-secondary:hover {
        background: #334155;
      }
      footer {
        border-top: 1px solid rgba(51, 65, 85, 0.8);
        background: #060910;
        padding: 2rem 1.5rem;
        text-align: center;
        font-size: 0.75rem;
        color: #64748b;
      }
    </style>
  </head>
  <body>
    <header>
      <a href="/" class="brand">
        <img src="/logo.svg" alt="GamingToolsHub" width="32" height="32" style="width:2rem;height:2rem;border-radius:0.5rem;display:block;" />
        <span>GamingTools<span class="brand-highlight">Hub</span></span>
      </a>
      <nav>
        <a href="/tools">All Tools</a>
        <a href="/games">Games</a>
        <a href="/">Home</a>
      </nav>
    </header>

    <main>
      <div class="error-code">404 • NOT FOUND</div>
      <h1>Page Not Found</h1>
      <p>The gaming tool or calculator URL you requested does not exist or has been moved. Explore our complete directory of 100+ precision gaming tools below.</p>
      <div class="btn-group">
        <a href="/tools" class="btn-primary">Browse All Tools →</a>
        <a href="/" class="btn-secondary">Return Home</a>
      </div>
    </main>

    <footer>
      <p>© 2026 GamingToolsHub. Built for precision gaming calculations with zero server lag.</p>
    </footer>
  </body>
</html>`;

fs.writeFileSync(path.join(DIST_DIR, '404.html'), clean404Html.trim(), 'utf-8');
console.log('Generated clean GitHub Pages 404.html without redirects!');

/**
 * 4. Generate Static Redirect Pages for Retired Tool Slugs (NOT tool pages)
 *    Creates /tools/<retired-slug>/index.html and /tools/<retired-slug>.html
 *    with canonical -> surviving URL, 0-second meta refresh, and robots noindex.
 */
const RETIRED_TOOL_REDIRECTS: Array<{ retiredSlug: string; targetSlug: string; targetName: string }> = [
  {
    retiredSlug: 'robux-calculator',
    targetSlug: 'robux-to-usd-calculator',
    targetName: 'Robux to USD Calculator'
  },
  {
    retiredSlug: 'roblox-tax-calculator',
    targetSlug: 'robux-tax-calculator',
    targetName: 'Robux Tax Calculator'
  },
  {
    retiredSlug: 'blox-fruits-calculator',
    targetSlug: 'blox-fruits-trading-calculator',
    targetName: 'Blox Fruits Trading Calculator'
  },
  {
    retiredSlug: 'blox-fruits-stat-reset-planner',
    targetSlug: 'blox-fruits-stat-calculator',
    targetName: 'Blox Fruits Stat Calculator'
  },
  {
    retiredSlug: 'roblox-developer-earnings-calculator',
    targetSlug: 'roblox-group-payout-calculator',
    targetName: 'Roblox Group Payout Calculator'
  }
];

RETIRED_TOOL_REDIRECTS.forEach(({ retiredSlug, targetSlug, targetName }) => {
  const targetPath = `/tools/${targetSlug}`;
  const targetCanonicalUrl = `${DOMAIN}${targetPath}`;
  const redirectHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Redirecting to ${escapeHtml(targetName)} | GamingToolsHub</title>
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${targetCanonicalUrl}" />
    <meta http-equiv="refresh" content="0; url=${targetPath}" />
    <script>
      window.location.replace(${JSON.stringify(targetPath)});
    </script>
  </head>
  <body>
    <p>This tool has moved to <a href="${targetPath}">${escapeHtml(targetName)}</a>.</p>
  </body>
</html>
`;

  const retiredDir = path.join(DIST_DIR, 'tools', retiredSlug);
  if (!fs.existsSync(retiredDir)) {
    fs.mkdirSync(retiredDir, { recursive: true });
  }
  fs.writeFileSync(path.join(retiredDir, 'index.html'), redirectHtml, 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'tools', `${retiredSlug}.html`), redirectHtml, 'utf-8');
});

console.log(`Generated ${RETIRED_TOOL_REDIRECTS.length} retired tool redirect pages!`);
