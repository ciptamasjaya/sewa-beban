#!/usr/bin/env node
// list  : ID, slug, dan jumlah varian yang terpakai
// sync  : bangun ulang src/data/indexes.json dari record kanonis
// check : pemeriksaan tambahan di luar `npm run check:content` (tidak mengubah file)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { loadYaml } from '../../../../src/lib/load-yaml.mjs';
import { getVariantDetailPath } from '../../../../src/lib/variant-route.mjs';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const json = (name) => JSON.parse(readFileSync(join(root, 'src/data', `${name}.json`), 'utf8'));
const yamlDir = (dir) => readdirSync(join(root, dir))
  .filter((name) => /\.ya?ml$/.test(name) && !name.startsWith('_'))
  .map((name) => ({ file: `${dir}/${name}`, data: loadYaml(join(root, dir, name)) }));

const { services } = json('services');
const { variants } = json('variants');
const { vendors } = json('vendors');
const { pricing } = json('pricing');

function buildIndexes() {
  const map = (records, key, value) => Object.fromEntries(records.map((record) => [record[key], record[value]]));
  const variantsByService = {};
  for (const variant of variants) (variantsByService[variant.serviceSlug] ??= []).push(variant.sku);
  return {
    schemaVersion: 1,
    servicesBySlug: map(services, 'slug', 'id'),
    variantsBySlug: map(variants, 'slug', 'sku'),
    variantsByService,
    vendorsById: map(vendors, 'id', 'id'),
    pricingById: map(pricing, 'id', 'id'),
  };
}
const indexText = () => `${JSON.stringify(buildIndexes(), null, 2)}\n`;
const indexFile = join(root, 'src/data/indexes.json');

function list() {
  for (const { data } of yamlDir('src/content/pages')) console.log(`halaman  ${data.id}  ${data.slug}`);
  for (const service of services) {
    const count = variants.filter((variant) => variant.serviceSlug === service.slug).length;
    console.log(`layanan  ${service.id}  ${service.slug}  varian=${count}  tarif=${service.pricingRef ?? '-'}${service.draft ? '  DRAFT' : ''}`);
  }
}

function sync() {
  const next = indexText();
  if (existsSync(indexFile) && readFileSync(indexFile, 'utf8') === next) return console.log('Indeks sudah sesuai.');
  writeFileSync(indexFile, next);
  console.log('src/data/indexes.json diperbarui.');
}

