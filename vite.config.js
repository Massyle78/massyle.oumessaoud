import { defineConfig } from 'vite';

export default defineConfig({
  // Served from the root of the custom domain (app.massyle-oumessaoud.cloud).
  base: '/',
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
