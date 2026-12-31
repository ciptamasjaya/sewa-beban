/**
 * Mosaic for a 4-column grid: a 2x2 lead cell, then smaller cells that always fill each row.
 * @param {number} count
 * @returns {{ columns: number, rows: number }[]}
 */
export function mosaicSpans(count) {
  if (count <= 0) return [];
  if (count === 1) return [{ columns: 4, rows: 1 }];
  const cell = (columns, rows = 1) => ({ columns, rows });
  const lead = cell(2, 2);
  const rest = count - 1;
  if (rest === 1) return [lead, cell(2, 2)];
  if (rest === 2) return [lead, cell(2), cell(2)];
  if (rest === 3) return [lead, cell(1), cell(1), cell(2)];
  const tail = [];
  for (let remaining = rest - 4; remaining > 0;) {
    if (remaining === 1) { tail.push(cell(4)); remaining -= 1; }
    else if (remaining === 2) { tail.push(cell(2), cell(2)); remaining -= 2; }
    else if (remaining === 3) { tail.push(cell(1), cell(1), cell(2)); remaining -= 3; }
    else { tail.push(cell(1), cell(1), cell(1), cell(1)); remaining -= 4; }
  }
  return [lead, cell(1), cell(1), cell(1), cell(1), ...tail];
}

/**
 * Alternating wide and narrow cells for a 6-column grid; every row sums to six.
 * @param {number} count
 * @returns {number[]}
 */
export function zigzagSpans(count) {
  const spans = [];
  let wideFirst = true;
  for (let remaining = count; remaining > 0;) {
    if (remaining === 1) { spans.push(6); remaining -= 1; }
    else if (remaining === 3) { spans.push(2, 2, 2); remaining -= 3; }
    else { spans.push(...(wideFirst ? [4, 2] : [2, 4])); wideFirst = !wideFirst; remaining -= 2; }
  }
  return spans;
}
