import { z } from 'astro/zod';
import { imageSchema, utcSecond } from './schemas.mjs';

const filled = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const serviceVariantDataSchema = z.strictObject({
  sku: z.string().regex(/^SB-(CW|WB|LC|LB|MC)-\d{6}$/),
  slug,
  serviceSlug: slug,
  vendorId: slug,
  offerMode: z.enum(['rental', 'sale']),
  capacityKg: z.number().int().positive(),
  capacityMeaning: z.enum(['weight', 'rated_capacity', 'nominal_fleet_class']),
  pricingRef: filled.nullable(),
});

export const serviceVariantsSchema = z.strictObject({
  schemaVersion: z.literal(1),
  variants: z.array(serviceVariantDataSchema).min(1),
}).superRefine(({ variants }, ctx) => {
  for (const key of ['sku', 'slug']) {
    if (new Set(variants.map((variant) => variant[key])).size !== variants.length) {
      ctx.addIssue({ code: 'custom', message: `Duplicate service variant ${key}` });
    }
  }
});

export const serviceVariantsContentSchema = z.strictObject({
  schemaVersion: z.literal(1),
  variants: z.array(z.strictObject({
    sku: z.string().regex(/^SB-(CW|WB|LC|LB|MC)-\d{6}$/),
    slug,
    publishedAt: utcSecond,
    updatedAt: utcSecond,
    name: filled,
    description: filled,
    seo: z.strictObject({ title: filled, description: filled }),
    image: imageSchema,
    specifications: z.strictObject({
      heading: filled,
      rows: z.array(z.strictObject({ label: filled, value: filled })).min(1),
    }).optional(),
  })).min(1),
});
