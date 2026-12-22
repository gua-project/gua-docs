import { readFileSync } from 'node:fs';
import { Glob } from 'bun';
import { resolve } from 'node:path';
import { navigation } from '../src/data/nav';
import { checkSitemap } from './check-sitemap';

const root = resolve(import.meta.dir, '../dist');
const origin = 'https://core.gua-project.dev';
const canonicals = new Set<string>();
const pages = new Map<string, Set<string>>();
const sections = new Map<string, string[]>();
const links: [string, URL][] = [];
const errors: string[] = [];
let fragments = 0;

for (const file of new Glob('**/*.html').scanSync(root)) {
  const relative = file.replaceAll('\\', '/');
  if (/(^|\/)404(\/index)?\.html$/.test(relative)) continue;
  const path = '/' + relative.replace(/(^|\/)index\.html$/, '$1');
  const canonicalLinks: string[] = [];
  let excluded = false;
  const ids = new Set<string>();
  pages.set(path, ids);
  const paired: string[] = [];
  const pageUrl = new URL(path, origin);
  const ja = path.startsWith('/ja/');
  const enPath = ja ? path.slice(3) : path;
  const peer = ja ? enPath : '/ja' + path;
  const targets = new Map<string, string>();
  let headings = 0;
  const current: string[] = [];

  new HTMLRewriter()
    .on('meta', { element(el) {
      const name = el.getAttribute('name')?.toLowerCase();
      if (el.getAttribute('http-equiv')?.toLowerCase() === 'refresh' ||
          (name === 'robots' && /\b(noindex|none)\b/i.test(el.getAttribute('content') ?? ''))) excluded = true;
    } })
    .on('[id]', { element(el) {
      const id = el.getAttribute('id')!;
      if (ids.has(id)) errors.push(`${path} has duplicate id "${id}"`);
      ids.add(id);
    } })
    .on('.doc-body h2[id]', { element(el) { paired.push(el.getAttribute('id')!); } })
    .on('h1', { element() { headings++; } })
    .on('a[href], img[src], script[src], link[href]', { element(el) {
      const raw = el.getAttribute('href') ?? el.getAttribute('src')!;
      const target = new URL(raw, pageUrl);
      if (target.origin === origin) links.push([path, target]);
      if (el.tagName === 'link') {
        if (el.getAttribute('rel')?.toLowerCase() === 'canonical') canonicalLinks.push(raw);
        const key = el.getAttribute('hreflang') ?? el.getAttribute('rel');
        if (key) targets.set(key, target.href);
      }
    } })
    .on('.sidebar a[aria-current="page"]', { element(el) { current.push(el.getAttribute('href')!); } })
    .on('a.lang-link', { element(el) { targets.set('switch', el.getAttribute('href')!); } })
    .transform(await Bun.file(resolve(root, file)).text());

  if (excluded) continue;
  sections.set(path, paired);
  if (canonicalLinks.length !== 1 || canonicalLinks[0] !== pageUrl.href) {
    errors.push(`${path} expected one canonical ${pageUrl.href}, got ${canonicalLinks.join(', ')}`);
  }
  for (const url of canonicalLinks) {
    if (canonicals.has(url)) errors.push(`${path} has duplicate canonical ${url}`);
    canonicals.add(url);
  }
  if (headings !== 1) errors.push(`${path} has ${headings} h1 headings`);
  if (enPath !== '/docs/godot-main-gd/' && (current.length !== 1 || current[0] !== path)) {
    errors.push(`${path} has incorrect current page in sidebar: ${current}`);
  }
  for (const [key, expected] of Object.entries({
    en: origin + enPath, ja: origin + '/ja' + enPath, 'x-default': origin + enPath, switch: peer,
  })) {
    if (targets.get(key) !== expected) errors.push(`${path} has incorrect ${key} link: ${targets.get(key)}`);
  }
}

for (const [path, ids] of sections) {
  if (path.startsWith('/ja/')) continue;
  const counterpart = sections.get('/ja' + path);
  if (!counterpart || ids.slice().sort().join() !== counterpart.slice().sort().join()) {
    errors.push(`${path} and /ja${path} need matching section IDs for language switching`);
  }
}

for (const locale of ['en', 'ja'] as const) {
  const { overview, chapters } = navigation(locale);
  for (const { href } of [...overview, ...chapters.flatMap(chapter => chapter.pages)]) {
    if (!pages.has(href)) errors.push(`Missing page in dist: ${href}`);
  }
}

const assets = new Set(Array.from(new Glob('**/*').scanSync(root), name => '/' + name.replaceAll('\\', '/')));
errors.push(...checkSitemap(origin, canonicals, path => {
  if (!assets.has(path)) throw new Error(`Missing file in dist: ${origin + path}`);
  return readFileSync(resolve(root, path.slice(1)), 'utf8');
}));
for (const [from, url] of links) {
  const path = decodeURIComponent(url.pathname);
  if (assets.has(path)) continue;
  const ids = pages.get(path);
  if (!ids) errors.push(`${from} links to missing page or asset ${path}`);
  else if (url.hash) {
    fragments++;
    if (!ids.has(decodeURIComponent(url.hash.slice(1)))) errors.push(`${from} links to missing section ${path}${url.hash}`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${pages.size} pages, ${links.length} local links and assets, ${fragments} fragments.`);
}
