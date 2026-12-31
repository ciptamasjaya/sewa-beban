import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { findDateErrors, getContentDates } from '../src/lib/content-dates.mjs';
import { loadYaml } from '../src/lib/load-yaml.mjs';
import { getApplicationPath, getArticlePath, getIndustryPath } from '../src/lib/article-path.mjs';
import { applicationSchema, articleSchema, isSafeHref, navigationSchema, pageSchema, serviceSchema, siteSchema, themeSchema } from '../src/lib/schemas.mjs';
import { serviceVariantsContentSchema } from '../src/lib/service-variant-schema.mjs';
import { indexesDataSchema, pricingDataSchema, servicesDataSchema, variantsDataSchema, vendorsDataSchema } from '../src/lib/data-schema.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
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
  if (Array.isArray(value)) { for (const child of value) await validateNested(child, record, paths, publicRoot, anchorIds); return; }
  if (typeof value.src === 'string' && 'width' in value && 'height' in value && 'placeholder' in value) {
    const file = resolve(publicRoot, `.${value.src}`);
    if (!file.startsWith(`${publicRoot}/`) || !existsSync(file) || !statSync(file).isFile()) throw new Error(`${record.file}: gambar tidak ditemukan: ${value.src}`);
    const metadata = await sharp(file).metadata();
    if (metadata.width !== value.width || metadata.height !== value.height) throw new Error(`${record.file}: dimensi ${value.src} berbeda dari YAML.`);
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
function expectedIndex(records, key, valueKey = 'id') { return Object.fromEntries(records.map((record) => [record[key], record[valueKey]])); }

export async function validateContent(root = projectRoot) {
  const contentRoot = join(root, 'src/content');
  const publicRoot = join(root, 'public');
  yamlFiles(contentRoot);
  const theme = themeSchema.parse(loadYaml(join(root, 'src/data/theme.yml')));
  const site = siteSchema.parse(loadYaml(join(contentRoot, 'site.yml')));
  const navigation = navigationSchema.parse(loadYaml(join(contentRoot, 'navigation.yml')));
  const pages = yamlFiles(join(contentRoot, 'pages')).map((file) => parseEntry(file, pageSchema));
  const serviceContents = yamlFiles(join(contentRoot, 'services')).map((file) => parseEntry(file, serviceSchema));
  const articles = yamlFiles(join(contentRoot, 'articles')).map((file) => parseEntry(file, articleSchema));
  const applications = yamlFiles(join(contentRoot, 'applications')).map((file) => parseEntry(file, applicationSchema));
  const industries = yamlFiles(join(contentRoot, 'industries')).map((file) => parseEntry(file, applicationSchema));
  const variantContentEntry = parseEntry(join(contentRoot, 'service-variants', 'variants.yml'), serviceVariantsContentSchema);
  const servicesData = servicesDataSchema.parse(readJson(join(root, 'src/data/services.json')));
  const variantsData = variantsDataSchema.parse(readJson(join(root, 'src/data/variants.json')));
  const vendorsData = vendorsDataSchema.parse(readJson(join(root, 'src/data/vendors.json')));
  const pricingData = pricingDataSchema.parse(readJson(join(root, 'src/data/pricing.json')));
  const indexes = indexesDataSchema.parse(readJson(join(root, 'src/data/indexes.json')));
  const serviceIds = new Set();
  const serviceSlugsSeen = new Set();
  for (const record of servicesData.services) {
    if (serviceIds.has(record.id)) throw new Error(`ID layanan duplikat: ${record.id}`);
    if (serviceSlugsSeen.has(record.slug)) throw new Error(`Slug layanan duplikat: ${record.slug}`);
    serviceIds.add(record.id);
    serviceSlugsSeen.add(record.slug);
  }
  const services = servicesData.services.map((record) => ({ ...record, ...serviceContents.find(({ data }) => data.slug === record.slug)?.data }));
  const variants = variantsData.variants.map((record) => ({ ...record, ...variantContentEntry.data.variants.find((content) => content.sku === record.sku) }));
  if (services.length !== serviceContents.length || services.some((record) => !record.title)) throw new Error('Setiap layanan JSON harus memiliki tepat satu konten YAML.');
  if (variants.length !== variantContentEntry.data.variants.length || variants.some((record) => !record.name || record.slug !== variantContentEntry.data.variants.find((content) => content.sku === record.sku)?.slug)) throw new Error('Setiap varian JSON harus memiliki tepat satu konten YAML dengan slug yang sama.');

  const serviceSlugs = expectedIndex(servicesData.services, 'slug');
  const variantSlugs = expectedIndex(variantsData.variants, 'slug', 'sku');
  const vendorIds = expectedIndex(vendorsData.vendors, 'id');
  const pricingIds = expectedIndex(pricingData.pricing, 'id');
  const variantsByService = Object.fromEntries([...new Set(variantsData.variants.map((item) => item.serviceSlug))].map((slug) => [slug, variantsData.variants.filter((item) => item.serviceSlug === slug).map((item) => item.sku)]));
  if (JSON.stringify(indexes.servicesBySlug) !== JSON.stringify(serviceSlugs)) throw new Error('Index servicesBySlug tidak cocok dengan services.json.');
  if (JSON.stringify(indexes.variantsBySlug) !== JSON.stringify(variantSlugs)) throw new Error('Index variantsBySlug tidak cocok dengan variants.json.');
  if (JSON.stringify(indexes.variantsByService) !== JSON.stringify(variantsByService)) throw new Error('Index variantsByService tidak cocok dengan variants.json.');
  if (JSON.stringify(indexes.vendorsById) !== JSON.stringify(vendorIds)) throw new Error('Index vendorsById tidak cocok dengan vendors.json.');
  if (JSON.stringify(indexes.pricingById) !== JSON.stringify(pricingIds)) throw new Error('Index pricingById tidak cocok dengan pricing.json.');

  const servicesBySlug = new Map(services.map((service) => [service.slug, service]));
  const vendorsById = new Map(vendorsData.vendors.map((vendor) => [vendor.id, vendor]));
  const pricingById = new Map(pricingData.pricing.map((pricing) => [pricing.id, pricing]));
  for (const service of services) {
    if (!vendorsById.has(service.vendorId)) throw new Error(`Vendor tidak ditemukan: ${service.vendorId}`);
    for (const relatedId of service.relatedServiceIds) if (!services.some((target) => target.id === relatedId)) throw new Error(`Layanan terkait tidak ditemukan: ${relatedId}`);
    for (const category of service.equipmentCategories) if (!variants.some((variant) => variant.serviceSlug === category)) throw new Error(`Tidak ada varian untuk kategori ${category}.`);
    if (service.pricingRef && !pricingById.has(service.pricingRef)) throw new Error(`Tarif tidak ditemukan: ${service.pricingRef}`);
  }
  for (const variant of variants) {
    if (!vendorsById.has(variant.vendorId)) throw new Error(`Vendor tidak ditemukan: ${variant.vendorId}`);
    if (!servicesBySlug.has(variant.serviceSlug)) throw new Error(`Layanan tidak ditemukan: ${variant.serviceSlug}`);
    if (variant.pricingRef && !pricingById.has(variant.pricingRef)) throw new Error(`Tarif tidak ditemukan: ${variant.pricingRef}`);
    if (variant.pricingRef) {
      const pricing = pricingById.get(variant.pricingRef);
      if (pricing.model !== 'weight_based') {
        const hasCapacity = pricing.billing_period === 'round_trip'
          ? Object.values(pricing.rates).some((route) => Object.hasOwn(route[variant.serviceSlug] ?? {}, String(variant.capacityKg)))
          : Object.hasOwn(pricing.rates, String(variant.capacityKg));
        if (!hasCapacity) throw new Error(`Kapasitas ${variant.capacityKg} kg tidak tersedia di pricing ${variant.pricingRef}.`);
      }
    }
  }

  if (!pages.some(({ data }) => data.slug === 'home' && data.path === '/' && !data.draft)) throw new Error('Beranda terbit wajib ada.');
  const records = [...pages, ...serviceContents, ...articles, ...applications, ...industries];
  const allIds = new Set();
  const allSlugs = new Set();
  for (const { data, file } of records) {
    if (allIds.has(data.id)) throw new Error(`${file}: ID duplikat: ${data.id}`);
    // An equipment page may share its slug with a service: they live under different paths.
    const slugKey = applications.some((record) => record.file === file) ? `aplikasi/${data.slug}` : industries.some((record) => record.file === file) ? `industri/${data.slug}` : data.slug;
    if (allSlugs.has(slugKey)) throw new Error(`${file}: slug duplikat: ${data.slug}`);
    allIds.add(data.id);
    allSlugs.add(slugKey);
  }
  const dateErrors = findDateErrors(getContentDates(root));
  if (dateErrors.length) throw new Error(dateErrors.join('\n'));
  const paths = new Map();
  const anchorIds = new Map();
  for (const record of records) {
    const { data, file } = record;
    if (basename(file, extname(file)) !== data.slug) throw new Error(`${file}: nama file harus cocok dengan slug.`);
    const expected = pages.includes(record) ? (data.slug === 'home' ? '/' : `/${data.slug}/`) : articles.includes(record) ? getArticlePath(data.slug) : applications.includes(record) ? getApplicationPath(data.slug) : industries.includes(record) ? getIndustryPath(data.slug) : servicesBySlug.get(data.slug)?.path;
    if (data.path && data.path !== expected) throw new Error(`${file}: path harus ${expected}`);
    if (pages.includes(record)) paths.set(data.path, record);
    anchorIds.set(expected, new Set((data.blocks ?? data.sections).map((block) => block.id)));
  }
  const publishedPaths = new Map([...paths].filter(([, record]) => !record.data.draft));
  for (const item of navigation.items) if (!publishedPaths.has(item.href)) throw new Error(`Navigasi menuju halaman yang tidak terbit: ${item.href}`);
  for (const record of pages) for (const id of record.data.relatedServiceIds) if (!services.some((service) => service.id === id)) throw new Error(`${record.file}: relatedServiceIds tidak merujuk layanan ${id}`);
  for (const record of [...pages, ...serviceContents]) for (const block of record.data.blocks) if (block.type === 'services-bento') {
    for (const id of block.serviceIds) if (!services.some((service) => service.id === id && !service.draft)) throw new Error(`${record.file}: block ${block.id} tidak merujuk layanan terbit ${id}`);
  }
  for (const record of pages) if (!record.data.draft) await validateNested(record.data, record, publishedPaths, publicRoot, anchorIds);
  const linkablePaths = new Map([...publishedPaths, ...services.filter((service) => !service.draft).map((service) => [service.path, service]), ...articles.filter(({ data }) => !data.draft).map((record) => [getArticlePath(record.data.slug), record]), ...applications.filter(({ data }) => !data.draft).map((record) => [getApplicationPath(record.data.slug), record]), ...industries.filter(({ data }) => !data.draft).map((record) => [getIndustryPath(record.data.slug), record])]);
  for (const record of [...articles, ...applications, ...industries]) if (!record.data.draft) await validateNested(record.data, record, linkablePaths, publicRoot, anchorIds);
  for (const variant of variants) await validateNested(variant, { file: join(root, 'src/data/variants.json') }, publishedPaths, publicRoot, anchorIds);
  for (const surface of ['background', 'tertiary']) if (contrastRatio(theme.colors.primary, theme.colors[surface]) < 4.5) throw new Error(`Kontras primary pada ${surface} kurang dari 4.5:1.`);
  return { site, pages: pages.length, articles: articles.length, applications: applications.length, industries: industries.length, services: services.length, variants: variants.length, vendors: vendorsData.vendors.length, pricing: pricingData.pricing.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await validateContent();
  console.log(`Konten valid: ${result.pages} halaman, ${result.articles} artikel, ${result.applications} halaman alat, ${result.industries} halaman industri, ${result.services} layanan, ${result.variants} varian layanan, ${result.vendors} vendor, ${result.pricing} harga.`);
}
