/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import { GAMES, TOOLS } from '../src/data/gamesAndTools';
import { CODES_PAGES } from '../src/data/codesData';
import { QA_ENTRIES, getQaGames } from '../src/data/qaData';

if (!fs.existsSync('public')) {
  fs.mkdirSync('public');
}

// 1. Generate robots.txt
const robotsTxt = `User-agent: *
Allow: /

Sitemap: https://gamingtoolshub.com/sitemap.xml
`;
fs.writeFileSync('public/robots.txt', robotsTxt);

// 2. Generate sitemap.xml
const domain = 'https://gamingtoolshub.com';
const TODAY = new Date().toISOString().slice(0, 10);

// Per-section <lastmod> dates (YYYY-MM-DD). Bump any section date when updating its content.
const SECTION_LASTMOD = {
  homepage: TODAY,
  staticPages: TODAY,
  gameHubs: TODAY,
  toolPages: TODAY,
  codesPages: TODAY,
  qaPages: TODAY,
  stories: TODAY,
};

interface SitemapUrl {
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

const urlMap = new Map<string, SitemapUrl>();

function addUrl(loc: string, priority: string, changefreq: string, lastmod: string) {
  if (!loc || loc.includes('?')) return;
  if (!urlMap.has(loc)) {
    urlMap.set(loc, {
      loc,
      lastmod,
      changefreq,
      priority
    });
  }
}

// 1. Static Routes (12 static pages)
const staticRoutes = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/tools', priority: '0.9', changefreq: 'daily' },
  { path: '/games', priority: '0.8', changefreq: 'weekly' },
  { path: '/categories', priority: '0.8', changefreq: 'weekly' },
  { path: '/about', priority: '0.6', changefreq: 'monthly' },
  { path: '/privacy', priority: '0.5', changefreq: 'monthly' },
  { path: '/terms', priority: '0.5', changefreq: 'monthly' },
  { path: '/disclaimer', priority: '0.5', changefreq: 'monthly' },
  { path: '/reset-timers', priority: '0.9', changefreq: 'daily' },
  { path: '/pc-tools', priority: '0.8', changefreq: 'weekly' },
  { path: '/device-testers', priority: '0.8', changefreq: 'weekly' },
  { path: '/creator-tools', priority: '0.8', changefreq: 'weekly' },
];

staticRoutes.forEach(route => {
  const lastmod = route.path === '/' ? SECTION_LASTMOD.homepage : SECTION_LASTMOD.staticPages;
  addUrl(`${domain}${route.path}`, route.priority, route.changefreq, lastmod);
});

// 2. Data-Driven Game Hubs
GAMES.forEach(game => {
  const hasTools = TOOLS.some(t => t.gameId === game.id) || game.id === 'dota2' || game.id === 'apex' || game.id === 'rocket-league' || game.id === 'brawl-stars';
  if (hasTools) {
    addUrl(`${domain}/games/${game.slug}`, '0.8', 'weekly', SECTION_LASTMOD.gameHubs);
  }
});

// 3. Tool Entries
TOOLS.forEach(tool => {
  addUrl(`${domain}/tools/${tool.slug}`, '0.8', 'weekly', SECTION_LASTMOD.toolPages);
});

// 4. Game Codes Index and Detail Pages
addUrl(`${domain}/codes`, '0.9', 'daily', SECTION_LASTMOD.codesPages);
CODES_PAGES.forEach(page => {
  addUrl(`${domain}/codes/${page.slug}`, '0.8', 'daily', SECTION_LASTMOD.codesPages);
});

// 5. Game Q&A Index, Game Hubs, and Question Detail Pages
addUrl(`${domain}/qa`, '0.9', 'daily', SECTION_LASTMOD.qaPages);
const qaGames = getQaGames();
qaGames.forEach(game => {
  addUrl(`${domain}/qa/${game.slug}`, '0.8', 'daily', SECTION_LASTMOD.qaPages);
});
QA_ENTRIES.forEach(entry => {
  addUrl(`${domain}/qa/${entry.gameSlug}/${entry.slug}`, '0.8', 'daily', SECTION_LASTMOD.qaPages);
});

// 6. Web Stories
addUrl(`${domain}/stories/minecraft-circle-generator/`, '0.7', 'monthly', SECTION_LASTMOD.stories);

// 7. Build XML Output
let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

urlMap.forEach(item => {
  xml += '  <url>\n';
  xml += `    <loc>${item.loc}</loc>\n`;
  xml += `    <lastmod>${item.lastmod}</lastmod>\n`;
  xml += `    <changefreq>${item.changefreq}</changefreq>\n`;
  xml += `    <priority>${item.priority}</priority>\n`;
  xml += '  </url>\n';
});

xml += '</urlset>\n';

fs.writeFileSync('public/sitemap.xml', xml);
console.log('Generated robots.txt and sitemap.xml with', urlMap.size, 'URLs!');
