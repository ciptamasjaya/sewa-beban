import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareFooterData } from '../src/lib/footer-data.mjs';

const entry = (id, overrides = {}) => ({ data: {
  id,
  title: `Layanan ${id}`,
  path: `/services/layanan-${id}/`,
  draft: false,
  footerFeatured: false,
  ...overrides,
} });

test('footer memilih konteks, relasi, unggulan, lalu sisanya tanpa duplikasi', () => {
  const services = [entry(1), entry(2, { footerFeatured: true }), entry(3), entry(4, { draft: true })];
  const data = prepareFooterData({
    site: { legalName: 'Nama', address: 'Alamat', contact: { phone: '+62', email: 'a@b.c' } },
    serviceEntries: services,
    currentServiceId: 3,
    relatedServiceIds: [2, 3, 4],
  });
  assert.deepEqual(data.services.map((item) => item.id), [3, 2, 1]);
  assert.equal(data.services[0].title, 'Layanan 3');
});

test('footer tanpa layanan terbit tidak menciptakan klaim layanan', () => {
  const data = prepareFooterData({ site: { legalName: 'Nama', address: 'Alamat', contact: {} }, serviceEntries: [entry(1, { draft: true })] });
  assert.deepEqual(data.services, []);
});
