/** Calculate base rental only; excludes tax, transport add-ons and overnight fees. */
export function calculateRentalPrice(pricing, { capacityKg, days = 1, quantity = 1, route = undefined, category = undefined, lateReturn = false }) {
  for (const value of [capacityKg, days, quantity]) {
    if (!Number.isSafeInteger(value) || value < 1) throw new RangeError('Invalid rental input');
  }
  let total;
  if (pricing.model === 'weight_based') {
    if (days < pricing.minimum_rental_days) throw new RangeError('Below minimum rental duration');
    total = capacityKg / 1000 * pricing.rate_per_ton * quantity * (days + Number(lateReturn));
  } else if (pricing.billing_period === 'round_trip') {
    const rate = pricing.rates?.[route]?.[category]?.[capacityKg];
    if (!Number.isSafeInteger(rate)) throw new RangeError('Unknown transport rate');
    total = rate * quantity;
  } else {
    const rate = pricing.rates?.[capacityKg];
    if (!Number.isSafeInteger(rate)) throw new RangeError('Unknown capacity rate');
    total = rate * quantity * days;
  }
  if (!Number.isSafeInteger(total) || total < 0) throw new RangeError('Invalid rental total');
  return total;
}
