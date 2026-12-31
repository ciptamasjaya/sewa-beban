// Keeps publishedAt and updatedAt (UTC, to the second) in step with the content. `--check` is the date validator.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findDateErrors, getContentDates } from '../src/lib/content-dates.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifestFile = join(root, 'src/data/content-hashes.json');
const variantsFile = join(root, 'src/content/service-variants/variants.yml');
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const manifest = existsSync(manifestFile) ? readJson(manifestFile) : {};
const digest = (value) => createHash('sha256').update(value).digest('hex').slice(0, 16);
const datePattern = (key) => new RegExp(`^ *${key}: "([^"]*)"\\r?\\n`, 'm');
const read = (text, key) => text.match(datePattern(key))?.[1];

// Prices and records shown on a page count as its content too.
const services = readJson(join(root, 'src/data/services.json')).services;
const variants = readJson(join(root, 'src/data/variants.json')).variants;
const pricing = readJson(join(root, 'src/data/pricing.json')).pricing;
const recordText = (record) => record ? JSON.stringify([record, pricing.find(({ id }) => id === record.pricingRef)]) : '';

function entry(key, file, text, related = '') {
  const body = text.replace(datePattern('publishedAt'), '').replace(datePattern('updatedAt'), '').replaceAll('\r\n', '\n');
  return { key, file, text, body, hash: digest(body + related) };
}
const load = (directory, related = () => '') => readdirSync(join(root, 'src/content', directory))
  .filter((name) => name.endsWith('.yml') && !name.startsWith('_')).sort()
  .map((name) => {
    const slug = name.replace('.yml', '');
    const file = join(root, 'src/content', directory, name);
    return entry(`${directory}/${slug}`, file, readFileSync(file, 'utf8'), related(slug));
  });

const articles = load('articles');
const applications = load('applications');
const industries = load('industries');
const serviceEntries = load('services', (slug) => recordText(services.find((service) => service.slug === slug)));
const variantEntries = readFileSync(variantsFile, 'utf8').split(/^(?=  - sku: )/m).slice(1).map((text) => {
  const sku = text.match(/sku: (\S+)/)[1];
  return entry(`variants/${sku}`, variantsFile, text, recordText(variants.find((variant) => variant.sku === sku)));
});
// A listing page changes whenever the entries it lists change.
const listed = { aplikasi: [...applications, ...industries], industri: industries, artikel: articles, layanan: [...serviceEntries, ...variantEntries] };
const pages = load('pages', (slug) => (listed[slug] ?? []).map(({ key, hash }) => key + hash).join());
const entries = [...pages, ...serviceEntries, ...variantEntries, ...articles, ...applications, ...industries];

const stale = entries.filter(({ key, hash, text }) => manifest[key] !== hash || !read(text, 'publishedAt') || !read(text, 'updatedAt'));
const orphans = Object.keys(manifest).filter((key) => !entries.some((item) => item.key === key));

if (process.argv.includes('--check')) {
  const errors = findDateErrors(getContentDates(root));
  if (stale.length || orphans.length) errors.push(`Isi berubah tetapi waktunya belum diperbarui: ${[...stale.map(({ key }) => key), ...orphans].join(', ')}.`);
  if (errors.length) {
    console.error(`${errors.join('\n')}\nJalankan: npm run stamp`);
    process.exitCode = 1;
  } else console.log(`Waktu terbit dan pembaruan valid: ${entries.length} halaman.`);
} else {
  const used = new Set(entries.flatMap(({ text }) => [read(text, 'publishedAt'), read(text, 'updatedAt')]));
  let time = Math.floor(Date.now() / 1000);
  // Step back a second when a time is taken, so no entry is ever dated in the future.
  const nextTime = () => {
    for (;; time -= 1) {
      const value = new Date(time * 1000).toISOString().replace('.000Z', 'Z');
      if (!used.has(value)) { used.add(value); return value; }
    }
  };
  for (const { file, text, body } of stale) {
    const now = nextTime();
    const published = read(text, 'publishedAt') ?? now;
    const anchor = /^draft: /m.test(body) ? /^()draft: .*\n/m : /^( *)slug: .*\n/m;
    const dated = body.replace(anchor, (line, indent) => `${line}${indent}publishedAt: "${published}"\n${indent}updatedAt: "${now}"\n`);
    writeFileSync(file, readFileSync(file, 'utf8').replace(text, () => dated));
  }
  writeFileSync(manifestFile, `${JSON.stringify(Object.fromEntries(entries.map(({ key, hash }) => [key, hash])), null, 2)}\n`);
  console.log(`Waktu konten: ${stale.length} diperbarui, ${entries.length - stale.length} tidak berubah.`);
}
