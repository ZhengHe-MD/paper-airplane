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
    // ONNX Runtime Web ships ready-made ESM + WASM; pre-bundling it (it is only discovered through a
    // lazy import) makes Vite re-optimise mid-session and break already-loaded deps.
    optimizeDeps: { exclude: ['onnxruntime-web'] },
    resolve: {
      alias: {
        '@': new URL('./src', import.meta.url).pathname,
      },
    },
  },
});
