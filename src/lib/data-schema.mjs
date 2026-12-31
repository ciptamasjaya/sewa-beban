import { z } from 'astro/zod';
import { serviceVariantsSchema } from './service-variant-schema.mjs';
import { pricingSchema } from './pricing-schema.mjs';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const serviceRecord = z.strictObject({
  id: z.number().int().positive(), slug, path: z.string().regex(/^\/services\/[a-z0-9-]+\/$/), draft: z.boolean(), vendorId: slug,
  relatedServiceIds: z.array(z.number().int().positive()), relatedServicesHeading: z.string().optional(),
  equipmentCategories: z.array(slug), equipmentHeading: z.string().optional(), equipmentDescription: z.string().optional(),
  pricingRef: slug.optional(), pricingCategory: z.enum(['los-bak', 'mobile-crane']).optional(), pricingHeading: z.string().optional(),
  footerFeatured: z.boolean(), footerOrder: z.number().int().positive().optional(),
});
export const servicesDataSchema = z.strictObject({ schemaVersion: z.literal(1), services: z.array(serviceRecord).min(1) });
export const variantsDataSchema = serviceVariantsSchema;
export const vendorsDataSchema = z.strictObject({ schemaVersion: z.literal(1), vendors: z.array(z.strictObject({ id: slug, name: z.string().trim().min(1) })).min(1) });
export const pricingDataSchema = z.strictObject({ schemaVersion: z.literal(1), pricing: z.array(pricingSchema).min(1) });
export const indexesDataSchema = z.strictObject({
  schemaVersion: z.literal(1),
  servicesBySlug: z.record(slug, z.number().int().positive()),
  variantsBySlug: z.record(slug, z.string().regex(/^SB-/)),
  variantsByService: z.record(slug, z.array(z.string().regex(/^SB-/))),
  vendorsById: z.record(slug, slug),
  pricingById: z.record(slug, slug),
});
