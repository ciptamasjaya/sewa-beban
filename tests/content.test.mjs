import assert from 'node:assert/strict';
import { cp, mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateContent } from '../scripts/check-content.mjs';
import { findDateErrors, getContentDates } from '../src/lib/content-dates.mjs';
import YAML from 'yaml';

const sourceRoot = fileURLToPath(new URL('../', import.meta.url));

async function fixture(fn) {
  const root = await mkdtemp(join(tmpdir(), 'sewa-beban-content-'));
  try {
    for (const dir of ['src/content/pages', 'src/content/services', 'src/content/articles', 'src/content/service-variants', 'src/data', 'public/images/placeholders']) await mkdir(join(root, dir), { recursive: true });
    for (const file of ['src/content/site.yml', 'src/content/navigation.yml', 'src/data/theme.yml', 'src/data/services.json', 'src/data/variants.json', 'src/data/vendors.json', 'src/data/pricing.json', 'src/data/indexes.json', 'src/content/service-variants/variants.yml']) {
      await cp(join(sourceRoot, file), join(root, file));
    }
    for (const file of await readdir(join(sourceRoot, 'src/content/pages'))) {
      if (file.endsWith('.yml')) await cp(join(sourceRoot, 'src/content/pages', file), join(root, 'src/content/pages', file));
    }
    await cp(join(sourceRoot, 'src/content/applications'), join(root, 'src/content/applications'), { recursive: true });
    await cp(join(sourceRoot, 'src/content/industries'), join(root, 'src/content/industries'), { recursive: true });
    await cp(join(sourceRoot, 'src/content/articles'), join(root, 'src/content/articles'), { recursive: true });
    for (const file of await readdir(join(sourceRoot, 'src/content/services'))) {
      if (file.endsWith('.yml')) await cp(join(sourceRoot, 'src/content/services', file), join(root, 'src/content/services', file));
    }
    await cp(join(sourceRoot, 'public/images/placeholders/ultrawide.webp'), join(root, 'public/images/placeholders/ultrawide.webp'));
    await cp(join(sourceRoot, 'public/images/placeholders/landscape.webp'), join(root, 'public/images/placeholders/landscape.webp'));
    await cp(join(sourceRoot, 'public/images/photos'), join(root, 'public/images/photos'), { recursive: true });
    await cp(join(sourceRoot, 'public/images/illustrations'), join(root, 'public/images/illustrations'), { recursive: true });
    await fn(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test('data awal valid dan referensi layanan rusak ditolak', async () => fixture(async (root) => {
  const home = join(root, 'src/content/pages/home.yml');
  const result = await validateContent(root);
  assert.equal(result.pages, 7);
  assert.equal(result.services, 8);
  assert.equal(result.variants, 24);
  assert.equal(result.vendors, 1);
  assert.equal(result.pricing, 4);
  await writeFile(home, `${await readFile(home, 'utf8')}relatedServiceIds: [999]\n`);
  await assert.rejects(validateContent(root), /relatedServiceIds/);
}));

test('tautan berbahaya dan aset hilang ditolak', async () => fixture(async (root) => {
  const home = join(root, 'src/content/pages/home.yml');
  const original = YAML.parse(await readFile(home, 'utf8'));
  const unsafeLink = structuredClone(original);
  unsafeLink.blocks.push({ type: 'text', id: 'tambahan', heading: 'Info', paragraphs: ['Isi'], action: { label: 'Buka', href: 'javascript:alert(1)' } });
  await writeFile(home, YAML.stringify(unsafeLink));
  await assert.rejects(validateContent(root), /Tautan tidak aman/);
  const missingImage = structuredClone(original);
  missingImage.blocks.push({ type: 'text', id: 'tambahan', heading: 'Info', paragraphs: ['Isi'], image: { src: '/images/hilang.webp', alt: 'Gambar', width: 100, height: 100, placeholder: false } });
  await writeFile(home, YAML.stringify(missingImage));
  await assert.rejects(validateContent(root), /gambar tidak ditemukan/);
}));

test('ID ganda ditolak sebelum rendering', async () => fixture(async (root) => {
  const dataFile = join(root, 'src/data/services.json');
  const data = JSON.parse(await readFile(dataFile, 'utf8'));
  data.services.push({ ...data.services[0], slug: 'contoh', path: '/services/contoh/' });
  await writeFile(dataFile, JSON.stringify(data));
  await writeFile(join(root, 'src/content/services/contoh.yml'), `schemaVersion: 1\npublishedAt: "2026-12-01T00:00:01Z"\nupdatedAt: "2026-12-01T00:00:01Z"\nid: ${data.services[0].id}\nslug: contoh\ntitle: "Contoh"\nsummary: "Ringkasan"\nseo:\n  title: "Contoh"\n  description: "Deskripsi"\nblocks:\n  - type: text\n    id: deskripsi\n    heading: "Contoh"\n    paragraphs: ["Uraian"]\n`);
  await assert.rejects(validateContent(root), /ID .*duplikat/);
}));

test('slug ganda ditolak lintas koleksi', async () => fixture(async (root) => {
  const dataFile = join(root, 'src/data/services.json');
  const data = JSON.parse(await readFile(dataFile, 'utf8'));
  data.services.push({ ...data.services[0], id: 999, slug: 'home', path: '/services/home/' });
  await writeFile(dataFile, JSON.stringify(data));
  const indexesFile = join(root, 'src/data/indexes.json');
  const indexes = JSON.parse(await readFile(indexesFile, 'utf8'));
  indexes.servicesBySlug.home = 999;
  await writeFile(indexesFile, JSON.stringify(indexes));
  await writeFile(join(root, 'src/content/services/home.yml'), `schemaVersion: 1\npublishedAt: "2026-12-01T00:00:01Z"\nupdatedAt: "2026-12-01T00:00:01Z"\nid: 999\nslug: home\ntitle: "Contoh"\nsummary: "Ringkasan"\nseo:\n  title: "Contoh"\n  description: "Deskripsi"\nblocks:\n  - type: text\n    id: deskripsi\n    heading: "Contoh"\n    paragraphs: ["Uraian"]\n`);
  await assert.rejects(validateContent(root), /slug duplikat/);
}));

test('hero beranda menuntut lima slide dan tidak menghasilkan H1 kedua', async () => fixture(async (root) => {
  const home = join(root, 'src/content/pages/home.yml');
  const page = YAML.parse(await readFile(home, 'utf8'));
  page.blocks = [{
    type: 'hero-slides',
    id: 'hero',
    autoplay: true,
    slides: Array.from({ length: 5 }, (_, index) => ({ title: `Judul ${index + 1}`, description: `Deskripsi ${index + 1}` })),
  }];
  await writeFile(home, YAML.stringify(page));
  assert.equal((await validateContent(root)).pages, 7);
  page.blocks[0].slides.pop();
  await writeFile(home, YAML.stringify(page));
  await assert.rejects(validateContent(root), /tepat lima slide/);
  page.blocks[0].slides.push({ title: 'Judul 5', description: 'Deskripsi 5' });
  page.blocks.push({ type: 'site-summary', id: 'identitas' });
  await writeFile(home, YAML.stringify(page));
  await assert.rejects(validateContent(root), /dua H1/);
}));

test('penekanan judul hero harus cocok dengan teks judul', async () => fixture(async (root) => {
  const home = join(root, 'src/content/pages/home.yml');
  const page = YAML.parse(await readFile(home, 'utf8'));
  page.blocks[0].slides[0].emphasis = 'Tidak Ada';
  await writeFile(home, YAML.stringify(page));
  await assert.rejects(validateContent(root), /Teks emphasis harus muncul tepat sekali/);
}));

test('bento grid memerlukan sumber hero slides sebelumnya', async () => fixture(async (root) => {
  const home = join(root, 'src/content/pages/home.yml');
  const page = YAML.parse(await readFile(home, 'utf8'));
  page.blocks = page.blocks.filter((block) => block.type !== 'hero-slides');
  await writeFile(home, YAML.stringify(page));
  await assert.rejects(validateContent(root), /Bento grid memerlukan hero slides sebelumnya/);
}));

test('navigasi bawah hanya menuju halaman yang terbit', async () => fixture(async (root) => {
  const file = join(root, 'src/content/navigation.yml');
  const navigation = YAML.parse(await readFile(file, 'utf8'));
  navigation.items[0].href = '/tidak-ada/';
  await writeFile(file, YAML.stringify(navigation));
  await assert.rejects(validateContent(root), /Navigasi menuju halaman yang tidak terbit/);
}));

test('referensi pricing salah ditolak', async () => fixture(async (root) => {
  const file = join(root, 'src/data/variants.json');
  const data = JSON.parse(await readFile(file, 'utf8'));
  data.variants[0].pricingRef = 'tidak-ada';
  await writeFile(file, JSON.stringify(data));
  await assert.rejects(validateContent(root), /Tarif tidak ditemukan: tidak-ada/);
}));

test('kapasitas tidak tersedia di pricing ditolak', async () => fixture(async (root) => {
  const file = join(root, 'src/data/variants.json');
  const data = JSON.parse(await readFile(file, 'utf8'));
  const loadCell = data.variants.find((item) => item.serviceSlug === 'load-cell');
  loadCell.capacityKg = 12345;
  await writeFile(file, JSON.stringify(data));
  await assert.rejects(validateContent(root), /Kapasitas 12345 kg tidak tersedia di pricing load-cell/);
}));

test('varian layanan wajib menunjuk layanan terbit', async () => fixture(async (root) => {
  const file = join(root, 'src/data/variants.json');
  const data = JSON.parse(await readFile(file, 'utf8'));
  data.variants[0].serviceSlug = 'tidak-ada';
  await writeFile(file, JSON.stringify(data));
  await assert.rejects(validateContent(root), /Index variantsByService tidak cocok|Layanan tidak ditemukan: tidak-ada/);
}));

test('bento layanan hanya merujuk layanan terbit', async () => fixture(async (root) => {
  const home = join(root, 'src/content/pages/home.yml');
  const page = YAML.parse(await readFile(home, 'utf8'));
  page.blocks.find((block) => block.type === 'services-bento').serviceIds.push(999);
  await writeFile(home, YAML.stringify(page));
  await assert.rejects(validateContent(root), /tidak merujuk layanan terbit 999/);
}));

test('artikel menuntut delapan bagian dan tautan yang ada', async () => fixture(async (root) => {
  const file = join(root, 'src/content/articles/panduan-uji-beban-crane.yml');
  const article = YAML.parse(await readFile(file, 'utf8'));
  const short = structuredClone(article);
  short.sections.length = 7;
  await writeFile(file, YAML.stringify(short));
  await assert.rejects(validateContent(root), /delapan bagian/);
  const broken = structuredClone(article);
  broken.sections[0].cards[0].action = { label: 'Buka', href: '/services/tidak-ada/' };
  await writeFile(file, YAML.stringify(broken));
  await assert.rejects(validateContent(root), /tautan internal tidak ditemukan/);
}));

test('halaman alat menuntut dua fakta dan slug yang unik', async () => fixture(async (root) => {
  const file = join(root, 'src/content/applications/forklift.yml');
  const application = YAML.parse(await readFile(file, 'utf8'));
  await writeFile(file, YAML.stringify({ ...application, facts: application.facts.slice(0, 1) }));
  await assert.rejects(validateContent(root), /facts/);
  await writeFile(file, YAML.stringify({ ...application, slug: 'tower-crane' }));
  await assert.rejects(validateContent(root), /slug duplikat|nama file harus cocok/);
}));

test('waktu terbit setiap halaman lengkap, UTC, unik, dan berurutan', async () => {
  const entries = getContentDates(sourceRoot);
  assert.deepEqual(findDateErrors(entries), []);
  assert.ok(['/', '/layanan/', '/services/counterweight/', '/services/counterweight/25-kg/', '/aplikasi/forklift/', '/industri/gudang-logistik/'].every((path) => entries.some((entry) => entry.path === path)));
  const now = Date.parse('2027-01-02T00:00:00Z');
  const first = { path: '/a/', publishedAt: '2027-01-01T00:00:00Z', updatedAt: '2027-01-01T00:00:05Z' };
  const second = { path: '/b/', publishedAt: '2027-01-01T00:00:01Z', updatedAt: '2027-01-01T00:00:06Z' };
  const rejects = (change, pattern) => assert.match(findDateErrors([first, { ...second, ...change }], now).join('\n'), pattern);
  assert.deepEqual(findDateErrors([first, second], now), []);
  rejects({ publishedAt: undefined }, /belum ada/);
  rejects({ publishedAt: '2027-01-01' }, /UTC sampai detik/);
  rejects({ publishedAt: '2027-01-01T00:00:01+07:00' }, /UTC sampai detik/);
  rejects({ updatedAt: '2027-02-30T00:00:00Z' }, /UTC sampai detik/);
  rejects({ updatedAt: '2027-01-03T00:00:00Z' }, /masa depan/);
  rejects({ publishedAt: first.publishedAt }, /publishedAt sama dengan \/a\//);
  rejects({ updatedAt: '2026-12-31T00:00:00Z' }, /lebih awal/);
});
