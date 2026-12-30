import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { navigationSchema, pageSchema, serviceSchema, siteSchema } from './lib/schemas.mjs';
import { catalogSchema, catalogDetailSchema } from './lib/catalog-schema.mjs';
import { pricingSchema } from './lib/pricing-schema.mjs';

const navigation = defineCollection({
  loader: glob({ pattern: 'navigation.yml', base: './src/content' }),
  schema: navigationSchema,
});

const site = defineCollection({
  loader: glob({ pattern: 'site.yml', base: './src/content' }),
  schema: siteSchema,
});

const pages = defineCollection({
  loader: glob({ pattern: ['**/*.yml', '!**/_*.yml'], base: './src/content/pages' }),
  schema: pageSchema,
});

const services = defineCollection({
  loader: glob({ pattern: ['**/*.yml', '!**/_*.yml'], base: './src/content/services' }),
  schema: serviceSchema,
});

const catalog = defineCollection({
  loader: glob({ pattern: 'items.yml', base: './src/content/catalog' }),
  schema: catalogSchema,
});

const catalogDetails = defineCollection({
  loader: glob({ pattern: 'detail-*.yml', base: './src/content/catalog' }),
  schema: catalogDetailSchema,
});

const pricing = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/pricing' }),
  schema: pricingSchema,
});

export const collections = { navigation, site, pages, services, catalog, catalogDetails, pricing };
