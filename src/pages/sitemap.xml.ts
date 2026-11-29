import type { APIRoute } from 'astro';

import { BLOG_POSTS, NAV, PAGE_LASTMOD, pageUrl } from '../site';

const PAGE_MODULES = import.meta.glob('./**/*.astro');
const EXCLUDED_ROUTES = new Set(['/404']);
const NAV_ORDER = new Map(NAV.map((item, index) => [item.href, index]));
const BLOG_BY_PATH = new Map(BLOG_POSTS.map((post) => [`/${post.slug}`, post]));

function fileToRoute(filePath: string): string {
  const withoutExt = filePath.replace(/^\./, '').replace(/\.astro$/, '');
  if (withoutExt === '/index') return '/';
  return withoutExt.replace(/\/index$/, '') || '/';
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function sortRoutes(a: string, b: string): number {
  const navA = NAV_ORDER.get(a);
  const navB = NAV_ORDER.get(b);
  if (navA !== undefined && navB !== undefined) return navA - navB;
  if (navA !== undefined) return -1;
  if (navB !== undefined) return 1;

  const postA = BLOG_BY_PATH.get(a);
  const postB = BLOG_BY_PATH.get(b);
  if (postA && postB) return postB.publishedAt.localeCompare(postA.publishedAt);
  if (postA) return -1;
  if (postB) return 1;

  return a.localeCompare(b);
}

export const GET: APIRoute = () => {
  const routes = Object.keys(PAGE_MODULES)
    .map(fileToRoute)
    .filter((route) => !EXCLUDED_ROUTES.has(route))
    .sort(sortRoutes);

  const entries = routes
    .map((route) => {
      const loc = escapeXml(pageUrl(route));
      const post = BLOG_BY_PATH.get(route);
      const lastmodDate = post ? (post.updatedAt ?? post.publishedAt) : PAGE_LASTMOD[route];
      const lastmod = lastmodDate ? `<lastmod>${escapeXml(lastmodDate)}</lastmod>` : '';
      return `  <url><loc>${loc}</loc>${lastmod}</url>`;
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
