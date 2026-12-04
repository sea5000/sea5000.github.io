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
  integrations: [mdx(), sitemap({
    filter: (page) => !page.includes('/404') && !page.includes('/lab/'),
    // Pages build to .html files (build.format 'file'); list the URLs that actually resolve.
    serialize(item) {
      const u = new URL(item.url);
      if (u.pathname !== '/' && !u.pathname.endsWith('.html')) u.pathname = u.pathname.replace(/\/$/, '') + '.html';
      return { ...item, url: u.href };
    },
  })],
  image: { responsiveStyles: true },
});
