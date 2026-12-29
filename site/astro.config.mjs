import { defineConfig } from 'astro/config';

// SITE_URL is set by the deploy workflow (e.g. https://fansofsrk.com). A deploy without it would point search engines at another site.
if (process.env.HAS_VERCEL === 'true' && !process.env.SITE_URL) throw new Error('SITE_URL is not set');
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
  output: 'static',
  build: { format: 'directory' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
