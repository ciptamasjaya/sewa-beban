import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateRentalPrice } from '../src/lib/rental-price.mjs';

const pricingData = JSON.parse(readFileSync(new URL('../src/data/pricing.json', import.meta.url), 'utf8'));

test('weight based, quantity and late return', () => {
 const p = {model:'weight_based', rate_per_ton:1000000, minimum_rental_days:1};
 assert.equal(calculateRentalPrice(p,{capacityKg:25,days:2,quantity:2,lateReturn:true}),150000);
 assert.throws(()=>calculateRentalPrice(p,{capacityKg:25,days:0}));
});
test('daily capacity rate', () => {
 const p = {billing_period:'day',rates:{25000:12500000}};
 assert.equal(calculateRentalPrice(p,{capacityKg:25000,days:2}),25000000);
 assert.throws(()=>calculateRentalPrice(p,{capacityKg:1000}));
});
test('round trip rate', () => {
 const p = {billing_period:'round_trip',rates:{'cilegon-jakarta':{'los-bak':{5000:4000000}}}};
 assert.equal(calculateRentalPrice(p,{capacityKg:5000,route:'cilegon-jakarta',category:'los-bak'}),4000000);
 assert.throws(()=>calculateRentalPrice(p,{capacityKg:5000,route:'unknown',category:'los-bak'}));
});
test('los-bak 30 ton round trip equals 25 ton plus 3000000', async () => {
 const transport = pricingData.pricing.find((entry) => entry.id === 'transport');
 for (const [route, categories] of Object.entries(transport.rates)) {
  const rate = categories['los-bak'];
  assert.equal(rate[30000], rate[25000] + 3000000, route);
  assert.equal(calculateRentalPrice(transport, { capacityKg: 30000, route, category: 'los-bak' }), rate[30000]);
 }
});
