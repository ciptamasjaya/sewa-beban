import { z } from 'astro/zod';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const currency = z.enum(['IDR']);
const billingPeriod = z.enum(['day', 'round_trip']);
const priceValue = z.number().int().positive();
const capacityRates = z.record(id, priceValue);
const categoryRates = z.record(id, z.record(id, capacityRates));
const rates = z.union([capacityRates, categoryRates]);

export const pricingSchema = z.strictObject({
  id,
  currency,
  billing_period: billingPeriod,
  billing_label: z.string().trim().min(1),
  display: z.strictObject({
    skuLabel: z.string().trim().min(1),
    capacityLabel: z.string().trim().min(1),
    routeLabel: z.string().trim().min(1),
    amountLabel: z.string().trim().min(1),
    startingLabel: z.string().trim().min(1),
    variantBillingLabel: z.string().trim().min(1),
  }),
  rules: z.array(z.string().trim().min(1)).default([]),
  route_labels: z.record(id, z.string().trim().min(1)).optional(),
  model: z.enum(['weight_based']).optional(),
  rate_per_ton: priceValue.optional(),
  minimum_rental_days: z.number().int().min(1).optional(),
  personnel_included: z.boolean().optional(),
  rates: rates.optional()
}).superRefine((pricing, ctx) => {
  if (pricing.model === 'weight_based') {
    if (typeof pricing.rate_per_ton !== 'number') {
      ctx.addIssue({ code: 'custom', path: ['rate_per_ton'], message: 'Model weight_based memerlukan rate_per_ton.' });
    }
    if (typeof pricing.minimum_rental_days !== 'number') {
      ctx.addIssue({ code: 'custom', path: ['minimum_rental_days'], message: 'Model weight_based memerlukan minimum_rental_days.' });
    }
    if (pricing.rates) {
      ctx.addIssue({ code: 'custom', path: ['rates'], message: 'Model weight_based tidak boleh memiliki rates.' });
    }
  } else if (!pricing.rates) {
    ctx.addIssue({ code: 'custom', path: ['rates'], message: 'Harus memiliki rates atau model weight_based.' });
  }
});
