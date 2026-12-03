// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://about.spencer-anderson.com',
  // 'file' keeps the legacy URLs: /about.html, /projects.html, /projects/<slug>.html
  build: { format: 'file' },
  trailingSlash: 'never',
  // Plain code blocks styled by tokens; default Shiki themes fail contrast.
  markdown: { syntaxHighlight: false },
  integrations: [mdx(), sitemap({ filter: (page) => !/\/lab(\/|\.html|$)/.test(page) })],
  image: { responsiveStyles: true },
});
