import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';

const base = process.env.BASE_PATH || '/';
const site = process.env.SITE_URL || 'https://zhenghe-md.github.io';

export default defineConfig({
  site,
  base,
  output: 'static',
  integrations: [mdx(), preact()],
  vite: {
    resolve: {
      alias: {
        '@': new URL('./src', import.meta.url).pathname,
      },
    },
  },
});
