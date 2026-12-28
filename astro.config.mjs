import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkVideo from './src/lib/remark-video.mjs';

// GitHub fills these in when it publishes the site, so the same code works at
// username.github.io and at username.github.io/some-repo.
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  integrations: [sitemap({ filter: (page) => !page.includes('/private/') })],
  devToolbar: { enabled: false },
  image: { layout: 'constrained' },
  markdown: { processor: unified({ remarkPlugins: [[remarkVideo, { base }]] }) },
});
