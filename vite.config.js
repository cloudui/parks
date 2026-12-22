import { defineConfig } from 'vite';
import { PAGES, sitePlugin } from './site.js';

// Pages are listed in site.js, which also writes their shared head tags and top band.
export default defineConfig({
  base: './',
  plugins: [sitePlugin()],
  build: { rollupOptions: { input: Object.fromEntries(Object.keys(PAGES).map((f) => [f === 'index.html' ? 'main' : f.replace('.html', ''), f])) }, chunkSizeWarningLimit: 700 },
});
