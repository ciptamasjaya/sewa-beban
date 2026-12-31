import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { theme } from './src/lib/theme.mjs';

// Loading the validated palette here makes an invalid theme fail every build.
void theme;

const rawSite = (process.env.SITE_URL?.trim() || 'http://sewa-beban.lan');
let site;
if (rawSite) {
  const url = new URL(rawSite);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('SITE_URL harus berupa origin HTTP(S) tanpa path, query, atau kredensial.');
  }
  site = url.href;
}

export default defineConfig({
  output: 'static',
  outDir: './dist',
  site,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // The /produk/ pages only redirect old links, so search engines should not index them.
  integrations: site ? [sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/produk/') })] : [],
  vite: { plugins: [tailwindcss()] },
});
