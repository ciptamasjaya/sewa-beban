// Creates social preview images only for new or changed pages. `--check` verifies them without drawing.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadYaml } from '../src/lib/load-yaml.mjs';
import { getOgImagePath, getOgKey } from '../src/lib/og-path.mjs';
import { getApplicationPath, getArticlePath, getIndustryPath } from '../src/lib/article-path.mjs';
import { getVariantDetailPath } from '../src/lib/variant-route.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifestFile = join(root, 'src/data/og-images.json');
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const content = (path) => loadYaml(join(root, 'src/content', path));

const site = content('site.yml');
const navigation = content('navigation.yml');
const services = readJson(join(root, 'src/data/services.json')).services.filter((service) => !service.draft);
const variants = readJson(join(root, 'src/data/variants.json')).variants;
const variantContent = content('service-variants/variants.yml').variants;
const pages = readdirSync(join(root, 'src/content/pages')).filter((file) => file.endsWith('.yml') && !file.startsWith('_')).map((file) => content(`pages/${file}`)).filter((page) => !page.draft);

const articles = readdirSync(join(root, 'src/content/articles')).filter((file) => file.endsWith('.yml') && !file.startsWith('_')).map((file) => content(`articles/${file}`)).filter((article) => !article.draft);
const applications = readdirSync(join(root, 'src/content/applications')).filter((file) => file.endsWith('.yml') && !file.startsWith('_')).map((file) => content(`applications/${file}`)).filter((application) => !application.draft);
const industries = readdirSync(join(root, 'src/content/industries')).filter((file) => file.endsWith('.yml') && !file.startsWith('_')).map((file) => content(`industries/${file}`)).filter((industry) => !industry.draft);

const entries = [
  ...pages.map((page) => ({ path: page.path, title: page.hero?.title ?? page.seo?.title ?? site.legalName })),
  ...articles.map((article) => ({ path: getArticlePath(article.slug), title: article.title })),
  ...applications.map((application) => ({ path: getApplicationPath(application.slug), title: application.title })),
  ...industries.map((industry) => ({ path: getIndustryPath(industry.slug), title: industry.title })),
  ...services.map((service) => ({ path: service.path, title: content(`services/${service.slug}.yml`).title })),
  ...variants.filter((variant) => services.some((service) => service.slug === variant.serviceSlug)).map((variant) => ({
    path: getVariantDetailPath(variant.serviceSlug, variant.slug),
    title: variantContent.find((item) => item.sku === variant.sku).name,
  })),
];

// Text is normalised so a line-ending change does not force a redraw.
const design = ['scripts/og-template.mjs', 'src/data/theme.yml'].map((file) => readFileSync(join(root, file), 'utf8').replaceAll('\r\n', '\n'));
const logo = readFileSync(join(root, 'src/assets/logo/logo.webp')).toString('base64');
const expected = new Map(entries.map(({ path, title }) => {
  const copy = { title, brand: navigation.brandLabel, company: site.legalName };
  const hash = createHash('sha256').update(JSON.stringify([copy, design, logo])).digest('hex').slice(0, 16);
  return [getOgKey(path), { copy, hash, file: join(root, 'public', getOgImagePath(path)) }];
}));
const manifest = existsSync(manifestFile) ? readJson(manifestFile) : {};
const stale = [...expected].filter(([key, entry]) => manifest[key] !== entry.hash || !existsSync(entry.file));
const orphans = Object.keys(manifest).filter((key) => !expected.has(key));

if (process.argv.includes('--check')) {
  if (stale.length || orphans.length) {
    console.error(`Gambar pratinjau perlu diperbarui: ${[...stale.map(([key]) => key), ...orphans].join(', ')}. Jalankan: npm run og`);
    process.exitCode = 1;
  } else console.log(`Gambar pratinjau lengkap: ${expected.size}.`);
} else {
  if (stale.length) {
    const { renderOgImage } = await import('./og-template.mjs');
    for (let index = 0; index < stale.length; index += 4) {
      await Promise.all(stale.slice(index, index + 4).map(async ([, { copy, file }]) => {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, await renderOgImage(copy));
      }));
    }
  }
  for (const key of orphans) rmSync(join(root, 'public', getOgImagePath(key)), { force: true });
  writeFileSync(manifestFile, `${JSON.stringify(Object.fromEntries([...expected].map(([key, { hash }]) => [key, hash])), null, 2)}\n`);
  console.log(`Gambar pratinjau: ${stale.length} dibuat, ${orphans.length} dihapus, ${expected.size - stale.length} tidak berubah.`);
}
