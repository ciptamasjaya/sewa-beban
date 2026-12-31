// Draws the equipment illustrations as image files. Run manually after changing the shapes or palette.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { equipmentShapes } from '../src/lib/equipment-shapes.mjs';
import { theme } from '../src/lib/theme.mjs';

const { primary, secondary, tertiary, accent, background } = theme.colors;
const channels = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
const mix = (first, share, second) => `#${channels(first).map((value, index) => Math.round(value * share + channels(second)[index] * (1 - share)).toString(16).padStart(2, '0')).join('')}`;
const directory = fileURLToPath(new URL('../public/images/illustrations/', import.meta.url));
const style = `
  .line,.ground{stroke:${primary};stroke-width:2.25;stroke-linecap:round;stroke-linejoin:round}
  .heavy{stroke-width:5}.ground{stroke-dasharray:3 9;opacity:.55}
  .soft{fill:${background}}.mid{fill:${mix(secondary, 0.78, background)}}.warm{fill:${accent}}.dark{fill:${secondary}}
  .wheel{fill:${primary};stroke:${tertiary};stroke-width:5}`;

mkdirSync(directory, { recursive: true });
await Promise.all(Object.entries(equipmentShapes).map(([name, shapes]) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="-20 -15 280 210" fill="none"><style>${style}</style><rect x="-20" y="-15" width="280" height="210" fill="${mix(tertiary, 0.55, background)}"/><path class="ground" d="M12 164h216"/>${shapes}</svg>`;
  return sharp(Buffer.from(svg)).webp({ lossless: true, effort: 6 }).toFile(join(directory, `${name}.webp`));
}));
console.log(`Ilustrasi dibuat: ${Object.keys(equipmentShapes).length}.`);
