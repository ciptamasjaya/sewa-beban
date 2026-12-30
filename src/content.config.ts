import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { pageSchema, serviceSchema, siteSchema } from './lib/schemas.mjs';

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

export const collections = { site, pages, services };
