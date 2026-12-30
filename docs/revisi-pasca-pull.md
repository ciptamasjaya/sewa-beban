# Catatan revisi pasca-pull

Ringkasan eksekusi: `git pull` (3 commit baru: data rate transport/load-cell/water-bag, 22 SKU katalog, dokumen CATALOG, integrasi detail pilot water-bag), `npm run build`, lalu revisi terhadap `docs/agents/CATALOG.md` dan data contract yang berlaku. Semua perubahan sudah di-commit (3 commit) dan push ke `main`.

## Temuan

1. **Pricing collection belum terdaftar.** `src/content.config.ts` hanya mendaftarkan `navigation`, `site`, `pages`, `services`, `catalog`, dan `catalogDetails`. Padahal `docs/agents/CATALOG.md` menuntut "Register typed catalog and pricing collections".
2. **`src/content/pricing/counterweight.yml` tidak konsisten.** Blok pricing (`model`, `rate_per_ton`, `billing_period`, `minimum_rental_days`, `personnel_included`) ditulis di bawah kunci `pricing:`, sementara `load-cell.yml`, `water-bag.yml`, dan `transport.yml` ditulis flat. Tidak ada skema yang bisa memvalidasi format campuran.
3. **Cross-validation katalog↔pricing belum dijalankan.** `scripts/check-content.mjs` hanya memvalidasi halaman dan layanan. Belum ada pengecekan:
   - `item.pricingRef` harus merujuk id pricing yang ada;
   - kapasitas item (`capacityKg`) harus tersedia di rates pricing (flat untuk load-cell/water-bag; nested city→category→capacity untuk transport);
   - `detail.sku` harus ada di katalog, dan sku detail tidak boleh duplikat;
   - gambar item (eksistensi + dimensi) tidak divalidasi.
4. **Home belum mengemisi node JSON-LD** yang kontrak CATALOG minta: `WebSite`, `WebPage`, `Organization`.
5. **`BreadcrumbList` detail tidak konform.** `ListItem.item` berisi URL mentah; schema.org dan kesepanjang kontrak ("references containing only @id") mengarah ke `{"@id": ...}`.
6. **Domain belum dikonfigurasi** (`SITE_URL` tidak set), sehingga `Astro.site` tidak ada: canonical, sitemap, dan JSON-LD produksi sengaja diabaikan ("Omit production structured data until canonical origin is configured").

## Perubahan

- `src/lib/pricing-schema.mjs` (baru): skema pricing — `weight_based` (butuh `rate_per_ton`, `minimum_rental_days`) atau `rates` (flat atau nested city→category→capacity).
- `src/content.config.ts`: collection `pricing` (glob `*.yml` di `src/content/pricing`); import skema catalog ditata ulang.
- `src/content/pricing/counterweight.yml`: dinormalisasi menjadi struktur flat.
- `scripts/check-content.mjs`: memuat katalog (`items.yml`, `detail-*.yml`) dan pricing, lalu cross-validate (pricingRef, kapasitas vs rates, detail↔item, duplikat detail sku) dan `validateNested` untuk item/detail (gambar, tautan internal seperti `quoteHref`).
- `src/pages/index.astro`: emit node `WebSite`, `WebPage`, `Organization` via `IndependentJsonLd` (guarded `if (Astro.site)`).
- `src/pages/produk/[sku].astro`: `ListItem.item` menjadi `{"@id": ...}`.
- `astro.config.mjs`, `.env.example`: default origin `http://sewa-beban.lan` (domain final; env tetap bisa menimpa).
- `tests/content.test.mjs`: fixture kini menyertakan catalog/pricing + `landscape.webp`; test baru untuk bad pricingRef, kapasitas tidak tersedia, dan detail sku tidak ada di katalog.

## Verifikasi

- `npm run build` (check:content + audit:copy + astro check + astro build): lulus. `astro check`: 0 errors / 0 warnings / 0 hints.
- `npm test`: 16/16 lulus (13 lama + 3 test rental-price).
- Output build: canonical `http://sewa-beban.lan/...`, sitemap aktif, halaman home memuat 3 script `application/ld+json` (WebSite, WebPage, Organization); halaman detail `/produk/water-bag-25000-kg/` memuat 7 node (WebPage, Product, Service, BreadcrumbList, FAQPage, HowTo, DefinedTerm) masing-masing script terpisah dengan `@context` dan `@type`.

## Masalah yang sudah tertangani

- Warning pra-fakt tentang collection `services` sudah hilang — lima entri layanan (counterweight, water-bag, load-cell, los-bak, mobile-crane) kini terdaftar, sehingga `npm run build` bersih tanpa warning.
- Index katalog: node `ItemList` hanya mencantumkan SKU yang punya route detail (sesuai kontrak "ItemList: ordered ListItem entries referencing canonical detail URLs"); node `DefinedTerm` untuk index katalog tidak diproduksi karena tidak ada data glossary yang diautor (kontrak: "not invented definitions").

## Tindak lanjut

Domain lokal dikonfirmasi pemilik: `http://sewa-beben.lan`. Lima entri layanan ditambahkan pada `src/content/services/`: counterweight, water-bag, load-cell, los-bak, mobile-crane. Semua menggunakan route services yang ada, footer dinamis, placeholder WebP dan CTA kontak. Halaman layanan mengemisi WebPage dan Service sebagai script JSON-LD independen. Tidak ada harga yang dipublikasikan. Build dan test telah dijalankan penuh untuk perubahan ini (16/16 lulus, tanpa warning); inspeksi browser masih belum dilakukan.

## Tindak lanjut katalog dan pricing
Index `/produk/` dan grid kategori pada lima halaman layanan telah ditambahkan. Node CollectionPage, ItemList, BreadcrumbList terpisah; hanya SKU dengan detail terbit yang memiliki tautan detail dan ikut di ItemList. Tidak ada node DefinedTerm untuk index katalog (belum ada data glossary yang diautor). Kalkulasi dasar internal dan tiga unit test (`tests/rental-price.test.mjs`) ditambahkan. Harga tidak dipublikasikan. Build dan test telah dijalankan penuh setelah integrasi ini (16/16 lulus, tanpa warning pada build); inspeksi browser masih belum dilakukan.
