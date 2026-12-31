import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getStartingPrice, getVariantPrice } from '../src/lib/price-text.mjs';

const { pricing } = JSON.parse(readFileSync(new URL('../src/data/pricing.json', import.meta.url), 'utf8'));
const find = (id) => pricing.find((entry) => entry.id === id);
const digits = (text) => Number(text.match(/[\d.]+/)[0].replaceAll('.', ''));

test('tarif mulai memakai nilai terendah yang tercatat', () => {
  const waterBag = find('water-bag');
  assert.equal(digits(getStartingPrice(waterBag).value), Math.min(...Object.values(waterBag.rates)));
  const transport = find('transport');
  const rates = Object.values(transport.rates).flatMap((route) => Object.values(route['mobile-crane'] ?? {}));
  assert.equal(digits(getStartingPrice(transport, 'mobile-crane').value), Math.min(...rates));
});

test('harga varian mengikuti data dan tidak mengarang tarif kosong', () => {
  const waterBag = find('water-bag');
  assert.equal(digits(getVariantPrice(waterBag, { serviceSlug: 'water-bag', capacityKg: 10000 })), waterBag.rates['10000']);
  assert.equal(getVariantPrice(waterBag, { serviceSlug: 'water-bag', capacityKg: 1 }), undefined);
  assert.equal(getVariantPrice(undefined, { serviceSlug: 'water-bag', capacityKg: 1 }), undefined);
  assert.equal(getStartingPrice(undefined), undefined);
});
