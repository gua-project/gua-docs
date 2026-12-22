import { parser } from 'sax';

function locations(xml: string, file: string, root: 'sitemapindex' | 'urlset') {
  const entry = root === 'sitemapindex' ? 'sitemap' : 'url';
  const reader = parser(true, { xmlns: true });
  const stack: string[] = [];
  const result: string[] = [];
  let loc: string | undefined;
  reader.onopentag = tag => {
    const name = 'uri' in tag && tag.uri === 'http://www.sitemaps.org/schemas/sitemap/0.9' ? tag.local : '';
    stack.push(name);
    if (stack.length === 1 && name !== root) throw new Error(`${file}: expected ${root}`);
    if (stack.length === 2 && name === entry) loc = undefined;
    if (stack.length === 3 && stack[1] === entry && name === 'loc') {
      if (loc !== undefined) throw new Error(`${file}: multiple loc elements after ${loc}`);
      loc = '';
    }
  };
  reader.ontext = reader.oncdata = text => {
    if (stack.length === 3 && stack[2] === 'loc' && loc !== undefined) loc += text;
  };
  reader.onclosetag = () => {
    if (stack.length === 2 && stack[1] === entry) {
      if (!loc?.trim()) throw new Error(`${file}: missing ${entry}/loc`);
      result.push(loc.trim());
    }
    stack.pop();
  };
  reader.write(xml).close();
  if (!result.length) throw new Error(`${file}: no ${entry} entries`);
  return result;
}

export function checkSitemap(origin: string, canonicals: Set<string>, read: (path: string) => string) {
  const errors: string[] = [];
  const index = '/sitemap-index.xml';
  const directives = [...read('/robots.txt').matchAll(/^[ \t]*sitemap[ \t]*:(.*)$/gim)].map(m => m[1].trim());
  if (directives.length !== 1 || directives[0] !== origin + index) {
    errors.push(`robots.txt: expected Sitemap ${origin + index}, got ${directives.join(', ')}`);
  }

  const children = new Set<string>();
  const pages = new Set<string>();
  function add(raw: string, seen: Set<string>, file: string) {
    const url = URL.parse(raw);
    if (!url || url.origin !== origin || raw !== origin + url.pathname) {
      errors.push(`${file}: invalid sitemap URL ${raw}`);
      return;
    }
    if (seen.has(raw)) {
      errors.push(`${file}: duplicate sitemap URL ${raw}`);
      return;
    }
    seen.add(raw);
    return url.pathname;
  }

  for (const child of locations(read(index), index, 'sitemapindex')) {
    const path = add(child, children, index);
    if (!path) continue;
    for (const url of locations(read(path), child, 'urlset')) add(url, pages, child);
  }
  for (const url of canonicals) if (!pages.has(url)) errors.push(`Missing from sitemap: ${url}`);
  for (const url of pages) if (!canonicals.has(url)) errors.push(`No indexable page for sitemap URL: ${url}`);
  return errors;
}
