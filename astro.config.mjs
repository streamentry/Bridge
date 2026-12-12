import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { SITE, withoutBase } from './config/site.mjs';

export default defineConfig({
  site: SITE.origin,
  base: SITE.base,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !['/404/', '/404.html'].includes(withoutBase(new URL(page).pathname)),
    }),
  ],
  markdown: { shikiConfig: { theme: 'github-light', wrap: true } },
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
