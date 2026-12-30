import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { loadYaml } from '../src/lib/load-yaml.mjs';
import { isSafeHref, navigationSchema, pageSchema, serviceSchema, siteSchema, themeSchema } from '../src/lib/schemas.mjs';
import { catalogSchema, catalogDetailSchema } from '../src/lib/catalog-schema.mjs';
import { pricingSchema } from '../src/lib/pricing-schema.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

function yamlFiles(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('_')) return [];
    const file = join(directory, entry.name);
    if (entry.isDirectory()) return yamlFiles(file);
    if (/\.ya?ml$/.test(entry.name)) return [file];
    if (/\.(?:md|markdown)$/.test(entry.name)) throw new Error(`${file}: konten Markdown tidak diizinkan.`);
    return [];
  });
}

function parseEntry(file, schema) {
  try { return { file, data: schema.parse(loadYaml(file)) }; }
  catch (error) { throw new Error(`${file}: ${error.message}`, { cause: error }); }
}

function loadCatalogEntries(directory) {
  if (!existsSync(directory)) return { items: [], details: [] };
  const items = [];
  const details = [];
  for (const file of yamlFiles(directory)) {
    if (basename(file).startsWith('detail-')) {
      details.push(parseEntry(file, catalogDetailSchema));
    } else {
      const entry = parseEntry(file, catalogSchema);
      for (const item of entry.data.items) items.push({ file: entry.file, item });
    }
  }
  return { items, details };
}

function loadPricingEntries(directory) {
  if (!existsSync(directory)) return [];
  return yamlFiles(directory).map((file) => parseEntry(file, pricingSchema));
}

function pricingHasCapacity(pricing, category, capacityKg) {
  if (!pricing || !pricing.rates) return false;
  if (category === 'los-bak' || category === 'mobile-crane') {
    return Object.values(pricing.rates).some((cityRates) => {
      const capacityMap = cityRates?.[category];
      return Boolean(capacityMap) && Object.keys(capacityMap).includes(String(capacityKg));
    });
  }
  return Object.keys(pricing.rates).includes(String(capacityKg));
}

function validateCatalogCrossReferences({ items, details }, pricingEntries) {
  const pricingById = new Map();
  for (const entry of pricingEntries) {
    if (pricingById.has(entry.data.id)) throw new Error(`${entry.file}: id pricing duplikat: ${entry.data.id}`);
    pricingById.set(entry.data.id, entry.data);
  }
  const itemSkus = new Set(items.map(({ item }) => item.sku));
  const detailSkus = new Set();
  for (const { file, item } of items) {
    if (item.pricingRef === null && item.capacityMeaning === 'nominal_fleet_class') continue;
    if (!pricingById.has(item.pricingRef)) throw new Error(`${file}: pricingRef tidak ditemukan: ${item.pricingRef}`);
    const pricing = pricingById.get(item.pricingRef);
    if (pricing && pricing.model !== 'weight_based' && !pricingHasCapacity(pricing, item.category, item.capacityKg)) {
      throw new Error(`${file}: kapasitas ${item.capacityKg} kg tidak tersedia di pricing ${item.pricingRef}`);
    }
  }
  for (const entry of details) {
    const { file } = entry;
    const detail = entry.data;
    if (!itemSkus.has(detail.sku)) throw new Error(`${file}: detail sku tidak ada di katalog: ${detail.sku}`);
    if (detailSkus.has(detail.sku)) throw new Error(`${file}: sku detail duplikat: ${detail.sku}`);
    detailSkus.add(detail.sku);
  }
}

function contrastRatio(foreground, background) {
  const luminance = (hex) => {
    const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
    const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

async function validateNested(value, record, paths, publicRoot, anchorIds) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const child of value) await validateNested(child, record, paths, publicRoot, anchorIds);
    return;
  }
  if (typeof value.src === 'string' && 'width' in value && 'height' in value && 'placeholder' in value) {
    const file = resolve(publicRoot, `.${value.src}`);
    if (!file.startsWith(`${publicRoot}/`) || !existsSync(file) || !statSync(file).isFile()) {
      throw new Error(`${record.file}: gambar tidak ditemukan: ${value.src}`);
    }
    const metadata = await sharp(file).metadata();
    if (metadata.width !== value.width || metadata.height !== value.height) {
      throw new Error(`${record.file}: dimensi ${value.src} berbeda dari YAML.`);
    }
  }
  for (const [key, child] of Object.entries(value)) {
    if (key === 'href') {
      if (!isSafeHref(child)) throw new Error(`${record.file}: tautan tidak aman: ${child}`);
      if (child.startsWith('/') || child.startsWith('#')) {
        const [targetPath, fragment] = child.split('#');
        const path = targetPath || record.data.path;
        if (!paths.has(path)) throw new Error(`${record.file}: tautan internal tidak ditemukan: ${child}`);
        if (fragment && !anchorIds.get(path)?.has(fragment)) throw new Error(`${record.file}: anchor tidak ditemukan: ${child}`);
      }
    }
    await validateNested(child, record, paths, publicRoot, anchorIds);
  }
}

