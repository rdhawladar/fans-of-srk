import { defineConfig } from 'astro/config';

// SITE_URL is set by the deploy workflow (e.g. https://fansofsrk.com). Falls back to a placeholder.
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
  output: 'static',
  build: { format: 'directory' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
