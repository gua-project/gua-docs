import { expect, test } from 'bun:test';
import { checkSitemap } from './check-sitemap';

const origin = 'https://core.gua-project.dev';
const en = origin + '/state-and-wait/';
const ja = origin + '/ja/state-and-wait/';
const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const robots = 'Sitemap: ' + origin + '/sitemap-index.xml';

function check(second: string[], directive = robots, expected = [en, ja]) {
  const files: Record<string, string> = {
    '/robots.txt': directive,
    '/sitemap-index.xml': `<sitemapindex xmlns="${namespace}">
      <sitemap><loc>${origin}/first.xml</loc></sitemap>
      <sitemap><loc>${origin}/maps/next.xml</loc></sitemap>
    </sitemapindex>`,
    '/first.xml': `<urlset xmlns="${namespace}" xmlns:xhtml="http://www.w3.org/1999/xhtml">
      <url><loc>${en}</loc><xhtml:link rel="alternate" hreflang="ja" href="${ja}"/></url>
    </urlset>`,
    '/maps/next.xml': `<urlset xmlns="${namespace}">${second.map(url => `<url><loc>${url}</loc></url>`).join('')}</urlset>`,
  };
  return checkSitemap(origin, new Set(expected), path => files[path]);
}

test('follows both children and counts only direct URL locations', () => {
  expect(check([ja])).toEqual([]);
});

test('an alternate cannot supply a missing canonical', () => {
  const other = origin + '/other/';
  expect(check([other], robots, [en, ja, other])).toEqual([`Missing from sitemap: ${ja}`]);
});

test('reports duplicates across children', () => {
  expect(check([ja, en])).toEqual([
    `${origin}/maps/next.xml: duplicate sitemap URL ${en}`,
  ]);
});

test('reports an orphan page', () => {
  const orphan = origin + '/removed/';
  expect(check([ja, orphan])).toEqual([`No indexable page for sitemap URL: ${orphan}`]);
});

for (const url of ['https://gua.orizika.com/', ja + '?v=1', ja + '#section']) {
  test(`rejects ${url}`, () => {
    expect(check([ja, url])).toEqual([`${origin}/maps/next.xml: invalid sitemap URL ${url}`]);
  });
}

test('reports a stale robots directive', () => {
  const stale = 'https://gua.orizika.com/sitemap-index.xml';
  expect(check([ja], 'Sitemap: ' + stale)).toEqual([`robots.txt: expected Sitemap ${origin}/sitemap-index.xml, got ${stale}`]);
});
