import { z } from 'astro/zod';
import { imageSchema } from './schemas.mjs';
const filled = z.string().trim().min(1);
export const catalogSchema = z.strictObject({
 schemaVersion: z.literal(1),
 items: z.array(z.strictObject({
  sku: z.string().regex(/^SB-(CW|WB|LC|LB|MC)-\d{6}$/),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category: z.enum(['counterweight','water-bag','load-cell','los-bak','mobile-crane']),
  name: filled, capacityKg: z.number().int().positive(),
  capacityMeaning: z.enum(['weight','rated_capacity','nominal_fleet_class']),
  description: filled, seo: z.strictObject({title: filled, description: filled}),
  image: imageSchema, pricingRef: filled.nullable(),
  specifications: z.strictObject({heading: filled, note: filled, rows: z.array(z.strictObject({label: filled, value: filled})).min(1)}).optional()
 })).min(1)
}).superRefine(({items},ctx)=>{
 for(const key of ['sku','slug']) if(new Set(items.map(item=>item[key])).size!==items.length) ctx.addIssue({code:'custom',message:'Duplicate '+key});
});
export const catalogDetailSchema = z.strictObject({
 sku: filled, homeLabel: filled, catalogLabel: filled, breadcrumbLabel: filled,
 skuLabel: filled, capacityLabel: filled, capacityUnit: filled, quoteLabel: filled,
 quoteHref: z.literal('/kontak/'), serviceName: filled, serviceDescription: filled,
 faqHeading: filled, faq: z.array(z.strictObject({question:filled,answer:filled})).min(1),
 howToHeading: filled, steps: z.array(z.strictObject({name:filled,text:filled})).min(2),
 glossaryHeading: filled, term: z.strictObject({name:filled,description:filled})
});
