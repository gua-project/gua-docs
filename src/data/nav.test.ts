import { Glob } from 'bun';
import { describe, expect, test } from 'bun:test';
import { resolve } from 'node:path';
import { matchesNavigationTerm, navigation, type Locale } from './nav';

function paths(locale: Locale) {
  const { overview, chapters } = navigation(locale);
  return [...overview, ...chapters.flatMap(group => group.pages)].map(page => page.href);
}

describe('documentation navigation', () => {
  test('keeps a single ordered path for each guide in both languages', () => {
    const en = paths('en');
    const ja = paths('ja');
    expect(ja).toEqual(en.map(path => '/ja' + path));
    expect(en).toContain('/start/');
    expect(en).toContain('/troubleshooting/');
    const all = [...en, ...ja];
    expect(new Set(all).size).toBe(all.length);

    const files = new Glob('**/*.astro').scanSync(resolve(import.meta.dir, '../pages'));
    const articles = Array.from(files, file =>
      ('/' + file.replaceAll('\\', '/')).replace(/\/index\.astro$/, '/').replace(/\.astro$/, '/'),
    );
    // Old main.gd bookmarks still work, but the menu points at the consolidated API guide.
    const moved = ['/docs/godot-main-gd/', '/ja/docs/godot-main-gd/'];
    expect(articles.sort()).toEqual([...all, ...moved].sort());
  });

  test('lists custom integrations alongside the official ones and supports short search terms', () => {
    const { chapters } = navigation('ja');
    const pages = chapters.find(group => group.id === 'engines')!.pages;
    expect(pages.map(page => page.href)).toEqual([
      '/ja/godot/', '/ja/godot/ui/', '/ja/godot/testing/',
      '/ja/unity/', '/ja/unity/ui/', '/ja/unity/testing/',
      '/ja/custom-engine/', '/ja/custom-engine/ui/', '/ja/docs/game-distribution/',
    ]);
    const terms = (href: string) => pages.find(page => page.href === href)?.keywords;
    expect(terms('/ja/custom-engine/')).toContain('独自エンジン');
    expect(terms('/ja/custom-engine/ui/')).toContain('独自UI');
  });

  test('points CI readers to Cloud and keeps Gua Tester in the reference index', () => {
    for (const locale of ['en', 'ja'] as const) {
      const { chapters } = navigation(locale);
      const base = locale === 'ja' ? '/ja' : '';
      const reference = base + '/docs/github-actions/';
      const allPages = chapters.flatMap(group => group.pages);
      const matching = (query: string) => allPages.filter(page =>
        query.split(' ').every(term => matchesNavigationTerm(page.keywords.toLowerCase(), term)),
      ).map(page => page.href);
      const github = base + '/cloud/github/';
      expect(matching('ci')).toEqual([github]);
      expect(matching('github actions')).toEqual([github, reference]);
      const sequence = allPages.filter(page => !page.referenceOnly);
      expect(sequence.map(page => page.href)).not.toContain(reference);
      const api = chapters.find(group => group.id === 'api')!;
      expect(api.pages.find(page => page.href === reference)?.keywords).toContain('Gua Tester');
    }
  });

  test('keeps QA and Cloud steps in reading order and chapter anchors unique', () => {
    const { chapters } = navigation('en');
    const ids = chapters.map(chapter => chapter.id);
    expect(new Set(ids).size).toBe(chapters.length);
    for (const chapter of chapters) expect(chapter.pages.length).toBeGreaterThan(0);
    const chapter = (id: string) => chapters.find(group => group.id === id)?.pages.map(page => page.href);
    expect(chapter('qa')).toEqual([
      '/qa/', '/qa/ui-tests/', '/qa/profiles/', '/qa/results/', '/qa/visual/', '/qa/cli/',
    ]);
    expect(chapter('cloud')).toEqual([
      '/cloud/', '/cloud/runners/', '/cloud/jobs/', '/cloud/history/', '/cloud/artifacts/',
      '/cloud/baselines/', '/cloud/github/', '/cloud/team/',
    ]);
  });
});
