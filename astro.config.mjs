import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://core.gua-project.dev/',
  output: 'static',
  integrations: [sitemap()],
});
