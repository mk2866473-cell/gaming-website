/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { ToolItem, getGameById, getCategoryById, GAMES } from '../data/gamesAndTools';

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  tool?: ToolItem;
  breadcrumbs?: Array<{ name: string; path: string }>;
  ogImagePath?: string;
  pageType?: 'WebApplication' | 'CollectionPage';
  itemList?: Array<{ name: string; url: string }>;
}

function resolveOgImagePath(canonicalPath: string, tool?: ToolItem, explicitPath?: string): string {
  if (explicitPath) return explicitPath;

  if (tool) {
    if (tool.gameId === 'pc-tools') return '/og/pc-tools.png';
    if (tool.gameId === 'device-testers') return '/og/device-testers.png';
    if (tool.gameId === 'creator-tools') return '/og-image.png';
    const game = getGameById(tool.gameId);
    return game ? `/og/${game.slug}.png` : '/og-image.png';
  }

  const normalized = canonicalPath.replace(/\/$/, '');
  if (normalized === '/pc-tools') return '/og/pc-tools.png';
  if (normalized === '/device-testers') return '/og/device-testers.png';
  if (normalized === '/creator-tools') return '/og-image.png';

  const matchedGame = GAMES.find(
    g =>
      normalized === `/games/${g.slug}` ||
      normalized === `/games/${g.id}` ||
      normalized === `/${g.slug}` ||
      normalized === `/${g.id}`
  );
  if (matchedGame) {
    return `/og/${matchedGame.slug}.png`;
  }

  return '/og-image.png';
}

function dedupeKeywords(terms: string[]): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of terms) {
    const clean = raw.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out.join(', ');
}

function resolveToolGameLabel(gameId: string): string {
  if (gameId === 'pc-tools') return 'PC Gaming';
  if (gameId === 'device-testers') return 'Device Tester';
  if (gameId === 'creator-tools') return 'Creator';
  return getGameById(gameId)?.name || 'Gaming';
}

export function buildPageKeywords(
  title: string,
  canonicalPath: string = '',
  tool?: ToolItem
): string {
  // 1. Tool pages: "<tool name>, <game name> tools, <tool name> calculator" style
  if (tool) {
    const gameLabel = resolveToolGameLabel(tool.gameId);
    const categoryName = getCategoryById(tool.categoryId)?.name;
    const terms: string[] = [
      tool.name,
      `${gameLabel} tools`
    ];
    if (!/\bcalculator\b/i.test(tool.name)) {
      terms.push(`${tool.name} calculator`);
    } else {
      terms.push(`${tool.name} online`);
    }
    if (categoryName) {
      terms.push(`${gameLabel} ${categoryName.toLowerCase()}`);
    }
    return dedupeKeywords(terms);
  }

  // 2. Hub pages: game name + "tools, calculators, generators"
  const normalized = canonicalPath.replace(/\/$/, '');
  if (normalized === '/pc-tools') {
    return 'PC Gaming tools, PC Gaming calculators, PC Gaming generators';
  }
  if (normalized === '/device-testers') {
    return 'Device Testers, Device calculators, Device generators';
  }
  if (normalized === '/creator-tools') {
    return 'Creator Tools, Creator calculators, Creator generators';
  }

  const matchedGame = GAMES.find(
    g =>
      normalized === `/games/${g.slug}` ||
      normalized === `/games/${g.id}` ||
      normalized === `/${g.slug}` ||
      normalized === `/${g.id}`
  );
  if (matchedGame) {
    return `${matchedGame.name} tools, ${matchedGame.name} calculators, ${matchedGame.name} generators`;
  }

  // 3. Other pages: derive from page title
  const cleanedTitle = title
    .replace(/\s*\|\s*GamingToolsHub.*$/i, '')
    .replace(/\s*[–—-]\s*GamingToolsHub.*$/i, '')
    .trim();

  const segments = cleanedTitle
    .split(/\s*[|–—:]\s*|\s+-\s+|\.\s+|,\s*/)
    .map(s => s.replace(/[.]+$/g, '').trim())
    .filter(s => s.length >= 2);

  if (segments.length === 0) {
    return title.trim();
  }

  const terms: string[] = [...segments];
  if (!segments.some(s => s.toLowerCase().includes('gamingtoolshub'))) {
    terms.push('GamingToolsHub');
  }
  return dedupeKeywords(terms);
}

export default function SEOHead({
  title,
  description,
  canonicalPath = '',
  tool,
  breadcrumbs,
  ogImagePath,
  pageType = 'WebApplication',
  itemList
}: SEOHeadProps) {
  useEffect(() => {
    // 1. Update Title
    const formattedTitle = title.includes('GamingToolsHub') ? title : `${title} | GamingToolsHub`;
    document.title = formattedTitle;

    // 2. Update Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // 2b. Update Meta Keywords
    const pageKeywords = buildPageKeywords(title, canonicalPath, tool);
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.setAttribute('name', 'keywords');
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute('content', pageKeywords);

    // 3. Update OpenGraph & Twitter Tags
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', formattedTitle);

    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);

    const fullUrl = `https://gamingtoolshub.com${canonicalPath}`;
    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', fullUrl);

    const resolvedImgPath = resolveOgImagePath(canonicalPath, tool, ogImagePath);
    const fullImageUrl = resolvedImgPath.startsWith('http')
      ? resolvedImgPath
      : `https://gamingtoolshub.com${resolvedImgPath}`;

    let ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) ogImage.setAttribute('content', fullImageUrl);

    let twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', formattedTitle);

    let twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', description);

    let twImage = document.querySelector('meta[name="twitter:image"]');
    if (twImage) twImage.setAttribute('content', fullImageUrl);

    // 4. Update Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', fullUrl);

    // 5. Inject Structured Data JSON-LD
    const schemas: any[] = [];

    // Base WebApplication or CollectionPage Schema
    if (pageType === 'CollectionPage') {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': fullUrl,
        name: formattedTitle.replace(/\s*\|.*$/, ''),
        description: description,
        url: fullUrl,
        isPartOf: { '@id': 'https://gamingtoolshub.com/#website' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: itemList ? itemList.length : 0,
          itemListElement: (itemList || []).map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: item.name,
            url: item.url
          }))
        }
      });
    } else {
      const appCategory =
        tool && (tool.gameId === 'creator-tools' || tool.id === 'perler-bead-pattern-maker')
          ? 'UtilitiesApplication'
          : 'GameApplication';

      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: tool ? tool.name : 'GamingToolsHub',
        url: fullUrl,
        applicationCategory: appCategory,
        operatingSystem: 'All Modern Browsers',
        description: description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        }
      });
    }

    // FAQPage Schema if tool has FAQs
    if (tool && tool.faqs && tool.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: tool.faqs.map(faq => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      });
    }

    // BreadcrumbList Schema
    if (breadcrumbs && breadcrumbs.length > 0) {
      const fullBreadcrumbs = breadcrumbs[0]?.name === 'Home'
        ? breadcrumbs
        : [{ name: 'Home', path: '' }, ...breadcrumbs];

      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: fullBreadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `https://gamingtoolshub.com${b.path}`
        }))
      });
    }

    // Insert or replace script tag
    let scriptTag = document.getElementById('seo-json-ld') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'seo-json-ld';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.text = JSON.stringify(schemas);

  }, [title, description, canonicalPath, tool, breadcrumbs, ogImagePath, pageType, itemList]);

  return null;
}