async function check() {
  const errors = [];
  const notes = [];
  const serviceYaml = yamlDir('src/content/services');
  const pages = yamlDir('src/content/pages');
  const variantTexts = loadYaml(join(root, 'src/content/service-variants/variants.yml')).variants;
  const bySlug = new Map(services.map((service) => [service.slug, service]));
  const byId = new Map(services.map((service) => [service.id, service]));

  if (readFileSync(indexFile, 'utf8') !== indexText()) errors.push('indexes.json tidak sesuai; jalankan perintah sync.');

  // Path terbit beserta anchor-nya, untuk memeriksa tautan internal.
  const anchors = new Map();
  const blockIds = (data) => new Set((data.blocks ?? []).map((block) => block.id));
  for (const { data } of pages) if (!data.draft) anchors.set(data.path, blockIds(data));
  for (const { data } of serviceYaml) {
    const record = bySlug.get(data.slug);
    if (record && !record.draft) anchors.set(record.path, blockIds(data));
  }
  for (const variant of variants) {
    const service = bySlug.get(variant.serviceSlug);
    if (service && !service.draft) anchors.set(getVariantDetailPath(service.slug, variant.slug), new Set());
  }

  async function walk(value, file, ownPath) {
    if (!value || typeof value !== 'object') return;
    if (typeof value.src === 'string' && 'placeholder' in value) {
      const image = join(root, 'public', value.src);
      if (!existsSync(image)) errors.push(`${file}: gambar tidak ditemukan: ${value.src}`);
      else {
        const { width, height } = await sharp(image).metadata();
        if (width !== value.width || height !== value.height) errors.push(`${file}: ukuran ${value.src} sebenarnya ${width}x${height}.`);
      }
      if (!value.placeholder && !value.alt?.trim()) notes.push(`${file}: foto ${value.src} belum punya teks alt.`);
    }
    if (typeof value.href === 'string' && /^[/#]/.test(value.href)) {
      const [path, fragment] = value.href.split('#');
      const target = anchors.get(path || ownPath);
      if (!target) errors.push(`${file}: tautan ke halaman yang tidak terbit: ${value.href}`);
      else if (fragment && !target.has(fragment)) errors.push(`${file}: anchor tidak ditemukan: ${value.href}`);
    }
    for (const child of Object.values(value)) await walk(child, file, ownPath);
  }

  for (const { file, data } of serviceYaml) {
    const record = bySlug.get(data.slug);
    if (!record) { errors.push(`${file}: belum ada record di services.json.`); continue; }
    if (record.id !== data.id) errors.push(`${file}: id ${data.id} berbeda dari services.json (${record.id}).`);
    if (!record.draft) await walk(data, file, record.path);
  }

  const footerOrders = new Map();
  for (const service of services) {
    const name = `services.json ${service.slug}`;
    if (!serviceYaml.some(({ data }) => data.slug === service.slug)) errors.push(`${name}: belum ada file YAML.`);
    if (service.path !== `/services/${service.slug}/`) errors.push(`${name}: path harus /services/${service.slug}/.`);
    if (service.equipmentCategories.length && !(service.equipmentHeading && service.equipmentDescription)) errors.push(`${name}: equipmentHeading dan equipmentDescription wajib jika equipmentCategories terisi.`);
    if (service.pricingRef && !service.pricingHeading) errors.push(`${name}: pricingHeading wajib jika pricingRef terisi.`);
    const rate = pricing.find((entry) => entry.id === service.pricingRef);
    if (rate?.billing_period === 'round_trip' && !service.pricingCategory) errors.push(`${name}: pricingCategory wajib untuk tarif per rute.`);
    if (service.relatedServiceIds.length && !service.relatedServicesHeading) errors.push(`${name}: relatedServicesHeading wajib jika relatedServiceIds terisi.`);
    if (service.relatedServiceIds.includes(service.id)) errors.push(`${name}: relatedServiceIds menunjuk dirinya sendiri.`);
    if (new Set(service.relatedServiceIds).size !== service.relatedServiceIds.length) errors.push(`${name}: relatedServiceIds berisi ID ganda.`);
    for (const id of service.relatedServiceIds) if (byId.get(id)?.draft) notes.push(`${name}: layanan terkait ${id} masih draft dan tidak tampil.`);
    if (service.draft && variants.some((variant) => variant.serviceSlug === service.slug)) errors.push(`${name}: draft tetapi masih punya varian; build /layanan/ akan gagal.`);
    if (service.footerFeatured && service.footerOrder) {
      if (footerOrders.has(service.footerOrder)) errors.push(`${name}: footerOrder sama dengan ${footerOrders.get(service.footerOrder)}.`);
      footerOrders.set(service.footerOrder, service.slug);
    }
  }

  // Awalan SKU dan arti kapasitas harus seragam dalam satu layanan.
  const conventions = new Map();
  for (const variant of variants) {
    const name = `variants.json ${variant.sku}`;
    const [, prefix, digits] = variant.sku.split('-');
    if (Number(digits) !== variant.capacityKg) errors.push(`${name}: angka SKU berbeda dari capacityKg ${variant.capacityKg}.`);
    if (variant.slug !== `${variant.serviceSlug}-${variant.capacityKg}-kg`) errors.push(`${name}: slug seharusnya ${variant.serviceSlug}-${variant.capacityKg}-kg.`);
    const known = conventions.get(variant.serviceSlug);
    if (!known) conventions.set(variant.serviceSlug, { prefix, meaning: variant.capacityMeaning });
    else {
      if (known.prefix !== prefix) errors.push(`${name}: awalan SKU ${prefix} berbeda dari varian ${variant.serviceSlug} lain (${known.prefix}).`);
      if (known.meaning !== variant.capacityMeaning) errors.push(`${name}: capacityMeaning berbeda dari varian ${variant.serviceSlug} lain (${known.meaning}).`);
    }
    const text = variantTexts.find((entry) => entry.sku === variant.sku);
    if (!text) errors.push(`${name}: belum ada teks di variants.yml.`);
    if (!variant.pricingRef) notes.push(`${name}: belum ada tarif.`);
  }
  for (const text of variantTexts) if (!variants.some((variant) => variant.sku === text.sku)) errors.push(`variants.yml ${text.sku}: belum ada record di variants.json.`);

  const noSpecs = variantTexts.filter((text) => !text.specifications).map((text) => text.sku);
  if (noSpecs.length) notes.push(`${noSpecs.length} varian belum punya spesifikasi: ${noSpecs.join(', ')}`);

  // Tarif yang tidak dipakai varian mana pun tidak pernah tampil di situs.
  for (const entry of pricing) {
    if (!entry.rates) continue;
    const used = (kg, category) => variants.some((variant) => variant.pricingRef === entry.id && String(variant.capacityKg) === kg && (!category || variant.serviceSlug === category));
    if (entry.billing_period === 'round_trip') {
      for (const [route, categories] of Object.entries(entry.rates)) {
        if (!entry.route_labels?.[route]) errors.push(`pricing.json ${entry.id}: route_labels.${route} belum ada.`);
        for (const [category, rates] of Object.entries(categories)) for (const kg of Object.keys(rates)) if (!used(kg, category)) errors.push(`pricing.json ${entry.id}: tarif ${route}/${category}/${kg} tidak punya varian.`);
      }
    } else for (const kg of Object.keys(entry.rates)) if (!used(kg)) errors.push(`pricing.json ${entry.id}: tarif ${kg} kg tidak punya varian.`);
  }

  if (notes.length) console.log(`Catatan (bukan kesalahan):\n${notes.map((note) => `- ${note}`).join('\n')}`);
  if (errors.length) {
    console.error(`Ditemukan ${errors.length} masalah:\n${errors.map((error) => `- ${error}`).join('\n')}`);
    process.exitCode = 1;
  } else console.log(`Data layanan konsisten: ${services.length} layanan, ${variants.length} varian.`);
}

const commands = { list, sync, check };
const command = commands[process.argv[2]];
if (!command) {
  console.error('Pemakaian: layanan.mjs <list|sync|check>');
  process.exitCode = 2;
} else await command();
