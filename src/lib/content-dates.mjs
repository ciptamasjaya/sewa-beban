import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { getApplicationPath, getArticlePath, getIndustryPath } from './article-path.mjs';
import { loadYaml } from './load-yaml.mjs';
import { getVariantDetailPath } from './variant-route.mjs';

/**
 * Every indexable page with its publication times, keyed by path.
 * @param {string} root
 * @returns {{ path: string, publishedAt: string, updatedAt: string }[]}
 */
export function getContentDates(root) {
  const json = (name) => JSON.parse(readFileSync(join(root, 'src/data', name), 'utf8'));
  const load = (directory) => readdirSync(join(root, 'src/content', directory))
    .filter((name) => name.endsWith('.yml') && !name.startsWith('_'))
    .map((name) => loadYaml(join(root, 'src/content', directory, name)));
  const servicePaths = new Map(json('services.json').services.map(({ slug, path }) => [slug, path]));
  const variantServices = new Map(json('variants.json').variants.map(({ sku, serviceSlug }) => [sku, serviceSlug]));
  const entry = (path, { publishedAt, updatedAt }) => ({ path, publishedAt, updatedAt });
  return [
    ...load('pages').map((data) => entry(data.path, data)),
    ...load('services').map((data) => entry(servicePaths.get(data.slug), data)),
    ...load('service-variants').flatMap(({ variants }) => variants).map((data) => entry(getVariantDetailPath(variantServices.get(data.sku), data.slug), data)),
    ...load('articles').map((data) => entry(getArticlePath(data.slug), data)),
    ...load('applications').map((data) => entry(getApplicationPath(data.slug), data)),
    ...load('industries').map((data) => entry(getIndustryPath(data.slug), data)),
  ];
}

const utcSecond = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const isUtcSecond = (value) => typeof value === 'string' && utcSecond.test(value)
  && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString() === value.replace('Z', '.000Z');

/**
 * Lists every problem with the publication times; an empty list means they are valid.
 * @param {{ path: string, publishedAt: string, updatedAt: string }[]} entries
 * @param {number} [now]
 * @returns {string[]}
 */
export function findDateErrors(entries, now = Date.now()) {
  const errors = [];
  for (const key of /** @type {const} */ (['publishedAt', 'updatedAt'])) {
    const seen = new Map();
    for (const { path, [key]: value } of entries) {
      if (value === undefined) errors.push(`${path}: ${key} belum ada.`);
      else if (!isUtcSecond(value)) errors.push(`${path}: ${key} harus waktu UTC sampai detik, misalnya 2026-12-31T05:08:36Z, bukan ${value}.`);
      else {
        // One minute of slack covers clocks that differ slightly between machines.
        if (Date.parse(value) > now + 60_000) errors.push(`${path}: ${key} berada di masa depan (${value}).`);
        if (seen.has(value)) errors.push(`${path}: ${key} sama dengan ${seen.get(value)} (${value}).`);
        else seen.set(value, path);
      }
    }
  }
  for (const { path, publishedAt, updatedAt } of entries) {
    if (isUtcSecond(publishedAt) && isUtcSecond(updatedAt) && updatedAt < publishedAt) errors.push(`${path}: updatedAt lebih awal daripada publishedAt.`);
  }
  return errors;
}
