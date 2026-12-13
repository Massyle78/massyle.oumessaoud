import { defineConfig } from 'vite';
import portfolioContent from './vite-plugins/portfolio-content.js';
import { KPIS } from './src/data/kpis.js';
import * as SKILLS from './src/data/skills.js';

export default defineConfig({
  // Served from the root of the custom domain (app.massyle-oumessaoud.cloud).
  base: '/',
  // Generates the KPI metrics and Core Stack from the page content (see src/data/).
  plugins: [portfolioContent({ kpis: KPIS, skills: SKILLS })],
  build: {
    outDir: 'dist',
    // Keep every image as a separate, cacheable file instead of inlining small ones.
    assetsInlineLimit: 0,
  },
  server: {
    port: 3000,
    open: true,
  },
});