export async function validateContent(root = projectRoot) {
  const contentRoot = join(root, 'src/content');
  const publicRoot = join(root, 'public');
  yamlFiles(contentRoot);
  const theme = themeSchema.parse(loadYaml(join(root, 'src/data/theme.yml')));
  const site = siteSchema.parse(loadYaml(join(contentRoot, 'site.yml')));
  const navigation = navigationSchema.parse(loadYaml(join(contentRoot, 'navigation.yml')));
  const pages = yamlFiles(join(contentRoot, 'pages')).map((file) => parseEntry(file, pageSchema));
  const services = yamlFiles(join(contentRoot, 'services')).map((file) => parseEntry(file, serviceSchema));
  const records = [...pages, ...services];
  const catalog = loadCatalogEntries(join(contentRoot, 'catalog'));
  const pricing = loadPricingEntries(join(contentRoot, 'pricing'));
  validateCatalogCrossReferences(catalog, pricing);

  if (!pages.some(({ data }) => data.slug === 'home' && data.path === '/' && data.draft === false)) {
    throw new Error('Beranda terbit wajib ada.');
  }
  const ids = new Set();
  const slugs = new Set();
  const paths = new Map();
  const anchorIds = new Map();
  for (const record of records) {
    const { data, file } = record;
    if (basename(file, extname(file)) !== data.slug) throw new Error(`${file}: nama file harus cocok dengan slug.`);
    if (ids.has(data.id)) throw new Error(`${file}: ID duplikat: ${data.id}`);
    if (slugs.has(data.slug)) throw new Error(`${file}: slug duplikat: ${data.slug}`);
    if (paths.has(data.path)) throw new Error(`${file}: path duplikat: ${data.path}`);
    const expected = pages.includes(record) ? (data.slug === 'home' ? '/' : `/${data.slug}/`) : `/services/${data.slug}/`;
    if (data.path !== expected) throw new Error(`${file}: path harus ${expected}`);
    ids.add(data.id);
    slugs.add(data.slug);
    paths.set(data.path, record);
    anchorIds.set(data.path, new Set(data.blocks.map((block) => block.id)));
  }
  const publishedPaths = new Map([...paths].filter(([, record]) => record.data.draft === false));
  for (const item of navigation.items) {
    if (!publishedPaths.has(item.href)) throw new Error(`Navigasi menuju halaman yang tidak terbit: ${item.href}`);
    if (!publishedPaths.get(item.href).data.hero) throw new Error(`Halaman navigasi wajib memiliki hero: ${item.href}`);
  }
  const serviceById = new Map(services.map((record) => [record.data.id, record]));
  for (const record of records) {
    for (const id of record.data.relatedServiceIds) {
      const target = serviceById.get(id);
      if (!target || (record.data.draft === false && target.data.draft === true)) {
        throw new Error(`${record.file}: relatedServiceIds tidak merujuk layanan terbit: ${id}`);
      }
    }
    if (record.data.draft === false) await validateNested(record.data, record, publishedPaths, publicRoot, anchorIds);
  }
  for (const { file, item } of catalog.items) {
    await validateNested(item, { file }, publishedPaths, publicRoot, anchorIds);
  }
  for (const entry of catalog.details) {
    await validateNested(entry.data, { file: entry.file }, publishedPaths, publicRoot, anchorIds);
  }
  for (const surface of ['background', 'tertiary']) {
    if (contrastRatio(theme.colors.primary, theme.colors[surface]) < 4.5) {
      throw new Error(`Kontras primary pada ${surface} kurang dari 4.5:1.`);
    }
  }
  return { site, pages: pages.length, services: services.length, catalog: catalog.items.length, pricing: pricing.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await validateContent();
  console.log(`Konten valid: ${result.pages} halaman, ${result.services} layanan, ${result.catalog} perangkat, ${result.pricing} harga.`);
}
