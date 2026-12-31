import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { applicationSchema, articleSchema, navigationSchema, pageSchema, serviceSchema, siteSchema } from './lib/schemas.mjs';
import { serviceVariantsContentSchema } from './lib/service-variant-schema.mjs';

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
const articles = defineCollection({
  loader: glob({ pattern: ['**/*.yml', '!**/_*.yml'], base: './src/content/articles' }),
  schema: articleSchema,
});
const applications = defineCollection({
  loader: glob({ pattern: ['**/*.yml', '!**/_*.yml'], base: './src/content/applications' }),
  schema: applicationSchema,
});
const industries = defineCollection({
  loader: glob({ pattern: ['**/*.yml', '!**/_*.yml'], base: './src/content/industries' }),
  schema: applicationSchema,
});
const serviceVariants = defineCollection({
  loader: glob({ pattern: 'variants.yml', base: './src/content/service-variants' }),
  schema: serviceVariantsContentSchema,
});

export const collections = { navigation, site, pages, services, articles, applications, industries, serviceVariants };
