import assert from 'node:assert/strict';
import test from 'node:test';
import { mosaicSpans, zigzagSpans } from '../src/lib/bento-layout.mjs';

/** Mirrors CSS sparse auto-placement and reports whether any cell stays empty. */
function hasHole(spans, width) {
  const grid = [];
  const free = (row, column, span) => Array.from({ length: span.rows }, (_, y) => y).every((y) => Array.from({ length: span.columns }, (_, x) => x).every((x) => !grid[row + y]?.[column + x]));
  let cursor = 0;
  for (const span of spans) {
    while (cursor % width + span.columns > width || !free(Math.floor(cursor / width), cursor % width, span)) cursor += 1;
    const row = Math.floor(cursor / width);
    for (let y = 0; y < span.rows; y += 1) for (let x = 0; x < span.columns; x += 1) (grid[row + y] ??= Array(width).fill(false))[cursor % width + x] = true;
  }
  return grid.some((row) => row.includes(false));
}

test('mosaik empat kolom tidak menyisakan sel kosong', () => {
  for (let count = 1; count <= 24; count += 1) {
    const spans = mosaicSpans(count);
    assert.equal(spans.length, count);
    assert.equal(hasHole(spans, 4), false, `jumlah ${count}`);
  }
});

test('baris zigzag enam kolom selalu penuh', () => {
  for (let count = 1; count <= 24; count += 1) {
    const spans = zigzagSpans(count);
    assert.equal(spans.length, count);
    assert.equal(hasHole(spans.map((columns) => ({ columns, rows: 1 })), 6), false, `jumlah ${count}`);
  }
});
