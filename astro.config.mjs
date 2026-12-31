import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getContentDates } from './src/lib/content-dates.mjs';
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

const lastModified = new Map(getContentDates(fileURLToPath(new URL('./', import.meta.url))).map(({ path, updatedAt }) => [path, updatedAt]));
/** Fails the build when an indexed page has no recorded update time. */
function withLastModified(item) {
  const { pathname } = new URL(item.url);
  const lastmod = lastModified.get(pathname);
  if (!lastmod) throw new Error(`Waktu pembaruan tidak tersedia untuk ${pathname}.`);
  return { ...item, lastmod };
}

/** Also serves the sitemap index at the conventional /sitemap.xml address. Must run after the sitemap integration. */
const sitemapAlias = {
  name: 'sitemap-alias',
  hooks: {
    'astro:build:done': ({ dir }) => copyFile(new URL('sitemap-index.xml', dir), new URL('sitemap.xml', dir)),
  },
};

export default defineConfig({
  output: 'static',
  outDir: './dist',
  site,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // The /produk/ pages only redirect old links, so search engines should not index them.
  integrations: site ? [sitemap({
    filter: (page) => !new URL(page).pathname.startsWith('/produk/'),
    serialize: withLastModified,
  }), sitemapAlias] : [],
  vite: { plugins: [tailwindcss()] },
});
