import type { DocsPage } from 'webmcp-docs';
import { navigation, type Locale } from './nav';

export function createWebMcpNavigationPages(siteBase: URL): DocsPage[] {
  function localizedPages(locale: Locale, language: string) {
    const { overview, chapters } = navigation(locale);
    function pages(links: typeof overview, section: string) {
      return links.map(({ href, label }) => ({
        id: href,
        title: label,
        url: new URL(href.slice(1), siteBase).href,
        section: language + ' / ' + section,
      }));
    }
    return [
      ...pages(overview, locale === 'ja' ? 'ホーム' : 'HOME'),
      ...chapters.flatMap(({ id, label, pages: links }) => {
        const section = locale === 'en' && id !== 'qa' && id !== 'cloud' ? label.toUpperCase() : label;
        return pages(links, section);
      }),
    ];
  }

  return [...localizedPages('en', 'English'), ...localizedPages('ja', '日本語')];
}
