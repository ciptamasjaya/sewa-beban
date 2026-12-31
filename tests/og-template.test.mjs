import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { renderOgImage, wrapTitle } from '../scripts/og-template.mjs';

test('gambar pratinjau memuat huruf asli, bukan kotak pengganti', async () => {
  const copy = { brand: 'Merek', company: 'Perusahaan' };
  const [first, second] = await Promise.all(['HHHH', 'OOOO'].map((title) => renderOgImage({ ...copy, title })));
  const metadata = await sharp(first).metadata();
  assert.deepEqual([metadata.width, metadata.height], [1200, 630]);
  // Missing-glyph boxes look the same for every letter, so the two images would match.
  assert.notDeepEqual(first, second);
});

test('judul panjang dipecah tanpa memotong kata', () => {
  const title = 'Mobilisasi dan Demobilisasi Los Bak Tanpa Crane';
  assert.equal(wrapTitle(title).join(' '), title);
  assert.deepEqual(wrapTitle('Counterweight 10 ton'), ['Counterweight', '10 ton']);
});
