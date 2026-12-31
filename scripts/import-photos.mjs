// Compresses photos named after a service, variant or page and points the YAML at them.
// Usage: npm run photos -- /path/to/folder
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const folder = process.argv[2];
if (!folder || !existsSync(folder)) throw new Error('Folder foto tidak ditemukan. Contoh: npm run photos -- /path/folder');
const content = join(root, 'src/content');
const output = join(root, 'public/images/photos');
const variantsFile = join(content, 'service-variants/variants.yml');

/** Finds the YAML file and the text range that owns the image for a photo name. */
function findTarget(name) {
  if (name === 'panorama') return { file: join(content, 'pages/home.yml'), from: '  - type: panorama\n' };
  if (name === 'hero-beranda') return { file: join(content, 'pages/home.yml'), from: '  - type: hero-slides\n' };
  for (const [prefix, directory] of [['artikel', 'articles'], ['aplikasi', 'applications'], ['industri', 'industries']]) {
    const file = join(content, directory, `${name.replace(`${prefix}-`, '')}.yml`);
    if (name.startsWith(`${prefix}-`) && existsSync(file)) return { file, from: '\nimage:\n', inclusive: true };
  }
  const page = name.match(/^halaman-([a-z0-9-]+)$/)?.[1];
  const file = join(content, page ? `pages/${page}.yml` : `services/${name}.yml`);
  if (existsSync(file)) return { file, from: page ? 'hero:\n' : '\nimage:\n', inclusive: !page };
  const from = `    slug: ${name}\n`;
  return readFileSync(variantsFile, 'utf8').includes(from) ? { file: variantsFile, from } : undefined;
}

mkdirSync(output, { recursive: true });
const skipped = [];
const seen = new Set();
for (const fileName of readdirSync(folder).sort()) {
  const { name, ext } = parse(fileName);
  if (!/^\.(?:jpe?g|png|webp|avif)$/i.test(ext)) continue;
  const target = findTarget(name);
  if (!target || seen.has(name)) { skipped.push(`${fileName} (${target ? 'nama ganda' : 'nama tidak dikenal'})`); continue; }
  seen.add(name);
  const [maxWidth, ratio] = ['panorama', 'hero-beranda'].includes(name) ? [2400, 16 / 9] : [1600, 4 / 3];
  const source = sharp(join(folder, fileName)).rotate();
  const { width, height, orientation = 1 } = await source.metadata();
  const [realWidth, realHeight] = orientation >= 5 ? [height, width] : [width, height];
  // Never enlarge: crop to the target ratio within the original pixels.
  const finalWidth = Math.floor(Math.min(maxWidth, realWidth, realHeight * ratio));
  const finalHeight = Math.round(finalWidth / ratio);
  const info = await source.resize(finalWidth, finalHeight, { fit: 'cover' }).webp({ quality: 78, effort: 5 }).toFile(join(output, `${name}.webp`));

  if (name === 'hero-beranda') {
    // Phones get a portrait crop of the subject on the right instead of the full-width file.
    const cropHeight = info.height;
    const cropWidth = Math.round(cropHeight * 0.8);
    await sharp(join(folder, fileName)).rotate().resize(finalWidth, finalHeight, { fit: 'cover' })
      .extract({ left: Math.round((finalWidth - cropWidth) * 0.8), top: 0, width: cropWidth, height: cropHeight })
      .webp({ quality: 72, effort: 5 }).toFile(join(output, `${name}-mobile.webp`));
  }

  const text = readFileSync(target.file, 'utf8');
  const start = text.indexOf(target.from);
  if (start < 0) throw new Error(`${target.file}: letak gambar untuk ${name} tidak ditemukan.`);
  const offset = target.inclusive ? start : start + target.from.length;
  const updated = text.slice(offset).replace(/( *)image:\n((?:\1 {2}.*\n)+)/, (_, indent, body) => {
    const alt = body.match(/alt: (.*)/)?.[1] ?? '""';
    const altText = /^["']{2}$/.test(alt) ? 'Ilustrasi area kerja industri dengan crane' : alt;
    return `${indent}image:\n${[`src: /images/photos/${name}.webp`, `alt: ${altText}`, `width: ${info.width}`, `height: ${info.height}`, 'placeholder: false'].map((line) => `${indent}  ${line}\n`).join('')}`;
  });
  writeFileSync(target.file, text.slice(0, offset) + updated);
  console.log(`${name}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB${finalWidth < maxWidth * 0.75 ? ' (resolusi rendah)' : ''}`);
}
console.log(`Foto terpasang: ${seen.size}.${skipped.length ? ` Dilewati: ${skipped.join(', ')}` : ''}`);
