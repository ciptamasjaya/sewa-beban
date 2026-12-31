import { calculateRentalPrice } from './rental-price.mjs';

const money = (currency, amount) => new Intl.NumberFormat('id-ID', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);

/**
 * Lowest published rate for a service, or undefined when no rate exists.
 * @param {any} pricing
 * @param {string} [category]
 * @returns {{ label: string, value: string } | undefined}
 */
export function getStartingPrice(pricing, category = '') {
  if (!pricing) return undefined;
  let amounts = [];
  if (pricing.model === 'weight_based') amounts = [pricing.rate_per_ton];
  else if (pricing.billing_period === 'round_trip') amounts = Object.values(pricing.rates).flatMap((route) => Object.values(route[category] ?? {}));
  else if (pricing.rates) amounts = Object.values(pricing.rates);
  if (!amounts.length) return undefined;
  return { label: pricing.display.startingLabel, value: `${money(pricing.currency, Math.min(...amounts))} ${pricing.billing_label}` };
}

/**
 * Published rate for one variant, or undefined when no rate exists.
 * @param {any} pricing
 * @param {{ serviceSlug: string, capacityKg: number }} variant
 * @returns {string | undefined}
 */
export function getVariantPrice(pricing, variant) {
  if (!pricing) return undefined;
  if (pricing.model === 'weight_based') {
    return `${money(pricing.currency, calculateRentalPrice(pricing, { capacityKg: variant.capacityKg }))} ${pricing.display.variantBillingLabel}`;
  }
  const capacity = String(variant.capacityKg);
  const amounts = (pricing.billing_period === 'round_trip'
    ? Object.values(pricing.rates).map((route) => route[variant.serviceSlug]?.[capacity])
    : [pricing.rates[capacity]]).filter((amount) => amount !== undefined);
  if (!amounts.length) return undefined;
  const lowest = Math.min(...amounts);
  const prefix = Math.max(...amounts) === lowest ? '' : `${pricing.display.startingLabel} `;
  return `${prefix}${money(pricing.currency, lowest)} ${pricing.billing_label}`;
}
