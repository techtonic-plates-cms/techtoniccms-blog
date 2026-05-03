// @ts-check
import { defineConfig, memoryCache } from 'astro/config';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: node({
    mode: 'standalone',
  }),
  prefetch: true,
  vite: {
    plugins: [tailwindcss()],
  },
  experimental: {
    cache: {
      provider: memoryCache(),
    },
    routeRules: {
      '/': { maxAge: 60, swr: 300, tags: ['home'] },
      '/blog/[slug]': { maxAge: 60, swr: 300, tags: ['blog', 'post'] },
      '/rss.xml': { maxAge: 300, tags: ['rss'] },
    },
    
  },
});
